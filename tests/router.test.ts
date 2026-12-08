// AI zanjiri: bitta xizmat ishlamasa, keyingisi ulanishi kerak.
import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { askJson, ask, AiUnavailable, resetAiState, testProvider } from '../src/ai/router';
import { db, useTestDb } from '../src/lib/db';
import { setSettings } from '../src/lib/settings';

type Handler = (url: string, body: any) => { status: number; json?: unknown; never?: boolean };
let handler: Handler;
const calls: { url: string; body: any }[] = [];

function install() {
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ url: String(url), body });
    const r = handler(String(url), body);
    if (r.never) {
      return new Promise((_res, rej) => init?.signal?.addEventListener('abort', () => rej(new DOMException('aborted', 'AbortError'))));
    }
    return new Response(JSON.stringify(r.json ?? {}), { status: r.status, headers: { 'Content-Type': 'application/json' } });
  }));
}

const geminiOk = (text: string) => ({ status: 200, json: { candidates: [{ content: { parts: [{ text }] }, finishReason: 'STOP' }] } });
const openaiOk = (text: string) => ({ status: 200, json: { choices: [{ message: { content: text } }], model: 'x' } });
const err = (status: number, message: string) => ({ status, json: { error: { message } } });

let n = 0;
beforeEach(async () => {
  useTestDb(`t-router-${++n}`);
  await db.open();
  resetAiState();
  calls.length = 0;
  install();
  await setSettings({ keys: { gemini: 'G', groq: 'Q', openrouter: 'O' }, aiOrder: ['gemini', 'groq', 'openrouter'], geminiModel: '' });
});
afterEach(() => vi.unstubAllGlobals());

const isGemini = (u: string) => u.includes('generativelanguage');
const isGroq = (u: string) => u.includes('groq.com');
const isOR = (u: string) => u.includes('openrouter.ai/api/v1/chat');
const isORModels = (u: string) => u.includes('openrouter.ai/api/v1/models');

