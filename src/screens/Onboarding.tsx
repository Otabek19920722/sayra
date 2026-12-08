// "Kirish": birinchi ochilishda — ism, maqsad, mavzular va boshlang‘ich daraja.
import { useState } from 'preact/hooks';
import { Bird, Logo } from '../components/Logo';
import { IBook, IRepeat, ISpark } from '../components/Icons';
import { Bar } from '../components/ui';
import { go } from '../lib/router';
import { setSettings } from '../lib/settings';
import { useSettings } from '../lib/hooks';

const GOALS = [
  { id: 'daily', label: 'Kundalik muloqot va sayohat' },
  { id: 'work', label: 'Ish joyida chet elliklar bilan gaplashish' },
  { id: 'youtube', label: 'YouTube va internetdagi ishlar' },
  { id: 'other', label: 'Boshqa / o‘zim uchun' },
];
const TOPICS = ['Kundalik hayot', 'Ish joyida', 'Sayohat', 'Oila', 'Ovqat', 'Sog‘liq', 'Texnologiya', 'YouTube va media', 'Sport', 'Tabiat', 'Pul va xarid', 'Tarix'];

function Toggle({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" class="opt" aria-pressed={on} data-state={on ? 'right' : undefined} onClick={onClick} style={{ minHeight: '48px' }}>
      {on ? '✓ ' : ''}{label}
    </button>
  );
}

export function Onboarding() {
  const s = useSettings();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(s.name);
  const [goals, setGoals] = useState<string[]>(s.goals);
  const [topics, setTopics] = useState<string[]>(s.topics);
  const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
  const STEPS = 4;

  async function finish(level: 'A0' | 'test' | 'later') {
    await setSettings({ name: name.trim(), goals, topics, onboarded: true, ...(level === 'A0' ? { level: 'A0' as const } : {}) });
    if (level === 'test') go('/placement', true);
    else if (level === 'A0') go('/phonics', true);
    else go('/', true);
  }

  if (step === 0) {
    return (
      <main class="screen" style={{ justifyContent: 'space-between' }}>
        <Logo size={36} />
        <div class="stack" style={{ gap: '18px' }}>
          <Bird size={120} />
          <h1 class="h1">Ingliz tilini o‘zbek tilida, har kuni oz-ozdan</h1>
          <div class="stack" style={{ gap: '12px' }}>
            <div class="row" style={{ gap: '12px', alignItems: 'flex-start' }}><span class="tile" style={{ border: 0, padding: 0, background: 'transparent' }}><span class="ico"><IBook size={20} /></span></span><span>Har bir dars — kuchli ustoz kabi: so‘z, grammatika, o‘qish, tinglash, gapirish, yozish.</span></div>
            <div class="row" style={{ gap: '12px', alignItems: 'flex-start' }}><span class="tile" style={{ border: 0, padding: 0, background: 'transparent' }}><span class="ico gold"><IRepeat size={20} /></span></span><span>Matndagi notanish so‘zni bosing — u yodlab olguningizcha o‘z vaqtida takrorlanadi.</span></div>
            <div class="row" style={{ gap: '12px', alignItems: 'flex-start' }}><span class="tile" style={{ border: 0, padding: 0, background: 'transparent' }}><span class="ico"><ISpark size={20} /></span></span><span>AI ustoz yozganingizni tekshiradi va xatoni o‘zbekcha tushuntiradi.</span></div>
          </div>
        </div>
        <button type="button" class="btn btn-gold btn-block" onClick={() => setStep(1)}>Boshlash</button>
      </main>
    );
  }

  return (
    <main class="screen">
      <div class="row" style={{ gap: '12px' }}>
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => setStep(step - 1)}>Orqaga</button>
        <div class="grow"><Bar value={step / STEPS} /></div>
        <span class="small muted">{step}/{STEPS}</span>
      </div>

      {step === 1 && (
        <div class="stack" style={{ gap: '14px' }}>
          <h1 class="h2">Sizga qanday murojaat qilay?</h1>
          <input class="input" autoFocus placeholder="Ismingiz" value={name} onInput={(e) => setName((e.target as HTMLInputElement).value)} onKeyDown={(e) => { if (e.key === 'Enter') setStep(2); }} />
          <button type="button" class="btn btn-primary btn-block" onClick={() => setStep(2)}>{name.trim() ? 'Keyingisi' : 'O‘tkazib yuborish'}</button>
        </div>
      )}

      {step === 2 && (
        <div class="stack" style={{ gap: '14px' }}>
          <h1 class="h2">Ingliz tili sizga nima uchun kerak?</h1>
          <p class="muted small">Bir nechtasini tanlashingiz mumkin.</p>
          <div class="options">{GOALS.map((g) => <Toggle key={g.id} on={goals.includes(g.id)} label={g.label} onClick={() => setGoals(toggle(goals, g.id))} />)}</div>
          <button type="button" class="btn btn-primary btn-block" onClick={() => setStep(3)}>Keyingisi</button>
        </div>
      )}

      {step === 3 && (
        <div class="stack" style={{ gap: '14px' }}>
          <h1 class="h2">Qaysi mavzular qiziq?</h1>
          <p class="muted small">O‘qish xonasidagi hikoyalar shu mavzularda yoziladi.</p>
          <div class="row" style={{ flexWrap: 'wrap', gap: '8px' }}>
            {TOPICS.map((t) => (
              <button type="button" key={t} class="btn btn-sm" aria-pressed={topics.includes(t)} onClick={() => setTopics(toggle(topics, t))}
                style={{ border: '1px solid var(--line)', background: topics.includes(t) ? 'var(--primary)' : 'var(--surface)', color: topics.includes(t) ? 'var(--primary-ink)' : 'var(--ink)' }}>
                {t}
              </button>
            ))}
          </div>
          <button type="button" class="btn btn-primary btn-block" onClick={() => setStep(4)}>Keyingisi</button>
        </div>
      )}

      {step === 4 && (
        <div class="stack" style={{ gap: '14px' }}>
          <h1 class="h2">Ingliz tilini qanchalik bilasiz?</h1>
          <div class="options">
            <button type="button" class="opt" onClick={() => finish('A0')}><b>Umuman bilmayman</b><br /><span class="small muted">Harflar va tovushlardan, noldan boshlayman</span></button>
            <button type="button" class="opt" onClick={() => finish('test')}><b>Ozgina yoki yaxshi bilaman</b><br /><span class="small muted">5–8 daqiqalik daraja testini topshiraman (tavsiya)</span></button>
            <button type="button" class="opt" onClick={() => finish('later')}><b>Testni keyinroq topshiraman</b><br /><span class="small muted">Hozircha 1-darsdan boshlayman</span></button>
          </div>
        </div>
      )}
    </main>
  );
}
