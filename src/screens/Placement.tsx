// "Daraja testi": so‘z boyligi → grammatika → tinglash. Bilmagan savolda "Bilmayman" — taxmin qilinmaydi.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { BANDS, emptyAnswers, GRAMMAR, LEVEL_NAMES, levelFrom, LISTEN, shouldContinue, VOCAB, type Band } from '../content/placement';
import { IPlay, ISpeaker, ITrophy } from '../components/Icons';
import { Bar, Celebrate, TopBar } from '../components/ui';
import { db } from '../lib/db';
import { useSettings } from '../lib/hooks';
import { go } from '../lib/router';
import { setSettings } from '../lib/settings';
import { tts } from '../lib/speech';
import { upsertWord } from '../lib/srs';
import type { Level } from '../lib/types';

type Part = 'intro' | 'vocab' | 'grammar' | 'listen' | 'result';
const IDK = 'Bilmayman';

export function PlacementScreen() {
  const s = useSettings();
  const canListen = s.mode === 'voice' && tts.available;
  const [part, setPart] = useState<Part>('intro');
  const [band, setBand] = useState(0);
  const [qi, setQi] = useState(0);
  const [maxBand, setMaxBand] = useState(0);
  const [result, setResult] = useState<{ level: Level; scores: Record<Band, number> } | null>(null);
  const answers = useRef(emptyAnswers());
  const knownVocab = useRef<{ en: string; uz: string }[]>([]);
  const answeredCount = useRef(0);

  const items = useMemo(() => {
    const b = BANDS[band];
    if (part === 'vocab') return VOCAB.filter((x) => x.band === b);
    if (part === 'grammar') return GRAMMAR.filter((x) => x.band === b);
    if (part === 'listen') return LISTEN.filter((x) => x.band === b);
    return [];
  }, [part, band]);
  const it = items[qi] as (typeof VOCAB)[number] | (typeof GRAMMAR)[number] | (typeof LISTEN)[number] | undefined;

  useEffect(() => { if (part === 'listen' && it) tts.speak((it as (typeof LISTEN)[number]).en); }, [part, band, qi]);
  useEffect(() => () => tts.stop(), []);

  async function finish() {
    const r = levelFrom(answers.current);
    setResult(r);
    setPart('result');
    await setSettings({ level: r.level, placementDone: true, onboarded: true });
    for (const w of knownVocab.current) await upsertWord({ id: w.en, en: w.en, uz: w.uz, status: 'known', source: 'placement' });
    if (r.level !== 'A0') await db.kv.put({ k: 'phonicsDone', v: true });
  }

  function nextBandOrPart() {
    const cur = answers.current[BANDS[band]];
    if (part === 'vocab') {
      if (band < BANDS.length - 1 && shouldContinue(cur)) { setBand(band + 1); setQi(0); return; }
      setMaxBand(band);
      setPart('grammar'); setBand(0); setQi(0);
      return;
    }
    if (part === 'grammar') {
      const gOk = cur.grammar[0] / Math.max(1, cur.grammar[1]);
      if (band < maxBand && (gOk >= 0.5 || shouldContinue(cur))) { setBand(band + 1); setQi(0); return; }
      if (canListen) { setPart('listen'); setBand(0); setQi(0); return; }
      finish();
      return;
    }
    if (part === 'listen') {
      if (band < maxBand) { setBand(band + 1); setQi(0); return; }
      finish();
    }
  }

  function pick(i: number) {
    if (!it) return;
    const r = answers.current[BANDS[band]];
    const ok = i === it.answer;
    answeredCount.current++;
    if (part === 'vocab') {
      r.vocab = [r.vocab[0] + (ok ? 1 : 0), r.vocab[1] + 1];
      if (ok) knownVocab.current.push({ en: (it as (typeof VOCAB)[number]).en, uz: it.options[it.answer] });
    } else if (part === 'grammar') r.grammar = [r.grammar[0] + (ok ? 1 : 0), r.grammar[1] + 1];
    else r.listen = [r.listen[0] + (ok ? 1 : 0), r.listen[1] + 1];
    if (qi + 1 < items.length) setQi(qi + 1);
    else nextBandOrPart();
  }

  if (part === 'intro') {
    return (
      <main class="screen">
        <TopBar title="Daraja testi" backTo="/" />
        <div class="card stack" style={{ gap: '12px' }}>
          <ITrophy size={30} />
          <h1 class="h2">5–8 daqiqada darajangizni aniqlaymiz</h1>
          <p>Uch qism: <b>so‘zlar</b>, <b>grammatika</b>{canListen ? <>, <b>tinglash</b></> : null}. Savollar asta-sekin qiyinlashadi va bilim chegarangizda to‘xtaydi.</p>
          <div class="tip small">Bilmagan savolga <b>«Bilmayman»</b> ni bosing — taxmin qilmang. Shunda darslar aynan sizga mos tanlanadi.</div>
          {!canListen && <p class="small muted">Tinglash qismi o‘tkazib yuboriladi (ovozsiz rejim yoki ovoz mavjud emas).</p>}
        </div>
        <button type="button" class="btn btn-gold btn-block" onClick={() => setPart('vocab')}>Testni boshlash</button>
      </main>
    );
  }

  if (part === 'result' && result) {
    return (
      <main class="screen">
        <Celebrate title={LEVEL_NAMES[result.level]} big={result.level}>
          {result.level === 'A0' ? 'Noldan boshlaymiz: avval harflar va tovushlar, keyin 1-dars.'
            : result.level === 'A1' ? 'Asoslarni bilasiz. Darslar sizni A2 ga olib chiqadi.'
            : 'Yaxshi natija! Hozir A1 darslari tayyor — ular tez takrorlash bo‘ladi; o‘qish xonasida darajangizga mos hikoyalar o‘qing.'}
        </Celebrate>
        <div class="card stack" style={{ gap: '10px' }}>
          <b>Bosqichlar bo‘yicha</b>
          {BANDS.map((b) => {
            const a = answers.current[b];
            if (!a.vocab[1] && !a.grammar[1]) return null;
            return (
              <div class="stack" style={{ gap: '4px' }} key={b}>
                <div class="row between small"><span>{b}</span><span class="muted">{Math.round(result.scores[b] * 100)}%</span></div>
                <Bar value={result.scores[b]} />
              </div>
            );
          })}
          <p class="tiny muted">60% va undan yuqori — bosqich o‘zlashtirilgan. To‘g‘ri topgan so‘zlaringiz «bilaman» ro‘yxatiga qo‘shildi.</p>
        </div>
        <button type="button" class="btn btn-gold btn-block" onClick={() => go(result.level === 'A0' ? '/phonics' : '/', true)}>
          {result.level === 'A0' ? 'Harflar va tovushlardan boshlash' : 'Darslarni boshlash'}
        </button>
      </main>
    );
  }

  if (!it) return <main class="screen" aria-busy="true" />;
  const total = VOCAB.length / 2 + GRAMMAR.length / 2 + (canListen ? 4 : 0);
  const options = [...it.options, IDK];
  const partTitle = part === 'vocab' ? 'So‘zlar: ma’nosini tanlang' : part === 'grammar' ? 'Grammatika: bo‘sh joyga mosini tanlang' : 'Tinglash: nima deyildi?';

  return (
    <main class="screen">
      <TopBar title="Daraja testi" backTo="/" />
      <Bar value={Math.min(0.95, answeredCount.current / total)} />
      <div class="row between small muted"><span>{partTitle}</span><span>{BANDS[band]}</span></div>
      {part === 'vocab' && (
        <div class="row" style={{ gap: '10px' }}>
          <div class="word-big grow" lang="en" style={{ fontSize: '40px' }}>{(it as (typeof VOCAB)[number]).en}</div>
          {canListen && <button type="button" class="icon-btn soft" aria-label="Tinglash" onClick={() => tts.speak((it as (typeof VOCAB)[number]).en)}><ISpeaker /></button>}
        </div>
      )}
      {part === 'grammar' && (
        <div class="card stack" style={{ gap: '6px' }}>
          <div class="h2" lang="en">{(it as (typeof GRAMMAR)[number]).q}</div>
          <div class="small muted">{(it as (typeof GRAMMAR)[number]).uz}</div>
        </div>
      )}
      {part === 'listen' && (
        <button type="button" class="btn btn-soft btn-block" style={{ minHeight: '64px' }} onClick={() => tts.speak((it as (typeof LISTEN)[number]).en)}>
          <IPlay size={22} />Yana tinglash
        </button>
      )}
      <div class="options" key={`${part}-${band}-${qi}`}>
        {options.map((o, i) => (
          <button type="button" class="opt" key={i} onClick={() => pick(i === options.length - 1 ? -1 : i)}
            style={i === options.length - 1 ? { color: 'var(--muted)', borderStyle: 'dashed' } : undefined}>
            <span lang={part === 'grammar' && i < options.length - 1 ? 'en' : undefined}>{o}</span>
          </button>
        ))}
      </div>
      {part === 'listen' && <button type="button" class="btn btn-ghost btn-sm" onClick={() => finish()}>Eshita olmayman — tinglashni o‘tkazib yuborish</button>}
    </main>
  );
}
