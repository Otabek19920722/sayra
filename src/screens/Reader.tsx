// "O‘qish xonasi": tayyor hikoyalar, o‘z matningiz, rasmdan matn, AI hikoya.
import { useEffect, useRef, useState } from 'preact/hooks';
import { AiUnavailable, hasAi } from '../ai/router';
import { generateText, shrinkImage, textFromImage, translate } from '../ai/tasks';
import { BUILTIN_TEXTS } from '../content/texts';
import { IBook, ICamera, IPaste, ISpark, ITrash } from '../components/Icons';
import { loadStatusMap, ReaderText, ReadToolbar, statusOf, splitText, useReadAloud, type StatusMap, type Tapped } from '../components/ReaderText';
import { BottomNav, Empty, SectionTitle, Sheet, TopBar } from '../components/ui';
import { WordSheet } from '../components/WordSheet';
import { bumpDay, db } from '../lib/db';
import { offlineLookup } from '../lib/dict';
import { toast, useAsync, useSettings, useStudyTimer } from '../lib/hooks';
import { go } from '../lib/router';
import { upsertWord } from '../lib/srs';
import { lemmaCandidates, norm, tokenize } from '../lib/text';
import type { ReaderText as RT } from '../lib/types';

const DEFAULT_TOPICS = ['Kundalik hayot', 'Ish joyida', 'Sayohat', 'Oila', 'Ovqat', 'Sog‘liq', 'Texnologiya', 'YouTube va media', 'Sport', 'Tabiat', 'Pul va xarid', 'Tarix'];
const TOPIC_EN: Record<string, string> = {
  'Kundalik hayot': 'daily life', 'Ish joyida': 'at work', 'Sayohat': 'travel', 'Oila': 'family', 'Ovqat': 'food and cooking',
  'Sog‘liq': 'health', 'Texnologiya': 'technology', 'YouTube va media': 'YouTube and making videos', 'Sport': 'sports',
  'Tabiat': 'nature', 'Pul va xarid': 'money and shopping', 'Tarix': 'history',
};

