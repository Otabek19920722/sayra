// Ovoz: matnni o‘qib berish (TTS) va nutqni tanish (STT) — telefonning o‘z tizimi, bepul.
import { getSettings } from './settings';

type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null;
  start(): void; stop(): void; abort(): void;
};

const synth: SpeechSynthesis | undefined = typeof window !== 'undefined' ? window.speechSynthesis : undefined;
let voices: SpeechSynthesisVoice[] = [];

function loadVoices() {
  if (!synth) return;
  voices = synth.getVoices();
}
if (synth) {
  loadVoices();
  synth.addEventListener?.('voiceschanged', loadVoices);
}

/** Amerika inglizchasi ovozini tanlash: avval Google/sifatli ovozlar. */
export function pickVoice(list: SpeechSynthesisVoice[] = voices): SpeechSynthesisVoice | undefined {
  const en = list.filter((v) => /^en[-_]US/i.test(v.lang));
  const score = (v: SpeechSynthesisVoice) =>
    (/google/i.test(v.name) ? 4 : 0) + (/natural|neural|enhanced|premium/i.test(v.name) ? 3 : 0) + (v.localService ? 1 : 0);
  return en.sort((a, b) => score(b) - score(a))[0] ?? list.find((v) => /^en/i.test(v.lang));
}

export const tts = {
  get available() { return !!synth; },
  stop() { synth?.cancel(); },
  /** Matnni o‘qish. onWord — o‘qilayotgan so‘z indeksi (ba’zi telefonlarda ishlamaydi). */
  speak(text: string, opts: { rate?: number; slow?: boolean; onWord?: (charIndex: number) => void } = {}): Promise<void> {
    return new Promise((resolve) => {
      if (!synth || !text.trim()) return resolve();
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const v = pickVoice();
      if (v) u.voice = v;
      u.lang = v?.lang ?? 'en-US';
      const s = getSettings();
      u.rate = opts.rate ?? (opts.slow ? s.slowRate : s.ttsRate);
      u.onend = () => resolve();
      u.onerror = () => resolve();
      if (opts.onWord) u.onboundary = (e) => { if (e.name === 'word' || e.charIndex >= 0) opts.onWord!(e.charIndex); };
      synth.speak(u);
    });
  },
};

function recognitionCtor(): (new () => Rec) | undefined {
  if (typeof window === 'undefined') return undefined;
  const w = window as any;
  return w.SpeechRecognition || w.webkitSpeechRecognition;
}

export type ListenError = 'unsupported' | 'denied' | 'no-speech' | 'network' | 'aborted' | 'other';

export const stt = {
  get available() { return !!recognitionCtor(); },
  /** Bir gapni tinglash. onPartial — gapirayotganda chiqadigan taxminiy matn. */
  listen(opts: { onPartial?: (t: string) => void; signal?: AbortSignal } = {}): Promise<{ text: string; alternatives: string[] }> {
    return new Promise((resolve, reject) => {
      const Ctor = recognitionCtor();
      if (!Ctor) return reject('unsupported' as ListenError);
      const r = new Ctor();
      r.lang = 'en-US';
      r.interimResults = true;
      r.maxAlternatives = 3;
      r.continuous = false;
      let finalText = '';
      let alts: string[] = [];
      let failed: ListenError | null = null;
      r.onresult = (e: any) => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          if (res.isFinal) {
            finalText += res[0].transcript;
            alts = Array.from({ length: res.length }, (_, k) => res[k].transcript);
          } else interim += res[0].transcript;
        }
        opts.onPartial?.((finalText + ' ' + interim).trim());
      };
      r.onerror = (e: any) => {
        failed = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied'
          : e.error === 'no-speech' ? 'no-speech'
          : e.error === 'network' ? 'network'
          : e.error === 'aborted' ? 'aborted' : 'other';
      };
      r.onend = () => {
        if (finalText.trim()) resolve({ text: finalText.trim(), alternatives: alts });
        else reject(failed ?? ('no-speech' as ListenError));
      };
      opts.signal?.addEventListener('abort', () => r.stop());
      try { r.start(); } catch { reject('other' as ListenError); }
    });
  },
};

export function listenErrorText(e: unknown): string {
  switch (e) {
    case 'unsupported': return 'Bu brauzerda ovozni tanish ishlamaydi. Telefonda Chrome orqali oching.';
    case 'denied': return 'Mikrofonga ruxsat berilmagan. Brauzer sozlamalarida mikrofonga ruxsat bering.';
    case 'no-speech': return 'Ovoz eshitilmadi. Yana bir marta, telefonga yaqinroq gapiring.';
    case 'network': return 'Ovozni tanish uchun internet kerak.';
    default: return 'Ovozni tanib bo‘lmadi. Yana urinib ko‘ring.';
  }
}
