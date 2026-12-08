// Matndagi so‘z bosilganda pastdan chiqadigan oyna: ma’nosi, talaffuzi, "O‘rganaman / Bilaman".
import { useEffect, useState } from 'preact/hooks';
import { AiUnavailable, hasAi } from '../ai/router';
import { lookupWord, translate } from '../ai/tasks';
import { resolveWord } from '../lib/dict';
import { toast } from '../lib/hooks';
import { getSettings } from '../lib/settings';
import { learnWord, markKnown, upsertWord } from '../lib/srs';
import { norm } from '../lib/text';
import type { Word } from '../lib/types';
import { ICheck, IPlus, ISpark, ITranslate } from './Icons';
import type { Tapped } from './ReaderText';
import { Sheet } from './ui';
import { WordCard } from './WordCard';

export function WordSheet({ tapped, onClose, onChange }: { tapped: Tapped | null; onClose: () => void; onChange: () => void }) {
  const [word, setWord] = useState<Word | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [err, setErr] = useState('');
  const [manual, setManual] = useState('');
  const [sentTr, setSentTr] = useState<string | null>(null);
  const [trBusy, setTrBusy] = useState(false);
  const voice = getSettings().mode === 'voice';

  useEffect(() => {
    if (!tapped) return;
    let alive = true;
    setWord(null); setSentTr(null); setManual(''); setErr(''); setState('loading');
    (async () => {
      const found = await resolveWord(tapped.token);
      if (found.word) { if (alive) { setWord(found.word); setState('ready'); } return; }
      if (!hasAi()) { if (alive) setState('missing'); return; }
      try {
        const w = await lookupWord(tapped.token, tapped.sentence);
        if (alive) { setWord(w); setState('ready'); }
      } catch (e) {
        if (!alive) return;
        setErr(e instanceof AiUnavailable ? e.message : 'Ma’nosini topib bo‘lmadi');
        setState('error');
      }
    })();
    return () => { alive = false; };
  }, [tapped?.token, tapped?.sentence]);

  async function learn() {
    if (!word) return;
    const w = { ...word, ex: word.ex || tapped?.sentence, source: word.source ?? 'reader' } as Word;
    const added = await learnWord(w, false);
    setWord({ ...w, status: 'learning' });
    toast(added ? 'Takrorlashga qo‘shildi' : 'Bu so‘z allaqachon o‘rganilmoqda');
    onChange();
  }

  async function known() {
    if (!word) return;
    await markKnown(word);
    setWord({ ...word, status: 'known' });
    toast('“Bilaman” deb belgilandi');
    onChange();
    onClose();
  }

  async function saveManual() {
    if (!tapped || !manual.trim()) return;
    const id = norm(tapped.token);
    const w: Word = { id, en: id, uz: manual.trim(), ex: tapped.sentence, source: 'reader' };
    await upsertWord(w);
    setWord(w);
    setState('ready');
  }

  async function trSentence() {
    if (!tapped) return;
    setTrBusy(true);
    try { setSentTr(await translate(tapped.sentence)); }
    catch (e) { toast(e instanceof AiUnavailable ? e.message : 'Tarjima qilib bo‘lmadi'); }
    finally { setTrBusy(false); }
  }

  const status = word?.status;
  return (
    <Sheet open={!!tapped} onClose={onClose} label="So‘z ma’nosi">
      {state === 'loading' && <p class="muted" style={{ padding: '24px 0' }}><ISpark size={18} /> Ma’nosi qidirilmoqda…</p>}
      {state === 'ready' && word && (
        <div class="stack" style={{ gap: '14px' }}>
          <WordCard word={word} voice={voice} />
          {status === 'learning' ? (
            <div class="row" style={{ gap: '8px' }}>
              <span class="pill gold" style={{ height: '48px', padding: '0 14px', fontSize: '14px' }}><ICheck size={16} />O‘rganilmoqda</span>
              <button type="button" class="btn btn-outline grow" onClick={known}>Bilaman</button>
            </div>
          ) : status === 'known' ? (
            <div class="row" style={{ gap: '8px' }}>
              <span class="pill" style={{ height: '48px', padding: '0 14px', fontSize: '14px' }}><ICheck size={16} />Bilaman</span>
              <button type="button" class="btn btn-outline grow" onClick={learn}>Qayta o‘rganaman</button>
            </div>
          ) : (
            <div class="row" style={{ gap: '8px' }}>
              <button type="button" class="btn btn-outline" style={{ flex: '1' }} onClick={known}>Bilaman</button>
              <button type="button" class="btn btn-gold" style={{ flex: '1.4' }} onClick={learn}><IPlus size={18} />O‘rganaman</button>
            </div>
          )}
          {tapped && hasAi() && (
            sentTr ? (
              <div class="example"><div class="grow"><div class="small muted">Gap tarjimasi</div><div>{sentTr}</div></div></div>
            ) : (
              <button type="button" class="btn btn-ghost btn-sm" onClick={trSentence} disabled={trBusy}><ITranslate size={18} />{trBusy ? 'Tarjima qilinmoqda…' : 'Butun gapni tarjima qilish'}</button>
            )
          )}
        </div>
      )}
      {(state === 'missing' || state === 'error') && tapped && (
        <div class="stack" style={{ gap: '12px' }}>
          <div class="word-big" lang="en">{tapped.token}</div>
          <p class="muted small">
            {state === 'missing'
              ? 'Bu so‘z telefondagi lug‘atda yo‘q. AI orqali topish uchun Sozlamalarda bepul AI kalitini qo‘shing. Hozircha ma’nosini o‘zingiz yozib qo‘yishingiz mumkin:'
              : `AI javob bermadi: ${err}. Ma’nosini o‘zingiz yozib qo‘yishingiz mumkin:`}
          </p>
          <input class="input" placeholder="O‘zbekcha ma’nosi" value={manual} onInput={(e) => setManual((e.target as HTMLInputElement).value)} />
          <button type="button" class="btn btn-primary btn-block" disabled={!manual.trim()} onClick={saveManual}>Saqlash</button>
        </div>
      )}
    </Sheet>
  );
}
