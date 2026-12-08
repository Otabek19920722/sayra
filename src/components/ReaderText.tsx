// Bosiladigan so‘zli matn: yangi so‘zlar — firuza, o‘rganilayotganlar — oltin rangda.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { db } from '../lib/db';
import { keysFor } from '../lib/dict';
import { tts } from '../lib/speech';
import { paragraphs, sentences, tokenize } from '../lib/text';
import type { WordStatus } from '../lib/types';
import { IPlay, IStop, ITranslate } from './Icons';

export interface Tapped { token: string; sentence: string }

export type StatusMap = Map<string, WordStatus>;

export async function loadStatusMap(): Promise<StatusMap> {
  const all = await db.words.toArray();
  return new Map(all.map((w) => [w.id, w.status ?? 'learning']));
}

export function statusOf(map: StatusMap, token: string): WordStatus | undefined {
  for (const k of keysFor(token)) {
    const s = map.get(k);
    if (s) return s;
  }
  return undefined;
}

interface Para { sents: { idx: number; text: string }[] }

export function splitText(body: string): { paras: Para[]; all: string[] } {
  const all: string[] = [];
  const paras = paragraphs(body).map((p) => ({ sents: sentences(p).map((text) => ({ idx: all.push(text) - 1, text })) }));
  return { paras, all };
}

/**
 * Gapni bo‘laklarga ajratish: tinish belgilari yonidagi so‘zga yopishtiriladi,
 * shunda nuqta yoki qo‘shtirnoq yangi qatorga tushib qolmaydi.
 */
export function chunks(text: string): { pre: string; word?: string; post: string; gap: string }[] {
  const toks = tokenize(text).map((t) => ({ ...t }));
  const out: { pre: string; word?: string; post: string; gap: string }[] = [];
  let pre = '';
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t.kind === 'word') {
      let post = '';
      const next = toks[i + 1];
      if (next && next.kind === 'other') {
        const m = next.text.match(/^\S+/);
        if (m) { post = m[0]; next.text = next.text.slice(m[0].length); }
      }
      out.push({ pre, word: t.text, post, gap: '' });
      pre = '';
    } else {
      const lead = toks[i + 1]?.kind === 'word' ? (t.text.match(/\S+$/)?.[0] ?? '') : '';
      const gap = t.text.slice(0, t.text.length - lead.length);
      if (gap) {
        if (out.length && !pre) out[out.length - 1].gap += gap;
        else out.push({ pre: '', post: gap, gap: '' });
      }
      pre += lead;
    }
  }
  if (pre) out.push({ pre: '', post: pre, gap: '' });
  return out;
}

export function ReaderText({ body, map, onTap, active, markNew = true }: { body: string; map: StatusMap; onTap: (t: Tapped) => void; active: number; markNew?: boolean }) {
  const { paras } = useMemo(() => splitText(body), [body]);
  const cls = (w: string) => {
    const st = statusOf(map, w);
    if (st === 'known') return 'tok';
    if (st === 'learning') return 'tok learning';
    return markNew ? 'tok new' : 'tok';
  };
  return (
    <div class="reader" lang="en">
      {paras.map((p, pi) => (
        <p key={pi}>
          {p.sents.map((s) => (
            <span key={s.idx} class={s.idx === active ? 'sent-active' : undefined}>
              {chunks(s.text).map((c, ci) => (
                <span key={ci}>
                  <span class="nw">
                    {c.pre}
                    {c.word && <button type="button" class={cls(c.word)} onClick={() => onTap({ token: c.word!, sentence: s.text })}>{c.word}</button>}
                    {c.post}
                  </span>
                  {c.gap}
                </span>
              ))}{' '}
            </span>
          ))}
        </p>
      ))}
    </div>
  );
}

/** Matnni gapma-gap ovozli o‘qish (joriy gap ajratib ko‘rsatiladi). */
export function useReadAloud(body: string) {
  const [active, setActive] = useState(-1);
  const stopRef = useRef(false);
  const sents = useMemo(() => splitText(body).all, [body]);
  useEffect(() => () => { stopRef.current = true; tts.stop(); }, []);
  async function play(from = 0, slow = false) {
    stopRef.current = false;
    for (let i = from; i < sents.length; i++) {
      if (stopRef.current) break;
      setActive(i);
      await tts.speak(sents[i], { slow });
    }
    setActive(-1);
  }
  function stop() {
    stopRef.current = true;
    tts.stop();
    setActive(-1);
  }
  return { active, playing: active >= 0, play, stop };
}

export function ReadToolbar({ playing, onPlay, onStop, onTranslate, translating, showTr, voice }: {
  playing: boolean; onPlay: () => void; onStop: () => void; onTranslate?: () => void; translating?: boolean; showTr?: boolean; voice: boolean;
}) {
  return (
    <div class="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
      {voice && (playing
        ? <button type="button" class="btn btn-soft btn-sm" onClick={onStop}><IStop size={18} />To‘xtatish</button>
        : <button type="button" class="btn btn-soft btn-sm" onClick={onPlay}><IPlay size={18} />Tinglash</button>)}
      {onTranslate && (
        <button type="button" class="btn btn-outline btn-sm" aria-pressed={showTr} onClick={onTranslate} disabled={translating}>
          <ITranslate size={18} />{translating ? 'Tarjima qilinmoqda…' : showTr ? 'Tarjimani yashirish' : 'Tarjima'}
        </button>
      )}
    </div>
  );
}
