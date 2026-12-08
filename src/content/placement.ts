// Daraja testi: so‘z boyligi (8 tadan, 4 bosqich), grammatika (4 tadan), tinglab tushunish (2 tadan).
// Har bir bosqich: A1 → A2 → B1 → B2. Bosqichdan o‘ta olmasa, keyingisi ko‘rsatilmaydi (test qisqaradi).
import type { Level } from '../lib/types';

export type Band = 'A1' | 'A2' | 'B1' | 'B2';
export const BANDS: Band[] = ['A1', 'A2', 'B1', 'B2'];

export interface VocabItem { band: Band; en: string; options: string[]; answer: number }
export interface GrammarItem { band: Band; q: string; options: string[]; answer: number; uz: string }
export interface ListenItem { band: Band; en: string; options: string[]; answer: number }

export const VOCAB: VocabItem[] = [
  // A1
  { band: 'A1', en: 'water', options: ['suv', 'non', 'choy'], answer: 0 },
  { band: 'A1', en: 'house', options: ['ko‘cha', 'uy', 'mashina'], answer: 1 },
  { band: 'A1', en: 'buy', options: ['sotmoq', 'olib kelmoq', 'sotib olmoq'], answer: 2 },
  { band: 'A1', en: 'tired', options: ['charchagan', 'och', 'xursand'], answer: 0 },
  { band: 'A1', en: 'morning', options: ['kechqurun', 'ertalab', 'tun'], answer: 1 },
  { band: 'A1', en: 'cheap', options: ['qimmat', 'yangi', 'arzon'], answer: 2 },
  { band: 'A1', en: 'always', options: ['doim', 'hech qachon', 'ba’zan'], answer: 0 },
  { band: 'A1', en: 'kitchen', options: ['yotoqxona', 'oshxona', 'hammom'], answer: 1 },
  // A2
  { band: 'A2', en: 'borrow', options: ['qarzga olmoq', 'qarz bermoq', 'yo‘qotmoq'], answer: 0 },
  { band: 'A2', en: 'village', options: ['shahar', 'qishloq', 'tog‘'], answer: 1 },
  { band: 'A2', en: 'decide', options: ['eslamoq', 'tushuntirmoq', 'qaror qilmoq'], answer: 2 },
  { band: 'A2', en: 'careful', options: ['ehtiyotkor', 'dangasa', 'baxtli'], answer: 0 },
  { band: 'A2', en: 'journey', options: ['bayram', 'safar', 'kun tartibi'], answer: 1 },
  { band: 'A2', en: 'luggage', options: ['chipta', 'pasport', 'yuk, bagaj'], answer: 2 },
  { band: 'A2', en: 'receipt', options: ['chek, kvitansiya', 'retsept', 'navbat'], answer: 0 },
  { band: 'A2', en: 'invite', options: ['kechirmoq', 'taklif qilmoq', 'tashrif buyurmoq'], answer: 1 },
  // B1
  { band: 'B1', en: 'achieve', options: ['erishmoq', 'qabul qilmoq', 'qo‘rqmoq'], answer: 0 },
  { band: 'B1', en: 'disappointed', options: ['hayron qolgan', 'hafsalasi pir bo‘lgan', 'g‘azablangan'], answer: 1 },
  { band: 'B1', en: 'afford', options: ['ruxsat bermoq', 'taqqoslamoq', 'puli yetmoq'], answer: 2 },
  { band: 'B1', en: 'reliable', options: ['ishonchli', 'chiroyli', 'tez'], answer: 0 },
  { band: 'B1', en: 'struggle', options: ['dam olmoq', 'qiynalmoq, kurashmoq', 'bahslashmoq'], answer: 1 },
  { band: 'B1', en: 'rent', options: ['soliq', 'maosh', 'ijara haqi'], answer: 2 },
  { band: 'B1', en: 'complain', options: ['shikoyat qilmoq', 'maqtamoq', 'tugatmoq'], answer: 0 },
  { band: 'B1', en: 'although', options: ['shuning uchun', 'garchi', 'hatto'], answer: 1 },
  // B2
  { band: 'B2', en: 'reluctant', options: ['ishtiyoqli', 'jahldor', 'istar-istamas'], answer: 2 },
  { band: 'B2', en: 'thorough', options: ['puxta, sinchkov', 'tez, shoshqaloq', 'yuzaki'], answer: 0 },
  { band: 'B2', en: 'outcome', options: ['sabab', 'natija', 'chiqish yo‘li'], answer: 1 },
  { band: 'B2', en: 'widespread', options: ['kam uchraydigan', 'eskirgan', 'keng tarqalgan'], answer: 2 },
  { band: 'B2', en: 'deteriorate', options: ['yomonlashmoq', 'yaxshilanmoq', 'o‘zgarmaslik'], answer: 0 },
  { band: 'B2', en: 'comply', options: ['shikoyat qilmoq', 'rioya qilmoq', 'to‘ldirmoq'], answer: 1 },
  { band: 'B2', en: 'undergo', options: ['tagidan o‘tmoq', 'rad etmoq', 'boshdan kechirmoq'], answer: 2 },
  { band: 'B2', en: 'keen', options: ['ishtiyoqmand', 'charchagan', 'ehtiyotsiz'], answer: 0 },
];

