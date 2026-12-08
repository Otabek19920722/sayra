// Oddiy "#/yo‘l" marshrutlash (GitHub Pages’da ham, internetsiz ham ishlaydi).
import { useEffect, useState } from 'preact/hooks';

export function currentPath(): string {
  const h = typeof location !== 'undefined' ? location.hash.replace(/^#/, '') : '';
  return h || '/';
}

let depth = 0; // ilova ichida nechta sahifa ochildi (orqaga tugmasi uchun)

export function go(path: string, replace = false) {
  const target = '#' + path;
  if (location.hash === target) return;
  if (replace) location.replace(target);
  else {
    depth++;
    location.hash = path;
  }
  window.scrollTo(0, 0);
}

/** Orqaga: ilova ichida oldingi sahifa bo‘lsa — unga, aks holda fallback sahifaga. */
export function back(fallback = '/') {
  if (depth > 0) {
    depth--;
    history.back();
  } else go(fallback, true);
}

export function useRoute(): string {
  const [path, setPath] = useState(currentPath());
  useEffect(() => {
    const on = () => setPath(currentPath());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return path;
}

/** "/lesson/:id" kabi andoza bilan solishtirish. */
export function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean);
  const a = path.split('?')[0].split('/').filter(Boolean);
  if (p.length !== a.length) return null;
  const out: Record<string, string> = {};
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) out[p[i].slice(1)] = decodeURIComponent(a[i]);
    else if (p[i] !== a[i]) return null;
  }
  return out;
}
