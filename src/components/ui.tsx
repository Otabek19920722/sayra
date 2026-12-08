// Umumiy interfeys bo‘laklari.
import type { ComponentChildren, JSX } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { back } from '../lib/router';
import { tts } from '../lib/speech';
import { IBack, IBook, IHome, INote, IRepeat, ISpeaker, IUser } from './Icons';
import { Khatam } from './Logo';

export function TopBar({ title, onBack, right, backTo = '/' }: { title?: ComponentChildren; onBack?: () => void; right?: ComponentChildren; backTo?: string }) {
  return (
    <header class="row between" style={{ minHeight: '44px' }}>
      <button type="button" class="icon-btn" aria-label="Orqaga" onClick={() => (onBack ? onBack() : back(backTo))}>
        <IBack />
      </button>
      <div class="grow h3 center" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</div>
      <div style={{ minWidth: '44px', display: 'flex', justifyContent: 'flex-end' }}>{right}</div>
    </header>
  );
}

const NAV = [
  { href: '/', label: 'Bugun', icon: IHome, match: (p: string) => p === '/' },
  { href: '/read', label: 'O‘qish', icon: IBook, match: (p: string) => p.startsWith('/read') },
  { href: '/review', label: 'Takrorlash', icon: IRepeat, match: (p: string) => p.startsWith('/review') },
  { href: '/mistakes', label: 'Xatolar', icon: INote, match: (p: string) => p.startsWith('/mistakes') },
  { href: '/profile', label: 'Profil', icon: IUser, match: (p: string) => ['/profile', '/settings', '/words', '/lessons', '/phonics'].some((x) => p.startsWith(x)) },
];

export function BottomNav({ path }: { path: string }) {
  return (
    <nav class="nav" aria-label="Asosiy menyu">
      <div class="nav-in">
        {NAV.map((n) => {
          const on = n.match(path);
          const Icon = n.icon;
          return (
            <a href={'#' + n.href} aria-current={on ? 'page' : undefined} key={n.href}>
              <span class="ni"><Icon size={21} /></span>
              <span>{n.label}</span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}

export function Sheet({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ComponentChildren }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return (
    <>
      <div class="backdrop" onClick={onClose} />
      <div class="sheet" role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={ref}>
        <div class="grab" />
        {children}
      </div>
    </>
  );
}

/** Kichik "tinglash" tugmasi. */
export function SayBtn({ text, slow, label = 'Tinglash', size = 20, soft = true }: { text: string; slow?: boolean; label?: string; size?: number; soft?: boolean }) {
  return (
    <button type="button" class={'icon-btn' + (soft ? ' soft' : '')} aria-label={label} onClick={(e) => { e.stopPropagation(); tts.speak(text, { slow }); }}>
      <ISpeaker size={size} />
    </button>
  );
}

export function Bar({ value }: { value: number }) {
  return <div class="bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value * 100)}><i style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} /></div>;
}

/** Variantli savol: bosilgandan keyin to‘g‘ri/noto‘g‘ri ko‘rsatiladi. */
export function Choice({ options, answer, onAnswer, explain, disabled, labelOf }: {
  options: string[];
  answer: number;
  onAnswer: (correct: boolean, picked: number) => void;
  explain?: ComponentChildren;
  disabled?: boolean;
  labelOf?: (o: string, i: number) => ComponentChildren;
}) {
  // Har bir savol uchun komponent `key` bilan qayta yaratiladi — holat o‘z-o‘zidan yangilanadi
  const [picked, setPicked] = useState<number | null>(null);
  const state = (i: number) => {
    if (picked === null) return undefined;
    if (i === answer) return 'right';
    if (i === picked) return 'wrong';
    return 'dim';
  };
  return (
    <div class="stack">
      <div class="options" role="group">
        {options.map((o, i) => (
          <button type="button" class="opt" key={i} data-state={state(i)} disabled={disabled || picked !== null}
            onClick={() => { setPicked(i); onAnswer(i === answer, i); }}>
            {labelOf ? labelOf(o, i) : o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div class={'feedback ' + (picked === answer ? 'ok' : 'bad')} role="status">
          <b>{picked === answer ? 'To‘g‘ri!' : 'Noto‘g‘ri.'}</b>
          {picked !== answer && <> To‘g‘ri javob: <b>{options[answer]}</b>{/[.!?…]$/.test(options[answer]) ? '' : '.'}</>}
          {explain && <div style={{ marginTop: '4px' }}>{explain}</div>}
        </div>
      )}
    </div>
  );
}

export function Celebrate({ title, big, children }: { title: string; big?: string; children?: ComponentChildren }) {
  return (
    <section class="celebrate" aria-live="polite">
      <Khatam id="khatam-cel" />
      {big && <div class="big">{big}</div>}
      <div class="h2" style={{ color: '#FFFFFF', marginTop: '6px' }}>{title}</div>
      {children && <div style={{ marginTop: '10px', color: '#CFE7E5' }}>{children}</div>}
    </section>
  );
}

export function Empty({ icon, title, text, children }: { icon?: JSX.Element; title: string; text?: string; children?: ComponentChildren }) {
  return (
    <div class="card center stack" style={{ alignItems: 'center', padding: '28px 18px' }}>
      {icon && <div class="tile" style={{ border: 0, padding: 0, background: 'transparent' }}><span class="ico" style={{ width: '48px', height: '48px', borderRadius: '14px' }}>{icon}</span></div>}
      <div class="h3">{title}</div>
      {text && <p class="muted small">{text}</p>}
      {children}
    </div>
  );
}

/** Bo‘lim sarlavhasi. */
export function SectionTitle({ children, note }: { children: ComponentChildren; note?: ComponentChildren }) {
  return (
    <div class="row between" style={{ marginTop: '6px' }}>
      <h2 class="h3">{children}</h2>
      {note && <span class="small muted">{note}</span>}
    </div>
  );
}

/** Ingliz gapida bitta so‘zni ajratib ko‘rsatish. */
export function Highlight({ text, word }: { text: string; word?: string | null }) {
  if (!word) return <>{text}</>;
  const m = text.match(new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-z]*`, 'i'));
  if (!m || m.index === undefined) return <>{text}</>;
  const i = m.index;
  return <>{text.slice(0, i)}<span class="hl">{m[0]}</span>{text.slice(i + m[0].length)}</>;
}
