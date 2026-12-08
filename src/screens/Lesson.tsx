// Dars ekrani: bugungi rejadagi bo‘limlarni ketma-ket o‘tkazadi va natijani saqlaydi.
import type { JSX } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { lessonById } from '../content/lessons';
import { IClose } from '../components/Icons';
import { Celebrate, Empty } from '../components/ui';
import { bumpDay, type LessonProgress } from '../lib/db';
import { useSettings, useStudyTimer } from '../lib/hooks';
import { completeLesson, getProgress, isComplete, markSection, planSections, SECTIONS } from '../lib/progress';
import { go } from '../lib/router';
import { tts } from '../lib/speech';
import { GrammarSection, ListeningSection, QuizSection, ReadingSection, SpeakingSection, WordsSection, WritingSection, type SectionProps } from './LessonSections';

const COMPONENTS: Record<string, (p: SectionProps) => JSX.Element> = {
  words: WordsSection,
  grammar: GrammarSection,
  reading: ReadingSection,
  listening: ListeningSection,
  speaking: SpeakingSection,
  writing: WritingSection,
};

export function LessonScreen({ id }: { id: string }) {
  const lesson = lessonById(id);
  const s = useSettings();
  const voice = s.mode === 'voice';
  const [progress, setProgress] = useState<LessonProgress | null>(null);
  const [plan, setPlan] = useState<number[]>([]);
  const [cursor, setCursor] = useState(0);
  const [phase, setPhase] = useState<'run' | 'pause' | 'done'>('run');
  const [repeat, setRepeat] = useState(false);
  const [score, setScore] = useState<[number, number] | null>(null);
  const [firstTime, setFirstTime] = useState(false);

  useStudyTimer((sec) => bumpDay({ seconds: sec }));
  useEffect(() => () => tts.stop(), []);

  useEffect(() => {
    if (!lesson) return;
    getProgress(lesson.id).then(async (p) => {
      if (p.done) {
        // Takroriy o‘tish: barcha bo‘limlar, natija saqlanmaydi
        setRepeat(true);
        setPlan(SECTIONS.map((_, i) => i).filter((i) => voice || !SECTIONS[i].voice));
      } else {
        let pl = planSections(p, s.minutes, s.mode);
        if (!pl.length) {
          if (isComplete(p)) {
            setFirstTime(await completeLesson(lesson.id));
            setPhase('done');
          }
          pl = SECTIONS.map((_, i) => i).filter((i) => !p.sections.includes(i));
        }
        setPlan(pl);
      }
      setProgress(p);
    });
  }, [id]);

  if (!lesson) return <main class="screen"><Empty title="Dars topilmadi"><button class="btn btn-primary" onClick={() => go('/')}>Bosh sahifa</button></Empty></main>;
  if (!progress) return <main class="screen" aria-busy="true" />;

  const secIdx = plan[cursor];
  const sec = SECTIONS[secIdx];

  async function finishSection() {
    tts.stop();
    let p = progress!;
    if (!repeat) {
      p = await markSection(lesson!.id, secIdx);
      setProgress(p);
    }
    if (cursor + 1 < plan.length) {
      setCursor(cursor + 1);
      window.scrollTo(0, 0);
      return;
    }
    if (repeat) { setPhase('done'); return; }
    if (isComplete(p)) {
      setFirstTime(await completeLesson(lesson!.id));
      setPhase('done');
    } else setPhase('pause');
    window.scrollTo(0, 0);
  }

  function continueRest() {
    const rest = SECTIONS.map((_, i) => i).filter((i) => !progress!.sections.includes(i) && (voice || !SECTIONS[i].voice));
    if (!rest.length) { go('/'); return; }
    setPlan(rest);
    setCursor(0);
    setPhase('run');
  }

  const header = (
    <header class="stack" style={{ gap: '10px' }}>
      <div class="row between">
        <button type="button" class="icon-btn" aria-label="Darsdan chiqish" onClick={() => { tts.stop(); go('/', true); }}><IClose /></button>
        <div class="grow center">
          <div class="small muted">{lesson.n}-dars · {lesson.title}</div>
          <div class="h3">{phase === 'run' && sec ? sec.title : phase === 'pause' ? 'Bugungi reja' : 'Natija'}</div>
        </div>
        <span style={{ width: '44px' }} />
      </div>
      <div class="segs" style={{ gridTemplateColumns: `repeat(${SECTIONS.length}, 1fr)` }} aria-label={`${progress.sections.length} / ${SECTIONS.length} bo‘lim bajarildi`}>
        {SECTIONS.map((_, i) => (
          <span key={i} style={i === secIdx && phase === 'run' ? { outline: '2px solid var(--gold)', outlineOffset: '1px' } : undefined}>
            <i style={{ width: progress.sections.includes(i) ? '100%' : '0%' }} />
          </span>
        ))}
      </div>
    </header>
  );

  if (phase === 'pause') {
    const left = SECTIONS.filter((x, i) => !progress.sections.includes(i) && (voice || !x.voice));
    return (
      <main class="screen">
        {header}
        <Celebrate title="Bugungi rejangiz bajarildi!" big="✓">
          Qolgan bo‘limlar: {left.map((x) => x.title.toLowerCase()).join(', ')}. Ular ertaga davom etadi.
        </Celebrate>
        <button type="button" class="btn btn-primary btn-block" onClick={continueRest}>Hozir davom etish</button>
        <button type="button" class="btn btn-outline btn-block" onClick={() => go('/', true)}>Bosh sahifa</button>
      </main>
    );
  }

  if (phase === 'done') {
    const voiceLeft = !repeat && SECTIONS.some((x, i) => x.voice && !progress.sections.includes(i));
    return (
      <main class="screen">
        <Celebrate title={repeat ? 'Takrorlash tugadi!' : `${lesson.n}-dars tugadi!`} big={score ? `${score[0]}/${score[1]}` : '✓'}>
          {firstTime ? '10 ta yangi so‘z takrorlash tizimiga qo‘shildi: birinchi takrorlash bir necha daqiqadan keyin, keyin esa tobora uzoqroq oraliqlarda.' : 'Barakalla! Bilimingiz mustahkamlandi.'}
        </Celebrate>
        {voiceLeft && <div class="tip small">Tinglash va gapirish mashqlari qoldi — ovozli rejimda shu darsni qayta ochib bajarishingiz mumkin.</div>}
        <button type="button" class="btn btn-gold btn-block" onClick={() => go('/review', true)}>So‘zlarni takrorlash</button>
        <button type="button" class="btn btn-outline btn-block" onClick={() => go('/', true)}>Bosh sahifa</button>
      </main>
    );
  }

  if (!sec) return <main class="screen">{header}<Empty title="Bu dars bo‘limlari bajarilgan" /></main>;
  const props: SectionProps = { lesson, voice, onDone: finishSection };
  const Comp = COMPONENTS[sec.id];
  return (
    <main class="screen" key={`${secIdx}-${cursor}`}>
      {header}
      {sec.id === 'quiz' ? <QuizSection {...props} onScore={(a, b) => setScore([a, b])} /> : <Comp {...props} />}
    </main>
  );
}
