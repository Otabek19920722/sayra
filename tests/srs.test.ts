// Takrorlash tizimi: 1 yillik simulyatsiya va chegaraviy holatlar.
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { State } from 'ts-fsrs';
import { db, useTestDb, streak, bumpDay, dayKey } from '../src/lib/db';
import { setSettings } from '../src/lib/settings';
import { clozeForm, dueQueue, grade, KNOWN_STABILITY, learnWord, markKnown, pickExercise, setSchedulerForTests, wordStats } from '../src/lib/srs';
import type { Word } from '../src/lib/types';

let n = 0;
beforeEach(async () => {
  useTestDb(`t-srs-${++n}`);
  await db.open();
  setSchedulerForTests(false);
  await setSettings({ newPerDay: 10 });
});

const W = (i: number): Word => ({ id: `w${i}`, en: `word${i}`, uz: `so‘z${i}`, ex: `This is word${i} here.`, exUz: '…' });

/** Oddiy tasodifiy sonlar generatori (natija takrorlanuvchan bo‘lishi uchun). */
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

describe('1 yillik simulyatsiya', () => {
  it('kuniga 10 ta yangi so‘z, 90% to‘g‘ri javob: yuklama boshqariladi, so‘zlar yod bo‘ladi', async () => {
    const rnd = rng(42);
    const start = new Date(2026, 0, 1, 9, 0, 0);
    let id = 0;
    let maxDaily = 0;
    const daily: number[] = [];
    for (let day = 0; day < 365; day++) {
      const now = new Date(start.getTime() + day * 864e5);
      // birinchi 200 kun har kuni 10 ta yangi so‘z o‘rganiladi
      if (day < 200) for (let k = 0; k < 10; k++) await learnWord(W(id++), true, now);
      let reviews = 0;
      // kun davomida navbat bo‘shaguncha (o‘rganish bosqichidagi qisqa qadamlar ham)
      for (let pass = 0; pass < 6; pass++) {
        const t = new Date(now.getTime() + pass * 15 * 60e3);
        const q = await dueQueue(t, 1000);
        if (!q.length) break;
        for (const it of q) {
          const ok = rnd() < 0.9;
          await grade(it.word.id, ok, 'recall', false, t);
          reviews++;
        }
      }
      daily.push(reviews);
      maxDaily = Math.max(maxDaily, reviews);
    }
    const st = await wordStats();
    const cards = await db.cards.toArray();
    // sonlar to‘g‘ri (NaN yo‘q), muddatlar mantiqiy
    for (const c of cards) {
      expect(Number.isFinite(c.stability) && Number.isFinite(c.difficulty) && Number.isFinite(c.due)).toBe(true);
      expect(c.difficulty).toBeGreaterThanOrEqual(1);
      expect(c.difficulty).toBeLessThanOrEqual(10);
    }
    // 2000 so‘zdan aksariyati "yod olindi" holatiga yetishi kerak
    expect(st.total).toBe(2000);
    expect(st.known / st.total).toBeGreaterThan(0.6);
    // kunlik takrorlash yuklamasi o‘rtacha odam uchun bajarsa bo‘ladigan darajada
    const avgLast100 = daily.slice(-100).reduce((a, b) => a + b, 0) / 100;
    expect(maxDaily).toBeLessThan(260);
    expect(avgLast100).toBeLessThan(80);
    // eng uzoq oraliq bir necha oy (maksimal 10 yil chegarasi ichida)
    const maxInterval = Math.max(...cards.map((c) => c.scheduled_days));
    console.log(`[1 yil] so‘z: ${st.total}, yod: ${st.known} (${Math.round((st.known / st.total) * 100)}%), kunlik max: ${maxDaily}, oxirgi 100 kun o‘rtacha: ${avgLast100.toFixed(1)}, eng uzun oraliq: ${maxInterval} kun, 1-oy o‘rtacha: ${(daily.slice(0, 30).reduce((a, b) => a + b, 0) / 30).toFixed(1)}`);
    expect(maxInterval).toBeGreaterThan(60);
    expect(maxInterval).toBeLessThanOrEqual(3650);
  }, 120_000);
});

