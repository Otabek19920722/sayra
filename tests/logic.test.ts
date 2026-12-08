// Matn, talaffuz bahosi, daraja testi, dars rejasi, zaxira va imlo tuzatish.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { uzFix } from '../src/ai/tasks';
import { BANDS, emptyAnswers, levelFrom, shouldContinue } from '../src/content/placement';
import { exportAll, importAll, validateBackup } from '../src/lib/backup';
import { db, useTestDb } from '../src/lib/db';
import { isComplete, levelProgress, planMinutes, planSections, SECTIONS } from '../src/lib/progress';
import { getSettings, loadSettings, setSettings } from '../src/lib/settings';
import { learnWord } from '../src/lib/srs';
import { checkAnswer, compareSpeech, lemmaCandidates, sentences, tokenize } from '../src/lib/text';

describe('talaffuz bahosi (compareSpeech)', () => {
  it('aniq aytilsa 100%', () => {
    expect(compareSpeech('Nice to meet you.', 'nice to meet you').score).toBe(100);
  });
  it('qisqartmalar teng hisoblanadi: I am = I’m', () => {
    expect(compareSpeech('I am a student.', "I'm a student").score).toBe(100);
    expect(compareSpeech("I'm from Uzbekistan.", 'I am from Uzbekistan').score).toBe(100);
    expect(compareSpeech('She does not work.', "she doesn't work").score).toBe(100);
  });
  it('sonlar raqam bilan aytilsa ham to‘g‘ri', () => {
    expect(compareSpeech('My son is ten.', 'my son is 10').score).toBe(100);
    expect(compareSpeech('I wake up at 6.', 'I wake up at six').score).toBe(100);
  });
  it('tushib qolgan so‘z belgilanadi', () => {
    const r = compareSpeech('I live in Seoul.', 'I in Seoul');
    expect(r.score).toBe(75);
    expect(r.words.find((w) => w.w === 'live')?.ok).toBe(false);
  });
  it('ortiqcha so‘z bahoni tushirmaydi, tartib muhim', () => {
    expect(compareSpeech('thank you', 'oh thank you so much').score).toBe(100);
    expect(compareSpeech('one two three', 'three two one').score).toBeLessThan(50);
  });
  it('bo‘sh gap — 0%', () => {
    expect(compareSpeech('hello', '').score).toBe(0);
  });
});

describe('javobni tekshirish', () => {
  it('katta-kichik harf va tinish belgilari muhim emas', () => {
    expect(checkAnswer(' Thank you! ', ['thank you'])).toBe('right');
    expect(checkAnswer('Lives', ['lives'])).toBe('right');
  });
  it('uzun so‘zda bitta harf xatosi — "deyarli"', () => {
    expect(checkAnswer('neighbur', ['neighbor'])).toBe('almost');
    expect(checkAnswer('hte', ['the'])).toBe('wrong');
    expect(checkAnswer('', ['the'])).toBe('wrong');
  });
  it('egri apostrof to‘g‘risi bilan teng', () => {
    expect(checkAnswer('don’t', ["don't"])).toBe('right');
  });
});

describe('matnni bo‘lish', () => {
  it('Mrs. va Mr. da gap tugamaydi', () => {
    expect(sentences('Her name is Mrs. Kim. She is old.')).toEqual(['Her name is Mrs. Kim.', 'She is old.']);
    expect(sentences('It costs 3.5 dollars. OK!')).toEqual(['It costs 3.5 dollars.', 'OK!']);
  });
  it('so‘zlar va apostroflar', () => {
    const w = tokenize("I'm at six o’clock.").filter((t) => t.kind === 'word').map((t) => t.key);
    expect(w).toEqual(["i'm", 'at', 'six', "o'clock"]);
  });
  it('asosiy shakl nomzodlari', () => {
    expect(lemmaCandidates('families')).toContain('family');
    expect(lemmaCandidates('stopped')).toContain('stop');
    expect(lemmaCandidates('making')).toContain('make');
    expect(lemmaCandidates('went')).toContain('go');
    expect(lemmaCandidates("Tom's")).toContain('tom');
  });
});

describe('o‘zbek imlosini tuzatish (uzFix)', () => {
  it("o' g' → o‘ g‘, tutuq → ’", () => {
    expect(uzFix("O'zbekiston bog'i")).toBe('O‘zbekiston bog‘i');
    expect(uzFix('maʼno taʻlim')).toBe('ma’no ta’lim');
    expect(uzFix("fe'l")).toBe('fe’l');
    expect(uzFix('  so`z ')).toBe('so‘z');
  });
});

