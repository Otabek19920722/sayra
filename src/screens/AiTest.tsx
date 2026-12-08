// AI sifat testi: o‘zbeklarga xos 34 ta xatoni AI ustoz to‘g‘ri tuzatadimi? (Sozlamalar → pastda)
import { useRef, useState } from 'preact/hooks';
import { AiUnavailable, hasAi } from '../ai/router';
import { correctWriting, lookupWord } from '../ai/tasks';
import { AI_CASES, looksUzbekLatin } from '../content/aiTest';
import { Bar, TopBar } from '../components/ui';

interface Row { i: number; ok: boolean; uzOk: boolean; corrected: string; explain: string; error?: string }

const LOOKUPS: { word: string; sentence: string; expect: RegExp }[] = [
  { word: 'bank', sentence: 'We sat on the bank of the river.', expect: /qirg‘oq|sohil/i },
  { word: 'magazine', sentence: 'I read a magazine on the bus.', expect: /jurnal/i },
  { word: 'actual', sentence: 'The actual price was higher.', expect: /haqiqiy|asl/i },
  { word: 'lives', sentence: 'She lives in Busan.', expect: /yasha/i },
];

export function AiTestScreen() {
  const [rows, setRows] = useState<Row[]>([]);
  const [lk, setLk] = useState<{ word: string; uz: string; ok: boolean }[]>([]);
  const [running, setRunning] = useState(false);
  const stop = useRef(false);

  async function run() {
    setRunning(true); setRows([]); setLk([]); stop.current = false;
    const out: Row[] = [];
    for (let i = 0; i < AI_CASES.length && !stop.current; i++) {
      const c = AI_CASES[i];
      try {
        const r = await correctWriting('Write one sentence about yourself.', c.text, 'A1');
        const explain = r.errors.map((e) => e.explainUz).join(' ');
        out.push({ i, ok: c.expect.test(r.corrected), uzOk: !r.errors.length || looksUzbekLatin(explain), corrected: r.corrected, explain });
      } catch (e) {
        out.push({ i, ok: false, uzOk: false, corrected: '', explain: '', error: e instanceof AiUnavailable ? e.message : String(e) });
      }
      setRows([...out]);
      await new Promise((r) => setTimeout(r, 1200)); // bepul limitni hurmat qilish
    }
    const l: { word: string; uz: string; ok: boolean }[] = [];
    for (const x of LOOKUPS) {
      if (stop.current) break;
      try {
        const w = await lookupWord(x.word, x.sentence, 'A1');
        l.push({ word: x.word, uz: w.uz, ok: x.expect.test(w.uz) });
      } catch (e) {
        l.push({ word: x.word, uz: e instanceof AiUnavailable ? e.message : 'xato', ok: false });
      }
      setLk([...l]);
    }
    setRunning(false);
  }

  const ok = rows.filter((r) => r.ok).length;
  const uz = rows.filter((r) => r.uzOk).length;
  return (
    <main class="screen">
      <TopBar title="AI sifat testi" backTo="/settings" />
      <p class="small muted">O‘zbeklar ko‘p qiladigan {AI_CASES.length} ta xato AI ustozga yuboriladi va to‘g‘ri tuzatilgani tekshiriladi. Taxminan 1–2 daqiqa, bepul limitdan {AI_CASES.length + LOOKUPS.length} ta so‘rov ishlatiladi.</p>
      {!hasAi() && <div class="feedback bad">Avval Sozlamalarda kamida bitta AI kalitini qo‘shing.</div>}
      {!running
        ? <button type="button" class="btn btn-primary btn-block" disabled={!hasAi()} onClick={run}>Testni boshlash</button>
        : <button type="button" class="btn btn-outline btn-block" onClick={() => { stop.current = true; }}>To‘xtatish</button>}
      {rows.length > 0 && (
        <div class="card stack" style={{ gap: '8px' }}>
          <div class="row between"><b>Tuzatish to‘g‘ri: {ok} / {rows.length}</b><span class="small muted">o‘zbekcha izoh: {uz} / {rows.length}</span></div>
          <Bar value={rows.length / AI_CASES.length} />
        </div>
      )}
      <div class="stack">
        {rows.map((r) => (
          <div class="card flat stack" style={{ gap: '4px', padding: '10px 12px', borderColor: r.ok ? 'var(--ok)' : 'var(--bad)' }} key={r.i}>
            <div class="small muted">{AI_CASES[r.i].note}</div>
            <div lang="en"><span style={{ textDecoration: 'line-through', color: 'var(--bad)' }}>{AI_CASES[r.i].text}</span> → <b>{r.corrected || '—'}</b></div>
            {r.explain && <div class="small">{r.explain}</div>}
            {r.error && <div class="small" style={{ color: 'var(--bad)' }}>{r.error}</div>}
            {!r.uzOk && !r.error && <div class="tiny" style={{ color: 'var(--bad)' }}>Izoh o‘zbek lotinida emas</div>}
          </div>
        ))}
      </div>
      {lk.length > 0 && (
        <div class="card stack" style={{ gap: '6px' }}>
          <b>So‘z ma’nosi (kontekstda)</b>
          {lk.map((x) => <div class="small" key={x.word}>{x.ok ? '✓' : '✗'} <b lang="en">{x.word}</b> — {x.uz}</div>)}
        </div>
      )}
    </main>
  );
}
