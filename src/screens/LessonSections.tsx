// Dars bo‘limlari: so‘zlar, grammatika, o‘qish, tinglash, gapirish, yozish, yakuniy test.
import { useEffect, useMemo, useState } from 'preact/hooks';
import { AiUnavailable, hasAi } from '../ai/router';
import { correctWriting, type Correction } from '../ai/tasks';
import { DictationExercise, FillExercise, OrderExercise } from '../components/Exercises';
import { ICheck, IPlay, ISlow, ISpark } from '../components/Icons';
import { loadStatusMap, ReaderText, ReadToolbar, useReadAloud, type StatusMap, type Tapped } from '../components/ReaderText';
import { SpeakCheck } from '../components/Speech';
import { Bar, Choice, SayBtn } from '../components/ui';
import { WordCard } from '../components/WordCard';
import { WordSheet } from '../components/WordSheet';
import { addMistake } from '../lib/db';
import { tts } from '../lib/speech';
import { grade, learnWord, markKnown } from '../lib/srs';
import { shuffle, sentences } from '../lib/text';
import type { Lesson, Question, Word } from '../lib/types';

export interface SectionProps { lesson: Lesson; voice: boolean; onDone: () => void }

function NextBtn({ onClick, label = 'Davom etish', disabled }: { onClick: () => void; label?: string; disabled?: boolean }) {
  return <button type="button" class="btn btn-primary btn-block" onClick={onClick} disabled={disabled} style={{ marginTop: '4px' }}>{label}</button>;
}

function Summary({ ok, total, onDone, note }: { ok: number; total: number; onDone: () => void; note?: string }) {
  const pct = total ? Math.round((ok / total) * 100) : 100;
  return (
    <div class="stack" style={{ gap: '14px' }}>
      <div class="card center stack" style={{ alignItems: 'center' }}>
        <div class="h1" style={{ color: 'var(--primary)' }}>{ok} / {total}</div>
        <p class="muted">{pct >= 80 ? 'Ajoyib natija!' : pct >= 50 ? 'Yaxshi! Xatolar “Xatolar” bo‘limiga yozib qo‘yildi.' : 'Mashq davom etadi — xatolar ustida keyin ishlaymiz.'}</p>
        {note && <p class="small muted">{note}</p>}
      </div>
      <NextBtn onClick={onDone} />
    </div>
  );
}

/** Ketma-ket savollar: har biridan keyin "Davom etish". */
function useSeq(total: number) {
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [ok, setOk] = useState(0);
  return {
    i, answered, ok, finished: i >= total,
    answer(correct: boolean) { if (!answered) { setAnswered(true); if (correct) setOk((x) => x + 1); } },
    next() { setAnswered(false); setI((x) => x + 1); },
  };
}

// ---------------------------------------------------------------- 1. So‘zlar
function meaningOptions(w: Word, pool: Word[]): { options: string[]; answer: number } {
  const others = shuffle(pool.filter((x) => x.id !== w.id && x.uz !== w.uz)).slice(0, 3).map((x) => x.uz);
  const options = shuffle([w.uz, ...others]);
  return { options, answer: options.indexOf(w.uz) };
}

