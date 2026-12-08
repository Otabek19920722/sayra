// AI vazifalari: javoblarni tekshirish, tozalash va keshlash.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { resetAiState } from '../src/ai/router';
import { correctWriting, generateText, lookupWord, translate } from '../src/ai/tasks';
import { db, useTestDb } from '../src/lib/db';
import { setSettings } from '../src/lib/settings';

let reply: unknown;
let count = 0;
let n = 0;
beforeEach(async () => {
  useTestDb(`t-tasks-${++n}`);
  await db.open();
  resetAiState();
  count = 0;
  await setSettings({ keys: { gemini: 'G', groq: '', openrouter: '' }, aiOrder: ['gemini', 'groq', 'openrouter'] });
  vi.stubGlobal('fetch', vi.fn(async () => {
    count++;
    const text = typeof reply === 'string' ? reply : JSON.stringify(reply);
    return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] }), { status: 200 });
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe('so‘z ma’nosi', () => {
  it('javob tozalanadi va keshlanadi', async () => {
    reply = { lemma: 'Bank', uz: "daryo qirg'og'i", pos: 'noun', posUz: 'ot', ipa: '/bæŋk/', read: 'BENK', forms: "Ko'plik: banks", ex: 'We sat on the bank.', exUz: "Biz qirg'oqda o'tirdik.", ff: '' };
    const w = await lookupWord('bank', 'We sat on the bank of the river.', 'A1');
    expect(w.id).toBe('bank');
    expect(w.uz).toBe('daryo qirg‘og‘i');
    expect(w.forms).toBe('Ko‘plik: banks');
    expect(w.source).toBe('ai');
    await lookupWord('bank', 'We sat on the bank of the river.', 'A1');
    expect(count).toBe(1); // ikkinchi marta keshdan
  });
  it('maydonlari yetishmasa — yaroqsiz deb hisoblanadi', async () => {
    reply = { lemma: 'bank' };
    await expect(lookupWord('bank', 'x', 'A1')).rejects.toThrow();
  });
});

describe('yozuvni tekshirish', () => {
  it('xatolar ro‘yxati cheklanadi va izohlar tozalanadi', async () => {
    reply = {
      corrected: 'She has two children.',
      errors: [{ wrong: 'have', right: 'has', explainUz: "U bilan 'has' ishlatiladi", type: 'grammar' }, null, { wrong: '', right: '' }],
      praiseUz: "Gap tuzilishi to'g'ri!",
      score: 85,
    };
    const r = await correctWriting('task', 'She have two children.', 'A1');
    expect(r.errors).toHaveLength(1);
    expect(r.errors[0].right).toBe('has');
    expect(r.praiseUz).toBe('Gap tuzilishi to‘g‘ri!');
    expect(r.score).toBe(85);
  });
  it('baho 0–100 oralig‘ida', async () => {
    reply = { corrected: 'OK.', errors: [], praiseUz: 'Zo‘r', score: 250 };
    expect((await correctWriting('t', 'OK.', 'A1')).score).toBe(100);
  });
});

describe('matn yaratish va tarjima', () => {
  it('juda qisqa hikoya qabul qilinmaydi', async () => {
    reply = { title: 'X', text: 'Too short.', newWords: [] };
    await expect(generateText({ level: 'A1', topic: 'x', known: [], minWords: 80, maxWords: 120 })).rejects.toThrow();
  });
  it('tarjima keshlanadi', async () => {
    reply = { uz: "Men o'qituvchiman." };
    expect(await translate('I am a teacher.')).toBe('Men o‘qituvchiman.');
    expect(await translate('I am a teacher.')).toBe('Men o‘qituvchiman.');
    expect(count).toBe(1);
  });
});
