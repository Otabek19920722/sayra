// Ilova karkasi: marshrutlar, xabarlar (toast) va yangilanish bildirishnomasi.
import { useEffect, useState } from 'preact/hooks';
import { useSettings, useToast } from './lib/hooks';
import { go, match, useRoute } from './lib/router';
import { LessonScreen } from './screens/Lesson';
import { AiTestScreen } from './screens/AiTest';
import { MistakesScreen } from './screens/Mistakes';
import { Onboarding } from './screens/Onboarding';
import { PhonicsScreen } from './screens/Phonics';
import { PlacementScreen } from './screens/Placement';
import { LessonsList, ProfileScreen, WordsList } from './screens/Profile';
import { ReaderList, ReaderView } from './screens/Reader';
import { ReviewScreen } from './screens/Review';
import { SettingsScreen } from './screens/Settings';
import { Today } from './screens/Today';

function Screen({ path }: { path: string }) {
  let m: Record<string, string> | null;
  if (path === '/welcome') return <Onboarding />;
  if (path === '/placement') return <PlacementScreen />;
  if ((m = match('/lesson/:id', path))) return <LessonScreen id={m.id} key={m.id} />;
  if (path === '/lessons') return <LessonsList />;
  if (path === '/read') return <ReaderList path={path} />;
  if ((m = match('/read/:kind/:id', path)) && (m.kind === 'b' || m.kind === 'u')) return <ReaderView kind={m.kind} id={m.id} key={path} />;
  if (path === '/review') return <ReviewScreen path={path} />;
  if (path === '/mistakes') return <MistakesScreen path={path} />;
  if (path === '/profile') return <ProfileScreen path={path} />;
  if (path === '/settings') return <SettingsScreen />;
  if (path === '/words') return <WordsList />;
  if (path === '/phonics') return <PhonicsScreen />;
  if (path === '/ai-test') return <AiTestScreen />;
  return <Today path="/" />;
}

export function App() {
  const path = useRoute();
  const s = useSettings();
  const msg = useToast();
  const [update, setUpdate] = useState(false);

  useEffect(() => {
    if (!s.onboarded && path !== '/welcome' && path !== '/placement') go('/welcome', true);
  }, [s.onboarded, path]);

  useEffect(() => {
    const on = () => setUpdate(true);
    window.addEventListener('sayra:update', on);
    return () => window.removeEventListener('sayra:update', on);
  }, []);

  return (
    <div class="app">
      <Screen path={path} key={path} />
      {msg && <div class="toast" role="status" aria-live="polite">{msg}</div>}
      {update && (
        <div class="toast row" role="status" style={{ gap: '10px' }}>
          <span>Yangi versiya tayyor</span>
          <button type="button" class="btn btn-gold btn-sm" style={{ minHeight: '36px' }} onClick={() => location.reload()}>Yangilash</button>
        </div>
      )}
    </div>
  );
}