export function WordsSection({ lesson, voice, onDone }: SectionProps) {
  const words = lesson.words;
  const [phase, setPhase] = useState<'learn' | 'check' | 'sum'>('learn');
  const [i, setI] = useState(0);
  const order = useMemo(() => shuffle(words), [lesson.id]);
  const seq = useSeq(order.length);
  const q = useMemo(() => (phase === 'check' && order[seq.i] ? meaningOptions(order[seq.i], words) : null), [phase, seq.i]);

  useEffect(() => { if (phase === 'learn' && voice) tts.speak(words[i].en); }, [i, phase]);
  useEffect(() => { if (phase === 'check' && voice && order[seq.i]) tts.speak(order[seq.i].en); }, [seq.i, phase]);

  async function nextWord(known: boolean) {
    const w = words[i];
    if (known) await markKnown(w); else await learnWord(w, true);
    if (i + 1 < words.length) setI(i + 1);
    else setPhase('check');
  }

  if (phase === 'learn') {
    const w = words[i];
    return (
      <div class="stack" style={{ gap: '14px' }}>
        <div class="row between small muted"><span>Yangi so‘z {i + 1} / {words.length}</span></div>
        <Bar value={(i + 1) / words.length} />
        <div class="card"><WordCard word={{ ...w, level: lesson.level }} voice={voice} /></div>
        <div class="row" style={{ gap: '10px' }}>
          <button type="button" class="btn btn-outline" style={{ flex: 1 }} onClick={() => nextWord(true)}>Bilaman</button>
          <button type="button" class="btn btn-primary" style={{ flex: 1.4 }} onClick={() => nextWord(false)}>O‘rganaman</button>
        </div>
        <p class="tiny muted center">“Bilaman” — bu so‘z bir necha kundan keyin bir marta tekshiriladi.</p>
      </div>
    );
  }
  if (phase === 'check' && !seq.finished && q) {
    const w = order[seq.i];
    return (
      <div class="stack" style={{ gap: '14px' }}>
        <div class="small muted">Tekshiruv {seq.i + 1} / {order.length}: ma’nosini tanlang</div>
        <Bar value={seq.i / order.length} />
        <div class="row" style={{ gap: '10px' }}>
          <div class="word-big grow" lang="en" style={{ fontSize: '38px' }}>{w.en}</div>
          {voice && <SayBtn text={w.en} />}
        </div>
        <Choice key={seq.i} options={q.options} answer={q.answer} onAnswer={async (ok, picked) => {
          seq.answer(ok);
          await grade(w.id, ok, 'recognize');
          if (!ok) await addMistake({ kind: 'word', key: `word:${w.id}`, prompt: w.en, wrong: q.options[picked], right: w.uz });
        }} explain={w.ex ? <span lang="en">{w.ex}</span> : undefined} />
        {seq.answered && <NextBtn onClick={seq.next} />}
      </div>
    );
  }
  return <Summary ok={seq.ok} total={order.length} onDone={onDone} note="So‘zlar takrorlash tizimiga qo‘shildi: ular aynan unutilishidan oldin qaytariladi." />;
}

