// AI bilan bajariladigan ishlar: so‘z ma’nosi, matn yozish, yozuvni tekshirish, rasmdan matn, tarjima.
import { db } from '../lib/db';
import { getSettings } from '../lib/settings';
import type { Level, Word } from '../lib/types';
import { ask, askJson } from './router';

/** O‘zbek lotin yozuvini to‘g‘rilash: o' → o‘, g' → g‘, tutuq belgisi → ’ */
export function uzFix(s: string): string {
  return (s ?? '')
    .replace(/([oOgG])['`ʻʼ’]/g, '$1‘')
    .replace(/(\p{L})['`ʼʻ](\p{L})/gu, '$1’$2')
    .trim();
}

const str = (x: unknown) => (typeof x === 'string' ? x.trim() : '');

async function cached<T>(key: string, maxAgeDays: number, make: () => Promise<T>): Promise<T> {
  const hit = await db.cache.get(key);
  if (hit && Date.now() - hit.at < maxAgeDays * 864e5) return hit.value as T;
  const value = await make();
  await db.cache.put({ key, value, at: Date.now() });
  return value;
}

function hash(s: string): string {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
}

// ---------------- So‘z ma’nosi (kontekstda) ----------------
/** AI uchun daraja: "A0" (noldan) — amalda A1 darajasidagi sodda til. */
function aiLevel(level: Level): Exclude<Level, 'A0'> {
  return level === 'A0' ? 'A1' : level;
}

export async function lookupWord(word: string, sentence: string, levelIn: Level = getSettings().level): Promise<Word> {
  const level = aiLevel(levelIn);
  const key = `lookup:${word.toLowerCase()}:${hash(sentence.toLowerCase())}`;
  return cached(key, 180, async () => {
    const { data } = await askJson<Word>({
      system: `You are a precise English–Uzbek learner's dictionary for Uzbek-speaking adults learning American English (level ${level}). Reply ONLY with one JSON object. All Uzbek text must be in correct Uzbek Latin script (use o‘ and g‘).`,
      user: `Word: "${word}"
Sentence: "${sentence}"
Return JSON with these keys:
- lemma: dictionary form in English (lowercase unless a proper noun)
- uz: short Uzbek meaning in THIS sentence's sense (1–4 words)
- pos: English part of speech (noun, verb, adjective, adverb, pronoun, preposition, conjunction, determiner, phrase)
- posUz: in Uzbek (ot, fe’l, sifat, ravish, olmosh, ko‘makchi, bog‘lovchi, aniqlovchi, ibora)
- ipa: US IPA in slashes
- read: approximate pronunciation written with Uzbek Latin letters, stressed syllable in CAPITALS, syllables joined with hyphens (example: family → "FE-mi-li")
- forms: important forms in Uzbek wording (example: "Ko‘plik: families" or "O‘tgan zamon: went, gone"), or ""
- ex: one new, simple example sentence at level ${level} using the word
- exUz: Uzbek translation of ex
- ff: if this word is a "false friend" for Uzbek or Russian speakers (like magazine vs magazin, family vs familiya), one short Uzbek warning sentence; otherwise ""`,
      maxTokens: 700,
      temperature: 0.2,
    }, (x) => {
      const o = x as Record<string, unknown>;
      if (!o || !str(o.uz) || !str(o.lemma)) return null;
      const lemma = str(o.lemma);
      return {
        id: lemma.toLowerCase(),
        en: lemma,
        uz: uzFix(str(o.uz)),
        pos: str(o.pos),
        posUz: uzFix(str(o.posUz)),
        ipa: str(o.ipa),
        read: uzFix(str(o.read)),
        forms: uzFix(str(o.forms)),
        ex: str(o.ex),
        exUz: uzFix(str(o.exUz)),
        ff: uzFix(str(o.ff)),
        level,
        source: 'ai',
      };
    });
    return data;
  });
}

// ---------------- Darajaga mos matn yozish ----------------
export interface GeneratedText { title: string; text: string; newWords: string[] }

export async function generateText(opts: { level: Level; topic: string; known: string[]; minWords: number; maxWords: number }): Promise<GeneratedText> {
  opts = { ...opts, level: aiLevel(opts.level) };
  const { data } = await askJson<GeneratedText>({
    system: 'You write graded reading texts for Uzbek-speaking adults learning American English. Keep the language natural, warm and simple. Reply ONLY with JSON.',
    user: `Level: ${opts.level}
Topic: ${opts.topic}
Length: ${opts.minWords}–${opts.maxWords} words, 2–4 short paragraphs.
Use mostly very common words. Where natural, reuse some of these words the learner already knows: ${opts.known.slice(0, 60).join(', ') || '(none yet)'}.
Introduce 5–8 useful new words (not more).
Return JSON: { "title": string, "text": string (paragraphs separated by \\n\\n), "newWords": string[] }`,
    maxTokens: 1400,
    temperature: 0.8,
  }, (x) => {
    const o = x as Record<string, unknown>;
    const text = str(o?.text);
    if (!text || text.split(/\s+/).length < 25) return null;
    return { title: str(o.title) || 'Hikoya', text, newWords: Array.isArray(o.newWords) ? (o.newWords as unknown[]).map(String).slice(0, 12) : [] };
  });
  return data;
}

// ---------------- Yozuvni tekshirish ----------------
export interface Correction {
  corrected: string;
  errors: { wrong: string; right: string; explainUz: string; type: string }[];
  praiseUz: string;
  score: number;
}

export async function correctWriting(task: string, text: string, levelIn: Level = getSettings().level): Promise<Correction> {
  const level = aiLevel(levelIn);
  const { data } = await askJson<Correction>({
    system: `You are a kind, encouraging English teacher for Uzbek-speaking adults (level ${level}). Correct only real mistakes with minimal changes, using natural American English. All explanations must be short, simple Uzbek in Latin script (use o‘ and g‘). Reply ONLY with JSON.`,
    user: `Task given to the learner (in Uzbek): "${task}"
Learner wrote:
"""${text}"""
Return JSON:
{ "corrected": full corrected text,
  "errors": [ { "wrong": exact wrong part, "right": fixed part, "explainUz": short Uzbek explanation, "type": "grammar" | "word" | "spelling" | "punctuation" | "style" } ] (at most 5, most important first; [] if there are no mistakes),
  "praiseUz": one short sentence praising something specific,
  "score": 0-100 }`,
    maxTokens: 1200,
    temperature: 0.2,
  }, (x) => {
    const o = x as Record<string, unknown>;
    if (!o || typeof o.corrected !== 'string') return null;
    const errors = Array.isArray(o.errors) ? (o.errors as Record<string, unknown>[]).filter(Boolean).slice(0, 5).map((e) => ({
      wrong: str(e.wrong), right: str(e.right), explainUz: uzFix(str(e.explainUz)), type: str(e.type) || 'grammar',
    })).filter((e) => e.wrong || e.right) : [];
    const score = Math.max(0, Math.min(100, Number(o.score) || (errors.length ? 70 : 100)));
    return { corrected: str(o.corrected), errors, praiseUz: uzFix(str(o.praiseUz)), score };
  });
  return data;
}

// ---------------- Rasmdan matn (faqat Gemini) ----------------
export async function textFromImage(file: Blob): Promise<string> {
  const data = await blobToBase64(file);
  const r = await ask({
    system: 'You extract English text from photos of books, signs and screens.',
    user: 'Return only the English text exactly as printed, keeping paragraph breaks. No commentary. If there is no English text, return an empty string.',
    image: { mime: file.type || 'image/jpeg', data },
    maxTokens: 2000,
    temperature: 0,
  });
  return r.text.trim();
}

export function blobToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onload = () => resolve(String(fr.result).split(',')[1] ?? '');
    fr.onerror = () => reject(fr.error);
    fr.readAsDataURL(file);
  });
}

/** Rasmni kichraytirish (AI ga yuborishdan oldin, trafikni tejash uchun). */
export async function shrinkImage(file: File, max = 1600): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = document.createElement('canvas');
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
    return await new Promise((res) => c.toBlob((b) => res(b ?? file), 'image/jpeg', 0.85));
  } catch {
    return file;
  }
}

// ---------------- Tarjima ----------------
export async function translate(text: string): Promise<string> {
  const key = `tr:${hash(text)}`;
  return cached(key, 365, async () => {
    const { data } = await askJson<{ uz: string }>({
      system: 'You translate English into natural, simple Uzbek (Latin script, use o‘ and g‘). Reply ONLY with JSON.',
      user: `Translate:\n"""${text}"""\nReturn JSON: { "uz": translation }`,
      maxTokens: 1200,
      temperature: 0.2,
    }, (x) => {
      const o = x as Record<string, unknown>;
      return str(o?.uz) ? { uz: uzFix(str(o.uz)) } : null;
    });
    return data.uz;
  });
}
