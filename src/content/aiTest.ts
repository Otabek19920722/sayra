// AI ustoz sifatini tekshirish: o‘zbeklar ingliz tilida ko‘p qiladigan 34 ta xato.
// Har birida to‘g‘rilangan matnda bo‘lishi shart bo‘lgan qism (andoza) berilgan.

export interface AiCase { text: string; expect: RegExp; note: string }

export const AI_CASES: AiCase[] = [
  { text: 'I student.', expect: /\bI(?: am|'m) a student\b/i, note: '«to be» va «a» tushib qolgan' },
  { text: 'He go to work every day.', expect: /\bgoes\b/i, note: 'u — goes' },
  { text: 'She have two children.', expect: /\bhas two\b/i, note: 'u — has' },
  { text: 'I am work in factory.', expect: /\bI work in a factory\b/i, note: 'am + fe’l, a factory' },
  { text: 'Yesterday I go to market.', expect: /\bwent to the market\b/i, note: 'o‘tgan zamon, the' },
  { text: 'I very like coffee.', expect: /like coffee (very much|a lot)|really like coffee/i, note: 'very like — noto‘g‘ri tartib' },
  { text: 'My brother is more tall than me.', expect: /\btaller than\b/i, note: 'taqqoslash: taller' },
  { text: 'I am agree with you.', expect: /\bI agree with you\b/i, note: 'am agree' },
  { text: 'He don’t like fish.', expect: /\bdoesn['’]t like|does not like\b/i, note: 'he — doesn’t' },
  { text: 'I live in Seoul since 2019.', expect: /\bhave (been living|lived) in Seoul since\b|\bI['’]ve (been living|lived) in Seoul since\b/i, note: 'since bilan present perfect' },
  { text: 'Where you work?', expect: /\bWhere do you work\b/i, note: 'so‘roqda do' },
  { text: 'I have 35 years.', expect: /\bI(?: am|'m) 35(?: years old)?\b/i, note: 'yosh — be bilan' },
  { text: 'Please, give me informations.', expect: /\binformation\b(?!s)/i, note: 'information — ko‘plik yo‘q' },
  { text: 'I didn’t went there.', expect: /\bdid(?:n['’]t| not) go\b/i, note: 'didn’t + 1-shakl' },
  { text: 'She is teacher.', expect: /\bis a teacher\b/i, note: 'a teacher' },
  { text: 'I am interesting in English.', expect: /\binterested in\b/i, note: 'interested / interesting' },
  { text: 'We was at home.', expect: /\bWe were\b/i, note: 'we — were' },
  { text: 'I can to speak English.', expect: /\bcan speak\b/i, note: 'can dan keyin to yo‘q' },
  { text: 'Tomorrow I will going to Busan.', expect: /\b(will go|am going|['’]m going|will be going)\b/i, note: 'will + going' },
  { text: 'He is more better now.', expect: /\bis (much )?better now\b/i, note: 'more better' },
  { text: 'I listen music every day.', expect: /\blisten to music\b/i, note: 'listen to' },
  { text: 'We are seven peoples in my family.', expect: /\bpeople\b(?!s)/i, note: 'people — allaqachon ko‘plik' },
  { text: 'I married on 2015.', expect: /\bin 2015\b/i, note: 'yil — in' },
  { text: 'She said me that she is busy.', expect: /\btold me\b|\bsaid (to me )?that\b/i, note: 'said me — noto‘g‘ri' },
  { text: 'How much people work there?', expect: /\bHow many people\b/i, note: 'sanaladigan — many' },
  { text: 'I go to home after work.', expect: /\bgo home\b/i, note: 'go home (to yo‘q)' },
  { text: 'It is depend on weather.', expect: /\bdepends on the weather\b/i, note: 'depends, the weather' },
  { text: 'I want that you help me.', expect: /\bwant you to help me\b/i, note: 'want + kim + to' },
  { text: 'Every days I study English.', expect: /\bEvery day\b/i, note: 'every + birlik' },
  { text: 'There is a magazine near my house where I buy bread.', expect: /\b(store|shop|supermarket|grocery)\b/i, note: 'magazine ≠ magazin (yolg‘on do‘st)' },
  { text: 'My familiya is Karimov.', expect: /\b(surname|last name|family name)\b/i, note: 'familiya — surname' },
  { text: 'I am boring today.', expect: /\bbored\b/i, note: 'bored / boring' },
  { text: 'Can you explain me this word?', expect: /\bexplain this word( to me)?\b/i, note: 'explain me — noto‘g‘ri' },
  { text: 'I very want to learn English.', expect: /\b(really|very much) want|want to learn English (very much|so much)\b/i, note: 'very want' },
];

/** Javob tushuntirishi o‘zbek lotinida ekanini tekshirish (kirill yoki ingliz tilida emas). */
export function looksUzbekLatin(s: string): boolean {
  if (!s.trim()) return false;
  if (/[Ѐ-ӿ]/.test(s)) return false;
  return /(o‘|g‘|\bva\b|\bbilan\b|\buchun\b|\bkerak\b|\bemas\b|\bbo‘l|\bishlat|\bso‘z|\bfe’l|\bzamon|\bgap)/i.test(s);
}