export const GRAMMAR: GrammarItem[] = [
  // A1
  { band: 'A1', q: 'She ___ a doctor.', options: ['am', 'is', 'are'], answer: 1, uz: 'U — shifokor.' },
  { band: 'A1', q: 'I ___ two brothers.', options: ['have', 'has', 'am'], answer: 0, uz: 'Mening ikkita akam bor.' },
  { band: 'A1', q: 'He ___ in a factory every day.', options: ['work', 'works', 'working'], answer: 1, uz: 'U har kuni zavodda ishlaydi.' },
  { band: 'A1', q: '___ you like coffee?', options: ['Does', 'Are', 'Do'], answer: 2, uz: 'Qahvani yoqtirasizmi?' },
  // A2
  { band: 'A2', q: 'Yesterday I ___ to the market.', options: ['go', 'went', 'gone'], answer: 1, uz: 'Kecha bozorga bordim.' },
  { band: 'A2', q: 'Look! It ___.', options: ['is raining', 'rains', 'rained'], answer: 0, uz: 'Qarang! Yomg‘ir yog‘yapti.' },
  { band: 'A2', q: 'Seoul is ___ than Busan.', options: ['big', 'biggest', 'bigger'], answer: 2, uz: 'Seul Pusandan kattaroq.' },
  { band: 'A2', q: 'We ___ visit our parents next week.', options: ['are going to', 'going', 'goes'], answer: 0, uz: 'Keyingi hafta ota-onamiznikiga boramiz.' },
  // B1
  { band: 'B1', q: 'I have lived here ___ 2019.', options: ['for', 'since', 'from'], answer: 1, uz: '2019-yildan beri shu yerda yashayman.' },
  { band: 'B1', q: 'If it rains tomorrow, we ___ at home.', options: ['stay', 'would stay', 'will stay'], answer: 2, uz: 'Ertaga yomg‘ir yog‘sa, uyda qolamiz.' },
  { band: 'B1', q: 'This phone ___ in Korea.', options: ['is made', 'made', 'makes'], answer: 0, uz: 'Bu telefon Koreyada ishlab chiqarilgan.' },
  { band: 'B1', q: 'She asked me where I ___.', options: ['live', 'lived', 'am living'], answer: 1, uz: 'U mendan qayerda yashashimni so‘radi.' },
  // B2
  { band: 'B2', q: 'If I ___ more money, I would buy a car.', options: ['have', 'will have', 'had'], answer: 2, uz: 'Pulim ko‘proq bo‘lganida, mashina olardim.' },
  { band: 'B2', q: 'By the time we arrived, the film ___.', options: ['had started', 'started', 'has started'], answer: 0, uz: 'Biz yetib kelguncha film boshlanib bo‘lgan edi.' },
  { band: 'B2', q: 'I’m not used to ___ up so early.', options: ['get', 'getting', 'got'], answer: 1, uz: 'Men bunchalik erta turishga o‘rganmaganman.' },
  { band: 'B2', q: 'The man ___ car was stolen called the police.', options: ['who', 'which', 'whose'], answer: 2, uz: 'Mashinasi o‘g‘irlangan odam politsiyaga qo‘ng‘iroq qildi.' },
];

