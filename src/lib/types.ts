// Sayra: asosiy ma'lumot turlari

export type Level = 'A0' | 'A1' | 'A2' | 'B1' | 'B2';
export type WordStatus = 'new' | 'learning' | 'known';

/** Lug‘atdagi bitta so‘z (yoki ibora). */
export interface Word {
  id: string;          // kichik harfli asosiy shakl: "family", "look forward to"
  en: string;          // ko‘rinadigan shakl
  uz: string;          // o‘zbekcha ma’nosi (shu kontekstda)
  pos?: string;        // "noun"
  posUz?: string;      // "ot"
  ipa?: string;        // "/ˈfæməli/"
  read?: string;       // o‘zbek harflarida taxminiy o‘qilishi: "FE-mi-li"
  forms?: string;      // "Ko‘plik: families"
  ex?: string;         // misol (inglizcha)
  exUz?: string;       // misol tarjimasi
  ff?: string;         // "yolg‘on do‘st" ogohlantirishi
  tip?: string;        // talaffuz maslahati (masalan, th tovushi)
  level?: Level;
  source?: 'lesson' | 'reader' | 'placement' | 'ai' | 'core';
  status?: WordStatus;
  addedAt?: number;
}

/** Grammatika mashqi. */
export type Exercise =
  | { type: 'choice'; q: string; options: string[]; answer: number; explain: string }
  | { type: 'fill'; q: string; answer: string[]; hint?: string; explain: string }
  | { type: 'order'; uz: string; words: string[]; answer: string; explain: string };

export interface Question { q: string; options: string[]; answer: number; explain?: string }

export interface Lesson {
  id: string;            // "a1-01"
  n: number;
  level: Level;
  title: string;         // o‘zbekcha
  titleEn: string;
  words: Word[];         // 10 ta yangi so‘z (to‘liq kartochka bilan)
  grammar: {
    title: string;
    intro: string;                 // asosiy tushuntirish (o‘zbekcha)
    table?: [string, string][];    // inglizcha — o‘zbekcha
    compare?: string;              // o‘zbek tili bilan farqi
    mistakes?: [string, string][]; // o‘zbeklarga xos xatolar: [xato, to‘g‘ri]
    exercises: Exercise[];
  };
  text: { title: string; en: string; uz: string; questions: Question[] };
  speak: { en: string; uz: string }[];
  write: { prompt: string; model: string; hint?: string };
  quiz: Question[];
}

export interface PlannedLesson { n: number; level: Level; title: string; grammar: string }

export interface ReaderText {
  id?: number;
  title: string;
  body: string;
  level?: Level;
  source: 'builtin' | 'paste' | 'photo' | 'ai';
  createdAt: number;
  builtinId?: string;
}

export interface Mistake {
  id?: number;
  kind: 'word' | 'grammar' | 'writing' | 'speaking';
  key: string;           // takrorlanmaslik uchun kalit
  prompt: string;        // savol yoki kontekst
  wrong: string;
  right: string;
  explain?: string;
  count: number;
  okCount?: number;      // mashqda ketma-ket to‘g‘ri javoblar (2 ta bo‘lsa — xato yopiladi)
  at: number;
  resolved?: boolean;
}

export interface DayStat { date: string; seconds: number; lessons: number; reviews: number; newWords: number }

export type ExerciseType = 'recognize' | 'listen' | 'recall' | 'cloze' | 'speak';

export interface CardRow {
  wordId: string;
  due: number;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  learning_steps: number;
  reps: number;
  lapses: number;
  state: number;
  last_review?: number;
  introducedAt?: number;
}
