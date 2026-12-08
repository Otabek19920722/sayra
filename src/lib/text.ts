// Matn bilan ishlash: so‘zlarga bo‘lish, solishtirish, javobni tekshirish.

export interface Token { kind: 'word' | 'other'; text: string; key?: string }

const WORD_RE = /[A-Za-z]+(?:['’][A-Za-z]+)*/g;

/** Kichik harf, egri apostrofni to‘g‘risiga almashtirish. */
export function norm(w: string): string {
  return w.toLowerCase().replace(/[’‘`]/g, "'").trim();
}

/** Matnni so‘z va boshqa belgilarga ajratadi (asl ko‘rinishi saqlanadi). */
export function tokenize(text: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  for (const m of text.matchAll(WORD_RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ kind: 'other', text: text.slice(last, i) });
    out.push({ kind: 'word', text: m[0], key: norm(m[0]) });
    last = i + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'other', text: text.slice(last) });
  return out;
}

/** Matnni gaplarga bo‘lish (ovozli o‘qish va tarjima uchun). */
export function sentences(text: string): string[] {
  const DOT = '․'; // vaqtincha belgi: "Mrs." kabi qisqartmalarda gap tugamaydi
  const safe = text
    .replace(/\s+/g, ' ')
    .replace(/\b(Mr|Mrs|Ms|Dr|St|Jr|Sr|vs|etc|e\.g|i\.e|a\.m|p\.m)\./gi, (m) => m.replace(/\./g, DOT))
    .replace(/(\d)\.(\d)/g, `$1${DOT}$2`);
  const parts = safe.match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) ?? [];
  return parts.map((s) => s.replace(new RegExp(DOT, 'g'), '.').trim()).filter(Boolean);
}

export function paragraphs(text: string): string[] {
  return text.split(/\n\s*\n|\r?\n/).map((p) => p.trim()).filter(Boolean);
}

/** So‘zning lug‘atdagi asosiy shaklini topish uchun nomzodlar: "families" → family, "worked" → work. */
export function lemmaCandidates(word: string): string[] {
  const full = norm(word);
  const w = full.replace(/'s$/, '');
  const c = [full, w];
  const irregular: Record<string, string> = {
    am: 'be', is: 'be', are: 'be', was: 'be', were: 'be', been: 'be',
    has: 'have', had: 'have', does: 'do', did: 'do', went: 'go', gone: 'go',
    men: 'man', women: 'woman', children: 'child', people: 'person', feet: 'foot', teeth: 'tooth',
    saw: 'see', seen: 'see', said: 'say', made: 'make', took: 'take', taken: 'take', came: 'come', got: 'get',
    knew: 'know', thought: 'think', told: 'tell', gave: 'give', found: 'find', ate: 'eat', eaten: 'eat', ran: 'run',
    better: 'good', best: 'good', worse: 'bad', worst: 'bad', "i'm": 'i', "it's": 'it',
    bought: 'buy', brought: 'bring', flew: 'fly', flown: 'fly', drove: 'drive', driven: 'drive', swam: 'swim',
    sang: 'sing', spoke: 'speak', spoken: 'speak', understood: 'understand', stood: 'stand', wore: 'wear',
    sat: 'sit', met: 'meet', felt: 'feel', taught: 'teach', caught: 'catch', slept: 'sleep', sold: 'sell',
    paid: 'pay', wrote: 'write', written: 'write', drank: 'drink', began: 'begin', broke: 'break', woke: 'wake',
    heard: 'hear', kept: 'keep', lost: 'lose', sent: 'send', spent: 'spend', won: 'win', became: 'become',
  };
  if (irregular[w]) c.push(irregular[w]);
  if (w.endsWith('ies') && w.length > 4) c.push(w.slice(0, -3) + 'y');
  if (w.endsWith('es') && w.length > 3) c.push(w.slice(0, -2));
  if (w.endsWith('s') && w.length > 3 && !w.endsWith('ss')) c.push(w.slice(0, -1));
  if (w.endsWith('ied') && w.length > 4) c.push(w.slice(0, -3) + 'y');
  if (w.endsWith('ed') && w.length > 3) {
    c.push(w.slice(0, -2), w.slice(0, -1));
    if (/(.)\1ed$/.test(w)) c.push(w.slice(0, -3));
  }
  if (w.endsWith('ing') && w.length > 4) {
    c.push(w.slice(0, -3), w.slice(0, -3) + 'e');
    if (/(.)\1ing$/.test(w)) c.push(w.slice(0, -4));
  }
  if (w.endsWith('ier') && w.length > 4) c.push(w.slice(0, -3) + 'y');
  if (w.endsWith('iest') && w.length > 5) c.push(w.slice(0, -4) + 'y');
  if (w.endsWith('er') && w.length > 4) {
    c.push(w.slice(0, -2), w.slice(0, -1));
    if (/(.)\1er$/.test(w)) c.push(w.slice(0, -3));
  }
  if (w.endsWith('est') && w.length > 5) {
    c.push(w.slice(0, -3), w.slice(0, -2));
    if (/(.)\1est$/.test(w)) c.push(w.slice(0, -4));
  }
  if (w.endsWith('ly') && w.length > 4) c.push(w.slice(0, -2));
  return Array.from(new Set(c));
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const dp = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/** Javob tekshiruvi uchun tozalash: katta-kichik harf, tinish belgilari, ortiqcha bo‘shliq. */
export function cleanAnswer(s: string): string {
  return norm(s)
    .replace(/[.,!?;:"“”()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Yozma javobni tekshirish. Uzun so‘zlarda bitta harf xatosi "deyarli to‘g‘ri" hisoblanadi. */
export function checkAnswer(user: string, accepted: string[]): 'right' | 'almost' | 'wrong' {
  const u = cleanAnswer(user);
  if (!u) return 'wrong';
  for (const a of accepted) if (u === cleanAnswer(a)) return 'right';
  for (const a of accepted) {
    const c = cleanAnswer(a);
    if (c.length >= 5 && levenshtein(u, c) === 1) return 'almost';
  }
  return 'wrong';
}

export interface SpeechResult { words: { w: string; ok: boolean }[]; score: number }

const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am', "you're": 'you are', "we're": 'we are', "they're": 'they are', "he's": 'he is', "she's": 'she is',
  "it's": 'it is', "that's": 'that is', "what's": 'what is', "where's": 'where is', "there's": 'there is', "here's": 'here is',
  "who's": 'who is', "how's": 'how is', "let's": 'let us', "i've": 'i have', "you've": 'you have', "we've": 'we have',
  "they've": 'they have', "i'll": 'i will', "you'll": 'you will', "we'll": 'we will', "they'll": 'they will',
  "he'll": 'he will', "she'll": 'she will', "it'll": 'it will', "i'd": 'i would', "you'd": 'you would', "he'd": 'he would',
  "she'd": 'she would', "we'd": 'we would', "they'd": 'they would', "isn't": 'is not', "aren't": 'are not',
  "wasn't": 'was not', "weren't": 'were not', "don't": 'do not', "doesn't": 'does not', "didn't": 'did not',
  "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not', "won't": 'will not', "wouldn't": 'would not',
  "can't": 'can not', "cannot": 'can not', "couldn't": 'could not', "shouldn't": 'should not', "mustn't": 'must not',
};

const NUMBERS: Record<string, string> = {
  zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
  eleven: '11', twelve: '12', thirteen: '13', fourteen: '14', fifteen: '15', sixteen: '16', seventeen: '17',
  eighteen: '18', nineteen: '19', twenty: '20', thirty: '30', forty: '40', fifty: '50', hundred: '100',
};

/** Solishtirish uchun so‘zlar: qisqartmalar ochiladi (I'm → i am), sonlar raqamga aylanadi. */
function speechKeys(s: string): { text: string; key: string; src: number }[] {
  const out: { text: string; key: string; src: number }[] = [];
  tokenize(s)
    .filter((x) => x.kind === 'word' || /\d/.test(x.text))
    .forEach((x, idx) => {
      if (x.kind === 'other') {
        for (const d of x.text.match(/\d+/g) ?? []) out.push({ text: d, key: d, src: idx });
        return;
      }
      const k = x.key!;
      const exp = CONTRACTIONS[k];
      if (exp) exp.split(' ').forEach((p) => out.push({ text: x.text, key: p, src: idx }));
      else out.push({ text: x.text, key: NUMBERS[k] ?? k, src: idx });
    });
  return out;
}

/** Aytilgan gapni namuna bilan solishtirish (eng uzun umumiy ketma-ketlik). */
export function compareSpeech(target: string, said: string): SpeechResult {
  const t = speechKeys(target);
  const s = speechKeys(said).map((x) => x.key);
  const tk = t.map((x) => x.key);
  const n = tk.length, m = s.length;
  const L: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      L[i][j] = tk[i] === s[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ok = new Array(n).fill(false);
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (tk[i] === s[j]) { ok[i] = true; i++; j++; }
    else if (L[i + 1][j] >= L[i][j + 1]) i++;
    else j++;
  }
  // Namunadagi har bir asl so‘z: uning barcha qismlari (I'm → i, am) aytilgan bo‘lsa — to‘g‘ri
  const words: { w: string; ok: boolean }[] = [];
  t.forEach((x, k) => {
    const sameToken = k > 0 && t[k - 1].src === x.src && t[k - 1].text === x.text;
    if (sameToken) words[words.length - 1].ok = words[words.length - 1].ok && ok[k];
    else words.push({ w: x.text, ok: ok[k] });
  });
  const score = words.length ? Math.round((words.filter((w) => w.ok).length / words.length) * 100) : 0;
  return { words, score };
}

export function shuffle<T>(arr: T[], rnd = Math.random): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
