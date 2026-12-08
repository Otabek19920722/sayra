// So‘z ma’nosini topish: avval telefondagi lug‘at (internetsiz), keyin AI.
import { CORE } from '../content/core';
import { LESSONS } from '../content/lessons';
import { TEXT_GLOSSARY } from '../content/texts';
import { db } from './db';
import { lemmaCandidates, norm } from './text';
import type { Word } from './types';

const LESSON_WORDS: Record<string, Word> = {};
for (const l of LESSONS) for (const w of l.words) LESSON_WORDS[w.id] = { ...w, source: 'lesson', level: l.level };

const GLOSSARY: Record<string, Word> = {};
for (const [en, uz, ipa, read, posUz] of TEXT_GLOSSARY) {
  if (!GLOSSARY[en]) GLOSSARY[en] = { id: en, en, uz, ipa, read, posUz, source: 'core', level: 'A1' };
}

/** Shu so‘zning kalitlari: aynan shakli, keyin asosiy shakl nomzodlari. */
export function keysFor(token: string): string[] {
  return lemmaCandidates(token);
}

function offlineExact(k: string): Word | undefined {
  return LESSON_WORDS[k] ?? GLOSSARY[k] ?? CORE[k];
}

/** Internetsiz lug‘atdan qidirish. Aynan shakl (masalan, "waters" = sug‘oradi) asosiy shakldan oldin tekshiriladi. */
export function offlineLookup(token: string): Word | undefined {
  for (const k of keysFor(token)) {
    const hit = offlineExact(k);
    if (hit) return hit;
  }
  return undefined;
}

/**
 * So‘zni topish tartibi: har bir nomzod (avval aynan shakl) uchun — avval foydalanuvchi lug‘ati, keyin internetsiz lug‘at.
 * Shunda "waters" (sug‘oradi) foydalanuvchi bilgan "water" (suv) bilan adashtirilmaydi.
 */
export async function resolveWord(token: string): Promise<{ word?: Word; saved?: Word }> {
  const keys = keysFor(token);
  const rows = await db.words.bulkGet(keys);
  for (let i = 0; i < keys.length; i++) {
    const saved = rows[i];
    if (saved?.uz) return { word: saved, saved };
    const off = offlineExact(keys[i]);
    if (off) return { word: { ...off, status: saved?.status }, saved };
  }
  return { saved: rows.find(Boolean) };
}

export function isOfflineKnown(token: string): boolean {
  return !!offlineLookup(norm(token));
}

export function lessonWord(id: string): Word | undefined {
  return LESSON_WORDS[id];
}
