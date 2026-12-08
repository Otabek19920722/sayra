// "Xatolar": barcha xatolar bir joyda va ular ustida qisqa mashq.
import { useMemo, useState } from 'preact/hooks';
import { CORE } from '../content/core';
import { INote, ITrash } from '../components/Icons';
import { Bar, BottomNav, Celebrate, Choice, Empty, SectionTitle } from '../components/ui';
import { db } from '../lib/db';
import { useAsync } from '../lib/hooks';
import { shuffle } from '../lib/text';
import type { Mistake } from '../lib/types';

const KIND: Record<Mistake['kind'], string> = { word: 'So‘zlar', grammar: 'Grammatika', writing: 'Yozish', speaking: 'Talaffuz' };

function usable(s: string | undefined): boolean {
  return !!s && s.trim() !== '' && s.trim() !== '—';
}

/** Mashq savoli: to‘g‘ri javob + sizning xatoingiz (yoki boshqa chalg‘ituvchi variantlar). */
export function mistakeQuestion(m: Mistake, all: Mistake[]): { options: string[]; answer: number } {
  const others = all.filter((x) => x.id !== m.id && x.kind === m.kind && usable(x.right) && x.right !== m.right).map((x) => x.right);
  const isEn = /^[A-Za-z][A-Za-z '’.,!?-]*$/.test(m.right);
  const fill = Object.values(CORE).map((w) => (isEn ? w.en : w.uz)).filter((x) => x !== m.right);
  const wrongs = usable(m.wrong) && m.wrong.trim().toLowerCase() !== m.right.trim().toLowerCase() ? [m.wrong] : [];
  const pool = shuffle([...new Set([...others, ...fill])]).filter((x) => !wrongs.includes(x));
  const distract = [...wrongs, ...pool].slice(0, wrongs.length ? 2 : 3);
  const options = shuffle([m.right, ...distract]);
  return { options, answer: options.indexOf(m.right) };
}

export function MistakesScreen({ path }: { path: string }) {
  const { data, reload } = useAsync(() => db.mistakes.orderBy('at').reverse().toArray(), []);
  const [practice, setPractice] = useState<Mistake[] | null>(null);
  const open = (data ?? []).filter((m) => !m.resolved);
  const solved = (data ?? []).filter((m) => m.resolved);

  if (practice) return <Practice list={practice} all={data ?? []} onExit={() => { setPractice(null); reload(); }} />;

  const groups = (['grammar', 'word', 'writing', 'speaking'] as const).map((k) => ({ k, items: open.filter((m) => m.kind === k) })).filter((g) => g.items.length);
  return (
    <>
      <main class="screen with-nav">
        <h1 class="h1">Xatolar</h1>
        <p class="muted" style={{ marginTop: '-6px' }}>Har bir xato — keyingi o‘sish nuqtasi. Ikki marta to‘g‘ri javob bersangiz, xato yopiladi.</p>
        {open.length > 0 ? (
          <button type="button" class="btn btn-gold btn-block" onClick={() => setPractice(shuffle(open.slice().sort((a, b) => b.count - a.count).slice(0, 12)))}>
            Xatolar ustida ishlash ({Math.min(12, open.length)})
          </button>
        ) : data ? (
          <Empty icon={<INote size={26} />} title="Ochiq xato yo‘q" text="Darslar, takrorlash va yozish mashqlaridagi xatolar shu yerga tushadi." />
        ) : null}

        {groups.map((g) => (
          <div class="stack" key={g.k}>
            <SectionTitle note={`${g.items.length} ta`}>{KIND[g.k]}</SectionTitle>
            {g.items.map((m) => (
              <div class="card stack" style={{ gap: '6px', padding: '12px 14px' }} key={m.id}>
                <div class="row between"><span class="small muted">{m.prompt}</span>{m.count > 1 && <span class="pill gold">×{m.count}</span>}</div>
                <div class="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
                  {usable(m.wrong) && <span style={{ color: 'var(--bad)', textDecoration: 'line-through' }}>{m.wrong}</span>}
                  {usable(m.wrong) && <span class="muted">→</span>}
                  <b style={{ color: 'var(--ok)' }}>{m.right}</b>
                </div>
                {m.explain && <div class="small">{m.explain}</div>}
              </div>
            ))}
          </div>
        ))}

        {solved.length > 0 && (
          <div class="row between card flat">
            <span class="small muted">Yopilgan xatolar: {solved.length} ta</span>
            <button type="button" class="btn btn-ghost btn-sm" onClick={async () => { await db.mistakes.bulkDelete(solved.map((m) => m.id!)); reload(); }}><ITrash size={18} />Tozalash</button>
          </div>
        )}
      </main>
      <BottomNav path={path} />
    </>
  );
}

function Practice({ list, all, onExit }: { list: Mistake[]; all: Mistake[]; onExit: () => void }) {
  const [i, setI] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [ok, setOk] = useState(0);
  const m = list[i];
  const q = useMemo(() => (m ? mistakeQuestion(m, all) : null), [i]);

  if (!m || !q) {
    return (
      <main class="screen">
        <Celebrate title="Mashq tugadi!" big={`${ok}/${list.length}`}>To‘g‘ri javob berilgan xatolar yopilish arafasida.</Celebrate>
        <button type="button" class="btn btn-primary btn-block" onClick={onExit}>Xatolar ro‘yxati</button>
      </main>
    );
  }
  return (
    <main class="screen">
      <div class="row between"><span class="small muted">Xato {i + 1} / {list.length}</span><button type="button" class="btn btn-ghost btn-sm" onClick={onExit}>Chiqish</button></div>
      <Bar value={i / list.length} />
      <div class="small muted">{KIND[m.kind]}: to‘g‘ri variantni tanlang</div>
      <div class="h3">{m.prompt}</div>
      <Choice key={i} options={q.options} answer={q.answer} explain={m.explain} onAnswer={async (c) => {
        setAnswered(true);
        if (c) {
          setOk((x) => x + 1);
          // Ikki marta to‘g‘ri javob — xato yopiladi
          const okCount = (m.okCount ?? 0) + 1;
          await db.mistakes.update(m.id!, { okCount, resolved: okCount >= 2 });
        } else {
          await db.mistakes.update(m.id!, { count: m.count + 1, okCount: 0, at: Date.now() });
        }
      }} />
      {answered && <button type="button" class="btn btn-primary btn-block" onClick={() => { setAnswered(false); setI(i + 1); }}>Davom etish</button>}
    </main>
  );
}
