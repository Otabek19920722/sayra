// "Bugun" — bosh sahifa: bugungi dars, vaqt tanlash, rejim, takrorlash va o‘qish xonasi.
import { LESSONS } from '../content/lessons';
import { hasAi } from '../ai/router';
import { Bird, Logo } from '../components/Logo';
import { IBook, IClock, IFlame, IKey, ILetters, IMic, IMute, IPlay, IRepeat, IUser } from '../components/Icons';
import { BottomNav } from '../components/ui';
import { db, streak } from '../lib/db';
import { useAsync, useSettings } from '../lib/hooks';
import { getProgress, levelProgress, nextLesson, planMinutes, planSections, SECTIONS } from '../lib/progress';
import { go } from '../lib/router';
import { setSettings } from '../lib/settings';
import { dueCount, wordStats } from '../lib/srs';

const MINUTES = [10, 20, 30, 45];

export function greeting(d = new Date()): string {
  const h = d.getHours();
  if (h >= 4 && h < 11) return 'Xayrli tong';
  if (h >= 11 && h < 17) return 'Xayrli kun';
  return 'Xayrli kech';
}

export function Today({ path }: { path: string }) {
  const s = useSettings();
  const { data } = useAsync(async () => {
    const [stats, due, days, lesson, texts, phonics, cards] = await Promise.all([
      wordStats(), dueCount(), streak(), nextLesson(), db.texts.count(), db.kv.get('phonicsDone'), db.cards.count(),
    ]);
    const progress = lesson ? await getProgress(lesson.id) : null;
    return { stats, due, days, lesson, progress, texts, cards, phonicsDone: !!phonics?.v };
  }, []);

  const lesson = data?.lesson;
  const plan = lesson && data?.progress ? planSections(data.progress, s.minutes, s.mode) : [];
  const lp = levelProgress(s.level, data?.stats.known ?? 0);
  const needPhonics = s.level === 'A0' && data && !data.phonicsDone;

  return (
    <>
      <main class="screen with-nav">
        <header class="row between">
          <Logo size={32} />
          <div class="row" style={{ gap: '8px' }}>
            <span class="streak" title="Ketma-ket kunlar"><IFlame size={18} />{data?.days ?? 0} kun</span>
            <button type="button" class="icon-btn" aria-label="Profil" onClick={() => go('/profile')}><IUser /></button>
          </div>
        </header>

        <div>
          <h1 class="h1">{greeting()}{s.name ? `, ${s.name}` : ''}!</h1>
          <p class="muted" style={{ marginTop: '4px' }}>
            {data?.stats.known ?? 0} so‘z bilasiz · {lp.next} darajagacha {lp.pct}%
          </p>
        </div>

        {needPhonics && (
          <button type="button" class="card row" style={{ textAlign: 'left', gap: '12px', width: '100%', color: 'inherit' }} onClick={() => go('/phonics')}>
            <span class="tile" style={{ border: 0, padding: 0, background: 'transparent' }}><span class="ico gold"><ILetters /></span></span>
            <span class="grow"><b>Avval: Harflar va tovushlar</b><br /><span class="small muted">Ingliz harflari qanday o‘qilishini 10 daqiqada bilib oling</span></span>
          </button>
        )}

        {lesson ? (
          <section class="hero" aria-label="Bugungi dars">
            <Bird class="hero-bird" size={150} gold="var(--gold)" ink="var(--hero-bg)" />
            <div class="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
              <span class="pill">{lesson.n}-dars · {lesson.level}</span>
              <span class="pill"><IClock size={14} />~{plan.length ? planMinutes(plan) : s.minutes} daq</span>
            </div>
            <h2 class="h2" style={{ marginTop: '10px' }}>{lesson.title}</h2>
            <p class="muted small" style={{ marginTop: '4px' }}>10 ta yangi so‘z · Grammatika: {lesson.grammar.title}</p>
            <div class="segs" style={{ gridTemplateColumns: `repeat(${SECTIONS.length}, 1fr)`, marginTop: '14px' }} aria-hidden="true">
              {SECTIONS.map((_, i) => (
                <span key={i} style={{ background: 'var(--hero-track)' }}>
                  <i style={{ width: data?.progress?.sections.includes(i) ? '100%' : '0%', background: 'var(--gold)' }} />
                </span>
              ))}
            </div>
            <p class="small" style={{ marginTop: '14px', fontWeight: 500 }}>Bugun qancha vaqtingiz bor?</p>
            <div class="chips" role="group" aria-label="Dars vaqti" style={{ marginTop: '8px' }}>
              {MINUTES.map((m) => (
                <button type="button" class="chip" key={m} aria-pressed={s.minutes === m} onClick={() => setSettings({ minutes: m })}>{m} daq</button>
              ))}
            </div>
            <button type="button" class="btn btn-gold btn-block" style={{ marginTop: '14px' }} onClick={() => go(`/lesson/${lesson.id}`)}>
              <IPlay size={20} />{data?.progress?.sections.length ? 'Darsni davom ettirish' : 'Darsni boshlash'}
            </button>
            {plan.length > 0 && plan.length < SECTIONS.length && (
              <p class="tiny muted center" style={{ marginTop: '8px' }}>
                Bugun: {plan.map((i) => SECTIONS[i].title.toLowerCase()).join(', ')}
              </p>
            )}
          </section>
        ) : data ? (
          <section class="hero" aria-label="Darslar">
            <Bird class="hero-bird" size={150} gold="var(--gold)" ink="var(--hero-bg)" />
            <h2 class="h2">Barcha {LESSONS.length} dars tugatildi!</h2>
            <p class="muted small" style={{ marginTop: '6px' }}>Keyingi darslar tayyorlanmoqda. Hozircha takrorlash va o‘qish xonasida mashq qiling.</p>
            <button type="button" class="btn btn-gold btn-block" style={{ marginTop: '14px' }} onClick={() => go('/lessons')}>Darslar ro‘yxati</button>
          </section>
        ) : (
          <section class="hero" style={{ minHeight: '260px' }} aria-busy="true" />
        )}

        <div class="seg" role="group" aria-label="Rejim">
          <button type="button" aria-pressed={s.mode === 'voice'} onClick={() => setSettings({ mode: 'voice' })}><IMic size={18} />Ovozli</button>
          <button type="button" aria-pressed={s.mode === 'silent'} onClick={() => setSettings({ mode: 'silent' })}><IMute size={18} />Ovozsiz</button>
        </div>

        <div class="tiles">
          <button type="button" class="tile" onClick={() => go('/review')}>
            <span class="ico"><IRepeat size={20} /></span>
            <span class="t">Takrorlash</span>
            <span class="s">{data ? (data.due ? `${data.due} so‘z kutmoqda` : data.cards ? 'Hammasi takrorlandi ✓' : 'Darsdan keyin boshlanadi') : '…'}</span>
          </button>
          <button type="button" class="tile" onClick={() => go('/read')}>
            <span class="ico gold"><IBook size={20} /></span>
            <span class="t">O‘qish xonasi</span>
            <span class="s">{data?.texts ? `${data.texts} ta matningiz bor` : '4 ta tayyor hikoya'}</span>
          </button>
        </div>

        {!hasAi() && s.onboarded && (
          <button type="button" class="card row" style={{ textAlign: 'left', gap: '12px', width: '100%', color: 'inherit' }} onClick={() => go('/settings')}>
            <span class="tile" style={{ border: 0, padding: 0, background: 'transparent' }}><span class="ico"><IKey size={20} /></span></span>
            <span class="grow"><b>AI ustozni ulang (bepul)</b><br /><span class="small muted">Yozganingizni tekshirish, istalgan so‘z ma’nosi va yangi hikoyalar uchun</span></span>
          </button>
        )}
      </main>
      <BottomNav path={path} />
    </>
  );
}
