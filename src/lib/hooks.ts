// Umumiy yordamchi hooklar va qisqa xabarlar (toast).
import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { getSettings, subscribe, type Settings } from './settings';

export function useSettings(): Settings {
  const [s, setS] = useState(getSettings());
  useEffect(() => subscribe(setS), []);
  return s;
}

/** Asinxron ma’lumot: { data, loading, error, reload }. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [state, setState] = useState<{ data?: T; loading: boolean; error?: unknown }>({ loading: true });
  const alive = useRef(true);
  const seq = useRef(0);
  const run = useCallback(() => {
    const my = ++seq.current;
    setState((s) => ({ ...s, loading: true }));
    fn().then(
      (data) => { if (alive.current && my === seq.current) setState({ data, loading: false }); },
      (error) => { if (alive.current && my === seq.current) setState({ loading: false, error }); },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => {
    alive.current = true;
    run();
    return () => { alive.current = false; };
  }, [run]);
  return { ...state, reload: run };
}

// ---------------- Toast ----------------
type ToastFn = (msg: string | null) => void;
const toastListeners = new Set<ToastFn>();
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function toast(msg: string, ms = 2800) {
  toastListeners.forEach((fn) => fn(msg));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastListeners.forEach((fn) => fn(null)), ms);
}

export function useToast(): string | null {
  const [m, setM] = useState<string | null>(null);
  useEffect(() => {
    toastListeners.add(setM);
    return () => { toastListeners.delete(setM); };
  }, []);
  return m;
}

/**
 * O‘qishga sarflangan vaqtni hisoblash: faqat ilova ekranda ko‘rinib turganda
 * va oxirgi 2 daqiqa ichida foydalanuvchi biror narsa bosgan bo‘lsa.
 */
export function useStudyTimer(onFlush: (seconds: number) => void) {
  const ref = useRef(onFlush);
  ref.current = onFlush;
  useEffect(() => {
    let acc = 0;
    let last = Date.now();
    let lastInput = Date.now();
    let visible = document.visibilityState === 'visible';
    const add = () => {
      const now = Date.now();
      if (visible && now - lastInput < 120_000) acc += Math.min(10, (now - last) / 1000);
      last = now;
      if (acc >= 30) { ref.current(Math.round(acc)); acc = 0; }
    };
    const input = () => { lastInput = Date.now(); };
    const vis = () => { add(); visible = document.visibilityState === 'visible'; last = Date.now(); };
    const id = setInterval(add, 5000);
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pointerdown', input, true);
    window.addEventListener('keydown', input, true);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pointerdown', input, true);
      window.removeEventListener('keydown', input, true);
      add();
      if (acc >= 5) ref.current(Math.round(acc));
    };
  }, []);
}
