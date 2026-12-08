// Sozlamalar va profil — telefonda saqlanadi, kuzatuvchilarga o‘zgarishni xabar qiladi.
import { db } from './db';
import type { Level } from './types';

export type ProviderId = 'gemini' | 'groq' | 'openrouter';

export interface Settings {
  onboarded: boolean;
  name: string;
  goals: string[];          // 'youtube' | 'daily' | 'work'
  topics: string[];
  minutes: number;          // bugungi dars vaqti (10/20/30/45)
  mode: 'voice' | 'silent';
  newPerDay: number;
  ttsRate: number;          // oddiy tezlik
  slowRate: number;         // "Sekin" tugmasi
  theme: 'auto' | 'light' | 'dark';
  level: Level;
  placementDone: boolean;
  keys: Record<ProviderId, string>;
  aiOrder: ProviderId[];
  geminiModel: string;      // bo‘sh bo‘lsa — avtomatik
}

export const DEFAULTS: Settings = {
  onboarded: false,
  name: '',
  goals: [],
  topics: [],
  minutes: 30,
  mode: 'voice',
  newPerDay: 10,
  ttsRate: 0.95,
  slowRate: 0.7,
  theme: 'auto',
  level: 'A1',
  placementDone: false,
  keys: { gemini: '', groq: '', openrouter: '' },
  aiOrder: ['gemini', 'groq', 'openrouter'],
  geminiModel: '',
};

let current: Settings = structuredClone(DEFAULTS);
const listeners = new Set<(s: Settings) => void>();

export async function loadSettings(): Promise<Settings> {
  const row = await db.kv.get('settings');
  const saved = (row?.v ?? {}) as Partial<Settings>;
  current = { ...structuredClone(DEFAULTS), ...saved, keys: { ...DEFAULTS.keys, ...(saved.keys ?? {}) } };
  applyTheme(current.theme);
  return current;
}

export function getSettings(): Settings {
  return current;
}

export async function setSettings(patch: Partial<Settings>): Promise<Settings> {
  current = { ...current, ...patch, keys: { ...current.keys, ...(patch.keys ?? {}) } };
  await db.kv.put({ k: 'settings', v: current });
  if (patch.theme) applyTheme(patch.theme);
  listeners.forEach((fn) => fn(current));
  return current;
}

export function subscribe(fn: (s: Settings) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function applyTheme(theme: Settings['theme']) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'auto') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
}
