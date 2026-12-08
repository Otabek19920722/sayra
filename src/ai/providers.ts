// Uchta bepul AI xizmati: Google Gemini, Groq, OpenRouter.
// Har biri bir xil ko‘rinishdagi so‘rovni qabul qiladi va matn qaytaradi.
import type { ProviderId } from '../lib/settings';

export interface AiRequest {
  system: string;
  user: string;
  json?: boolean;
  image?: { mime: string; data: string }; // base64
  maxTokens?: number;
  temperature?: number;
}

export interface ProviderReply { text: string; model: string }

export class ProviderError extends Error {
  constructor(public provider: ProviderId, public kind: 'key' | 'limit' | 'model' | 'server' | 'network' | 'timeout' | 'bad' | 'unsupported', message: string, public status = 0) {
    super(message);
  }
}

export interface Provider {
  id: ProviderId;
  label: string;
  vision: boolean;
  call(req: AiRequest, key: string, signal: AbortSignal, prefer?: string): Promise<ProviderReply>;
}

async function readError(res: Response): Promise<string> {
  try {
    const t = await res.text();
    try {
      const j = JSON.parse(t);
      return j?.error?.message ?? j?.message ?? t.slice(0, 200);
    } catch { return t.slice(0, 200); }
  } catch { return res.statusText; }
}

function classify(provider: ProviderId, status: number, msg: string): ProviderError {
  if (status === 401 || status === 403 || /api.?key.{0,20}(not valid|invalid)|invalid.{0,10}api.?key|API_KEY_INVALID/i.test(msg)) return new ProviderError(provider, 'key', msg, status);
  if (status === 429) return new ProviderError(provider, 'limit', msg, status);
  if (status === 404 || /model.*(not.?found|decommission|does not exist|not supported)/i.test(msg)) return new ProviderError(provider, 'model', msg, status);
  if (status >= 500) return new ProviderError(provider, 'server', msg, status);
  return new ProviderError(provider, 'bad', msg, status);
}

async function post(provider: ProviderId, url: string, headers: Record<string, string>, body: unknown, signal: AbortSignal): Promise<any> {
  let res: Response;
  try {
    res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body), signal });
  } catch (e) {
    if (signal.aborted) throw new ProviderError(provider, 'timeout', 'Javob kelmadi (vaqt tugadi)');
    throw new ProviderError(provider, 'network', 'Internet yoki xizmatga ulanib bo‘lmadi');
  }
  if (!res.ok) throw classify(provider, res.status, await readError(res));
  return res.json();
}

let freeModels: { list: string[]; at: number } | null = null;

// Model darajasidagi xotira: limiti tugagan yoki mavjud bo‘lmagan modellar vaqtincha o‘tkazib yuboriladi.
const skipUntil = new Map<string, number>();
const noThinkingCfg = new Set<string>();
export function resetModelState() { skipUntil.clear(); noThinkingCfg.clear(); freeModels = null; }
function skipModel(id: string, ms: number) { skipUntil.set(id, Date.now() + ms); }
function skipped(id: string) { return (skipUntil.get(id) ?? 0) > Date.now(); }
const DAY = 24 * 3600e3;
/** "limit: 0" — bu model bepul rejimda umuman yo‘q; qisqa limit — bir daqiqa kutamiz. */
function limitPause(msg: string) { return /limit:\s*0\b|free.?tier.{0,40}(not|unavailable)/i.test(msg) ? DAY : 60_000; }

// ---------------- Google Gemini ----------------
// Bepul rejimda ishlaydigan modellar birinchi; yangi kalitlar uchun 2.5 avlodi cheklangan bo‘lishi mumkin.
export const GEMINI_MODELS = [
  'gemini-flash-latest',
  'gemini-3-flash-preview',
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
];

