// A1 darslari. Har bir dars: 10 ta so‘z, grammatika, matn, gapirish, yozish, yakuniy test.
import type { Lesson, PlannedLesson } from '../lib/types';

const TH = 'th — tilni tishlar orasiga qo‘yib aytiladi (s ham, z ham, t ham emas).';

export const LESSONS: Lesson[] = [
  // ------------------------------------------------------------------ 1
  {
    id: 'a1-01',
    n: 1,
    level: 'A1',
    title: 'Salomlashish va tanishuv',
    titleEn: 'Hello! Nice to meet you',
    words: [
      { id: 'hello', en: 'hello', uz: 'salom', pos: 'interjection', posUz: 'undov', ipa: '/həˈloʊ/', read: 'he-LOU', ex: 'Hello! How are you?', exUz: 'Salom! Qalaysiz?' },
      { id: 'name', en: 'name', uz: 'ism', pos: 'noun', posUz: 'ot', ipa: '/neɪm/', read: 'NEYM', forms: 'Ko‘plik: names', ex: 'My name is Lola.', exUz: 'Mening ismim Lola.', ff: 'Familiya inglizcha «name» emas — surname yoki last name.' },
      { id: 'nice', en: 'nice', uz: 'yoqimli, yaxshi', pos: 'adjective', posUz: 'sifat', ipa: '/naɪs/', read: 'NAYS', ex: 'Nice to meet you.', exUz: 'Tanishganimdan xursandman.' },
      { id: 'meet', en: 'meet', uz: 'tanishmoq, uchrashmoq', pos: 'verb', posUz: 'fe’l', ipa: '/miːt/', read: 'MIIT', forms: 'O‘tgan zamon: met', ex: 'I meet my friend every day.', exUz: 'Men har kuni do‘stim bilan uchrashaman.' },
      { id: 'friend', en: 'friend', uz: 'do‘st', pos: 'noun', posUz: 'ot', ipa: '/frɛnd/', read: 'FREND', forms: 'Ko‘plik: friends', ex: 'Tom is my friend.', exUz: 'Tom mening do‘stim.' },
      { id: 'from', en: 'from', uz: '…dan (kelib chiqish)', pos: 'preposition', posUz: 'ko‘makchi', ipa: '/frʌm/', read: 'FRAM', ex: 'I am from Uzbekistan.', exUz: 'Men O‘zbekistondanman.' },
      { id: 'where', en: 'where', uz: 'qayerda, qayer', pos: 'adverb', posUz: 'so‘roq so‘zi', ipa: '/wɛr/', read: 'UER', ex: 'Where are you from?', exUz: 'Siz qayerdansiz?', tip: 'w — lablarni dumaloqlab, «u» kabi boshlanadi; «v» emas.' },
      { id: 'live', en: 'live', uz: 'yashamoq', pos: 'verb', posUz: 'fe’l', ipa: '/lɪv/', read: 'LIV', forms: 'U uchun: lives', ex: 'I live in Seoul.', exUz: 'Men Seulda yashayman.' },
      { id: 'student', en: 'student', uz: 'talaba, o‘quvchi', pos: 'noun', posUz: 'ot', ipa: '/ˈstuːdənt/', read: 'STUU-dent', forms: 'Ko‘plik: students', ex: 'She is a student.', exUz: 'U talaba.' },
      { id: 'thank you', en: 'thank you', uz: 'rahmat', pos: 'phrase', posUz: 'ibora', ipa: '/ˈθæŋk juː/', read: 'THENK-yu', ex: 'Thank you very much!', exUz: 'Katta rahmat!', tip: TH },
    ],
    grammar: {
      title: '«To be»: am / is / are',
      intro: 'O‘zbek tilida «Men talabaman» deymiz — «-man» qo‘shimchasi so‘zga qo‘shiladi. Ingliz tilida esa buning uchun alohida so‘z kerak: am, is yoki are. Bu so‘z gapdan hech qachon tushib qolmasligi kerak.',
      table: [
        ['I am', 'Men …man'],
        ['You are', 'Sen …san / Siz …siz'],
        ['He is', 'U (erkak) …'],
        ['She is', 'U (ayol) …'],
        ['It is', 'U (narsa, hayvon) …'],
        ['We are', 'Biz …miz'],
        ['They are', 'Ular …lar'],
      ],
      compare: 'O‘zbekchada «U talaba» deyish mumkin, inglizchada esa «She is a student» — is ham, a ham kerak. «a» ni 2-darsda batafsil o‘rganamiz.',
      mistakes: [
        ['I student.', 'I am a student.'],
        ['He are my friend.', 'He is my friend.'],
        ['She from Seoul.', 'She is from Seoul.'],
      ],
      exercises: [
        { type: 'choice', q: 'I ___ a student.', options: ['am', 'is', 'are'], answer: 0, explain: 'I bilan doim am ishlatiladi.' },
        { type: 'choice', q: 'She ___ from Korea.', options: ['am', 'is', 'are'], answer: 1, explain: 'He, she, it bilan — is.' },
        { type: 'choice', q: 'They ___ my friends.', options: ['is', 'am', 'are'], answer: 2, explain: 'We, you, they bilan — are.' },
        { type: 'fill', q: 'We ___ from Uzbekistan.', answer: ['are'], hint: 'biz → ?', explain: 'We bilan are ishlatiladi.' },
        { type: 'order', uz: 'Mening ismim Lola.', words: ['name', 'My', 'Lola.', 'is'], answer: 'My name is Lola.', explain: 'Inglizcha tartib: kim/nima + am/is/are + qolgani.' },
      ],
    },
    text: {
      title: 'Nice to meet you!',
      en: 'Tom: Hello! My name is Tom. What is your name?\nLola: Hi, Tom! My name is Lola.\nTom: Nice to meet you, Lola. Where are you from?\nLola: I am from Uzbekistan. I live in Seoul now. I am a student. And you?\nTom: I am from America. I am a teacher.\nLola: Nice to meet you too! Thank you, Tom.\nTom: Goodbye, Lola!',
      uz: 'Tom: Salom! Mening ismim Tom. Sizning ismingiz nima?\nLola: Salom, Tom! Mening ismim Lola.\nTom: Tanishganimdan xursandman, Lola. Siz qayerdansiz?\nLola: Men O‘zbekistondanman. Hozir Seulda yashayman. Men talabaman. Siz-chi?\nTom: Men Amerikadanman. Men o‘qituvchiman.\nLola: Men ham tanishganimdan xursandman! Rahmat, Tom.\nTom: Xayr, Lola!',
      questions: [
        { q: 'Lola qayerdan?', options: ['Amerikadan', 'O‘zbekistondan', 'Koreyadan'], answer: 1 },
        { q: 'Lola hozir qayerda yashaydi?', options: ['Toshkentda', 'Seulda', 'Nyu-Yorkda'], answer: 1 },
        { q: 'Tomning kasbi nima?', options: ['Talaba', 'Shifokor', 'O‘qituvchi'], answer: 2 },
      ],
    },
    speak: [
      { en: 'Hello! My name is Lola.', uz: 'Salom! Mening ismim Lola.' },
      { en: 'Nice to meet you.', uz: 'Tanishganimdan xursandman.' },
      { en: 'Where are you from?', uz: 'Siz qayerdansiz?' },
      { en: 'I live in Seoul.', uz: 'Men Seulda yashayman.' },
    ],
    write: {
      prompt: 'O‘zingizni tanishtiring: ismingiz, qayerdan ekaningiz va qayerda yashashingiz haqida 2–3 ta gap yozing.',
      hint: 'My name is…  I am from…  I live in…',
      model: 'Hello! My name is Aziz. I am from Uzbekistan. I live in Seoul.',
    },
    quiz: [
      { q: '«Tanishganimdan xursandman» inglizcha qanday bo‘ladi?', options: ['Nice to meet you.', 'Thank you.', 'Where are you from?'], answer: 0 },
      { q: 'Qaysi gap to‘g‘ri?', options: ['He are a student.', 'He is a student.', 'He student.'], answer: 1 },
      { q: '«friend» so‘zining ma’nosi:', options: ['ism', 'do‘st', 'talaba'], answer: 1 },
    ],
  },

  // ------------------------------------------------------------------ 2
  {
    id: 'a1-02',
    n: 2,
    level: 'A1',
    title: 'Kasblar va odamlar',
    titleEn: 'People and jobs',
    words: [
      { id: 'job', en: 'job', uz: 'ish, kasb', pos: 'noun', posUz: 'ot', ipa: '/dʒɑːb/', read: 'JAB', forms: 'Ko‘plik: jobs', ex: 'What is your job?', exUz: 'Kasbingiz nima?' },
      { id: 'work', en: 'work', uz: 'ishlamoq', pos: 'verb', posUz: 'fe’l', ipa: '/wɜːrk/', read: 'UORK', forms: 'U uchun: works · O‘tgan zamon: worked', ex: 'I work in a factory.', exUz: 'Men zavodda ishlayman.' },
      { id: 'teacher', en: 'teacher', uz: 'o‘qituvchi', pos: 'noun', posUz: 'ot', ipa: '/ˈtiːtʃər/', read: 'TII-cher', forms: 'Ko‘plik: teachers', ex: 'My mother is a teacher.', exUz: 'Onam o‘qituvchi.' },
      { id: 'doctor', en: 'doctor', uz: 'shifokor', pos: 'noun', posUz: 'ot', ipa: '/ˈdɑːktər/', read: 'DAK-ter', forms: 'Ko‘plik: doctors', ex: 'The doctor is very kind.', exUz: 'Shifokor juda mehribon.' },
      { id: 'driver', en: 'driver', uz: 'haydovchi', pos: 'noun', posUz: 'ot', ipa: '/ˈdraɪvər/', read: 'DRAY-ver', forms: 'Ko‘plik: drivers', ex: 'He is a bus driver.', exUz: 'U avtobus haydovchisi.' },
      { id: 'worker', en: 'worker', uz: 'ishchi', pos: 'noun', posUz: 'ot', ipa: '/ˈwɜːrkər/', read: 'UOR-ker', forms: 'Ko‘plik: workers', ex: 'The workers start at eight.', exUz: 'Ishchilar soat sakkizda boshlashadi.' },
      { id: 'engineer', en: 'engineer', uz: 'muhandis', pos: 'noun', posUz: 'ot', ipa: '/ˌɛndʒɪˈnɪr/', read: 'en-ji-NIR', forms: 'Ko‘plik: engineers', ex: 'She is an engineer.', exUz: 'U muhandis.' },
      { id: 'factory', en: 'factory', uz: 'zavod, fabrika', pos: 'noun', posUz: 'ot', ipa: '/ˈfæktəri/', read: 'FEK-te-ri', forms: 'Ko‘plik: factories', ex: 'My brother works in a factory.', exUz: 'Akam zavodda ishlaydi.' },
      { id: 'hospital', en: 'hospital', uz: 'shifoxona, kasalxona', pos: 'noun', posUz: 'ot', ipa: '/ˈhɑːspɪtl/', read: 'HAS-pi-tl', forms: 'Ko‘plik: hospitals', ex: 'The hospital is near my house.', exUz: 'Shifoxona uyimga yaqin.' },
      { id: 'office', en: 'office', uz: 'ofis, idora', pos: 'noun', posUz: 'ot', ipa: '/ˈɔːfɪs/', read: 'O-fis', forms: 'Ko‘plik: offices', ex: 'I work in an office.', exUz: 'Men ofisda ishlayman.' },
    ],
    grammar: {
      title: 'a / an — «bitta»',
      intro: 'Kasb yoki bitta narsa haqida gapirganda, so‘z oldidan a yoki an qo‘yiladi. U «bitta» degan ma’noni beradi, lekin o‘zbekchaga ko‘pincha tarjima qilinmaydi. So‘z undosh tovush bilan boshlansa — a, unli tovush (a, e, i, o, u) bilan boshlansa — an.',
      table: [
        ['a teacher', 'o‘qituvchi'],
        ['a doctor', 'shifokor'],
        ['a factory', 'zavod'],
        ['an engineer', 'muhandis'],
        ['an office', 'ofis'],
        ['an apple', 'olma'],
      ],
      compare: 'O‘zbekchada «U shifokor» deymiz. Inglizchada «She is a doctor» — a tushib qolmasligi kerak. Ko‘plikda esa a/an qo‘yilmaydi: They are doctors.',
      mistakes: [
        ['I am teacher.', 'I am a teacher.'],
        ['He is a engineer.', 'He is an engineer.'],
        ['They are a doctors.', 'They are doctors.'],
      ],
      exercises: [
        { type: 'choice', q: 'My father is ___ driver.', options: ['a', 'an'], answer: 0, explain: 'driver — «d» undosh bilan boshlanadi, shuning uchun a.' },
        { type: 'choice', q: 'She is ___ engineer.', options: ['a', 'an'], answer: 1, explain: 'engineer — «e» unli bilan boshlanadi, shuning uchun an.' },
        { type: 'choice', q: 'I work in ___ office.', options: ['a', 'an'], answer: 1, explain: 'office — «o» unli bilan boshlanadi: an office.' },
        { type: 'fill', q: 'He is ___ doctor.', answer: ['a'], hint: 'doctor — undosh bilan', explain: 'Undosh tovush oldidan a: a doctor.' },
        { type: 'order', uz: 'U muhandis.', words: ['She', 'an', 'is', 'engineer.'], answer: 'She is an engineer.', explain: 'Tartib: She + is + an + engineer.' },
      ],
    },
    text: {
      title: 'People at work',
      en: 'This is Aziz. He is a driver. He works in Seoul. His friend Min-jun is a worker. He works in a big factory.\n\nDilnoza is a doctor. She works in a hospital. Her friend Sara is an engineer. She works in an office.\n\nEvery day they work hard. On Sunday, they meet and drink tea together.',
      uz: 'Bu — Aziz. U haydovchi. U Seulda ishlaydi. Uning do‘sti Min-jun ishchi. U katta zavodda ishlaydi.\n\nDilnoza — shifokor. U shifoxonada ishlaydi. Uning dugonasi Sara — muhandis. U ofisda ishlaydi.\n\nUlar har kuni astoydil ishlashadi. Yakshanba kuni esa uchrashib, birga choy ichishadi.',
      questions: [
        { q: 'Azizning kasbi nima?', options: ['Haydovchi', 'Shifokor', 'Muhandis'], answer: 0 },
        { q: 'Dilnoza qayerda ishlaydi?', options: ['Zavodda', 'Shifoxonada', 'Ofisda'], answer: 1 },
        { q: 'Ular yakshanba kuni nima qilishadi?', options: ['Ishlashadi', 'Uchrashib, choy ichishadi', 'Kitob o‘qishadi'], answer: 1 },
      ],
    },
    speak: [
      { en: 'What is your job?', uz: 'Kasbingiz nima?' },
      { en: 'I am a driver.', uz: 'Men haydovchiman.' },
      { en: 'She is an engineer.', uz: 'U muhandis.' },
      { en: 'I work in a factory.', uz: 'Men zavodda ishlayman.' },
    ],
    write: {
      prompt: 'Kasbingiz yoki orzuingizdagi kasb haqida 2–3 ta gap yozing: kim bo‘lib ishlaysiz va qayerda.',
      hint: 'I am a/an…  I work in…',
      model: 'I am a worker. I work in a factory in Korea. My job is hard, but I like it.',
    },
    quiz: [
      { q: 'Qaysi biri to‘g‘ri?', options: ['an doctor', 'a doctor', 'doctor a'], answer: 1 },
      { q: '«hospital» nima?', options: ['zavod', 'shifoxona', 'ofis'], answer: 1 },
      { q: 'Qaysi gap to‘g‘ri?', options: ['I am engineer.', 'I am a engineer.', 'I am an engineer.'], answer: 2 },
    ],
  },

  // ------------------------------------------------------------------ 3
  {
    id: 'a1-03',
    n: 3,
    level: 'A1',
    title: 'Oila va qo‘shnilar',
    titleEn: 'Family and neighbors',
    words: [
      { id: 'family', en: 'family', uz: 'oila', pos: 'noun', posUz: 'ot', ipa: '/ˈfæməli/', read: 'FE-mi-li', forms: 'Ko‘plik: families', ex: 'My family is big.', exUz: 'Mening oilam katta.', ff: 'O‘zbekchadagi «familiya» inglizcha surname bo‘ladi.' },
      { id: 'mother', en: 'mother', uz: 'ona', pos: 'noun', posUz: 'ot', ipa: '/ˈmʌðər/', read: 'MA-ther', forms: 'Ko‘plik: mothers', ex: 'My mother is a teacher.', exUz: 'Onam o‘qituvchi.', tip: TH },
      { id: 'father', en: 'father', uz: 'ota', pos: 'noun', posUz: 'ot', ipa: '/ˈfɑːðər/', read: 'FA-ther', forms: 'Ko‘plik: fathers', ex: 'My father has a small shop.', exUz: 'Otamning kichik do‘koni bor.', tip: TH },
      { id: 'brother', en: 'brother', uz: 'aka, uka', pos: 'noun', posUz: 'ot', ipa: '/ˈbrʌðər/', read: 'BRA-ther', forms: 'older brother — aka · younger brother — uka', ex: 'I have two brothers.', exUz: 'Mening ikkita akam bor.', tip: TH },
      { id: 'sister', en: 'sister', uz: 'opa, singil', pos: 'noun', posUz: 'ot', ipa: '/ˈsɪstər/', read: 'SIS-ter', forms: 'older sister — opa · younger sister — singil', ex: 'My sister lives in Tashkent.', exUz: 'Opam Toshkentda yashaydi.' },
      { id: 'son', en: 'son', uz: 'o‘g‘il', pos: 'noun', posUz: 'ot', ipa: '/sʌn/', read: 'SAN', forms: 'Ko‘plik: sons', ex: 'My son is ten.', exUz: 'O‘g‘lim o‘n yoshda.', tip: 'son (o‘g‘il) va sun (quyosh) bir xil o‘qiladi.' },
      { id: 'daughter', en: 'daughter', uz: 'qiz (farzand)', pos: 'noun', posUz: 'ot', ipa: '/ˈdɔːtər/', read: 'DO-ter', forms: 'Ko‘plik: daughters', ex: 'Their daughter is a student.', exUz: 'Ularning qizi talaba.', tip: '«gh» o‘qilmaydi.' },
      { id: 'child', en: 'child', uz: 'bola, farzand', pos: 'noun', posUz: 'ot', ipa: '/tʃaɪld/', read: 'CHAYLD', forms: 'Ko‘plik: children (CHIL-dren)', ex: 'They have one child.', exUz: 'Ularning bitta farzandi bor.' },
      { id: 'parents', en: 'parents', uz: 'ota-ona', pos: 'noun', posUz: 'ot', ipa: '/ˈpɛrənts/', read: 'PE-rents', ex: 'My parents live in Samarkand.', exUz: 'Ota-onam Samarqandda yashaydi.', ff: 'parents — faqat ota-ona. Qarindoshlar inglizcha relatives.' },
      { id: 'neighbor', en: 'neighbor', uz: 'qo‘shni', pos: 'noun', posUz: 'ot', ipa: '/ˈneɪbər/', read: 'NEY-ber', forms: 'Ko‘plik: neighbors', ex: 'Our neighbor is very kind.', exUz: 'Qo‘shnimiz juda mehribon.', tip: '«gh» o‘qilmaydi. Britaniyada «neighbour» deb yoziladi.' },
    ],
    grammar: {
      title: 'have / has — «bor»',
      intro: 'O‘zbekchada «Mening akam bor» deymiz. Inglizchada buning uchun have ishlatiladi: I have a brother. Diqqat: he, she, it bilan have emas, has bo‘ladi: She has a sister.',
      table: [
        ['I have', 'Mening … bor'],
        ['You have', 'Sizning … bor'],
        ['He has', 'Uning (erkak) … bor'],
        ['She has', 'Uning (ayol) … bor'],
        ['It has', 'Uning (narsa) … bor'],
        ['We have', 'Bizning … bor'],
        ['They have', 'Ularning … bor'],
      ],
      compare: 'O‘zbekchada «bor» gapning oxirida keladi. Inglizchada have/has egadan keyin darhol keladi: I have a sister — Mening singlim bor.',
      mistakes: [
        ['She have a son.', 'She has a son.'],
        ['I has two brothers.', 'I have two brothers.'],
        ['I have two brother.', 'I have two brothers.'],
      ],
      exercises: [
        { type: 'choice', q: 'I ___ a big family.', options: ['have', 'has'], answer: 0, explain: 'I bilan — have.' },
        { type: 'choice', q: 'My mother ___ two sisters.', options: ['have', 'has'], answer: 1, explain: 'My mother = she, shuning uchun has.' },
        { type: 'choice', q: 'We ___ good neighbors.', options: ['has', 'have'], answer: 1, explain: 'We bilan — have.' },
        { type: 'fill', q: 'He ___ a daughter.', answer: ['has'], hint: 'he → ?', explain: 'He, she, it bilan — has.' },
        { type: 'order', uz: 'Mening ikkita akam bor.', words: ['two', 'I', 'brothers.', 'have'], answer: 'I have two brothers.', explain: 'two dan keyin ko‘plik: brothers.' },
      ],
    },
    text: {
      title: 'My family',
      en: 'My name is Bek. I live in Busan with my family. I have a wife and two children. My son is ten, and my daughter is seven.\n\nMy parents live in Samarkand. My father has a small shop, and my mother is a teacher. I have one brother and one sister. My brother is a driver.\n\nOur neighbor is a kind old man. His name is Mr. Park. He has a little dog. My children love the dog!',
      uz: 'Mening ismim Bek. Men oilam bilan Pusanda yashayman. Mening xotinim va ikki farzandim bor. O‘g‘lim o‘n yoshda, qizim esa yetti yoshda.\n\nOta-onam Samarqandda yashaydi. Otamning kichik do‘koni bor, onam esa o‘qituvchi. Mening bitta akam va bitta singlim bor. Akam haydovchi.\n\nQo‘shnimiz — mehribon keksa odam. Uning ismi janob Pak. Uning kichkina iti bor. Bolalarim itni juda yaxshi ko‘radi!',
      questions: [
        { q: 'Bek qayerda yashaydi?', options: ['Samarqandda', 'Pusanda', 'Seulda'], answer: 1 },
        { q: 'Bekning nechta farzandi bor?', options: ['Bitta', 'Ikkita', 'Uchta'], answer: 1 },
        { q: 'Janob Pakning nimasi bor?', options: ['Kichik do‘koni', 'Kichkina iti', 'Katta oilasi'], answer: 1 },
      ],
    },
    speak: [
      { en: 'I have a big family.', uz: 'Oilam katta.' },
      { en: 'She has two sisters.', uz: 'Uning ikkita opa-singlisi bor.' },
      { en: 'My neighbor is very kind.', uz: 'Qo‘shnim juda mehribon.' },
      { en: 'Do you have children?', uz: 'Farzandlaringiz bormi?' },
    ],
    write: {
      prompt: 'Oilangiz haqida 3 ta gap yozing: oilangizda kimlar bor va ular nima ish qiladi.',
      hint: 'I have…  My father is…  My mother has…',
      model: 'I have a big family. I have two brothers and one sister. My father is a driver.',
    },
    quiz: [
      { q: 'Qaysi gap to‘g‘ri?', options: ['She have a dog.', 'She has a dog.'], answer: 1 },
      { q: '«daughter» nima?', options: ['qiz (farzand)', 'opa', 'ona'], answer: 0 },
      { q: '«family» va «familiya»:', options: ['Ma’nosi bir xil', 'family — oila, familiya — surname'], answer: 1 },
    ],
  },
];

