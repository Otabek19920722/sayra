// "Ayting" — mikrofon orqali talaffuzni taxminiy tekshirish.
import { useEffect, useRef, useState } from 'preact/hooks';
import { listenErrorText, stt, tts } from '../lib/speech';
import { compareSpeech, type SpeechResult } from '../lib/text';
import { IMic, ISpeaker, ISlow } from './Icons';

export function scoreMessage(score: number): string {
  if (score >= 90) return 'Zo‘r! Juda aniq aytdingiz.';
  if (score >= 70) return 'Yaxshi! Qizil belgilangan so‘zlarni yana bir bor ayting.';
  if (score >= 40) return 'Yomon emas. Avval tinglang, keyin sekinroq takrorlang.';
  return 'Telefon tushunmadi. Sekin variantini tinglab, so‘zma-so‘z takrorlang.';
}

export function SpeakCheck({ target, onResult, autoFocus }: { target: string; onResult?: (score: number, said: string) => void; autoFocus?: boolean }) {
  const [phase, setPhase] = useState<'idle' | 'listening' | 'done' | 'error'>('idle');
  const [partial, setPartial] = useState('');
  const [result, setResult] = useState<SpeechResult | null>(null);
  const [err, setErr] = useState('');
  const ctrl = useRef<AbortController | null>(null);

  useEffect(() => () => ctrl.current?.abort(), []);

  async function start() {
    if (phase === 'listening') { ctrl.current?.abort(); return; }
    tts.stop();
    setPhase('listening');
    setPartial('');
    ctrl.current = new AbortController();
    try {
      const r = await stt.listen({ onPartial: setPartial, signal: ctrl.current.signal });
      // Bir nechta taxminlardan eng mosini olamiz
      const best = [r.text, ...r.alternatives].map((t) => ({ t, c: compareSpeech(target, t) })).sort((a, b) => b.c.score - a.c.score)[0];
      setResult(best.c);
      setPartial(best.t);
      setPhase('done');
      onResult?.(best.c.score, best.t);
    } catch (e) {
      if (e === 'aborted') { setPhase('idle'); return; }
      setErr(listenErrorText(e));
      setPhase('error');
    }
  }

  return (
    <div class="stack" style={{ alignItems: 'center', gap: '12px' }}>
      <div class="row" style={{ gap: '10px' }}>
        <button type="button" class="icon-btn soft" aria-label="Tinglash" onClick={() => tts.speak(target)}><ISpeaker /></button>
        <button type="button" class={'mic-big' + (phase === 'listening' ? ' on' : '')} aria-label={phase === 'listening' ? 'To‘xtatish' : 'Gapirish'} onClick={start} autoFocus={autoFocus}>
          <IMic size={30} />
        </button>
        <button type="button" class="icon-btn soft" aria-label="Sekin tinglash" onClick={() => tts.speak(target, { slow: true })}><ISlow /></button>
      </div>
      <p class="small muted center" aria-live="polite">
        {phase === 'idle' && 'Mikrofonni bosing va gapni ayting'}
        {phase === 'listening' && (partial || 'Tinglayapman…')}
        {phase === 'error' && err}
      </p>
      {phase === 'done' && result && (
        <div class="stack" style={{ width: '100%' }}>
          <div class="said" aria-label="Natija">
            {result.words.map((w, i) => <span key={i} class={w.ok ? 'y' : 'n'}>{w.w}</span>)}
          </div>
          <div class={'feedback ' + (result.score >= 70 ? 'ok' : 'bad')}>
            <b>{result.score}%</b> — {scoreMessage(result.score)}
            <div class="tiny muted" style={{ marginTop: '4px' }}>Telefon eshitgani: “{partial}”</div>
          </div>
        </div>
      )}
    </div>
  );
}
