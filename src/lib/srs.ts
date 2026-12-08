// Takrorlash tizimi (FSRS): har bir so‘z aynan unutilishidan oldin qaytariladi.
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card } from 'ts-fsrs';
import { bumpDay, db, dayKey } from './db';
import { getSettings } from './settings';
import type { CardRow, ExerciseType, Word } from './types';

/** Barqarorlik shu kundan oshsa — so‘z "yod olindi" deb belgilanadi. */
export const KNOWN_STABILITY = 21;

export function makeScheduler(fuzz = true) {
  return fsrs(generatorParameters({ request_retention: 0.9, maximum_interval: 3650, enable_fuzz: fuzz }));
}
let scheduler = makeScheduler(true);
/** Testlar uchun: tasodifiylikni o‘chirish. */
export function setSchedulerForTests(fuzz: boolean) { scheduler = makeScheduler(fuzz); }

export function toCard(r: CardRow): Card {
  return {
    due: new Date(r.due),
    stability: r.stability,
    difficulty: r.difficulty,
    scheduled_days: r.scheduled_days,
    learning_steps: r.learning_steps,
    reps: r.reps,
    lapses: r.lapses,
    state: r.state as State,
    last_review: r.last_review ? new Date(r.last_review) : undefined,
  };
}

export function fromCard(wordId: string, c: Card, introducedAt?: number): CardRow {
  return {
    wordId,
    due: c.due.getTime(),
    stability: c.stability,
    difficulty: c.difficulty,
    scheduled_days: c.scheduled_days,
    learning_steps: c.learning_steps,
    reps: c.reps,
    lapses: c.lapses,
    state: c.state,
    last_review: c.last_review?.getTime(),
    introducedAt,
  };
}

/** So‘zni lug‘atga qo‘shish yoki yangilash (bo‘sh maydonlar eski qiymatni o‘chirmaydi). */
export async function upsertWord(w: Word): Promise<Word> {
  const old = await db.words.get(w.id);
  const merged: Word = { ...(old ?? {}), ...stripEmpty(w), addedAt: old?.addedAt ?? Date.now() } as Word;
  // Bir so‘zning boshqa ma’nosi kelsa (water: suv → sug‘ormoq), eskisi o‘chmaydi — ikkalasi saqlanadi
  if (old?.uz && w.uz && !old.uz.toLowerCase().includes(w.uz.toLowerCase()) && !w.uz.toLowerCase().includes(old.uz.toLowerCase())) {
    merged.uz = `${old.uz}; ${w.uz}`;
  }
  await db.words.put(merged);
  return merged;
}

function stripEmpty<T extends object>(o: T): Partial<T> {
  const r: Partial<T> = {};
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') (r as Record<string, unknown>)[k] = v;
  return r;
}

/**
 * So‘zni o‘rganishga qo‘shish.
 * introduceNow=true — dars ichida ko‘rsatilgan so‘z (bugungi yangi so‘zlar hisobiga kiradi).
 * introduceNow=false — o‘qish xonasidan qo‘shilgan so‘z: kunlik limit bo‘yicha navbatda turadi.
 */
export async function learnWord(w: Word, introduceNow: boolean, now = new Date()): Promise<boolean> {
  await upsertWord({ ...w, status: 'learning' });
  const has = await db.cards.get(w.id);
  if (has) return false;
  const card = createEmptyCard(now);
  await db.cards.put(fromCard(w.id, card, introduceNow ? now.getTime() : undefined));
  if (introduceNow) await bumpDay({ newWords: 1 }, now);
  return true;
}

/** "Bilaman": so‘z ma’lum deb belgilanadi, bir necha kundan keyin bitta tekshiruv savoli chiqadi. */
export async function markKnown(w: Word, now = new Date()): Promise<void> {
  await upsertWord({ ...w, status: 'known' });
  const old = await db.cards.get(w.id);
  const base = old ? toCard(old) : createEmptyCard(now);
  const { card } = scheduler.next(base, now, Rating.Easy);
  await db.cards.put(fromCard(w.id, card, old?.introducedAt ?? now.getTime()));
}

export async function introducedToday(now = new Date()): Promise<number> {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  return db.cards.where('introducedAt').aboveOrEqual(start.getTime()).count();
}