describe('AI zanjiri', () => {
  it('Gemini ishlasa — Gemini javob beradi', async () => {
    handler = (u) => (isGemini(u) ? geminiOk('salom') : err(500, 'no'));
    const r = await ask({ system: 's', user: 'u' });
    expect(r.provider).toBe('gemini');
    expect(r.text).toBe('salom');
    // "fikrlash" past darajada so‘raladi va chegara zaxira bilan beriladi
    expect(calls[0].body.generationConfig.thinkingConfig).toEqual({ thinkingLevel: 'low' });
    expect(calls[0].body.generationConfig.maxOutputTokens).toBeGreaterThan(1200);
  });

  it('Gemini barcha modellarda limit (429) — Groq ishlaydi, Gemini bir daqiqa dam oladi', async () => {
    handler = (u) => (isGemini(u) ? err(429, 'Resource exhausted') : isGroq(u) ? openaiOk('groq javobi') : err(500, 'x'));
    const r = await ask({ system: 's', user: 'u' });
    expect(r.provider).toBe('groq');
    const geminiCalls = calls.filter((c) => isGemini(c.url)).length;
    expect(geminiCalls).toBeGreaterThan(1); // boshqa Gemini modellari ham sinaldi
    calls.length = 0;
    await ask({ system: 's', user: 'u' });
    expect(calls.some((c) => isGemini(c.url))).toBe(false); // dam olayotgan xizmatga so‘rov yuborilmaydi
  });

  it('Gemini kaliti noto‘g‘ri (400 API_KEY_INVALID) — kalit almashtirilmaguncha qayta urinilmaydi', async () => {
    handler = (u) => (isGemini(u) ? err(400, 'API key not valid. Please pass a valid API key.') : isGroq(u) ? openaiOk('ok') : err(500, 'x'));
    const r1 = await ask({ system: 's', user: 'u' });
    expect(r1.provider).toBe('groq');
    expect(calls.filter((c) => isGemini(c.url)).length).toBe(1); // boshqa modellar sinab ko‘rilmaydi
    calls.length = 0;
    await ask({ system: 's', user: 'u' });
    expect(calls.some((c) => isGemini(c.url))).toBe(false);
  });

  it('model topilmasa (404) — keyingi Gemini modeli ishlatiladi', async () => {
    handler = (u) => (u.includes('gemini-flash-latest') ? err(404, 'models/gemini-flash-latest is not found') : isGemini(u) ? geminiOk('ikkinchi model') : err(500, 'x'));
    const r = await ask({ system: 's', user: 'u' });
    expect(r.provider).toBe('gemini');
    expect(r.model).not.toBe('gemini-flash-latest');
  });

  it('eski model "thinkingLevel" ni tanimasa — sozlamasiz qayta so‘raladi', async () => {
    handler = (u, b) => {
      if (!isGemini(u)) return err(500, 'x');
      if (b.generationConfig.thinkingConfig) return err(400, 'Unknown name "thinkingLevel" at generation_config.thinking_config');
      return geminiOk('ok');
    };
    const r = await ask({ system: 's', user: 'u' });
    expect(r.text).toBe('ok');
    expect(calls).toHaveLength(2);
  });

  it('javob chala qolsa (MAX_TOKENS, matn yo‘q) — keyingi xizmatga o‘tiladi', async () => {
    handler = (u) => (isGemini(u) ? { status: 200, json: { candidates: [{ content: { parts: [] }, finishReason: 'MAX_TOKENS' }] } } : isGroq(u) ? openaiOk('groq') : err(500, 'x'));
    const r = await ask({ system: 's', user: 'u' });
    expect(r.provider).toBe('groq');
  });

  it('JSON yaroqsiz bo‘lsa — keyingi xizmat sinab ko‘riladi', async () => {
    handler = (u) => (isGemini(u) ? geminiOk('bu JSON emas') : isGroq(u) ? openaiOk('```json\n{"uz":"salom"}\n```') : err(500, 'x'));
    const r = await askJson({ system: 's', user: 'u' }, (x) => ((x as any)?.uz ? (x as { uz: string }) : null));
    expect(r.provider).toBe('groq');
    expect(r.data.uz).toBe('salom');
  });

  it('Gemini va Groq ishlamasa — OpenRouter bepul modellari ishlatiladi', async () => {
    handler = (u) => {
      if (isORModels(u)) return { status: 200, json: { data: [{ id: 'meta-llama/llama-3.3-70b-instruct:free' }, { id: 'paid/model' }, { id: 'google/gemma-3-27b-it:free' }] } };
      if (isOR(u)) return openaiOk('openrouter javobi');
      return err(503, 'overloaded');
    };
    const r = await ask({ system: 's', user: 'u' });
    expect(r.provider).toBe('openrouter');
    const orCall = calls.find((c) => isOR(c.url))!;
    expect(orCall.body.models.every((m: string) => m.endsWith(':free'))).toBe(true);
    expect(orCall.body.models[0]).toContain('llama-3.3-70b');
  });

  it('hech biri ishlamasa — tushunarli sabablar bilan xato', async () => {
    handler = () => err(503, 'down');
    await expect(ask({ system: 's', user: 'u' })).rejects.toBeInstanceOf(AiUnavailable);
    try { await ask({ system: 's', user: 'u' }); } catch (e) {
      expect((e as AiUnavailable).reasons.length).toBe(3);
    }
  });

  it('javob kelmasa — vaqt tugashi bilan keyingisiga o‘tadi', async () => {
    handler = (u) => (isGemini(u) ? { status: 0, never: true } : isGroq(u) ? openaiOk('tez') : err(500, 'x'));
    const r = await ask({ system: 's', user: 'u' }, { timeoutMs: 200 });
    expect(r.provider).toBe('groq');
  });

  it('kalit kiritilmagan xizmatlar ishlatilmaydi; hech biri bo‘lmasa — AiUnavailable', async () => {
    await setSettings({ keys: { gemini: '', groq: '', openrouter: '' } });
    handler = () => openaiOk('x');
    await expect(ask({ system: 's', user: 'u' })).rejects.toBeInstanceOf(AiUnavailable);
    expect(calls).toHaveLength(0);
  });

  it('rasm faqat Gemini’ga yuboriladi', async () => {
    await setSettings({ keys: { gemini: '', groq: 'Q', openrouter: 'O' } });
    handler = () => openaiOk('x');
    await expect(ask({ system: 's', user: 'u', image: { mime: 'image/jpeg', data: 'AAA' } })).rejects.toBeInstanceOf(AiUnavailable);
  });

  it('"Tekshirish" tugmasi kalit holatini to‘g‘ri aytadi', async () => {
    handler = (u) => (isGroq(u) ? err(401, 'Invalid API Key') : geminiOk('ready'));
    expect((await testProvider('gemini', 'G')).ok).toBe(true);
    const bad = await testProvider('groq', 'Q');
    expect(bad.ok).toBe(false);
    expect(bad.text).toContain('kalit');
  });
});