export const LISTEN: ListenItem[] = [
  { band: 'A1', en: 'My name is Anna, and I am a teacher.', options: ['Mening ismim Anna, men o‘qituvchiman.', 'Mening ismim Anna, men talabaman.', 'Annaning onasi o‘qituvchi.'], answer: 0 },
  { band: 'A1', en: 'The shop opens at nine.', options: ['Do‘kon soat to‘qqizda yopiladi.', 'Do‘kon soat to‘qqizda ochiladi.', 'Do‘konda to‘qqizta odam bor.'], answer: 1 },
  { band: 'A2', en: 'I couldn’t come because I was sick.', options: ['Kech qolganim uchun kela olmadim.', 'Kasal bo‘lsam ham keldim.', 'Kasal bo‘lganim uchun kela olmadim.'], answer: 2 },
  { band: 'A2', en: 'We’re going to visit my aunt on Saturday.', options: ['Shanba kuni xolamnikiga boramiz.', 'Shanba kuni xolam bizga keladi.', 'Shanba kuni xolamnikiga bordik.'], answer: 0 },
  { band: 'B1', en: 'I’ve been waiting for the bus for twenty minutes.', options: ['Avtobus yigirma daqiqada keladi.', 'Yigirma daqiqadan beri avtobus kutyapman.', 'Yigirma daqiqa oldin avtobusga chiqdim.'], answer: 1 },
  { band: 'B1', en: 'You’d better take an umbrella. It might rain later.', options: ['Soyabon kerak emas, yomg‘ir to‘xtadi.', 'Soyabonni olmang, yomg‘ir yog‘maydi.', 'Soyabon olib oling, keyinroq yomg‘ir yog‘ishi mumkin.'], answer: 2 },
  { band: 'B2', en: 'If I had known about the meeting, I would have come.', options: ['Yig‘ilish haqida bilaman, shuning uchun keldim.', 'Yig‘ilish haqida bilganimda, kelgan bo‘lardim.', 'Vaqtim bo‘lsa, yig‘ilishga kelaman.'], answer: 1 },
  { band: 'B2', en: 'The project was put off until the budget is approved.', options: ['Loyiha byudjet tasdiqlanguncha kechiktirildi.', 'Byudjet tasdiqlangani uchun loyiha boshlandi.', 'Loyiha byudjetsiz yakunlandi.'], answer: 0 },
];

export interface BandResult { vocab: [number, number]; grammar: [number, number]; listen: [number, number] }
export type PlacementAnswers = Record<Band, BandResult>;

export function emptyAnswers(): PlacementAnswers {
  const r = {} as PlacementAnswers;
  for (const b of BANDS) r[b] = { vocab: [0, 0], grammar: [0, 0], listen: [0, 0] };
  return r;
}

/** Bosqich bali 0..1: so‘z 50%, grammatika 35%, tinglash 15% (berilmagan qismlar hisobga olinmaydi). */
export function bandScore(r: BandResult): number {
  const parts: [number, number, number][] = [
    [r.vocab[0], r.vocab[1], 0.5],
    [r.grammar[0], r.grammar[1], 0.35],
    [r.listen[0], r.listen[1], 0.15],
  ];
  let sum = 0, wsum = 0;
  for (const [ok, total, w] of parts) if (total > 0) { sum += (ok / total) * w; wsum += w; }
  return wsum ? sum / wsum : 0;
}

export const PASS = 0.6;

/**
 * Daraja = ketma-ket o‘tilgan eng yuqori bosqich ("egallangan" daraja).
 * A1 ham o‘tilmasa — A0: "Harflar va tovushlar" bo‘limi tavsiya qilinadi, darslar 1-darsdan boshlanadi.
 */
export function levelFrom(a: PlacementAnswers): { level: Level; scores: Record<Band, number> } {
  const scores = {} as Record<Band, number>;
  for (const b of BANDS) scores[b] = bandScore(a[b]);
  let level: Level = 'A0';
  for (const b of BANDS) {
    if (scores[b] >= PASS) level = b;
    else break;
  }
  return { level, scores };
}

/** Keyingi bosqichni ko‘rsatish kerakmi: oldingi bosqich so‘zlarida kamida yarmi to‘g‘ri bo‘lishi kerak. */
export function shouldContinue(r: BandResult): boolean {
  const [ok, total] = r.vocab;
  return total === 0 || ok / total >= 0.5;
}

export const LEVEL_NAMES: Record<Level, string> = {
  A0: 'Boshlang‘ich (noldan)',
  A1: 'A1 — boshlang‘ich',
  A2: 'A2 — boshlang‘ichdan yuqori',
  B1: 'B1 — o‘rta',
  B2: 'B2 — o‘rtadan yuqori',
};