describe('daraja testi baholash', () => {
  const fill = (scores: Record<string, [number, number, number]>) => {
    const a = emptyAnswers();
    for (const b of BANDS) {
      const s = scores[b];
      if (!s) continue;
      a[b].vocab = [s[0], 8];
      a[b].grammar = [s[1], 4];
      a[b].listen = [s[2], 2];
    }
    return a;
  };
  it('hammasi to‘g‘ri — B2', () => {
    expect(levelFrom(fill({ A1: [8, 4, 2], A2: [8, 4, 2], B1: [8, 4, 2], B2: [8, 4, 2] })).level).toBe('B2');
  });
  it('hech narsa bilmasa — A0', () => {
    expect(levelFrom(fill({ A1: [1, 0, 0] })).level).toBe('A0');
  });
  it('A1 yaxshi, A2 zaif — A1', () => {
    expect(levelFrom(fill({ A1: [7, 3, 2], A2: [3, 1, 0] })).level).toBe('A1');
  });
  it('bosqichlar ketma-ket bo‘lishi shart (A2 o‘tilmasa B1 hisobga olinmaydi)', () => {
    expect(levelFrom(fill({ A1: [8, 4, 2], A2: [2, 1, 0], B1: [8, 4, 2] })).level).toBe('A1');
  });
  it('tinglash berilmasa — qolgan qismlar bo‘yicha', () => {
    const a = emptyAnswers();
    a.A1.vocab = [7, 8];
    a.A1.grammar = [3, 4];
    expect(levelFrom(a).level).toBe('A1');
  });
  it('so‘zlarning yarmidan kami topilsa, keyingi bosqich ko‘rsatilmaydi', () => {
    expect(shouldContinue({ vocab: [3, 8], grammar: [0, 0], listen: [0, 0] })).toBe(false);
    expect(shouldContinue({ vocab: [4, 8], grammar: [0, 0], listen: [0, 0] })).toBe(true);
  });
});

describe('dars rejasi', () => {
  const empty = { lessonId: 'x', done: false, sections: [] as number[] };
  it('10 daqiqa — 1–2 bo‘lim, 30 daqiqa — hammasi', () => {
    const p10 = planSections(empty, 10, 'voice');
    expect(p10.length).toBeGreaterThanOrEqual(1);
    expect(planMinutes(p10)).toBeLessThanOrEqual(12);
    expect(planSections(empty, 30, 'voice')).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(planSections(empty, 45, 'voice')).toHaveLength(7);
  });
  it('ovozsiz rejimda tinglash va gapirish rejaga kirmaydi', () => {
    const p = planSections(empty, 45, 'silent');
    for (const i of p) expect(SECTIONS[i].voice).toBeFalsy();
  });
  it('bajarilgan bo‘limlar qayta rejalashtirilmaydi', () => {
    const p = planSections({ ...empty, sections: [0, 1] }, 10, 'voice');
    expect(p[0]).toBe(2);
  });
  it('ovozli bo‘limlarsiz ham dars tugagan hisoblanadi', () => {
    expect(isComplete({ ...empty, sections: [0, 1, 2, 5, 6] })).toBe(true);
    expect(isComplete({ ...empty, sections: [0, 1, 2, 5] })).toBe(false);
  });
  it('daraja yo‘li foizi', () => {
    expect(levelProgress('A0', 0)).toEqual({ next: 'A1', pct: 0 });
    expect(levelProgress('A1', 250).pct).toBe(25);
    expect(levelProgress('A1', 5000).pct).toBe(99);
  });
});

describe('zaxira nusxa', () => {
  let n = 0;
  beforeEach(async () => {
    useTestDb(`t-backup-${++n}`);
    await db.open();
    await loadSettings();
  });

  it('kalitlarsiz eksport, tiklashda joriy kalitlar saqlanadi', async () => {
    await setSettings({ name: 'Otabek', keys: { gemini: 'SECRET', groq: '', openrouter: '' } });
    await learnWord({ id: 'family', en: 'family', uz: 'oila' }, true);
    const b = await exportAll(false);
    expect(JSON.stringify(b)).not.toContain('SECRET');
    expect(validateBackup(b)).toBe(true);

    await db.words.clear();
    await setSettings({ name: 'Boshqa' });
    await importAll(b);
    expect(await db.words.get('family')).toBeTruthy();
    expect(getSettings().name).toBe('Otabek');
    expect(getSettings().keys.gemini).toBe('SECRET');
  });

  it('kalitlar bilan eksport qilinsa, ular ham tiklanadi', async () => {
    await setSettings({ keys: { gemini: 'K1', groq: 'K2', openrouter: '' } });
    const b = await exportAll(true);
    await setSettings({ keys: { gemini: '', groq: '', openrouter: '' } });
    await importAll(b);
    expect(getSettings().keys.groq).toBe('K2');
  });

  it('boshqa fayl qabul qilinmaydi', async () => {
    expect(validateBackup({ app: 'other' })).toBe(false);
    await expect(importAll({ app: 'x' } as never)).rejects.toThrow();
  });
});

describe('o‘qish matnini bo‘laklash', async () => {
  const { chunks } = await import('../src/components/ReaderText');
  const join = (s: string) => chunks(s).map((c) => c.pre + (c.word ?? '') + c.post + c.gap).join('');
  it('matn o‘zgarmaydi va tinish belgilari so‘zga yopishadi', () => {
    for (const s of ['Hello! My name is Tom.', 'She smiles and says, "Your country is beautiful."', 'Min-jun is at 6:30 here…', '"Hi," he said.', ' Leading space.']) {
      expect(join(s)).toBe(s);
    }
    const c = chunks('in Seoul. My');
    expect(c.find((x) => x.word === 'Seoul')?.post).toBe('.');
    expect(chunks('says, "Your').find((x) => x.word === 'Your')?.pre).toBe('"');
  });
});
