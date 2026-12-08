// Mashq turlari: bo‘sh joyni to‘ldirish, gap tuzish, diktant.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { checkAnswer, cleanAnswer, compareSpeech, shuffle } from '../lib/text';

export function FillExercise({ q, answer, hint, explain, onAnswer }: {
  q: string; answer: string[]; hint?: string; explain?: string; onAnswer: (correct: boolean, given: string) => void;
}) {
  const [val, setVal] = useState('');
  const [res, setRes] = useState<'right' | 'almost' | 'wrong' | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { input.current?.focus(); }, []);
  const [before, after] = q.split('___');
  function check(e?: Event) {
    e?.preventDefault();
    if (res || !val.trim()) return;
    const r = checkAnswer(val, answer);
    setRes(r);
    onAnswer(r !== 'wrong', val.trim());
  }
  return (
    <form class="stack" onSubmit={check}>
      <div class="h3" lang="en" style={{ lineHeight: 1.6 }}>
        {before}
        <input ref={input} class="input" aria-label="Javob" autoComplete="off" autoCapitalize="off" spellcheck={false}
          style={{ display: 'inline-block', width: '7.5em', minHeight: '40px', padding: '6px 10px', margin: '0 4px', fontSize: '17px', borderColor: res ? (res === 'wrong' ? 'var(--bad)' : 'var(--ok)') : undefined }}
          value={val} disabled={!!res} onInput={(e) => setVal((e.target as HTMLInputElement).value)} />
        {after}
      </div>
      {hint && !res && <p class="small muted">Yordam: {hint}</p>}
      {!res && <button type="submit" class="btn btn-primary btn-block" disabled={!val.trim()}>Tekshirish</button>}
      {res && (
        <div class={'feedback ' + (res === 'wrong' ? 'bad' : 'ok')} role="status">
          <b>{res === 'right' ? 'To‘g‘ri!' : res === 'almost' ? 'Deyarli to‘g‘ri — bitta harf xato.' : 'Noto‘g‘ri.'}</b>
          {res !== 'right' && <> To‘g‘ri javob: <b lang="en">{answer[0]}</b>.</>}
          {explain && <div style={{ marginTop: '4px' }}>{explain}</div>}
        </div>
      )}
    </form>
  );
}

export function OrderExercise({ uz, words, answer, explain, onAnswer }: {
  uz: string; words: string[]; answer: string; explain?: string; onAnswer: (correct: boolean, given: string) => void;
}) {
  const pool0 = useMemo(() => {
    // Aralashtirilgan tartib to‘g‘ri javob bilan bir xil bo‘lib qolmasin
    let p = shuffle(words.map((w, i) => ({ w, i })));
    for (let k = 0; k < 5 && p.map((x) => x.w).join(' ') === answer; k++) p = shuffle(p);
    return p;
  }, [uz]);
  const [line, setLine] = useState<number[]>([]);
  const [res, setRes] = useState<boolean | null>(null);
  const given = line.map((i) => pool0[i].w).join(' ');
  function check() {
    const ok = cleanAnswer(given) === cleanAnswer(answer);
    setRes(ok);
    onAnswer(ok, given);
  }
  return (
    <div class="stack">
      <p class="small muted">Gapni inglizcha tuzing:</p>
      <div class="h3">{uz}</div>
      <div class="order-line" aria-label="Siz tuzgan gap" lang="en">
        {line.map((i, k) => (
          <button type="button" class="wbtn" key={k} disabled={res !== null} onClick={() => setLine(line.filter((_, j) => j !== k))}>{pool0[i].w}</button>
        ))}
      </div>
      <div class="order-pool" lang="en">
        {pool0.map((x, i) => (
          <button type="button" class="wbtn" key={i} disabled={line.includes(i) || res !== null} style={{ visibility: line.includes(i) ? 'hidden' : 'visible' }} onClick={() => setLine([...line, i])}>{x.w}</button>
        ))}
      </div>
      {res === null && <button type="button" class="btn btn-primary btn-block" disabled={line.length !== words.length} onClick={check}>Tekshirish</button>}
      {res !== null && (
        <div class={'feedback ' + (res ? 'ok' : 'bad')} role="status">
          <b>{res ? 'To‘g‘ri!' : 'Noto‘g‘ri.'}</b>
          {!res && <> To‘g‘ri tartib: <b lang="en">{answer}</b>.</>}
          {explain && <div style={{ marginTop: '4px' }}>{explain}</div>}
        </div>
      )}
    </div>
  );
}

/** Diktant: eshitilgan gapni yozish. 80% va undan ko‘p so‘z to‘g‘ri bo‘lsa — qabul qilinadi. */
export function DictationExercise({ text, onAnswer, onPlay }: { text: string; onAnswer: (correct: boolean, given: string) => void; onPlay: (slow: boolean) => void }) {
  const [val, setVal] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [marks, setMarks] = useState<{ w: string; ok: boolean }[]>([]);
  function check(e?: Event) {
    e?.preventDefault();
    if (score !== null || !val.trim()) return;
    const r = compareSpeech(text, val);
    setScore(r.score);
    setMarks(r.words);
    onAnswer(r.score >= 80, val);
  }
  return (
    <form class="stack" onSubmit={check}>
      <div class="row" style={{ gap: '8px' }}>
        <button type="button" class="btn btn-soft grow" onClick={() => onPlay(false)}>Yana tinglash</button>
        <button type="button" class="btn btn-soft grow" onClick={() => onPlay(true)}>Sekin</button>
      </div>
      <textarea class="textarea" style={{ minHeight: '84px' }} lang="en" placeholder="Eshitganingizni yozing…" autoCapitalize="sentences" spellcheck={false}
        value={val} disabled={score !== null} onInput={(e) => setVal((e.target as HTMLTextAreaElement).value)} />
      {score === null && <button type="submit" class="btn btn-primary btn-block" disabled={!val.trim()}>Tekshirish</button>}
      {score !== null && (
        <div class={'feedback ' + (score >= 80 ? 'ok' : 'bad')} role="status">
          <b>{score >= 80 ? 'Yaxshi!' : 'Yana mashq qilamiz.'}</b> {score}% so‘z to‘g‘ri.
          <div class="said" style={{ marginTop: '8px', fontSize: '16px' }} lang="en">
            {marks.map((m, i) => <span key={i} class={m.ok ? 'y' : 'n'}>{m.w}</span>)}
          </div>
        </div>
      )}
    </form>
  );
}