export function ReaderList({ path }: { path: string }) {
  const s = useSettings();
  const { data: mine } = useAsync(() => db.texts.orderBy('createdAt').reverse().toArray(), []);
  const [sheet, setSheet] = useState<'paste' | 'ai' | null>(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState('');
  const [topic, setTopic] = useState('');
  const [fromPhoto, setFromPhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const topics = Array.from(new Set([...(s.topics.length ? s.topics : []), ...DEFAULT_TOPICS]));

  async function save(source: RT['source']) {
    const text = body.trim();
    if (text.split(/\s+/).length < 3) { toast('Matn juda qisqa'); return; }
    const id = await db.texts.add({ title: title.trim() || text.split(/\s+/).slice(0, 5).join(' ') + '…', body: text, source, createdAt: Date.now(), level: s.level });
    setSheet(null); setTitle(''); setBody('');
    go(`/read/u/${id}`);
  }

  async function onPhoto(e: Event) {
    const f = (e.target as HTMLInputElement).files?.[0];
    (e.target as HTMLInputElement).value = '';
    if (!f) return;
    if (!hasAi(true)) { toast('Rasmdan o‘qish uchun Sozlamalarda Google Gemini kaliti kerak'); return; }
    setBusy('Rasmdagi matn o‘qilmoqda…');
    try {
      const text = await textFromImage(await shrinkImage(f));
      if (!text) { toast('Rasmda inglizcha matn topilmadi'); return; }
      setBody(text); setTitle('');
      setFromPhoto(true);
      setSheet('paste');
    } catch (err) {
      toast(err instanceof AiUnavailable ? err.message : 'Rasmni o‘qib bo‘lmadi');
    } finally { setBusy(''); }
  }

  async function makeStory() {
    if (!topic) return;
    setBusy('Hikoya yozilmoqda…');
    try {
      const known = (await db.words.toArray()).map((w) => w.en).slice(-80);
      const lvl = s.level === 'A0' ? 'A1' : s.level;
      const len = lvl === 'A1' ? [80, 130] : lvl === 'A2' ? [130, 200] : [200, 300];
      const r = await generateText({ level: lvl, topic: TOPIC_EN[topic] ?? topic, known, minWords: len[0], maxWords: len[1] });
      const id = await db.texts.add({ title: r.title, body: r.text, source: 'ai', createdAt: Date.now(), level: lvl });
      setSheet(null);
      go(`/read/u/${id}`);
    } catch (err) {
      toast(err instanceof AiUnavailable ? `AI ishlamadi: ${err.message}` : 'Hikoya yozib bo‘lmadi');
    } finally { setBusy(''); }
  }

  return (
    <>
      <main class="screen with-nav">
        <h1 class="h1">O‘qish xonasi</h1>
        <p class="muted" style={{ marginTop: '-6px' }}>Notanish so‘zni bosing — ma’nosi chiqadi va takrorlashga qo‘shiladi.</p>
        <div class="tiles" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '8px' }}>
          <button type="button" class="tile" onClick={() => { setTitle(''); setBody(''); setFromPhoto(false); setSheet('paste'); }}>
            <span class="ico"><IPaste size={20} /></span><span class="t" style={{ fontSize: '14px' }}>Matn qo‘shish</span>
          </button>
          <button type="button" class="tile" onClick={() => fileRef.current?.click()}>
            <span class="ico"><ICamera size={20} /></span><span class="t" style={{ fontSize: '14px' }}>Rasmdan</span>
          </button>
          <button type="button" class="tile" onClick={() => (hasAi() ? setSheet('ai') : toast('AI hikoya uchun Sozlamalarda bepul AI kaliti kerak'))}>
            <span class="ico gold"><ISpark size={20} /></span><span class="t" style={{ fontSize: '14px' }}>AI hikoya</span>
          </button>
        </div>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={onPhoto} />
        {busy && <div class="feedback ok" role="status">{busy}</div>}

        {mine && mine.length > 0 && (
          <>
            <SectionTitle note={`${mine.length} ta`}>Mening matnlarim</SectionTitle>
            <div class="list">
              {mine.map((t) => (
                <a class="li" href={`#/read/u/${t.id}`} key={t.id}>
                  <span class="grow"><b lang="en">{t.title}</b><br /><span class="small muted">{t.body.split(/\s+/).length} so‘z · {t.source === 'ai' ? 'AI hikoya' : t.source === 'photo' ? 'Rasmdan' : 'O‘zim qo‘shgan'}</span></span>
                  {t.level && <span class="pill plain">{t.level}</span>}
                </a>
              ))}
            </div>
          </>
        )}

        <SectionTitle>Tayyor hikoyalar</SectionTitle>
        <div class="list">
          {BUILTIN_TEXTS.map((t) => (
            <a class="li" href={`#/read/b/${t.id}`} key={t.id}>
              <span class="tile" style={{ border: 0, padding: 0, background: 'transparent' }}><span class="ico"><IBook size={20} /></span></span>
              <span class="grow"><b lang="en">{t.title}</b><br /><span class="small muted">{t.topic} · {t.body.split(/\s+/).length} so‘z</span></span>
              <span class="pill plain">{t.level}</span>
            </a>
          ))}
        </div>
      </main>
      <BottomNav path={path} />

      <Sheet open={sheet === 'paste'} onClose={() => setSheet(null)} label="Matn qo‘shish">
        <div class="stack">
          <h2 class="h3">Matn qo‘shish</h2>
          <div class="field"><label for="t-title">Sarlavha (ixtiyoriy)</label><input id="t-title" class="input" lang="en" value={title} onInput={(e) => setTitle((e.target as HTMLInputElement).value)} /></div>
          <div class="field"><label for="t-body">Inglizcha matn</label><textarea id="t-body" class="textarea" lang="en" style={{ minHeight: '200px' }} value={body} onInput={(e) => setBody((e.target as HTMLTextAreaElement).value)} placeholder="Maqola, qo‘shiq so‘zlari, xat, YouTube izohi…" /></div>
          <button type="button" class="btn btn-primary btn-block" disabled={!body.trim()} onClick={() => save(fromPhoto ? 'photo' : 'paste')}>Saqlash va o‘qish</button>
        </div>
      </Sheet>

      <Sheet open={sheet === 'ai'} onClose={() => setSheet(null)} label="AI hikoya">
        <div class="stack">
          <h2 class="h3">Qaysi mavzuda hikoya yozilsin?</h2>
          <p class="small muted">Darajangizga ({s.level === 'A0' ? 'A1' : s.level}) mos, siz bilgan so‘zlardan foydalanib, 5–8 ta yangi so‘z bilan yoziladi.</p>
          <div class="row" style={{ flexWrap: 'wrap', gap: '8px' }}>
            {topics.map((t) => (
              <button type="button" class="chip" style={{ flex: 'none', padding: '0 14px', borderColor: 'var(--line)', color: 'var(--ink)', background: topic === t ? 'var(--gold)' : 'var(--surface)' }} aria-pressed={topic === t} onClick={() => setTopic(t)} key={t}>{t}</button>
            ))}
          </div>
          <button type="button" class="btn btn-gold btn-block" disabled={!topic || !!busy} onClick={makeStory}><ISpark size={18} />{busy || 'Hikoya yaratish'}</button>
        </div>
      </Sheet>
    </>
  );
}

