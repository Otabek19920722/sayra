// Telefon xotirasi (IndexedDB) — barcha ma’lumot shu yerda, internetsiz ishlaydi.
import Dexie, { type Table } from 'dexie';
import type { CardRow, DayStat, Mistake, ReaderText, Word } from './types';

export interface ReviewLog { id?: number; wordId: string; at: number; rating: number; type: string; correct: boolean }
export interface LessonProgress { lessonId: string; done: boolean; sections: number[]; completedAt?: number }
export interface CacheRow { key: string; value: unknown; at: number }
export interface KV { k: string; v: unknown }

export class SayraDB extends Dexie {
  words!: Table<Word, string>;
  cards!: Table<CardRow, string>;
  reviews!: Table<ReviewLog, number>;
  progress!: Table<LessonProgress, string>;
  mistakes!: Table<Mistake, number>;
  texts!: Table<ReaderText, number>;
  cache!: Table<CacheRow, string>;
  days!: Table<DayStat, string>;
  kv!: Table<KV, string>;

  constructor(name = 'sayra') {
    super(name);
    this.version(1).stores({
      words: '&id, status, level, addedAt',
      cards: '&wordId, due, state, introducedAt',
      reviews: '++id, wordId, at',
      progress: '&lessonId',
      mistakes: '++id, &key, kind, at, resolved',
      texts: '++id, createdAt, builtinId',
      cache: '&key, at',
      days: '&date',
      kv: '&k',
    });
  }
}

export let db = new SayraDB();

/** Faqat testlar uchun: boshqa nomdagi toza baza. */
export function useTestDb(name: string) {
  db = new SayraDB(name);
  return db;
}

/** Mahalliy sana kaliti: "2026-12-08" (UTC emas — telefon vaqti bo‘yicha). */
export function dayKey(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export async function bumpDay(patch: Partial<Omit<DayStat, 'date'>>, d = new Date()) {
  const date = dayKey(d);
  await db.transaction('rw', db.days, async () => {
    const cur = (await db.days.get(date)) ?? { date, seconds: 0, lessons: 0, reviews: 0, newWords: 0 };
    await db.days.put({
      date,
      seconds: cur.seconds + (patch.seconds ?? 0),
      lessons: cur.lessons + (patch.lessons ?? 0),
      reviews: cur.reviews + (patch.reviews ?? 0),
      newWords: cur.newWords + (patch.newWords ?? 0),
    });
  });
}

/** Ketma-ket kunlar (streak): bugun yoki kecha bilan tugaydigan uzluksiz faol kunlar soni. */
export async function streak(today = new Date()): Promise<number> {
  const all = await db.days.toArray();
  const active = new Set(all.filter((x) => x.seconds >= 60 || x.lessons > 0 || x.reviews >= 5).map((x) => x.date));
  let count = 0;
  const d = new Date(today);
  if (!active.has(dayKey(d))) d.setDate(d.getDate() - 1); // bugun hali o‘qilmagan bo‘lsa, kechadan sanaymiz
  while (active.has(dayKey(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}

export async function addMistake(m: Omit<Mistake, 'id' | 'count' | 'at'>) {
  await db.transaction('rw', db.mistakes, async () => {
    const old = await db.mistakes.where('key').equals(m.key).first();
    if (old) await db.mistakes.update(old.id!, { count: old.count + 1, at: Date.now(), wrong: m.wrong, resolved: false, okCount: 0 });
    else await db.mistakes.add({ ...m, count: 1, at: Date.now(), resolved: false });
  });
}
