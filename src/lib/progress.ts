// Darslar bo‘yicha yutuqlar va bugungi reja.
import { LESSONS } from '../content/lessons';
import { bumpDay, db, type LessonProgress } from './db';
import type { Lesson, Level } from './types';

export interface SectionDef { id: 'words' | 'grammar' | 'reading' | 'listening' | 'speaking' | 'writing' | 'quiz'; title: string; mins: number; voice?: boolean }

/** Har bir darsning 7 bo‘limi (to‘rt yo‘nalish: kiritish, chiqarish, til qurilishi, ravonlik). */
export const SECTIONS: SectionDef[] = [
  { id: 'words', title: 'Yangi so‘zlar', mins: 6 },
  { id: 'grammar', title: 'Grammatika', mins: 6 },
  { id: 'reading', title: 'O‘qish', mins: 5 },
  { id: 'listening', title: 'Tinglash', mins: 3, voice: true },
  { id: 'speaking', title: 'Gapirish', mins: 4, voice: true },
  { id: 'writing', title: 'Yozish', mins: 4 },
  { id: 'quiz', title: 'Yakuniy test', mins: 2 },
];

export async function getProgress(lessonId: string): Promise<LessonProgress> {
  return (await db.progress.get(lessonId)) ?? { lessonId, done: false, sections: [] };
}

export async function markSection(lessonId: string, idx: number): Promise<LessonProgress> {
  const p = await getProgress(lessonId);
  if (!p.sections.includes(idx)) p.sections = [...p.sections, idx].sort((a, b) => a - b);
  await db.progress.put(p);
  return p;
}

/** Dars tugagan hisoblanadi: ovozsiz bo‘limlarning hammasi bajarilgan bo‘lsa (ovozli bo‘limlar — qo‘shimcha). */
export function isComplete(p: LessonProgress): boolean {
  return SECTIONS.every((s, i) => s.voice || p.sections.includes(i));
}

export async function completeLesson(lessonId: string): Promise<boolean> {
  const p = await getProgress(lessonId);
  if (p.done) return false;
  p.done = true;
  p.completedAt = Date.now();
  await db.progress.put(p);
  await bumpDay({ lessons: 1 });
  return true;
}

export async function doneLessonIds(): Promise<Set<string>> {
  const all = await db.progress.toArray();
  return new Set(all.filter((p) => p.done).map((p) => p.lessonId));
}

export async function nextLesson(): Promise<Lesson | null> {
  const done = await doneLessonIds();
  return LESSONS.find((l) => !done.has(l.id)) ?? null;
}

/**
 * Bugungi reja: tanlangan daqiqalarga sig‘adigan, hali bajarilmagan bo‘limlar.
 * Kamida bitta bo‘lim har doim bo‘ladi. Ovozsiz rejimda ovozli bo‘limlar keyinga qoldiriladi.
 */
export function planSections(p: LessonProgress, minutes: number, mode: 'voice' | 'silent'): number[] {
  const todo = SECTIONS.map((s, i) => ({ s, i })).filter(({ s, i }) => !p.sections.includes(i) && (mode === 'voice' || !s.voice));
  if (!todo.length) return [];
  const plan: number[] = [];
  let used = 0;
  for (const { s, i } of todo) {
    if (plan.length && used + s.mins > minutes + 2) break;
    plan.push(i);
    used += s.mins;
  }
  return plan;
}

export function planMinutes(idx: number[]): number {
  return idx.reduce((a, i) => a + SECTIONS[i].mins, 0);
}

// ---------------- Daraja va so‘z boyligi ----------------
export const NEXT_LEVEL: Record<Level, Level | 'C1'> = { A0: 'A1', A1: 'A2', A2: 'B1', B1: 'B2', B2: 'C1' };
/** Taxminiy so‘z boyligi chegaralari (CEFR bo‘yicha keng tarqalgan baholar). */
export const LEVEL_WORDS: Record<string, number> = { A1: 500, A2: 1000, B1: 2000, B2: 4000, C1: 8000 };

/** Keyingi darajagacha so‘z boyligi bo‘yicha taxminiy yo‘l (foizda, 99 dan oshmaydi). */
export function levelProgress(level: Level, knownWords: number): { next: string; pct: number } {
  const next = NEXT_LEVEL[level];
  const pct = Math.max(0, Math.min(99, Math.round((knownWords / LEVEL_WORDS[next]) * 100)));
  return { next, pct };
}