describe('chegaraviy holatlar', () => {
  it('xato javob so‘zni qisqa muddatga qaytaradi va lapses ortadi', async () => {
    const t0 = new Date(2026, 0, 1, 9);
    await learnWord(W(1), true, t0);
    // bir necha marta to‘g‘ri — oraliq uzayadi
    let t = t0;
    for (let i = 0; i < 4; i++) {
      const c = await grade('w1', true, 'recall', false, t);
      t = new Date(c.due + 1000);
    }
    const before = (await db.cards.get('w1'))!;
    expect(before.state).toBe(State.Review);
    const after = await grade('w1', false, 'recall', false, t);
    expect(after.lapses).toBe(before.lapses + 1);
    expect(after.due - t.getTime()).toBeLessThan(864e5); // bir kun ichida qaytadi
    expect((await db.words.get('w1'))!.status).toBe('learning');
  });

  it('o‘qish xonasidan qo‘shilgan so‘zlar kunlik limit bilan navbatga kiradi', async () => {
    const now = new Date(2026, 0, 1, 9);
    for (let i = 0; i < 25; i++) await learnWord(W(i), false, now);
    const q = await dueQueue(now);
    expect(q.length).toBe(10);
    await setSettings({ newPerDay: 5 });
    expect((await dueQueue(now)).length).toBe(5);
  });

  it('darsda bugun 10 ta so‘z o‘rgatilgan bo‘lsa, o‘qish xonasi so‘zlari ertaga qoladi', async () => {
    const now = new Date(2026, 0, 1, 9);
    for (let i = 0; i < 10; i++) await learnWord(W(i), true, now);
    for (let i = 10; i < 20; i++) await learnWord(W(i), false, now);
    const q = await dueQueue(now);
    expect(q.every((x) => Number(x.word.id.slice(1)) < 10)).toBe(true);
    const tomorrow = new Date(2026, 0, 2, 9);
    const q2 = await dueQueue(tomorrow);
    expect(q2.some((x) => Number(x.word.id.slice(1)) >= 10)).toBe(true);
  });

  it('"Bilaman" — so‘z bir necha kunga suriladi va "bilaman" holatida', async () => {
    const now = new Date(2026, 0, 1, 9);
    await markKnown(W(7), now);
    const c = (await db.cards.get('w7'))!;
    expect(c.due - now.getTime()).toBeGreaterThan(2 * 864e5);
    expect((await db.words.get('w7'))!.status).toBe('known');
    expect((await dueQueue(now)).length).toBe(0);
  });

  it('bir so‘z ikki marta qo‘shilsa, kartochka qayta yaratilmaydi', async () => {
    const now = new Date(2026, 0, 1, 9);
    expect(await learnWord(W(1), true, now)).toBe(true);
    await grade('w1', true, 'recognize', false, now);
    expect(await learnWord(W(1), true, now)).toBe(false);
    expect((await db.cards.get('w1'))!.reps).toBe(1);
  });

  it(`barqarorlik ${KNOWN_STABILITY} kundan oshganda so‘z "yod olindi" bo‘ladi`, async () => {
    let t = new Date(2026, 0, 1, 9);
    await learnWord(W(3), true, t);
    for (let i = 0; i < 12; i++) {
      const c = await grade('w3', true, 'recall', false, t);
      t = new Date(c.due + 60e3);
      if (c.stability >= KNOWN_STABILITY && c.state === State.Review) break;
    }
    expect((await db.words.get('w3'))!.status).toBe('known');
  });
});

describe('mashq turi tanlash', () => {
  const card = (stability: number, state = State.Review) => ({ wordId: 'x', due: 0, stability, difficulty: 5, scheduled_days: 1, learning_steps: 0, reps: 3, lapses: 0, state });
  it('ovozsiz rejimda tinglash va gapirish chiqmaydi', () => {
    const w = W(1);
    for (let i = 0; i < 300; i++) {
      const r = rng(i);
      for (const st of [0.5, 3, 30]) {
        const t = pickExercise(card(st), w, 'silent', r);
        expect(['listen', 'speak']).not.toContain(t);
      }
    }
  });
  it('misolda so‘z bo‘lmasa, bo‘sh joy mashqi berilmaydi', () => {
    const w: Word = { id: 'cat', en: 'cat', uz: 'mushuk', ex: 'I like dogs.' };
    for (let i = 0; i < 100; i++) expect(pickExercise(card(5), w, 'voice', rng(i))).not.toBe('cloze');
  });
  it('misoldagi shakl topiladi', () => {
    expect(clozeForm({ id: 'live', en: 'live', uz: '', ex: 'She lives in Seoul.' })).toBe('lives');
    expect(clozeForm({ id: 'thank you', en: 'thank you', uz: '', ex: 'Thank you very much!' })).toBe('Thank you');
    expect(clozeForm({ id: 'cat', en: 'cat', uz: '', ex: 'Category is long.' })).toBe(null);
  });
});

describe('ketma-ket kunlar (streak)', () => {
  it('bugun yoki kechadan boshlab sanaydi', async () => {
    const today = new Date(2026, 5, 10, 12);
    for (let k = 1; k <= 3; k++) await bumpDay({ seconds: 300 }, new Date(today.getTime() - k * 864e5));
    expect(await streak(today)).toBe(3);
    await bumpDay({ lessons: 1 }, today);
    expect(await streak(today)).toBe(4);
    await bumpDay({ seconds: 20 }, new Date(today.getTime() - 5 * 864e5));
    expect(await streak(today)).toBe(4);
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
