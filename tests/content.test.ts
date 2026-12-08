// Darslar, matnlar va daraja testi mazmunini qat’iy tekshirish.
import { describe, expect, it } from 'vitest';
import { CORE } from '../src/content/core';
import { LESSONS } from '../src/content/lessons';
import { BANDS, GRAMMAR, LISTEN, VOCAB } from '../src/content/placement';
import { BUILTIN_TEXTS, TEXT_GLOSSARY } from '../src/content/texts';
import { ALPHABET, SILENT_LETTERS, SOUND_GROUPS } from '../src/content/phonics';
import { offlineLookup } from '../src/lib/dict';
import { tokenize } from '../src/lib/text';

const words = (s: string) => tokenize(s).filter((t) => t.kind === 'word').map((t) => t.text);

/** O‘zbekcha matnda o‘/g‘ faqat ‘ (U+2018) bilan, tutuq belgisi faqat ’ (U+2019) bilan yozilishi kerak. */
function badUzbek(s0: string): string | null {
  const s = s0.replace(/\bo[’']clock\b/gi, ''); // o‘zbekcha izoh ichidagi inglizcha so‘z
  if (/[oOgG][’'`ʻʼ]/.test(s)) return 'o‘/g‘ noto‘g‘ri belgi bilan';
  if (/\p{L}['`ʼ]\p{L}/u.test(s)) return 'tutuq belgisi noto‘g‘ri';
  return null;
}

function uzStrings(): [string, string][] {
  const out: [string, string][] = [];
  for (const l of LESSONS) {
    out.push([`${l.id} title`, l.title]);
    for (const w of l.words) for (const f of [w.uz, w.posUz, w.forms, w.exUz, w.ff, w.tip] as (string | undefined)[]) if (f) out.push([`${l.id} ${w.id}`, f]);
    out.push([`${l.id} grammar`, l.grammar.intro], [`${l.id} compare`, l.grammar.compare ?? '']);
    for (const [en, uz] of l.grammar.table ?? []) { void en; out.push([`${l.id} table`, uz]); }
    for (const e of l.grammar.exercises) {
      out.push([`${l.id} ex`, e.explain]);
      if (e.type === 'order') out.push([`${l.id} order`, e.uz]);
      if (e.type === 'fill' && e.hint) out.push([`${l.id} hint`, e.hint]);
    }
    out.push([`${l.id} text.uz`, l.text.uz]);
    for (const q of [...l.text.questions, ...l.quiz]) out.push([`${l.id} q`, q.q], ...q.options.map((o) => [`${l.id} opt`, o] as [string, string]));
    for (const s of l.speak) out.push([`${l.id} speak`, s.uz]);
    out.push([`${l.id} write`, l.write.prompt]);
  }
  for (const w of Object.values(CORE)) out.push([`core ${w.id}`, w.uz]);
  for (const v of VOCAB) for (const o of v.options) out.push([`vocab ${v.en}`, o]);
  for (const g of GRAMMAR) out.push([`grammar ${g.q}`, g.uz]);
  for (const x of LISTEN) for (const o of x.options) out.push([`listen ${x.en}`, o]);
  for (const t of BUILTIN_TEXTS) out.push([`text ${t.id}`, t.uz], [`topic ${t.id}`, t.topic]);
  for (const g of TEXT_GLOSSARY) out.push([`glossary ${g[0]}`, g[1]], [`glossary pos ${g[0]}`, g[4]]);
  for (const a of ALPHABET) out.push([`abc ${a.l}`, a.exUz]);
  for (const g of SOUND_GROUPS) { out.push([`sound ${g.id}`, g.tip], [`sound ${g.id}`, g.title]); for (const p of g.pairs) out.push([`pair ${p.a}`, p.aUz], [`pair ${p.b}`, p.bUz]); }
  for (const x of SILENT_LETTERS) out.push([`silent ${x.w}`, x.uz], [`silent ${x.w}`, x.note]);
  return out;
}

describe('darslar', () => {
  it('har bir darsda 10 ta noyob so‘z va to‘liq kartochka bor', () => {
    for (const l of LESSONS) {
      expect(l.words, l.id).toHaveLength(10);
      expect(new Set(l.words.map((w) => w.id)).size, l.id).toBe(10);
      for (const w of l.words) {
        expect(w.uz && w.ipa && w.read && w.ex && w.exUz, `${l.id}/${w.id}`).toBeTruthy();
        expect(w.ipa!.startsWith('/') && w.ipa!.endsWith('/'), `${w.id} IPA`).toBe(true);
        // misolda so‘zning o‘zi (yoki shakli) bo‘lishi kerak
        const first = w.en.split(' ')[0].toLowerCase();
        expect(w.ex!.toLowerCase().includes(first.slice(0, Math.max(3, first.length - 2))), `${w.id} misolda yo‘q`).toBe(true);
      }
    }
  });

  it('darslar orasida so‘zlar takrorlanmaydi', () => {
    const all = LESSONS.flatMap((l) => l.words.map((w) => w.id));
    expect(new Set(all).size).toBe(all.length);
  });

  it('mashqlar to‘g‘ri tuzilgan', () => {
    for (const l of LESSONS) {
      for (const e of l.grammar.exercises) {
        if (e.type === 'choice') expect(e.answer < e.options.length && e.answer >= 0, `${l.id} ${e.q}`).toBe(true);
        if (e.type === 'fill') {
          expect(e.q.includes('___'), e.q).toBe(true);
          expect(e.answer.length).toBeGreaterThan(0);
        }
        if (e.type === 'order') expect([...e.words].sort().join(' '), e.answer).toBe(e.answer.split(' ').sort().join(' '));
      }
      for (const q of [...l.text.questions, ...l.quiz]) expect(q.answer >= 0 && q.answer < q.options.length, q.q).toBe(true);
      expect(l.speak.length).toBeGreaterThanOrEqual(3);
      expect(l.grammar.exercises.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('to‘g‘ri javoblar har doim birinchi variantda emas (taxmin qilib bo‘lmaydi)', () => {
    const answers = LESSONS.flatMap((l) => [...l.text.questions, ...l.quiz].map((q) => q.answer));
    const first = answers.filter((a) => a === 0).length;
    expect(first / answers.length).toBeLessThan(0.6);
  });
});

describe('internetsiz lug‘at', () => {
  it('tayyor matnlar va dars matnlaridagi har bir so‘z ochiladi', () => {
    const missing = new Set<string>();
    for (const t of BUILTIN_TEXTS) for (const w of words(t.body)) if (!offlineLookup(w)) missing.add(w);
    for (const l of LESSONS) for (const w of words(l.text.en)) if (!offlineLookup(w)) missing.add(w);
    expect([...missing].sort()).toEqual([]);
  });

  it('kontekstdagi shakl to‘g‘ri tanlanadi', () => {
    expect(offlineLookup('waters')?.uz).toContain('sug‘or');
    expect(offlineLookup('families')?.id).toBe('family');
    expect(offlineLookup('Works')?.id).toBe('work');
    expect(offlineLookup('children')?.id).toBe('child');
  });
});

describe('daraja testi', () => {
  it('har bir bosqichda 8 so‘z, 4 grammatika, 2 tinglash savoli', () => {
    for (const b of BANDS) {
      expect(VOCAB.filter((v) => v.band === b)).toHaveLength(8);
      expect(GRAMMAR.filter((v) => v.band === b)).toHaveLength(4);
      expect(LISTEN.filter((v) => v.band === b).length).toBeGreaterThanOrEqual(2);
    }
  });

  it('javob indekslari to‘g‘ri va javoblar turli o‘rinlarda', () => {
    for (const x of [...VOCAB, ...GRAMMAR, ...LISTEN]) expect(x.answer >= 0 && x.answer < x.options.length).toBe(true);
    const pos = [0, 1, 2].map((i) => VOCAB.filter((v) => v.answer === i).length);
    expect(Math.min(...pos)).toBeGreaterThanOrEqual(8);
  });
});

describe('o‘zbek imlosi', () => {
  it('o‘ g‘ va tutuq belgisi to‘g‘ri belgilar bilan yozilgan', () => {
    const bad = uzStrings().map(([where, s]) => [where, s, badUzbek(s)]).filter((x) => x[2]);
    expect(bad).toEqual([]);
  });
});

describe('AI sifat testi andozalari', async () => {
  const { AI_CASES, looksUzbekLatin } = await import('../src/content/aiTest');
  // Har bir xato uchun to‘g‘ri tuzatilgan namunaviy javob
  const fixes = [
    'I am a student.', 'He goes to work every day.', 'She has two children.', 'I work in a factory.', 'Yesterday I went to the market.',
    'I like coffee very much.', 'My brother is taller than me.', 'I agree with you.', 'He doesn’t like fish.', 'I have lived in Seoul since 2019.',
    'Where do you work?', 'I am 35 years old.', 'Please give me information.', 'I didn’t go there.', 'She is a teacher.',
    'I am interested in English.', 'We were at home.', 'I can speak English.', 'Tomorrow I will go to Busan.', 'He is better now.',
    'I listen to music every day.', 'We are seven people in my family.', 'I got married in 2015.', 'She told me that she was busy.', 'How many people work there?',
    'I go home after work.', 'It depends on the weather.', 'I want you to help me.', 'Every day I study English.', 'There is a store near my house where I buy bread.',
    'My surname is Karimov.', 'I am bored today.', 'Can you explain this word to me?', 'I really want to learn English.',
  ];
  it('har bir andoza to‘g‘ri javobga mos, xato matnga esa mos emas', () => {
    expect(fixes).toHaveLength(AI_CASES.length);
    AI_CASES.forEach((c, i) => {
      expect(c.expect.test(fixes[i]), `${c.text} → ${fixes[i]}`).toBe(true);
      expect(c.expect.test(c.text), `xato matn o‘tib ketdi: ${c.text}`).toBe(false);
    });
  });
  it('o‘zbekcha izohni aniqlash', () => {
    expect(looksUzbekLatin('«have» emas, «has» ishlatiladi, chunki ega — u.')).toBe(true);
    expect(looksUzbekLatin('Use has with he/she/it.')).toBe(false);
    expect(looksUzbekLatin('Используйте has')).toBe(false);
  });
});