/** Keyingi darslar rejasi (tayyorlanmoqda). */
export const PLANNED: PlannedLesson[] = [
  { n: 4, level: 'A1', title: 'Uy va xonalar', grammar: 'there is / there are' },
  { n: 5, level: 'A1', title: 'Kundalik ishlar', grammar: 'Present Simple: I work / he works' },
  { n: 6, level: 'A1', title: 'Vaqt va kun tartibi', grammar: 'Soat; at / on / in (vaqt)' },
  { n: 7, level: 'A1', title: 'Ovqat va ichimliklar', grammar: 'some / any; sanaladigan otlar' },
  { n: 8, level: 'A1', title: 'Do‘konda', grammar: 'How much / How many; narxlar' },
  { n: 9, level: 'A1', title: 'Shaharda yo‘l so‘rash', grammar: 'Buyruq gaplar; next to, between' },
  { n: 10, level: 'A1', title: 'Ob-havo va fasllar', grammar: 'It is…; like + -ing' },
  { n: 11, level: 'A1', title: 'Hozir nima qilyapsiz?', grammar: 'Present Continuous' },
  { n: 12, level: 'A1', title: 'Kecha', grammar: 'was / were' },
  { n: 13, level: 'A1', title: 'O‘tgan dam olish kunlari', grammar: 'Past Simple: -ed' },
  { n: 14, level: 'A1', title: 'Sayohat', grammar: 'Past Simple: went, saw, ate' },
  { n: 15, level: 'A1', title: 'Rejalar', grammar: 'going to' },
  { n: 16, level: 'A1', title: 'Qobiliyatlar', grammar: 'can / can’t' },
  { n: 17, level: 'A1', title: 'Taqqoslash', grammar: 'bigger, more beautiful' },
  { n: 18, level: 'A1', title: 'Eng zo‘ri', grammar: 'the biggest, the most…' },
  { n: 19, level: 'A1', title: 'Ish joyida', grammar: 'should / must' },
  { n: 20, level: 'A1', title: 'Takrorlash va daraja imtihoni', grammar: 'A1 bo‘yicha umumiy takrorlash' },
];

export function lessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}
