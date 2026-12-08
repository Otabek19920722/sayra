// Sayra ikonkalarini bulbul logotipidan yaratadi (bir martalik skript).
// Ishga tushirish: node scripts/make-icons.mjs  (/tmp/iconkit ichida @resvg/resvg-js o‘rnatilgan bo‘lishi kerak)
import { Resvg } from '/tmp/iconkit/node_modules/@resvg/resvg-js/index.js';
import { writeFileSync } from 'node:fs';

const TEAL = '#0B5F68', GOLD = '#E8B84A';
// 64-birlikli to‘r: o‘ngga qaragan, sayrayotgan bulbul (src/components/Logo.tsx bilan bir xil)
const bird = (g, t) => `
  <circle cx="41" cy="21" r="8.2" fill="${g}"/>
  <ellipse cx="29" cy="33" rx="16.6" ry="9.9" transform="rotate(-30 29 33)" fill="${g}"/>
  <path d="M19.6 38.2 5.6 47.4 10 49.6 7.6 54.4 22.9 43.4Z" fill="${g}"/>
  <path d="M47.6 18.4 57.2 19.4 48.2 23.4Z" fill="${g}"/>
  <circle cx="43.4" cy="19.4" r="1.8" fill="${t}"/>
  <path d="M17.5 38.2C21.5 29.5 30.5 24.6 39.6 25.6 34.4 31.6 26.6 36.4 17.5 38.2Z" fill="none" stroke="${t}" stroke-width="1.9" stroke-linejoin="round"/>
  <path d="M60.4 14.6a7.4 7.4 0 0 1 0 10.4" fill="none" stroke="${g}" stroke-width="2.6" stroke-linecap="round"/>
  <path d="M64.6 10.8a12.6 12.6 0 0 1 0 18" fill="none" stroke="${g}" stroke-width="2.6" stroke-linecap="round"/>`;

const rounded = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" rx="16" fill="${TEAL}"/><g transform="translate(5.2 8.6) scale(0.86)">${bird(GOLD, TEAL)}</g></svg>`;
const fullBleed = (s) => {
  const tx = 36 - 35.8 * s, ty = 36 - 31.9 * s;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72"><rect width="72" height="72" fill="${TEAL}"/><g transform="translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${s})">${bird(GOLD, TEAL)}</g></svg>`;
};

const out = '/home/claude/sayra/public/icons/';
writeFileSync(out + 'favicon.svg', rounded);
const render = (svg, size, file) => writeFileSync(out + file, new Resvg(svg, { fitTo: { mode: 'width', value: size } }).render().asPng());
render(rounded, 192, 'icon-192.png');
render(rounded, 512, 'icon-512.png');
render(fullBleed(0.7), 512, 'maskable-512.png');
render(fullBleed(0.8), 180, 'apple-touch-icon.png');
console.log('ikonkalar tayyor');
