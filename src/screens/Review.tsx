// "Takrorlash": FSRS navbati — har bir so‘z aynan unutilishidan oldin qaytariladi.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { CORE } from '../content/core';
import { IClose, IRepeat, ISlow, ISpeaker } from '../components/Icons';
import { SpeakCheck } from '../components/Speech';
import { Bar, BottomNav, Celebrate, Choice, Empty } from '../components/ui';
import { WordCard } from '../components/WordCard';
import { addMistake, bumpDay, db } from '../lib/db';
import { toast, useSettings, useStudyTimer } from '../lib/hooks';
import { go } from '../lib/router';
import { tts } from '../lib/speech';
import { clozeForm, dueQueue, escapeRe, grade, pickExercise, type QueueItem } from '../lib/srs';
import { checkAnswer, shuffle } from '../lib/text';
import type { ExerciseType, Word } from '../lib/types';

interface Item extends QueueItem { type: ExerciseType; retry?: boolean }

const TITLES: Record<ExerciseType, string> = {
  recognize: 'Ma’nosini tanlang',
  listen: 'Eshiting va ma’nosini tanlang',
  recall: 'Inglizchasini yozing',
  cloze: 'Gapdagi bo‘sh joyni to‘ldiring',
  speak: 'Inglizchasini ayting',
};