async function geminiOnce(model: string, req: AiRequest, key: string, signal: AbortSignal, thinkingLow: boolean): Promise<ProviderReply> {
  const parts: any[] = [{ text: req.user }];
  if (req.image) parts.push({ inline_data: { mime_type: req.image.mime, data: req.image.data } });
  const base = req.maxTokens ?? 1200;
  const body = {
    systemInstruction: { parts: [{ text: req.system }] },
    contents: [{ role: 'user', parts }],
    generationConfig: {
      temperature: req.temperature ?? 0.4,
      // "Fikrlash" tokenlari ham shu chegaraga kiradi — javob chala qolmasligi uchun zaxira qo‘shamiz
      maxOutputTokens: base + (thinkingLow ? 1536 : 4096),
      ...(req.json ? { responseMimeType: 'application/json' } : {}),
      ...(thinkingLow ? { thinkingConfig: { thinkingLevel: 'low' } } : {}),
    },
  };
  const j = await post('gemini', `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { 'x-goog-api-key': key }, body, signal);
  const cand = j?.candidates?.[0];
  const text = (cand?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? '').join('').trim();
  if (!text) {
    const why = j?.promptFeedback?.blockReason ? 'Javob bloklandi' : cand?.finishReason === 'MAX_TOKENS' ? 'Javob chala qoldi' : 'Bo‘sh javob';
    throw new ProviderError('gemini', 'bad', why);
  }
  return { text, model };
}

export const gemini: Provider = {
  id: 'gemini',
  label: 'Google Gemini',
  vision: true,
  async call(req, key, signal, prefer) {
    const models = prefer ? [prefer, ...GEMINI_MODELS.filter((m) => m !== prefer)] : GEMINI_MODELS;
    let lastErr: ProviderError | undefined;
    for (const model of models) {
      const id = `gemini:${model}`;
      if (skipped(id)) continue;
      try {
        return await geminiOnce(model, req, key, signal, !noThinkingCfg.has(model));
      } catch (e) {
        lastErr = e as ProviderError;
        // Eski modellar "thinkingLevel" ni tanimasa — sozlamasiz qayta so‘raymiz
        if (lastErr.kind === 'bad' && lastErr.status === 400 && /thinking/i.test(lastErr.message) && !noThinkingCfg.has(model)) {
          noThinkingCfg.add(model);
          try { return await geminiOnce(model, req, key, signal, false); } catch (e2) { lastErr = e2 as ProviderError; }
        }
        if (lastErr.kind === 'model') { skipModel(id, DAY); continue; }
        if (lastErr.kind === 'limit') { skipModel(id, limitPause(lastErr.message)); continue; }
        throw lastErr;
      }
    }
    throw lastErr ?? new ProviderError('gemini', 'limit', 'Barcha Gemini modellari vaqtincha band');
  },
};

// ---------------- Groq ----------------
export const GROQ_MODELS = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'llama-3.1-8b-instant'];

export const groq: Provider = {
  id: 'groq',
  label: 'Groq',
  vision: false,
  async call(req, key, signal) {
    let lastErr: ProviderError | undefined;
    for (const model of GROQ_MODELS) {
      const id = `groq:${model}`;
      if (skipped(id)) continue;
      const reasoning = model.includes('gpt-oss');
      const body: any = {
        model,
        messages: [{ role: 'system', content: req.system }, { role: 'user', content: req.user }],
        temperature: req.temperature ?? 0.4,
        max_tokens: (req.maxTokens ?? 1200) + (reasoning ? 1024 : 0),
      };
      if (reasoning) body.reasoning_effort = 'low';
      if (req.json) body.response_format = { type: 'json_object' };
      try {
        const j = await post('groq', 'https://api.groq.com/openai/v1/chat/completions', { Authorization: `Bearer ${key}` }, body, signal);
        const text = (j?.choices?.[0]?.message?.content ?? '').trim();
        if (!text) throw new ProviderError('groq', 'bad', 'Bo‘sh javob');
        return { text, model };
      } catch (e) {
        lastErr = e as ProviderError;
        if (lastErr.kind === 'model') { skipModel(id, DAY); continue; }
        if (lastErr.kind === 'limit') { skipModel(id, limitPause(lastErr.message)); continue; }
        if (lastErr.kind === 'bad') continue; // boshqa model bu so‘rovni qabul qilishi mumkin
        throw lastErr;
      }
    }
    throw lastErr ?? new ProviderError('groq', 'limit', 'Barcha Groq modellari vaqtincha band');
  },
};

// ---------------- OpenRouter (bepul modellar) ----------------
const PREFER = [/llama-3\.3-70b/i, /gpt-oss-120b/i, /llama-4/i, /qwen3/i, /gemma-3/i, /deepseek/i, /mistral-small/i];

const OR_FALLBACK = ['meta-llama/llama-3.3-70b-instruct:free', 'openai/gpt-oss-120b:free', 'google/gemma-3-27b-it:free'];

export async function openRouterFreeModels(signal?: AbortSignal): Promise<string[]> {
  if (freeModels && Date.now() - freeModels.at < 24 * 3600e3) return freeModels.list;
  try {
    const res = await fetch('https://openrouter.ai/api/v1/models', { signal });
    if (!res.ok) throw new Error(String(res.status));
    const j = await res.json();
    const ids: string[] = (j?.data ?? []).map((m: any) => String(m.id)).filter((id: string) => id.endsWith(':free'));
    if (!ids.length) throw new Error('empty');
    const ranked = ids.sort((a, b) => rank(a) - rank(b));
    freeModels = { list: ranked.slice(0, 3), at: Date.now() };
  } catch {
    // Ro‘yxatni olib bo‘lmadi — taxminiy ro‘yxat, bir soatdan keyin qayta urinamiz
    freeModels = { list: OR_FALLBACK, at: Date.now() - 23 * 3600e3 };
  }
  return freeModels.list;
}
function rank(id: string) {
  const i = PREFER.findIndex((re) => re.test(id));
  return i === -1 ? 99 : i;
}

export const openrouter: Provider = {
  id: 'openrouter',
  label: 'OpenRouter',
  vision: false,
  async call(req, key, signal) {
    const models = await openRouterFreeModels(signal);
    const body: any = {
      models,
      messages: [{ role: 'system', content: req.system }, { role: 'user', content: req.user }],
      temperature: req.temperature ?? 0.4,
      max_tokens: (req.maxTokens ?? 1200) + 1024, // ba’zi bepul modellar avval "o‘ylaydi"
      reasoning: { effort: 'low', exclude: true },
    };
    if (req.json) body.response_format = { type: 'json_object' };
    const j = await post('openrouter', 'https://openrouter.ai/api/v1/chat/completions', {
      Authorization: `Bearer ${key}`,
      'HTTP-Referer': typeof location !== 'undefined' ? location.origin : 'https://sayra.app',
      'X-Title': 'Sayra',
    }, body, signal);
    const text = (j?.choices?.[0]?.message?.content ?? '').trim();
    if (!text) throw new ProviderError('openrouter', 'bad', 'Bo‘sh javob');
    return { text, model: j?.model ?? models[0] };
  },
};

export const PROVIDERS: Record<ProviderId, Provider> = { gemini, groq, openrouter };
