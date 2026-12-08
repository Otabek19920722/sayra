// AI zanjiri: Gemini → Groq → OpenRouter. Bittasi ishlamasa, keyingisi avtomatik ulanadi.
import { getSettings, type ProviderId } from '../lib/settings';
import { PROVIDERS, ProviderError, resetModelState, type AiRequest, type Provider } from './providers';

export interface AiResult { text: string; provider: ProviderId; model: string }

export class AiUnavailable extends Error {
  constructor(public reasons: string[]) {
    super(reasons.length ? reasons.join(' · ') : 'AI kaliti kiritilmagan');
  }
}

const cooldown = new Map<ProviderId, number>();
const badKey = new Map<ProviderId, string>(); // noto‘g‘ri kalit — kalit o‘zgarmaguncha qayta urinmaymiz

export function resetAiState() { cooldown.clear(); badKey.clear(); resetModelState(); }

export function configuredProviders(needVision = false): ProviderId[] {
  const s = getSettings();
  return s.aiOrder.filter((id) => s.keys[id]?.trim() && (!needVision || PROVIDERS[id].vision));
}

export function hasAi(needVision = false): boolean {
  return configuredProviders(needVision).length > 0;
}

function reasonText(p: Provider, e: ProviderError): string {
  const what = {
    key: 'kalit noto‘g‘ri yoki ruxsat yo‘q',
    limit: 'bepul limit vaqtincha tugadi',
    model: 'model topilmadi',
    server: 'xizmatda nosozlik',
    network: 'internet yo‘q yoki ulanib bo‘lmadi',
    timeout: 'javob juda kechikdi',
    bad: 'javob yaroqsiz',
    unsupported: 'bu ish uchun mos emas',
  }[e.kind];
  return `${p.label}: ${what}`;
}

/** JSON javobni ehtiyotkorlik bilan o‘qish (```json bloklari, ortiqcha matn). */
export function parseJsonLoose(text: string): unknown {
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  try { return JSON.parse(t); } catch { /* davom */ }
  const start = t.indexOf('{');
  const end = t.lastIndexOf('}');
  if (start >= 0 && end > start) {
    try { return JSON.parse(t.slice(start, end + 1)); } catch { /* davom */ }
  }
  throw new Error('JSON emas');
}

export interface AskOptions { timeoutMs?: number; signal?: AbortSignal }

/** Oddiy matnli so‘rov. */
export async function ask(req: AiRequest, opts: AskOptions = {}): Promise<AiResult> {
  return run(req, opts, (text) => text);
}

/** JSON so‘rov: javob tekshiruvdan o‘tmasa, keyingi xizmat sinab ko‘riladi. */
export async function askJson<T>(req: AiRequest, validate: (x: unknown) => T | null, opts: AskOptions = {}): Promise<{ data: T; provider: ProviderId; model: string }> {
  const r = await run({ ...req, json: true }, opts, (text) => {
    const v = validate(parseJsonLoose(text));
    if (v === null) throw new Error('JSON tuzilishi mos emas');
    return v;
  });
  return { data: r.value as T, provider: r.provider, model: r.model };
}

async function run<V>(req: AiRequest, opts: AskOptions, accept: (text: string) => V): Promise<AiResult & { value: V }> {
  const s = getSettings();
  const ids = configuredProviders(!!req.image);
  if (!ids.length) throw new AiUnavailable(req.image ? ['Rasmni o‘qish uchun Google Gemini kaliti kerak'] : []);
  const reasons: string[] = [];
  for (const id of ids) {
    const p = PROVIDERS[id];
    const key = s.keys[id].trim();
    if (badKey.get(id) === key) { reasons.push(`${p.label}: kalit noto‘g‘ri`); continue; }
    if ((cooldown.get(id) ?? 0) > Date.now()) { reasons.push(`${p.label}: biroz dam olmoqda`); continue; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? (req.image ? 45000 : 25000));
    const onOuter = () => ctrl.abort();
    opts.signal?.addEventListener('abort', onOuter);
    try {
      const reply = await p.call(req, key, ctrl.signal, id === 'gemini' && s.geminiModel ? s.geminiModel : undefined);
      try {
        const value = accept(reply.text);
        return { text: reply.text, provider: id, model: reply.model, value };
      } catch {
        reasons.push(`${p.label}: javob yaroqsiz`);
        continue;
      }
    } catch (e) {
      if (opts.signal?.aborted) throw new AiUnavailable(['bekor qilindi']);
      const err = e instanceof ProviderError ? e : new ProviderError(id, 'network', String(e));
      if (err.kind === 'key') badKey.set(id, key);
      if (err.kind === 'limit') cooldown.set(id, Date.now() + 60_000);
      if (err.kind === 'server' || err.kind === 'timeout') cooldown.set(id, Date.now() + 15_000);
      reasons.push(reasonText(p, err));
    } finally {
      clearTimeout(timer);
      opts.signal?.removeEventListener('abort', onOuter);
    }
  }
  throw new AiUnavailable(reasons);
}

/** Sozlamalardagi "Tekshirish" tugmasi: har bir kalitni alohida sinash. */
export async function testProvider(id: ProviderId, key: string): Promise<{ ok: boolean; text: string }> {
  const p = PROVIDERS[id];
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 25000);
  try {
    const r = await p.call({ system: 'Reply with exactly one word.', user: 'Say: ready', maxTokens: 400, temperature: 0 }, key.trim(), ctrl.signal, id === 'gemini' && getSettings().geminiModel ? getSettings().geminiModel : undefined);
    badKey.delete(id);
    cooldown.delete(id);
    return { ok: true, text: `Ishlayapti ✓ (${r.model})` };
  } catch (e) {
    const err = e instanceof ProviderError ? e : new ProviderError(id, 'network', String(e));
    return { ok: false, text: reasonText(p, err) + (err.message ? ` — ${err.message.slice(0, 120)}` : '') };
  } finally {
    clearTimeout(timer);
  }
}
