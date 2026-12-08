// "Sozlamalar": profil, dars, ovoz, ko‘rinish, AI kalitlari, zaxira nusxa.
import { useRef, useState } from 'preact/hooks';
import { testProvider, resetAiState } from '../ai/router';
import { GEMINI_MODELS, PROVIDERS } from '../ai/providers';
import { IDown, IDownload, IEye, IKey, IUp, IUpload } from '../components/Icons';
import { SectionTitle, TopBar } from '../components/ui';
import { downloadJson, exportAll, importAll, validateBackup } from '../lib/backup';
import { dayKey, db } from '../lib/db';
import { toast, useSettings } from '../lib/hooks';
import { setSettings, type ProviderId } from '../lib/settings';
import { tts } from '../lib/speech';

const KEY_HELP: Record<ProviderId, { url: string; host: string; steps: string; note: string }> = {
  gemini: {
    url: 'https://aistudio.google.com/apikey',
    host: 'aistudio.google.com/apikey',
    steps: 'Google hisobingiz bilan kiring → «Create API key» → kalitni nusxalang va shu yerga qo‘ying.',
    note: 'Eng kuchli bepul variant, rasmdan matn o‘qiy oladi. Bepul rejimda yuborilgan matnlar Google xizmatlarini yaxshilash uchun ishlatilishi mumkin — shaxsiy ma’lumot yozmang.',
  },
  groq: {
    url: 'https://console.groq.com/keys',
    host: 'console.groq.com/keys',
    steps: 'Google orqali kiring → «Create API Key» → nom bering → kalitni nusxalang.',
    note: 'Juda tez, kartasiz bepul. Gemini limiti tugasa, avtomatik shu ishlaydi.',
  },
  openrouter: {
    url: 'https://openrouter.ai/keys',
    host: 'openrouter.ai/keys',
    steps: 'Google orqali kiring → «Create API Key» → kalitni nusxalang.',
    note: 'Zaxira: bepul modellar, kuniga taxminan 50 ta so‘rov.',
  },
};