// ---------------------------------------------------------------- 2. Grammatika
export function GrammarSection({ lesson, voice, onDone }: SectionProps) {
  const g = lesson.grammar;
  const [phase, setPhase] = useState<'learn' | 'practice'>('learn');
  const seq = useSeq(g.exercises.length);

  if (phase === 'learn') {
    return (
      <div class="stack" style={{ gap: '14px' }}>
        <h2 class="h2">{g.title}</h2>
        <p style={{ fontSize: '17px' }}>{g.intro}</p>
        {g.table && (
          <div class="card" style={{ padding: '6px 10px' }}>
            <table class="grammar-table">
              <tbody>
                {g.table.map(([en, uz], k) => (
                  <tr key={k}>
                    <td lang="en">{en}</td>
                    <td class="muted">{uz}</td>
                    {voice && <td style={{ width: '48px', paddingRight: 0 }}><SayBtn text={en} size={18} /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {g.compare && <div class="tip"><b>O‘zbek tili bilan farqi: </b>{g.compare}</div>}
        {g.mistakes && g.mistakes.length > 0 && (
          <div class="card stack" style={{ gap: '8px' }}>
            <b>Ko‘p uchraydigan xatolar</b>
            {g.mistakes.map(([bad, good], k) => (
              <div key={k} class="row" style={{ gap: '8px', flexWrap: 'wrap' }} lang="en">
                <span style={{ color: 'var(--bad)', textDecoration: 'line-through' }}>{bad}</span>
                <span class="muted">→</span>
                <b style={{ color: 'var(--ok)' }}>{good}</b>
              </div>
            ))}
          </div>
        )}
        <NextBtn label="Mashqlarga o‘tish" onClick={() => setPhase('practice')} />
      </div>
    );
  }
  if (seq.finished) return <Summary ok={seq.ok} total={g.exercises.length} onDone={onDone} />;
  const e = g.exercises[seq.i];
  const record = async (ok: boolean, given: string) => {
    seq.answer(ok);
    if (!ok) {
      const prompt = e.type === 'order' ? e.uz : e.q;
      const right = e.type === 'choice' ? e.options[e.answer] : e.type === 'fill' ? e.answer[0] : e.answer;
      await addMistake({ kind: 'grammar', key: `g:${lesson.id}:${seq.i}`, prompt, wrong: given, right, explain: e.explain });
    }
  };
  return (
    <div class="stack" style={{ gap: '14px' }}>
      <div class="small muted">Mashq {seq.i + 1} / {g.exercises.length}</div>
      <Bar value={seq.i / g.exercises.length} />
      {e.type === 'choice' && (
        <>
          <div class="h3" lang="en">{e.q}</div>
          <Choice key={seq.i} options={e.options} answer={e.answer} explain={e.explain} onAnswer={(ok, p) => record(ok, e.options[p])} />
        </>
      )}
      {e.type === 'fill' && <FillExercise key={seq.i} q={e.q} answer={e.answer} hint={e.hint} explain={e.explain} onAnswer={record} />}
      {e.type === 'order' && <OrderExercise key={seq.i} uz={e.uz} words={e.words} answer={e.answer} explain={e.explain} onAnswer={record} />}
      {seq.answered && <NextBtn onClick={seq.next} />}
    </div>
  );
}

// ---------------------------------------------------------------- 3. O‘qish
function Questions({ questions, onDone, prefix }: { questions: Question[]; onDone: () => void; prefix?: string }) {
  const seq = useSeq(questions.length);
  if (seq.finished) return <Summary ok={seq.ok} total={questions.length} onDone={onDone} />;
  const q = questions[seq.i];
  return (
    <div class="stack" style={{ gap: '14px' }}>
      <div class="small muted">{prefix ?? 'Savol'} {seq.i + 1} / {questions.length}</div>
      <div class="h3">{q.q}</div>
      <Choice key={seq.i} options={q.options} answer={q.answer} explain={q.explain} onAnswer={(ok) => seq.answer(ok)} />
      {seq.answered && <NextBtn onClick={seq.next} />}
    </div>
  );
}

export function ReadingSection({ lesson, voice, onDone }: SectionProps) {
  const [phase, setPhase] = useState<'read' | 'questions'>('read');
  const [map, setMap] = useState<StatusMap>(new Map());
  const [tapped, setTapped] = useState<Tapped | null>(null);
  const [showTr, setShowTr] = useState(false);
  const aloud = useReadAloud(lesson.text.en);
  const refresh = () => loadStatusMap().then(setMap);
  useEffect(() => { refresh(); }, []);

  if (phase === 'questions') return <Questions questions={lesson.text.questions} onDone={onDone} />;
  return (
    <div class="stack" style={{ gap: '14px' }}>
      <h2 class="h2" lang="en">{lesson.text.title}</h2>
      <ReadToolbar voice={voice} playing={aloud.playing} onPlay={() => aloud.play()} onStop={aloud.stop} showTr={showTr} onTranslate={() => setShowTr(!showTr)} />
      <p class="small muted">Istalgan so‘zni bosing — ma’nosi chiqadi. Oltin rangdagilar — o‘rganilayotgan so‘zlaringiz.</p>
      <div class="card"><ReaderText body={lesson.text.en} map={map} active={aloud.active} onTap={setTapped} markNew={false} /></div>
      {showTr && <div class="card flat" style={{ whiteSpace: 'pre-line', background: 'var(--surface-3)' }}>{lesson.text.uz}</div>}
      <NextBtn label="Savollarga o‘tish" onClick={() => { aloud.stop(); setPhase('questions'); }} />
      <WordSheet tapped={tapped} onClose={() => setTapped(null)} onChange={refresh} />
    </div>
  );
}

// ---------------------------------------------------------------- 4. Tinglash
export function ListeningSection({ lesson, onDone }: SectionProps) {
  const items = useMemo(() => {
    const sents = Array.from(new Set(sentences(lesson.text.en.replace(/^[A-Z][a-z]+:\s*/gm, '')).filter((s) => s.split(' ').length >= 3)));
    const pick = shuffle(sents).slice(0, 3);
    const choose = pick.map((s) => {
      const options = shuffle([s, ...shuffle(sents.filter((x) => x !== s)).slice(0, 2)]);
      return { kind: 'choose' as const, text: s, options, answer: options.indexOf(s) };
    });
    const dict = shuffle(lesson.speak).slice(0, 2).map((p) => ({ kind: 'dict' as const, text: p.en }));
    return [...choose, ...dict];
  }, [lesson.id]);
  const seq = useSeq(items.length);
  const it = items[seq.i];
  useEffect(() => { if (it) tts.speak(it.text); }, [seq.i]);

  if (!tts.available) return <Summary ok={0} total={0} onDone={onDone} note="Bu qurilmada ovozli o‘qish ishlamayapti." />;
  if (seq.finished) return <Summary ok={seq.ok} total={items.length} onDone={onDone} />;
  return (
    <div class="stack" style={{ gap: '14px' }}>
      <div class="small muted">Tinglash {seq.i + 1} / {items.length}</div>
      <Bar value={seq.i / items.length} />
      {it.kind === 'choose' ? (
        <>
          <div class="h3">Qaysi gapni eshitdingiz?</div>
          <div class="row" style={{ gap: '8px' }}>
            <button type="button" class="btn btn-soft grow" onClick={() => tts.speak(it.text)}><IPlay size={18} />Yana tinglash</button>
            <button type="button" class="btn btn-soft grow" onClick={() => tts.speak(it.text, { slow: true })}><ISlow size={18} />Sekin</button>
          </div>
          <Choice key={seq.i} options={it.options} answer={it.answer} onAnswer={(ok) => seq.answer(ok)} labelOf={(o) => <span lang="en">{o}</span>} />
        </>
      ) : (
        <>
          <div class="h3">Diktant: eshitganingizni yozing</div>
          <DictationExercise key={seq.i} text={it.text} onPlay={(slow) => tts.speak(it.text, { slow })} onAnswer={(ok) => seq.answer(ok)} />
        </>
      )}
      {seq.answered && <NextBtn onClick={seq.next} />}
    </div>
  );
}

// ---------------------------------------------------------------- 5. Gapirish
export function SpeakingSection({ lesson, onDone }: SectionProps) {
  const phrases = lesson.speak;
  const [i, setI] = useState(0);
  const [good, setGood] = useState(0);
  const [tried, setTried] = useState(false);
  useEffect(() => { setTried(false); tts.speak(phrases[i]?.en ?? ''); }, [i]);
  if (i >= phrases.length) return <Summary ok={good} total={phrases.length} onDone={onDone} note="70% va undan yuqori natijalar sanaldi. Baho taxminiy: telefon nutqni taniydi, talaffuzni to‘liq baholamaydi." />;
  const p = phrases[i];
  return (
    <div class="stack" style={{ gap: '14px' }}>
      <div class="small muted">Gapirish {i + 1} / {phrases.length}: tinglang va takrorlang</div>
      <Bar value={i / phrases.length} />
      <div class="card stack" style={{ gap: '6px' }}>
        <div class="muted">{p.uz}</div>
        <div class="h2" lang="en">{p.en}</div>
      </div>
      <SpeakCheck key={i} target={p.en} onResult={(score) => { if (!tried && score >= 70) setGood((g) => g + 1); setTried(true); }} />
      <NextBtn label={tried ? 'Keyingisi' : 'O‘tkazib yuborish'} onClick={() => setI(i + 1)} />
    </div>
  );
}

// ---------------------------------------------------------------- 6. Yozish
export function WritingSection({ lesson, onDone }: SectionProps) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Correction | null>(null);
  const [err, setErr] = useState('');
  const [showModel, setShowModel] = useState(false);
  const ai = hasAi();

  async function check() {
    setBusy(true); setErr('');
    try {
      const r = await correctWriting(lesson.write.prompt, text);
      setRes(r);
      for (const e of r.errors) await addMistake({ kind: 'writing', key: `w:${e.wrong.toLowerCase()}→${e.right.toLowerCase()}`, prompt: lesson.write.prompt, wrong: e.wrong, right: e.right, explain: e.explainUz });
    } catch (e) {
      setErr(e instanceof AiUnavailable ? `AI ishlamadi: ${e.message}` : 'Tekshirib bo‘lmadi. Internetni tekshiring.');
    } finally { setBusy(false); }
  }

  return (
    <div class="stack" style={{ gap: '14px' }}>
      <h2 class="h3">{lesson.write.prompt}</h2>
      {lesson.write.hint && <div class="tip small" lang="en"><b>Yordam: </b>{lesson.write.hint}</div>}
      <textarea class="textarea" lang="en" placeholder="Inglizcha yozing…" value={text} disabled={!!res} spellcheck={false}
        onInput={(e) => setText((e.target as HTMLTextAreaElement).value)} />
      {!res && ai && <button type="button" class="btn btn-primary btn-block" disabled={busy || text.trim().split(/\s+/).length < 3} onClick={check}><ISpark size={18} />{busy ? 'Ustoz tekshiryapti…' : 'Ustozga tekshirtirish'}</button>}
      {!ai && <p class="small muted">AI ustoz ulanmagan: yozganingizni namuna bilan solishtiring. (Sozlamalarda bepul kalit qo‘shsangiz, xatolaringizni tushuntirib beradi.)</p>}
      {err && <div class="feedback bad">{err}</div>}
      {res && (
        <div class="stack" style={{ gap: '10px' }}>
          <div class={'feedback ' + (res.score >= 70 ? 'ok' : 'bad')}>
            <b>{res.score}/100.</b> {res.praiseUz}
          </div>
          {res.errors.map((e, k) => (
            <div class="card flat stack" style={{ gap: '4px' }} key={k}>
              <div class="row" style={{ gap: '8px', flexWrap: 'wrap' }} lang="en">
                <span style={{ color: 'var(--bad)', textDecoration: 'line-through' }}>{e.wrong}</span>
                <span class="muted">→</span>
                <b style={{ color: 'var(--ok)' }}>{e.right}</b>
              </div>
              <div class="small">{e.explainUz}</div>
            </div>
          ))}
          {res.errors.length > 0 && (
            <div class="card flat" style={{ background: 'var(--surface-3)' }}>
              <div class="small muted">To‘g‘rilangan matn</div>
              <div lang="en">{res.corrected}</div>
            </div>
          )}
        </div>
      )}
      {showModel ? (
        <div class="card flat" style={{ background: 'var(--surface-3)' }}>
          <div class="small muted">Namuna javob</div>
          <div lang="en">{lesson.write.model}</div>
        </div>
      ) : (
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => setShowModel(true)}>Namuna javobni ko‘rish</button>
      )}
      <NextBtn label={res || showModel || !ai ? 'Davom etish' : 'Tekshirmasdan davom etish'} onClick={onDone} disabled={!text.trim() && !showModel} />
    </div>
  );
}

// ---------------------------------------------------------------- 7. Yakuniy test
export function QuizSection({ lesson, onDone, onScore }: SectionProps & { onScore: (ok: number, total: number) => void }) {
  const questions = useMemo<Question[]>(() => {
    const ws = shuffle(lesson.words).slice(0, 3).map((w) => {
      const { options, answer } = meaningOptions(w, lesson.words);
      return { q: `«${w.en}» so‘zining ma’nosi:`, options, answer };
    });
    return [...lesson.quiz, ...ws];
  }, [lesson.id]);
  const seq = useSeq(questions.length);
  useEffect(() => { if (seq.finished) onScore(seq.ok, questions.length); }, [seq.finished]);
  if (seq.finished) {
    return (
      <div class="stack" style={{ gap: '14px' }}>
        <div class="card center"><ICheck size={28} /><div class="h1" style={{ color: 'var(--primary)' }}>{seq.ok} / {questions.length}</div></div>
        <NextBtn label="Darsni yakunlash" onClick={onDone} />
      </div>
    );
  }
  const q = questions[seq.i];
  return (
    <div class="stack" style={{ gap: '14px' }}>
      <div class="small muted">Yakuniy test {seq.i + 1} / {questions.length}</div>
      <Bar value={seq.i / questions.length} />
      <div class="h3">{q.q}</div>
      <Choice key={seq.i} options={q.options} answer={q.answer} onAnswer={(ok) => seq.answer(ok)} />
      {seq.answered && <NextBtn onClick={seq.next} />}
    </div>
  );
}
