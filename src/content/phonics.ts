// "Harflar va tovushlar" — boshlang‘ich bo‘lim (A0). Ingliz yozuvi o‘zbek lotinidan farqli o‘qiladi.

export interface Letter { l: string; name: string; ex: string; exUz: string }

export const ALPHABET: Letter[] = [
  { l: 'A', name: 'ey', ex: 'apple', exUz: 'olma' },
  { l: 'B', name: 'bi', ex: 'book', exUz: 'kitob' },
  { l: 'C', name: 'si', ex: 'cat', exUz: 'mushuk' },
  { l: 'D', name: 'di', ex: 'dog', exUz: 'it' },
  { l: 'E', name: 'ii', ex: 'egg', exUz: 'tuxum' },
  { l: 'F', name: 'ef', ex: 'family', exUz: 'oila' },
  { l: 'G', name: 'ji', ex: 'garden', exUz: 'bog‘' },
  { l: 'H', name: 'eych', ex: 'house', exUz: 'uy' },
  { l: 'I', name: 'ay', ex: 'ice', exUz: 'muz' },
  { l: 'J', name: 'jey', ex: 'job', exUz: 'ish' },
  { l: 'K', name: 'key', ex: 'key', exUz: 'kalit' },
  { l: 'L', name: 'el', ex: 'lemon', exUz: 'limon' },
  { l: 'M', name: 'em', ex: 'mother', exUz: 'ona' },
  { l: 'N', name: 'en', ex: 'name', exUz: 'ism' },
  { l: 'O', name: 'ou', ex: 'orange', exUz: 'apelsin' },
  { l: 'P', name: 'pi', ex: 'pen', exUz: 'ruchka' },
  { l: 'Q', name: 'kyuu', ex: 'queen', exUz: 'qirolicha' },
  { l: 'R', name: 'ar', ex: 'red', exUz: 'qizil' },
  { l: 'S', name: 'es', ex: 'sun', exUz: 'quyosh' },
  { l: 'T', name: 'tii', ex: 'tea', exUz: 'choy' },
  { l: 'U', name: 'yuu', ex: 'umbrella', exUz: 'soyabon' },
  { l: 'V', name: 'vii', ex: 'very', exUz: 'juda' },
  { l: 'W', name: 'dabl-yuu', ex: 'water', exUz: 'suv' },
  { l: 'X', name: 'eks', ex: 'box', exUz: 'quti' },
  { l: 'Y', name: 'uay', ex: 'yes', exUz: 'ha' },
  { l: 'Z', name: 'zii', ex: 'zoo', exUz: 'hayvonot bog‘i' },
];

export interface SoundPair { a: string; b: string; aUz: string; bUz: string }
export interface SoundGroup { id: string; title: string; tip: string; pairs: SoundPair[] }

/** O‘zbek tilida so‘zlashuvchilar uchun eng qiyin tovush juftliklari. */
export const SOUND_GROUPS: SoundGroup[] = [
  {
    id: 'th',
    title: 'th tovushi',
    tip: 'Tilning uchini yuqori va pastki tishlar orasiga qo‘ying va havo chiqaring. «s» yoki «t» deb aytsangiz — boshqa so‘z bo‘lib qoladi.',
    pairs: [
      { a: 'think', b: 'sink', aUz: 'o‘ylamoq', bUz: 'cho‘kmoq; rakovina' },
      { a: 'three', b: 'tree', aUz: 'uch', bUz: 'daraxt' },
      { a: 'thank', b: 'tank', aUz: 'minnatdor bo‘lmoq', bUz: 'tank' },
    ],
  },
  {
    id: 'vw',
    title: 'v va w',
    tip: 'v — yuqori tishlar pastki labga tegadi. w — tishlar tegmaydi, lablar dumaloq bo‘lib, «u» kabi boshlanadi.',
    pairs: [
      { a: 'vest', b: 'west', aUz: 'kamzul', bUz: 'g‘arb' },
      { a: 'vine', b: 'wine', aUz: 'tok (o‘simlik)', bUz: 'vino' },
      { a: 'very', b: 'wary', aUz: 'juda', bUz: 'ehtiyotkor' },
    ],
  },
  {
    id: 'long',
    title: 'Qisqa va uzun unlilar',
    tip: 'O‘zbek tilida unlining uzun-qisqaligi ma’noni o‘zgartirmaydi, inglizchada esa o‘zgartiradi. Uzun «ii» ni cho‘zib, lablarni tabassum qilgandek yoyib ayting.',
    pairs: [
      { a: 'ship', b: 'sheep', aUz: 'kema', bUz: 'qo‘y' },
      { a: 'live', b: 'leave', aUz: 'yashamoq', bUz: 'ketmoq' },
      { a: 'full', b: 'fool', aUz: 'to‘la', bUz: 'ahmoq' },
    ],
  },
  {
    id: 'ae',
    title: 'e va æ',
    tip: 'æ tovushi «a» va «e» o‘rtasida: og‘izni kengroq ochib, «e» deb ayting. bad — «bed» emas!',
    pairs: [
      { a: 'bed', b: 'bad', aUz: 'karavot', bUz: 'yomon' },
      { a: 'men', b: 'man', aUz: 'erkaklar', bUz: 'erkak' },
      { a: 'pen', b: 'pan', aUz: 'ruchka', bUz: 'tova' },
    ],
  },
];

export const SILENT_LETTERS: { w: string; uz: string; note: string }[] = [
  { w: 'know', uz: 'bilmoq', note: '«k» o‘qilmaydi' },
  { w: 'write', uz: 'yozmoq', note: '«w» o‘qilmaydi' },
  { w: 'hour', uz: 'soat', note: '«h» o‘qilmaydi' },
  { w: 'daughter', uz: 'qiz (farzand)', note: '«gh» o‘qilmaydi' },
  { w: 'listen', uz: 'tinglamoq', note: '«t» o‘qilmaydi' },
];
