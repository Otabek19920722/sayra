// "Profil": statistika, daraja, darslar ro‘yxati, mening so‘zlarim.
import { useState } from 'preact/hooks';
import { LESSONS, PLANNED } from '../content/lessons';
import { LEVEL_NAMES } from '../content/placement';
import { IBook, ICheck, IGear, ILetters, IList, ILock, INext, ITrophy } from '../components/Icons';
import { Bar, BottomNav, Empty, Sheet, TopBar } from '../components/ui';
import { WordCard } from '../components/WordCard';
import { dayKey, db, streak } from '../lib/db';
import { useAsync, useSettings } from '../lib/hooks';
import { doneLessonIds, LEVEL_WORDS, levelProgress } from '../lib/progress';
import { go } from '../lib/router';
import { wordStats } from '../lib/srs';
import type { Word, WordStatus } from '../lib/types';

export function ProfileScreen({ path }: { path: string }) {
  const s = useSettings();
  const { data } = useAsync(async () => {
    const [st, days, done, allDays, reviews] = await Promise.all([wordStats(), streak(), doneLessonIds(), db.days.toArray(), db.reviews.count()]);
    const byDate = new Map(allDays.map((d) => [d.date, d]));
    const last14 = Array.from({ length: 14 }, (_, k) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - k));
      const row = byDate.get(dayKey(d));
      return { label: d.getDate(), mins: Math.round((row?.seconds ?? 0) / 60), today: k === 13 };
    });
    const totalMin = Math.round(allDays.reduce((a, d) => a + d.seconds, 0) / 60);
    return { st, days, done: done.size, last14, totalMin, reviews };
  }, []);
  const lp = levelProgress(s.level, data?.st.known ?? 0);
  const max = Math.max(10, ...(data?.last14.map((d) => d.mins) ?? [0]));

  return (
    <>
      <main class="screen with-nav">
        <header class="row between">
          <div>
            <h1 class="h1">{s.name || 'Profil'}</h1>
            <p class="muted small">{LEVEL_NAMES[s.level]}</p>
          </div>
          <button type="button" class="icon-btn" aria-label="Sozlamalar" onClick={() => go('/settings')}><IGear /></button>
        </header>

        <div class="stats">
          <div class="stat"><b>{data?.days ?? 0}</b><span>kun ketma-ket</span></div>
          <div class="stat"><b>{data?.st.known ?? 0}</b><span>so‘z bilasiz</span></div>
          <div class="stat"><b>{data?.st.learning ?? 0}</b><span>o‘rganilmoqda</span></div>
          <div class="stat"><b>{data?.done ?? 0}</b><span>dars tugadi</span></div>
          <div class="stat"><b>{data?.reviews ?? 0}</b><span>takrorlash</span></div>
          <div class="stat"><b>{data?.totalMin ?? 0}</b><span>daqiqa jami</span></div>
        </div>

        <div class="card stack" style={{ gap: '10px' }}>
          <div class="row between"><b>So‘nggi 14 kun</b><span class="small muted">daqiqa</span></div>
          <div class="row" style={{ alignItems: 'flex-end', gap: '4px', height: '96px' }} role="img" aria-label="So‘nggi 14 kun faolligi">
            {data?.last14.map((d, k) => (
              <div key={k} class="grow" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', height: '100%', justifyContent: 'flex-end' }}>
                <div title={`${d.mins} daq`} style={{ width: '100%', maxWidth: '18px', height: `${Math.max(3, (d.mins / max) * 72)}px`, borderRadius: '6px', background: d.mins ? (d.today ? 'var(--gold)' : 'var(--primary)') : 'var(--surface-2)' }} />
                <span class="tiny muted">{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div class="card stack" style={{ gap: '10px' }}>
          <div class="row between"><b>{lp.next} darajagacha</b><span class="small muted">{lp.pct}%</span></div>
          <Bar value={lp.pct / 100} />
          <p class="tiny muted">So‘z boyligi bo‘yicha taxminiy hisob: {lp.next} uchun ~{LEVEL_WORDS[lp.next]} so‘z.</p>
          <button type="button" class="btn btn-outline btn-sm" onClick={() => go('/placement')}><ITrophy size={18} />{s.placementDone ? 'Daraja testini qayta topshirish' : 'Daraja testini topshirish'}</button>
        </div>

        <div class="list">
          <a class="li" href="#/lessons"><IBook /><span class="grow">Darslar ro‘yxati</span><INext size={18} /></a>
          <a class="li" href="#/phonics"><ILetters /><span class="grow">Harflar va tovushlar</span><INext size={18} /></a>
          <a class="li" href="#/words"><IList /><span class="grow">Mening so‘zlarim</span><INext size={18} /></a>
          <a class="li" href="#/settings"><IGear /><span class="grow">Sozlamalar</span><INext size={18} /></a>
        </div>
      </main>
      <BottomNav path={path} />
    </>
  );
}

export function LessonsList() {
  const { data: done } = useAsync(() => doneLessonIds(), []);
  const firstOpen = LESSONS.find((l) => !done?.has(l.id))?.id;
  return (
    <main class="screen">
      <TopBar title="Darslar" backTo="/profile" />
      <p class="muted small">A1 kursi: 20 dars. Har bir dars — 10 ta so‘z, grammatika, o‘qish, tinglash, gapirish, yozish va test.</p>
      <div class="list">
        {LESSONS.map((l) => (
          <a class="li" href={`#/lesson/${l.id}`} key={l.id}>
            <span class="pill" style={{ minWidth: '38px', justifyContent: 'center', background: done?.has(l.id) ? 'var(--ok-soft)' : undefined, color: done?.has(l.id) ? 'var(--ok)' : undefined }}>
              {done?.has(l.id) ? <ICheck size={14} /> : l.n}
            </span>
            <span class="grow"><b>{l.title}</b><br /><span class="small muted">{l.grammar.title}</span></span>
            {l.id === firstOpen && <span class="pill gold">Navbatda</span>}
          </a>
        ))}
        {PLANNED.map((p) => (
          <div class="li" key={p.n} style={{ opacity: 0.6 }}>
            <span class="pill plain" style={{ minWidth: '38px', justifyContent: 'center' }}>{p.n}</span>
            <span class="grow"><b>{p.title}</b><br /><span class="small muted">{p.grammar}</span></span>
            <ILock size={18} />
          </div>
        ))}
      </div>
      <p class="tiny muted center">A1 kursi to‘liq. Qulfli A2 darslari tayyorlanmoqda.</p>
    </main>
  );
}

const FILTERS: { id: WordStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'Hammasi' },
  { id: 'learning', label: 'O‘rganilmoqda' },
  { id: 'known', label: 'Bilaman' },
];

export function WordsList() {
  const s = useSettings();
  const [filter, setFilter] = useState<WordStatus | 'all'>('learning');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Word | null>(null);
  const { data } = useAsync(() => db.words.orderBy('addedAt').reverse().toArray(), []);
  const list = (data ?? []).filter((w) => (filter === 'all' || w.status === filter) && (!q || w.en.toLowerCase().includes(q.toLowerCase()) || (w.uz ?? '').toLowerCase().includes(q.toLowerCase())));
  return (
    <main class="screen">
      <TopBar title="Mening so‘zlarim" backTo="/profile" />
      <div class="seg" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }} role="group" aria-label="Saralash">
        {FILTERS.map((f) => <button type="button" key={f.id} aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>{f.label}</button>)}
      </div>
      <input class="input" type="search" placeholder="Qidirish…" value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} />
      {data && !list.length && <Empty title="So‘z yo‘q" text="Darslar va o‘qish xonasidagi so‘zlar shu yerda to‘planadi." />}
      {list.length > 0 && (
        <div class="list">
          {list.slice(0, 300).map((w) => (
            <button type="button" class="li" key={w.id} onClick={() => setOpen(w)}>
              <span class="grow"><b lang="en">{w.en}</b> <span class="muted small">{w.ipa}</span><br /><span class="small muted">{w.uz || '—'}</span></span>
              <span class={'pill ' + (w.status === 'known' ? '' : 'gold')}>{w.status === 'known' ? 'bilaman' : 'o‘rganilmoqda'}</span>
            </button>
          ))}
        </div>
      )}
      {list.length > 300 && <p class="tiny muted center">Birinchi 300 ta ko‘rsatildi — qidiruvdan foydalaning.</p>}
      <Sheet open={!!open} onClose={() => setOpen(null)} label="So‘z">
        {open && <WordCard word={open} voice={s.mode === 'voice'} />}
      </Sheet>
    </main>
  );
}