function relTime(ms: number): string {
  const min = Math.round(ms / 60000);
  if (min < 1) return 'hozir';
  if (min < 60) return `${min} daqiqadan keyin`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} soatdan keyin`;
  return `${Math.round(h / 24)} kundan keyin`;
}

export function ReviewScreen({ path }: { path: string }) {
  const s = useSettings();
  const voice = s.mode === 'voice';
  const [items, setItems] = useState<Item[] | null>(null);
  const [pool, setPool] = useState<string[]>([]);
  const [i, setI] = useState(0);
  const [stats, setStats] = useState({ ok: 0, total: 0 });
  const [practice, setPractice] = useState(false);
  const [nextDue, setNextDue] = useState<number | null>(null);

  useStudyTimer((sec) => bumpDay({ seconds: sec }));
  useEffect(() => () => tts.stop(), []);

  async function load() {
    const q = await dueQueue();
    const all = await db.words.toArray();
    setPool(Array.from(new Set([...all.map((w) => w.uz), ...Object.values(CORE).map((w) => w.uz)])));
    setItems(q.map((x) => ({ ...x, type: pickExercise(x.card, x.word, s.mode) })));
    setI(0);
    setStats({ ok: 0, total: 0 });
    setPractice(false);
    const next = await db.cards.orderBy('due').filter((c) => c.due > Date.now() && (c.state !== 0 || !!c.introducedAt)).first();
    setNextDue(next?.due ?? null);
  }
  useEffect(() => { load(); }, []);

  async function startPractice() {
    const learning = await db.words.where('status').equals('learning').toArray();
    if (!learning.length) { toast('Hozircha o‘rganilayotgan so‘z yo‘q'); return; }
    const pick = shuffle(learning).slice(0, 10);
    const cards = await db.cards.bulkGet(pick.map((w) => w.id));
    setItems(pick.map((word, k) => ({ word, card: cards[k]!, type: pickExercise(cards[k]!, word, s.mode) })).filter((x) => x.card));
    setI(0);
    setStats({ ok: 0, total: 0 });
    setPractice(true);
  }

  async function answered(item: Item, correct: boolean, given: string) {
    setStats((st) => ({ ok: st.ok + (correct ? 1 : 0), total: st.total + 1 }));
    if (!practice) await grade(item.word.id, correct, item.type);
    if (!correct) {
      await addMistake({ kind: 'word', key: `word:${item.word.id}`, prompt: item.word.uz, wrong: given || '—', right: item.word.en });
      // Xato so‘z shu mashg‘ulot oxirroqda yana bir bor chiqadi (bir marta)
      if (!item.retry && items) {
        const copy = items.slice();
        copy.splice(Math.min(copy.length, i + 4), 0, { ...item, retry: true, type: item.type === 'speak' ? 'recall' : item.type });
        setItems(copy);
      }
    }
  }

  if (!items) return <main class="screen with-nav" aria-busy="true"><BottomNav path={path} /></main>;

  if (!items.length || i >= items.length) {
    const finished = items.length > 0;
    return (
      <>
        <main class="screen with-nav">
          <h1 class="h1">Takrorlash</h1>
          {finished ? (
            <Celebrate title={practice ? 'Mashq tugadi!' : 'Takrorlash tugadi!'} big={`${stats.ok}/${stats.total}`}>
              {practice ? 'Qo‘shimcha mashq jadvalga ta’sir qilmaydi.' : 'So‘zlar keyingi takrorlash kuniga o‘tkazildi.'}
            </Celebrate>
          ) : (
            <Empty icon={<IRepeat size={26} />} title="Hozircha takrorlash yo‘q ✓"
              text={nextDue ? `Keyingi so‘z ${relTime(nextDue - Date.now())} qaytadi.` : 'Darsdan yoki o‘qish xonasidan so‘z qo‘shing — ular shu yerda takrorlanadi.'} />
          )}
          <button type="button" class="btn btn-primary btn-block" onClick={() => go('/')}>Bosh sahifa</button>
          <button type="button" class="btn btn-outline btn-block" onClick={startPractice}>Qo‘shimcha mashq (10 so‘z)</button>
          {finished && <button type="button" class="btn btn-ghost btn-block" onClick={load}>Yana tekshirish</button>}
        </main>
        <BottomNav path={path} />
      </>
    );
  }

  const item = items[i];
  return (
    <main class="screen">
      <header class="row between">
        <button type="button" class="icon-btn" aria-label="Chiqish" onClick={() => { tts.stop(); setI(items.length); }}><IClose /></button>
        <div class="grow" style={{ padding: '0 12px' }}><Bar value={i / items.length} /></div>
        <span class="small muted" style={{ minWidth: '52px', textAlign: 'right' }}>{i + 1} / {items.length}</span>
      </header>
      {practice && <span class="pill plain" style={{ alignSelf: 'flex-start' }}>Qo‘shimcha mashq</span>}
      <ReviewCard key={`${i}-${item.word.id}`} item={item} voice={voice} pool={pool} onAnswer={(c, g) => answered(item, c, g)} onNext={() => setI(i + 1)} />
    </main>
  );
}

function ReviewCard({ item, voice, pool, onAnswer, onNext }: { item: Item; voice: boolean; pool: string[]; onAnswer: (correct: boolean, given: string) => void; onNext: () => void }) {
  const w = item.word;
  const [done, setDone] = useState<boolean | null>(null);
  const answer = (c: boolean, g: string) => { if (done === null) { setDone(c); onAnswer(c, g); } };

  useEffect(() => {
    if (voice && (item.type === 'recognize' || item.type === 'listen')) tts.speak(w.en);
  }, []);

  return (
    <div class="stack" style={{ gap: '16px' }}>
      <div class="small muted">{TITLES[item.type]}</div>
      {item.type === 'recognize' && <Recognize w={w} voice={voice} pool={pool} onAnswer={answer} />}
      {item.type === 'listen' && <Recognize w={w} voice pool={pool} hidden={done === null} onAnswer={answer} />}
      {item.type === 'recall' && <Recall w={w} onAnswer={answer} />}
      {item.type === 'cloze' && <Cloze w={w} onAnswer={answer} />}
      {item.type === 'speak' && <Speak w={w} onAnswer={answer} />}
      {done !== null && (
        <>
          {!done && <div class="card"><WordCard word={w} voice={voice} /></div>}
          <button type="button" class="btn btn-primary btn-block" autoFocus onClick={onNext}>Davom etish</button>
        </>
      )}
    </div>
  );
}

function Recognize({ w, voice, pool, hidden, onAnswer }: { w: Word; voice: boolean; pool: string[]; hidden?: boolean; onAnswer: (c: boolean, g: string) => void }) {
  const { options, answer } = useMemo(() => {
    const others = shuffle(pool.filter((u) => u !== w.uz)).slice(0, 3);
    const opts = shuffle([w.uz, ...others]);
    return { options: opts, answer: opts.indexOf(w.uz) };
  }, [w.id]);
  return (
    <>
      <div class="row" style={{ gap: '10px', minHeight: '64px' }}>
        <div class="word-big grow" lang="en" style={{ fontSize: '40px' }}>{hidden ? '• • •' : w.en}</div>
        {voice && (
          <>
            <button type="button" class="icon-btn soft" aria-label="Tinglash" onClick={() => tts.speak(w.en)}><ISpeaker /></button>
            <button type="button" class="icon-btn soft" aria-label="Sekin tinglash" onClick={() => tts.speak(w.en, { slow: true })}><ISlow /></button>
          </>
        )}
      </div>
      {!hidden && w.ipa && <div class="ipa muted" lang="en">{w.ipa}</div>}
      <Choice options={options} answer={answer} onAnswer={(c, p) => onAnswer(c, options[p])} />
    </>
  );
}

function TypeAnswer({ accepted, onAnswer, placeholder }: { accepted: string[]; onAnswer: (c: boolean, g: string) => void; placeholder: string }) {
  const [val, setVal] = useState('');
  const [res, setRes] = useState<'right' | 'almost' | 'wrong' | null>(null);
  function check(e: Event) {
    e.preventDefault();
    if (res || !val.trim()) return;
    const r = checkAnswer(val, accepted);
    setRes(r);
    onAnswer(r !== 'wrong', val.trim());
    if (r !== 'wrong') tts.speak(accepted[0]);
  }
  return (
    <form class="stack" onSubmit={check}>
      <input class="input" lang="en" autoFocus autoComplete="off" autoCapitalize="off" spellcheck={false} placeholder={placeholder}
        value={val} disabled={!!res} onInput={(e) => setVal((e.target as HTMLInputElement).value)}
        style={res ? { borderColor: res === 'wrong' ? 'var(--bad)' : 'var(--ok)' } : undefined} />
      {!res && (
        <div class="row" style={{ gap: '8px' }}>
          <button type="button" class="btn btn-outline" style={{ flex: 1 }} onClick={() => { setRes('wrong'); onAnswer(false, ''); }}>Bilmayman</button>
          <button type="submit" class="btn btn-primary" style={{ flex: 1.4 }} disabled={!val.trim()}>Tekshirish</button>
        </div>
      )}
      {res && (
        <div class={'feedback ' + (res === 'wrong' ? 'bad' : 'ok')} role="status">
          <b>{res === 'right' ? 'To‘g‘ri!' : res === 'almost' ? 'Deyarli to‘g‘ri — imlosiga e’tibor bering:' : 'To‘g‘ri javob:'}</b>{' '}
          {res !== 'right' && <b lang="en">{accepted[0]}</b>}
        </div>
      )}
    </form>
  );
}

function Recall({ w, onAnswer }: { w: Word; onAnswer: (c: boolean, g: string) => void }) {
  return (
    <>
      <div class="h1">{w.uz}</div>
      {w.posUz && <span class="pill" style={{ alignSelf: 'flex-start' }}>{w.posUz}</span>}
      <TypeAnswer accepted={[w.en, w.id]} onAnswer={onAnswer} placeholder="Inglizcha so‘z" />
    </>
  );
}

function Cloze({ w, onAnswer }: { w: Word; onAnswer: (c: boolean, g: string) => void }) {
  const form = clozeForm(w) ?? w.en;
  const blanked = (w.ex ?? '').replace(new RegExp(`\\b${escapeRe(form)}\\b`, 'i'), '_____');
  return (
    <>
      <div class="card stack" style={{ gap: '6px' }}>
        <div class="h3" lang="en" style={{ lineHeight: 1.5 }}>{blanked}</div>
        {w.exUz && <div class="small muted">{w.exUz}</div>}
      </div>
      <p class="small muted">Yordam: «{w.uz}»</p>
      <TypeAnswer accepted={[form, w.en]} onAnswer={onAnswer} placeholder="Yetishmayotgan so‘z" />
    </>
  );
}

function Speak({ w, onAnswer }: { w: Word; onAnswer: (c: boolean, g: string) => void }) {
  const [shown, setShown] = useState(false);
  const [answered, setAnswered] = useState(false);
  return (
    <>
      <div class="h1">{w.uz}</div>
      {!shown ? (
        <div class="stack">
          <p class="small muted">Inglizchasini eslang va ovoz chiqarib ayting.</p>
          <button type="button" class="btn btn-outline btn-block" onClick={() => setShown(true)}>Javobni ko‘rish (so‘z tezroq qaytadi)</button>
        </div>
      ) : <div class="h2" lang="en">{w.en}</div>}
      <SpeakCheck target={w.en} onResult={(score, said) => { if (!answered) { setAnswered(true); onAnswer(score >= 80 && !shown, said); } }} />
      {!answered && (
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => { setAnswered(true); onAnswer(false, ''); }}>Ayta olmayman</button>
      )}
    </>
  );
}