export function ReaderView({ kind, id }: { kind: 'b' | 'u'; id: string }) {
  const s = useSettings();
  const voice = s.mode === 'voice';
  const { data: text } = useAsync(async () => {
    if (kind === 'b') {
      const b = BUILTIN_TEXTS.find((x) => x.id === id);
      return b ? { title: b.title, body: b.body, uz: b.uz as string | undefined, level: b.level, userId: undefined as number | undefined } : null;
    }
    const t = await db.texts.get(Number(id));
    return t ? { title: t.title, body: t.body, uz: undefined, level: t.level, userId: t.id } : null;
  }, [kind, id]);
  const [map, setMap] = useState<StatusMap>(new Map());
  const [tapped, setTapped] = useState<Tapped | null>(null);
  const [tr, setTr] = useState<string | null>(null);
  const [showTr, setShowTr] = useState(false);
  const [trBusy, setTrBusy] = useState(false);
  const [markRest, setMarkRest] = useState(false);
  const aloud = useReadAloud(text?.body ?? '');
  const refresh = () => loadStatusMap().then(setMap);
  useEffect(() => { refresh(); }, []);
  useStudyTimer((sec) => bumpDay({ seconds: sec }));

  if (text === null) return <main class="screen"><TopBar backTo="/read" /><Empty title="Matn topilmadi" /></main>;
  if (!text) return <main class="screen" aria-busy="true" />;

  const words = tokenize(text.body).filter((t) => t.kind === 'word');
  const unknown = Array.from(new Set(words.filter((t) => !statusOf(map, t.text)).map((t) => norm(t.text))));
  const learning = Array.from(new Set(words.filter((t) => statusOf(map, t.text) === 'learning').map((t) => norm(t.text))));

  async function toggleTr() {
    if (showTr) { setShowTr(false); return; }
    if (text!.uz || tr) { setShowTr(true); return; }
    if (!hasAi()) { toast('Tarjima uchun Sozlamalarda bepul AI kaliti kerak'); return; }
    setTrBusy(true);
    try { setTr(await translate(text!.body)); setShowTr(true); }
    catch (e) { toast(e instanceof AiUnavailable ? e.message : 'Tarjima qilib bo‘lmadi'); }
    finally { setTrBusy(false); }
  }

  async function finish() {
    aloud.stop();
    if (markRest) {
      for (const k of unknown) {
        const base = lemmaCandidates(k).map((c) => offlineLookup(c)).find(Boolean);
        await upsertWord({ id: base?.id ?? k, en: base?.en ?? k, uz: base?.uz ?? '', status: 'known', source: 'reader' });
      }
    }
    toast(markRest ? `${unknown.length} ta so‘z “bilaman” deb belgilandi` : 'Barakalla! Matn o‘qildi');
    go('/read', true);
  }

  async function remove() {
    if (!text?.userId) return;
    if (!confirm('Bu matn o‘chirilsinmi?')) return;
    await db.texts.delete(text.userId);
    go('/read', true);
  }

  const { all } = splitText(text.body);
  return (
    <main class="screen">
      <TopBar backTo="/read" title={<span lang="en">{text.title}</span>} right={text.userId ? <button type="button" class="icon-btn" aria-label="Matnni o‘chirish" onClick={remove}><ITrash size={20} /></button> : undefined} />
      <div class="row" style={{ gap: '8px', flexWrap: 'wrap' }}>
        {text.level && <span class="pill plain">{text.level}</span>}
        <span class="pill">{unknown.length} yangi</span>
        <span class="pill gold">{learning.length} o‘rganilmoqda</span>
        <span class="pill plain">{all.length} gap</span>
      </div>
      <ReadToolbar voice={voice} playing={aloud.playing} onPlay={() => aloud.play()} onStop={aloud.stop} onTranslate={toggleTr} translating={trBusy} showTr={showTr} />
      <div class="card"><ReaderText body={text.body} map={map} active={aloud.active} onTap={setTapped} /></div>
      {showTr && <div class="card flat" style={{ whiteSpace: 'pre-line', background: 'var(--surface-3)' }}>{text.uz ?? tr}</div>}
      <label class="check"><input type="checkbox" checked={markRest} onChange={(e) => setMarkRest((e.target as HTMLInputElement).checked)} /> Qolgan {unknown.length} ta yangi so‘zni “bilaman” deb belgilash</label>
      <button type="button" class="btn btn-primary btn-block" onClick={finish}>O‘qib bo‘ldim</button>
      <WordSheet tapped={tapped} onClose={() => setTapped(null)} onChange={refresh} />
    </main>
  );
}