export function SettingsScreen() {
  const s = useSettings();
  const [show, setShow] = useState<Record<string, boolean>>({});
  const [test, setTest] = useState<Record<string, { busy?: boolean; ok?: boolean; text?: string }>>({});
  const [withKeys, setWithKeys] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function check(id: ProviderId) {
    const key = s.keys[id];
    if (!key.trim()) { toast('Avval kalitni kiriting'); return; }
    setTest((t) => ({ ...t, [id]: { busy: true } }));
    const r = await testProvider(id, key);
    setTest((t) => ({ ...t, [id]: { ok: r.ok, text: r.text } }));
  }

  function move(id: ProviderId, dir: -1 | 1) {
    const order = s.aiOrder.slice();
    const i = order.indexOf(id);
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    [order[i], order[j]] = [order[j], order[i]];
    setSettings({ aiOrder: order });
  }

  async function doExport() {
    const b = await exportAll(withKeys);
    downloadJson(b, `sayra-zaxira-${dayKey()}.json`);
    toast('Zaxira fayli yuklab olindi');
  }

  async function doImport(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    try {
      const json = JSON.parse(await f.text());
      if (!validateBackup(json)) { toast('Bu Sayra zaxira fayli emas'); return; }
      if (!confirm('Hozirgi ma’lumotlar zaxiradagilar bilan almashtirilsinmi?')) return;
      await importAll(json);
      toast('Zaxiradan tiklandi');
    } catch {
      toast('Faylni o‘qib bo‘lmadi');
    }
  }

  async function wipe() {
    if (!confirm('Barcha so‘zlar, yutuqlar va sozlamalar o‘chiriladi. Davom etasizmi?')) return;
    if (!confirm('Haqiqatan ham? Bu amalni qaytarib bo‘lmaydi.')) return;
    await db.delete();
    location.replace(location.pathname);
  }

  return (
    <main class="screen">
      <TopBar title="Sozlamalar" backTo="/profile" />

      <SectionTitle>Profil</SectionTitle>
      <div class="field">
        <label for="name">Ismingiz</label>
        <input id="name" class="input" value={s.name} onChange={(e) => setSettings({ name: (e.target as HTMLInputElement).value.trim() })} />
      </div>

      <SectionTitle>Dars</SectionTitle>
      <div class="field">
        <label for="npd">Kuniga yangi so‘zlar (takrorlashga)</label>
        <select id="npd" class="select" value={String(s.newPerDay)} onChange={(e) => setSettings({ newPerDay: Number((e.target as HTMLSelectElement).value) })}>
          {[5, 10, 15, 20, 30].map((n) => <option value={n} key={n}>{n} ta</option>)}
        </select>
        <span class="tiny muted">Darsdagi so‘zlar bundan tashqari. O‘qish xonasidan qo‘shilgan so‘zlar shu tezlikda takrorlashga kiradi.</span>
      </div>

      <SectionTitle>Ovoz</SectionTitle>
      <div class="field">
        <label for="rate">Oddiy tezlik: {s.ttsRate.toFixed(2)}</label>
        <input id="rate" type="range" min="0.6" max="1.2" step="0.05" value={s.ttsRate} onChange={(e) => setSettings({ ttsRate: Number((e.target as HTMLInputElement).value) })} />
      </div>
      <div class="field">
        <label for="slow">«Sekin» tezligi: {s.slowRate.toFixed(2)}</label>
        <input id="slow" type="range" min="0.4" max="0.9" step="0.05" value={s.slowRate} onChange={(e) => setSettings({ slowRate: Number((e.target as HTMLInputElement).value) })} />
      </div>
      <button type="button" class="btn btn-soft btn-sm" onClick={() => tts.speak('Hello! Nice to meet you. Where are you from?')}>Sinab ko‘rish</button>
      {!tts.available && <p class="small" style={{ color: 'var(--bad)' }}>Bu brauzerda ovozli o‘qish yo‘q. Telefonda Chrome’dan foydalaning.</p>}

      <SectionTitle>Ko‘rinish</SectionTitle>
      <div class="seg" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }} role="group" aria-label="Mavzu">
        {([['auto', 'Avto'], ['light', 'Kunduzgi'], ['dark', 'Tungi']] as const).map(([v, l]) => (
          <button type="button" key={v} aria-pressed={s.theme === v} onClick={() => setSettings({ theme: v })}>{l}</button>
        ))}
      </div>
      <p class="tiny muted">«Avto» — telefon tungi rejimga o‘tganda ilova ham qorong‘i bo‘ladi.</p>

      <SectionTitle note="bepul">AI ustoz</SectionTitle>
      <p class="small muted">Kalitlar faqat shu telefonda saqlanadi. Birinchi xizmat ishlamasa, keyingisi avtomatik ulanadi. Kamida bittasini qo‘shing — Gemini tavsiya qilinadi.</p>
      {s.aiOrder.map((id, idx) => {
        const p = PROVIDERS[id];
        const h = KEY_HELP[id];
        const t = test[id];
        return (
          <div class="card stack" style={{ gap: '10px' }} key={id}>
            <div class="row between">
              <div class="row" style={{ gap: '8px' }}><IKey size={18} /><b>{idx + 1}. {p.label}</b></div>
              <div class="row" style={{ gap: '4px' }}>
                <button type="button" class="icon-btn" aria-label="Yuqoriga" disabled={idx === 0} onClick={() => move(id, -1)}><IUp size={18} /></button>
                <button type="button" class="icon-btn" aria-label="Pastga" disabled={idx === s.aiOrder.length - 1} onClick={() => move(id, 1)}><IDown size={18} /></button>
              </div>
            </div>
            <p class="tiny muted">{h.note}</p>
            <div class="row" style={{ gap: '8px' }}>
              <input class="input grow" type={show[id] ? 'text' : 'password'} autoComplete="off" spellcheck={false} placeholder="API kalit" aria-label={`${p.label} kaliti`}
                value={s.keys[id]} onChange={(e) => { setSettings({ keys: { ...s.keys, [id]: (e.target as HTMLInputElement).value.trim() } }); resetAiState(); setTest((x) => ({ ...x, [id]: {} })); }} />
              <button type="button" class="icon-btn" aria-label={show[id] ? 'Yashirish' : 'Ko‘rsatish'} aria-pressed={!!show[id]} onClick={() => setShow({ ...show, [id]: !show[id] })}><IEye size={18} /></button>
            </div>
            <div class="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" class="btn btn-soft btn-sm" disabled={t?.busy} onClick={() => check(id)}>{t?.busy ? 'Tekshirilmoqda…' : 'Tekshirish'}</button>
              <a class="btn btn-ghost btn-sm" href={h.url} target="_blank" rel="noopener noreferrer">Bepul kalit olish ↗</a>
            </div>
            {t?.text && <div class={'feedback ' + (t.ok ? 'ok' : 'bad')}>{t.text}</div>}
            <details>
              <summary class="small" style={{ cursor: 'pointer' }}>Kalitni qanday olaman?</summary>
              <p class="small" style={{ marginTop: '6px' }}><b>{h.host}</b> — {h.steps}</p>
            </details>
          </div>
        );
      })}
      <div class="field">
        <label for="gm">Gemini modeli</label>
        <select id="gm" class="select" value={s.geminiModel} onChange={(e) => setSettings({ geminiModel: (e.target as HTMLSelectElement).value })}>
          <option value="">Avtomatik (tavsiya)</option>
          {GEMINI_MODELS.map((m) => <option value={m} key={m}>{m}</option>)}
        </select>
      </div>

      <a class="btn btn-ghost btn-sm" href="#/ai-test">AI ustoz sifatini sinash (34 ta odatiy xato)</a>

      <SectionTitle>Eslatma</SectionTitle>
      <div class="tip small">Har kuni bir xil vaqtda o‘qish — eng kuchli odat. Telefoningizning «Soat» ilovasida budilnik qo‘ying va nomini «Sayra — ingliz tili» deb yozing.</div>

      <SectionTitle>Zaxira nusxa</SectionTitle>
      <p class="small muted">Telefon almashtirsangiz yoki brauzer tozalansa, yutuqlaringiz yo‘qolmasligi uchun haftada bir marta zaxira oling.</p>
      <label class="check"><input type="checkbox" checked={withKeys} onChange={(e) => setWithKeys((e.target as HTMLInputElement).checked)} /> AI kalitlarini ham qo‘shish (faylni hech kimga bermang)</label>
      <div class="row" style={{ gap: '8px' }}>
        <button type="button" class="btn btn-outline grow" onClick={doExport}><IDownload size={18} />Zaxira olish</button>
        <button type="button" class="btn btn-outline grow" onClick={() => fileRef.current?.click()}><IUpload size={18} />Tiklash</button>
      </div>
      <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={doImport} />

      <SectionTitle>Ilova haqida</SectionTitle>
      <p class="small muted">Sayra {__APP_VERSION__} · ochiq kodli · ma’lumotlar faqat telefoningizda saqlanadi.</p>
      <button type="button" class="btn btn-ghost btn-sm" style={{ color: 'var(--bad)' }} onClick={wipe}>Barcha ma’lumotlarni o‘chirish</button>
    </main>
  );
}
