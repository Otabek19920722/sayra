// Sayra — kirish nuqtasi.
import './styles/fonts.css';
import './styles/app.css';
import { render } from 'preact';
import { App } from './app';
import { loadSettings } from './lib/settings';

function fatal(text: string) {
  const el = document.getElementById('app')!;
  el.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'screen';
  box.innerHTML = '<div class="card"><b>Ilovani ochib bo‘lmadi</b><p class="small muted" style="margin-top:6px"></p></div>';
  box.querySelector('p')!.textContent = text;
  el.appendChild(box);
}

async function start() {
  try {
    await loadSettings();
  } catch {
    fatal('Telefon xotirasiga (IndexedDB) ruxsat yo‘q. Yashirin (incognito) rejimdan chiqing yoki Chrome’da oddiy oynada oching.');
    return;
  }
  render(<App />, document.getElementById('app')!);

  // Ma’lumotlar brauzer tomonidan o‘chirib yuborilmasligi uchun doimiy xotira so‘raymiz
  navigator.storage?.persist?.().catch(() => undefined);

  if ('serviceWorker' in navigator && import.meta.env.PROD) {
    const hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController) window.dispatchEvent(new Event('sayra:update'));
    });
  }
}

start();
