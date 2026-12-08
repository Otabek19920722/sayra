// "Harflar va tovushlar" (A0): alifbo, qiyin tovush juftliklari, o‘qilmaydigan harflar.
import { useMemo, useState } from 'preact/hooks';
import { ALPHABET, SILENT_LETTERS, SOUND_GROUPS, type SoundGroup } from '../content/phonics';
import { IPlay } from '../components/Icons';
import { Bar, Celebrate, Choice, SayBtn, SectionTitle, TopBar } from '../components/ui';
import { db } from '../lib/db';
import { toast } from '../lib/hooks';
import { go } from '../lib/router';
import { tts } from '../lib/speech';
import { shuffle } from '../lib/text';

export function PhonicsScreen() {
  const [drill, setDrill] = useState<SoundGroup | null>(null);
  if (drill) return <PairDrill group={drill} onExit={() => setDrill(null)} />;
  return (
    <main class="screen">
      <TopBar title="Harflar va tovushlar" backTo="/profile" />
      <p class="muted">Ingliz tilida harf yozilishi va o‘qilishi ko‘pincha farq qiladi. Bu bo‘lim — eng muhim tovushlar. Ovozni yoqing.</p>

      <SectionTitle note="harfni bosing">1. Alifbo</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: '8px' }}>
        {ALPHABET.map((a) => (
          <button type="button" key={a.l} class="tile center" style={{ padding: '10px 4px' }} onClick={() => tts.speak(`${a.l}. ${a.ex}.`, { slow: true })}>
            <span style={{ display: 'block', fontSize: '26px', fontWeight: 700, color: 'var(--primary)' }} lang="en">{a.l}{a.l.toLowerCase()}</span>
            <span class="tiny muted" style={{ display: 'block' }}>{a.name}</span>
            <span class="tiny" style={{ display: 'block' }} lang="en">{a.ex}</span>
          </button>
        ))}
      </div>

      <SectionTitle>2. Qiyin tovushlar</SectionTitle>
      {SOUND_GROUPS.map((g) => (
        <div class="card stack" style={{ gap: '10px' }} key={g.id}>
          <b>{g.title}</b>
          <p class="small">{g.tip}</p>
          {g.pairs.map((p) => (
            <div class="row" style={{ gap: '8px' }} key={p.a}>
              <button type="button" class="btn btn-outline btn-sm grow" onClick={() => tts.speak(p.a, { slow: true })}><span lang="en">{p.a}</span><span class="muted tiny">{p.aUz}</span></button>
              <button type="button" class="btn btn-outline btn-sm grow" onClick={() => tts.speak(p.b, { slow: true })}><span lang="en">{p.b}</span><span class="muted tiny">{p.bUz}</span></button>
            </div>
          ))}
          <button type="button" class="btn btn-soft btn-sm" onClick={() => setDrill(g)}><IPlay size={16} />Farqini eshita olasizmi? Mashq</button>
        </div>
      ))}

      <SectionTitle>3. O‘qilmaydigan harflar</SectionTitle>
      <div class="list">
        {SILENT_LETTERS.map((x) => (
          <div class="li" key={x.w}>
            <span class="grow"><b lang="en">{x.w}</b> — {x.uz}<br /><span class="small muted">{x.note}</span></span>
            <SayBtn text={x.w} slow />
          </div>
        ))}
      </div>

      <button type="button" class="btn btn-primary btn-block" onClick={async () => { await db.kv.put({ k: 'phonicsDone', v: true }); toast('Barakalla! Endi 1-darsga o‘tamiz'); go('/', true); }}>
        Tugatdim
      </button>
    </main>
  );
}

function PairDrill({ group, onExit }: { group: SoundGroup; onExit: () => void }) {
  const items = useMemo(() => shuffle([...group.pairs, ...group.pairs]).map((p) => {
    const target = Math.random() < 0.5 ? p.a : p.b;
    return { p, target };
  }), [group.id]);
  const [i, setI] = useState(0);
  const [ok, setOk] = useState(0);
  const [answered, setAnswered] = useState(false);
  const it = items[i];
  if (!it) {
    return (
      <main class="screen">
        <Celebrate title={group.title} big={`${ok}/${items.length}`}>{ok >= items.length - 1 ? 'Ajoyib quloq!' : 'Yana bir oz mashq qilsangiz, farqni aniq eshitasiz.'}</Celebrate>
        <button type="button" class="btn btn-primary btn-block" onClick={onExit}>Ortga</button>
      </main>
    );
  }
  const options = [it.p.a, it.p.b];
  return (
    <main class="screen">
      <TopBar title={group.title} onBack={onExit} />
      <Bar value={i / items.length} />
      <div class="h3">Qaysi so‘zni eshitdingiz?</div>
      <button type="button" class="btn btn-soft btn-block" onClick={() => tts.speak(it.target)}><IPlay size={18} />Tinglash</button>
      <Choice key={i} options={options} answer={options.indexOf(it.target)} labelOf={(o) => <span lang="en">{o}</span>}
        onAnswer={(c) => { setAnswered(true); if (c) setOk(ok + 1); }} />
      {answered && <button type="button" class="btn btn-primary btn-block" onClick={() => { setAnswered(false); setI(i + 1); setTimeout(() => items[i + 1] && tts.speak(items[i + 1].target), 200); }}>Davom etish</button>}
    </main>
  );
}