export interface QueueItem { word: Word; card: CardRow }

/** Bugungi takrorlash navbati: muddati kelganlar + kunlik limit bo‘yicha yangi so‘zlar. */
export async function dueQueue(now = new Date(), limit = 200): Promise<QueueItem[]> {
  const t = now.getTime();
  const all = await db.cards.where('due').belowOrEqual(t).toArray();
  const started = all.filter((c) => c.state !== State.New || c.introducedAt).sort((a, b) => a.due - b.due);
  const waiting = all.filter((c) => c.state === State.New && !c.introducedAt);
  const room = Math.max(0, getSettings().newPerDay - (await introducedToday(now)));
  const fresh = waiting.slice(0, room);
  const rows = [...started, ...fresh].slice(0, limit);
  const words = await db.words.bulkGet(rows.map((r) => r.wordId));
  return rows.map((card, i) => ({ card, word: words[i]! })).filter((x) => x.word);
}

export async function dueCount(now = new Date()): Promise<number> {
  return (await dueQueue(now)).length;
}

/** Javobni baholash va keyingi takrorlash vaqtini hisoblash. */
export async function grade(wordId: string, correct: boolean, type: ExerciseType, easy = false, now = new Date()): Promise<CardRow> {
  const row = await db.cards.get(wordId);
  const base = row ? toCard(row) : createEmptyCard(now);
  const rating = correct ? (easy ? Rating.Easy : Rating.Good) : Rating.Again;
  const { card } = scheduler.next(base, now, rating);
  const firstIntro = !row?.introducedAt;
  const next = fromCard(wordId, card, row?.introducedAt ?? now.getTime());
  await db.cards.put(next);
  await db.reviews.add({ wordId, at: now.getTime(), rating, type, correct });
  await bumpDay({ reviews: 1, newWords: firstIntro ? 1 : 0 }, now);
  const status = card.state === State.Review && card.stability >= KNOWN_STABILITY ? 'known' : 'learning';
  await db.words.update(wordId, { status });
  return next;
}

/** Mashq turini tanlash: so‘z qanchalik mustahkam esda bo‘lsa, mashq shunchalik qiyinlashadi. */
export function pickExercise(card: CardRow, word: Word, mode: 'voice' | 'silent', rnd = Math.random): ExerciseType {
  const pick = (xs: ExerciseType[]) => xs[Math.floor(rnd() * xs.length)];
  let t: ExerciseType;
  if (card.state === State.New || card.stability < 2) t = rnd() < 0.7 ? 'recognize' : 'listen';
  else if (card.stability < 7) t = pick(['recall', 'cloze', 'listen']);
  else t = mode === 'voice' ? pick(['speak', 'recall', 'cloze']) : pick(['recall', 'cloze', 'listen']);
  if (t === 'cloze' && !clozeForm(word)) t = 'recall';
  // Ovozsiz rejimda tinglash va gapirish mashqlari o‘rniga yozma mashqlar
  if (mode === 'silent' && t === 'listen') t = card.state === State.New || card.stability < 2 ? 'recognize' : 'recall';
  if (mode === 'silent' && t === 'speak') t = 'recall';
  return t;
}

/** Misol gapda so‘z qaysi shaklda kelgan ("live" → "lives"). Topilmasa — null. */
export function clozeForm(word: Word): string | null {
  if (!word.ex) return null;
  const first = word.en.split(' ')[0];
  if (word.en.includes(' ')) {
    const m = word.ex.match(new RegExp(`\\b${escapeRe(word.en)}\\b`, 'i'));
    return m ? m[0] : null;
  }
  const m = word.ex.match(new RegExp(`\\b${escapeRe(first)}[a-z]*`, 'i'));
  if (!m) return null;
  // juda uzun qo‘shimcha bo‘lsa (boshqa so‘z bo‘lishi mumkin), ishlatmaymiz
  return m[0].length - first.length <= 3 ? m[0] : null;
}

export function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function wordStats(): Promise<{ known: number; learning: number; total: number }> {
  const [known, learning, total] = await Promise.all([
    db.words.where('status').equals('known').count(),
    db.words.where('status').equals('learning').count(),
    db.words.count(),
  ]);
  return { known, learning, total };
}

export { dayKey };
