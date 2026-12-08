// O‘qish xonasidagi tayyor matnlar. Har bir matndagi har bir so‘z internetsiz ham ma’nosi bilan ochiladi
// (asosiy lug‘at + darslar + quyidagi kichik lug‘at). Buni tests/content.test.ts tekshiradi.
import type { Level } from '../lib/types';

export interface BuiltinText { id: string; title: string; level: Level; topic: string; body: string; uz: string }

export const BUILTIN_TEXTS: BuiltinText[] = [
  {
    id: 'neighbor',
    title: 'My Neighbor',
    level: 'A1',
    topic: 'Uy va qo‘shnilar',
    body: `I live in a small apartment in Seoul. My neighbor is an old woman. Her name is Mrs. Kim. She is seventy years old, but she is very busy.

Every morning, Mrs. Kim waters her garden on the balcony. She grows tomatoes and green peppers. Sometimes she gives me some tomatoes. They are red and sweet.

In the evening, I visit her. We drink tea together, and she tells me stories about old Seoul. I tell her about Uzbekistan. She smiles and says, "Your country is beautiful."`,
    uz: `Men Seuldagi kichkina kvartirada yashayman. Qo‘shnim — keksa ayol. Uning ismi Kim xonim. U yetmish yoshda, lekin juda band.

Har kuni ertalab Kim xonim balkondagi bog‘chasini sug‘oradi. U pomidor va yashil qalampir o‘stiradi. Ba’zan u menga bir nechta pomidor beradi. Ular qizil va shirin.

Kechqurun men uning oldiga boraman. Biz birga choy ichamiz, u menga eski Seul haqida hikoyalar aytib beradi. Men unga O‘zbekiston haqida gapirib beraman. U jilmayib: «Yurtingiz go‘zal», deydi.`,
  },
  {
    id: 'day-in-seoul',
    title: 'A Day in Seoul',
    level: 'A1',
    topic: 'Kundalik hayot',
    body: `I wake up at six o’clock. I wash my face and eat breakfast. I usually eat bread and eggs, and I drink coffee.

At seven thirty, I take the bus to work. The bus is always full in the morning. I work in a factory. My job is not easy, but my coworkers are friendly. We have lunch together at twelve.

After work, I go to the market. I buy rice, vegetables and fruit. Korean apples are very good! At night, I call my family and study English for thirty minutes. Then I go to sleep.`,
    uz: `Men soat oltida uyg‘onaman. Yuzimni yuvaman va nonushta qilaman. Odatda non va tuxum yeyman, qahva ichaman.

Soat yetti yarimda ishga avtobusda boraman. Ertalab avtobus doim to‘la bo‘ladi. Men zavodda ishlayman. Ishim oson emas, lekin hamkasblarim xushmuomala. Soat o‘n ikkida birga tushlik qilamiz.

Ishdan keyin bozorga boraman. Guruch, sabzavot va meva sotib olaman. Koreya olmalari juda yaxshi! Kechasi oilamga qo‘ng‘iroq qilaman va o‘ttiz daqiqa ingliz tilini o‘qiyman. Keyin uxlashga yotaman.`,
  },
  {
    id: 'market',
    title: 'At the Market',
    level: 'A1',
    topic: 'Do‘kon va bozor',
    body: `On Saturday, Aziz goes to the market with his wife. The market is big and busy. There are many small shops.

Aziz: Excuse me, how much are these apples?
Seller: Five thousand won for a bag.
Aziz: And the oranges?
Seller: Seven thousand won. They are very fresh.
Aziz: OK. I want one bag of apples and one bag of oranges, please.
Seller: That is twelve thousand won.
Aziz: Here you are. Thank you!

Then they buy some fish and fresh bread. They are happy, because the food here is cheap and good.`,
    uz: `Shanba kuni Aziz xotini bilan bozorga boradi. Bozor katta va gavjum. U yerda ko‘plab kichik do‘konlar bor.

Aziz: Kechirasiz, bu olmalar qancha turadi?
Sotuvchi: Bir xaltasi besh ming von.
Aziz: Apelsinlar-chi?
Sotuvchi: Yetti ming von. Ular juda yangi.
Aziz: Mayli. Bir xalta olma va bir xalta apelsin bering, iltimos.
Sotuvchi: Hammasi o‘n ikki ming von bo‘ladi.
Aziz: Mana, oling. Rahmat!

Keyin ular baliq va yangi non sotib olishadi. Ular xursand, chunki bu yerda ovqat arzon va sifatli.`,
  },
  {
    id: 'rainy-sunday',
    title: 'A Rainy Sunday',
    level: 'A2',
    topic: 'Ob-havo va dam olish',
    body: `Last Sunday, it rained all day. We wanted to go to the park, but we stayed at home.

In the morning, my daughter made pancakes with her mother. The kitchen was a little messy, but the pancakes were delicious. After breakfast, my son and I played a board game. He won three times!

In the afternoon, we watched an old movie and ate popcorn. The rain was loud on the windows, but the house was warm. In the evening, my wife said, "This was a perfect day." I agreed. Sometimes a rainy day is better than a sunny day.`,
    uz: `O‘tgan yakshanba kun bo‘yi yomg‘ir yog‘di. Biz bog‘ga bormoqchi edik, lekin uyda qoldik.

Ertalab qizim onasi bilan quymoq pishirdi. Oshxona biroz tartibsiz bo‘lib ketdi, lekin quymoqlar juda mazali chiqdi. Nonushtadan keyin o‘g‘lim bilan stol o‘yini o‘ynadik. U uch marta yutdi!

Tushdan keyin eski bir kino ko‘rib, popkorn yedik. Yomg‘ir derazalarni qattiq urardi, lekin uy iliq edi. Kechqurun xotinim: «Bu mukammal kun bo‘ldi», dedi. Men ham rozi bo‘ldim. Ba’zan yomg‘irli kun quyoshli kundan yaxshiroq bo‘ladi.`,
  },
];

/** Tayyor matnlar uchun qo‘shimcha lug‘at: [so‘z, o‘zbekcha, IPA, o‘qilishi, turkumi] */
export const TEXT_GLOSSARY: [string, string, string, string, string][] = [
  ['mrs', 'xonim (turmushga chiqqan ayolga murojaat)', '/ˈmɪsɪz/', 'MI-siz', 'murojaat'],
  ['kim', 'Kim (koreyscha familiya)', '/kɪm/', 'KIM', 'ism'],
  ['seventy', 'yetmish', '/ˈsɛvənti/', 'SE-ven-ti', 'son'],
  ['years', 'yil(lar)', '/jɪrz/', 'YIRZ', 'ot'],
  ['waters', 'sug‘oradi', '/ˈwɔːtərz/', 'UO-terz', 'fe’l'],
  ['peppers', 'qalampirlar', '/ˈpɛpərz/', 'PE-perz', 'ot'],
  ['gives', 'beradi', '/ɡɪvz/', 'GIVZ', 'fe’l'],
  ['tells', 'aytib beradi', '/tɛlz/', 'TELZ', 'fe’l'],
  ['stories', 'hikoyalar', '/ˈstɔːriz/', 'STO-riz', 'ot'],
  ['says', 'aytadi', '/sɛz/', 'SEZ', 'fe’l'],
  ['country', 'mamlakat, yurt', '/ˈkʌntri/', 'KAN-tri', 'ot'],
  ['beautiful', 'chiroyli, go‘zal', '/ˈbjuːtɪfəl/', 'BYUU-ti-fl', 'sifat'],
  ['up', 'yuqoriga (wake up — uyg‘onmoq)', '/ʌp/', 'AP', 'ravish'],
  ['six', 'olti', '/sɪks/', 'SIKS', 'son'],
  ["o'clock", 'soat … (to‘liq soat)', '/əˈklɑːk/', 'e-KLAK', 'ravish'],
  ['wash', 'yuvmoq', '/wɑːʃ/', 'UASH', 'fe’l'],
  ['face', 'yuz', '/feɪs/', 'FEYS', 'ot'],
  ['usually', 'odatda', '/ˈjuːʒuəli/', 'YUU-ju-a-li', 'ravish'],
  ['eggs', 'tuxumlar', '/ɛɡz/', 'EGZ', 'ot'],
  ['thirty', 'o‘ttiz', '/ˈθɜːrti/', 'THOR-ti', 'son'],
  ['full', 'to‘la', '/fʊl/', 'FUL', 'sifat'],
  ['easy', 'oson', '/ˈiːzi/', 'II-zi', 'sifat'],
  ['coworkers', 'hamkasblar', '/ˈkoʊˌwɜːrkərz/', 'KOU-uor-kerz', 'ot'],
  ['friendly', 'do‘stona, xushmuomala', '/ˈfrɛndli/', 'FREND-li', 'sifat'],
  ['twelve', 'o‘n ikki', '/twɛlv/', 'TUELV', 'son'],
  ['vegetables', 'sabzavotlar', '/ˈvɛdʒtəblz/', 'VEJ-te-blz', 'ot'],
  ['korean', 'koreyscha, Koreya …', '/kəˈriːən/', 'ke-RII-en', 'sifat'],
  ['apples', 'olmalar', '/ˈæplz/', 'E-plz', 'ot'],
  ['call', 'qo‘ng‘iroq qilmoq', '/kɔːl/', 'KOL', 'fe’l'],
  ['study', 'o‘qimoq, o‘rganmoq', '/ˈstʌdi/', 'STA-di', 'fe’l'],
  ['english', 'ingliz tili', '/ˈɪŋɡlɪʃ/', 'ING-lish', 'ot'],
  ['minutes', 'daqiqalar', '/ˈmɪnɪts/', 'MI-nits', 'ot'],
  ['saturday', 'shanba', '/ˈsætərdeɪ/', 'SE-ter-dey', 'ot'],
  ['aziz', 'Aziz (ism)', '/əˈziːz/', 'a-ZIIZ', 'ism'],
  ['many', 'ko‘p', '/ˈmɛni/', 'ME-ni', 'aniqlovchi'],
  ['shops', 'do‘konlar', '/ʃɑːps/', 'SHAPS', 'ot'],
  ['excuse', 'kechirmoq (excuse me — kechirasiz)', '/ɪkˈskjuːz/', 'ik-SKYUUZ', 'fe’l'],
  ['much', 'ko‘p (how much — qancha)', '/mʌtʃ/', 'MACH', 'ravish'],
  ['these', 'bular', '/ðiːz/', 'THIIZ', 'olmosh'],
  ['seller', 'sotuvchi', '/ˈsɛlər/', 'SE-ler', 'ot'],
  ['five', 'besh', '/faɪv/', 'FAYV', 'son'],
  ['thousand', 'ming', '/ˈθaʊzənd/', 'THAU-zend', 'son'],
  ['won', 'von (Koreya puli); yutdi', '/wʌn/', 'UAN', 'ot'],
  ['bag', 'xalta, sumka', '/bæɡ/', 'BEG', 'ot'],
  ['oranges', 'apelsinlar', '/ˈɔːrɪndʒɪz/', 'O-rin-jiz', 'ot'],
  ['ok', 'mayli, xo‘p', '/ˌoʊˈkeɪ/', 'ou-KEY', 'undov'],
  ['fish', 'baliq', '/fɪʃ/', 'FISH', 'ot'],
  ['because', 'chunki', '/bɪˈkɔːz/', 'bi-KOZ', 'bog‘lovchi'],
  ['last', 'o‘tgan, oxirgi', '/læst/', 'LEST', 'sifat'],
  ['rained', 'yomg‘ir yog‘di', '/reɪnd/', 'REYND', 'fe’l'],
  ['all', 'hamma, butun', '/ɔːl/', 'OL', 'aniqlovchi'],
  ['wanted', 'xohladi', '/ˈwɑːntɪd/', 'UAN-tid', 'fe’l'],
  ['park', 'bog‘, park', '/pɑːrk/', 'PARK', 'ot'],
  ['stayed', 'qoldi', '/steɪd/', 'STEYD', 'fe’l'],
  ['made', 'qildi, tayyorladi', '/meɪd/', 'MEYD', 'fe’l'],
  ['pancakes', 'quymoqlar', '/ˈpænkeɪks/', 'PEN-keyks', 'ot'],
  ['kitchen', 'oshxona', '/ˈkɪtʃɪn/', 'KI-chin', 'ot'],
  ['messy', 'tartibsiz, iflos', '/ˈmɛsi/', 'ME-si', 'sifat'],
  ['delicious', 'mazali', '/dɪˈlɪʃəs/', 'di-LI-shes', 'sifat'],
  ['played', 'o‘ynadi', '/pleɪd/', 'PLEYD', 'fe’l'],
  ['board game', 'stol o‘yini', '/bɔːrd ɡeɪm/', 'BORD-geym', 'ibora'],
  ['board', 'taxta', '/bɔːrd/', 'BORD', 'ot'],
  ['game', 'o‘yin', '/ɡeɪm/', 'GEYM', 'ot'],
  ['times', 'marta', '/taɪmz/', 'TAYMZ', 'ot'],
  ['afternoon', 'tushdan keyin', '/ˌæftərˈnuːn/', 'ef-ter-NUUN', 'ot'],
  ['watched', 'tomosha qildi', '/wɑːtʃt/', 'UACHT', 'fe’l'],
  ['movie', 'kino, film', '/ˈmuːvi/', 'MUU-vi', 'ot'],
  ['ate', 'yedi', '/eɪt/', 'EYT', 'fe’l'],
  ['popcorn', 'popkorn', '/ˈpɑːpkɔːrn/', 'PAP-korn', 'ot'],
  ['rain', 'yomg‘ir', '/reɪn/', 'REYN', 'ot'],
  ['loud', 'baland ovozli, shovqinli', '/laʊd/', 'LAUD', 'sifat'],
  ['windows', 'derazalar', '/ˈwɪndoʊz/', 'UIN-douz', 'ot'],
  ['warm', 'iliq', '/wɔːrm/', 'UORM', 'sifat'],
  ['said', 'dedi', '/sɛd/', 'SED', 'fe’l'],
  ['perfect', 'mukammal, a’lo', '/ˈpɜːrfɪkt/', 'POR-fikt', 'sifat'],
  ['agreed', 'rozi bo‘ldim', '/əˈɡriːd/', 'e-GRIID', 'fe’l'],
  ['rainy', 'yomg‘irli', '/ˈreɪni/', 'REY-ni', 'sifat'],
  ['better', 'yaxshiroq', '/ˈbɛtər/', 'BE-ter', 'sifat'],
  ['than', '…dan (taqqoslash)', '/ðæn/', 'THEN', 'bog‘lovchi'],
  ['sunny', 'quyoshli', '/ˈsʌni/', 'SA-ni', 'sifat'],
  ['bus', 'avtobus', '/bʌs/', 'BAS', 'ot'],
  ['were', 'edi (ko‘plik)', '/wɜːr/', 'UOR', 'fe’l'],
  ['wife', 'xotin, rafiqa', '/waɪf/', 'UAYF', 'ot'],
  ['how', 'qanday; qancha', '/haʊ/', 'HAU', 'so‘roq so‘zi'],
  // Dars matnlaridagi ismlar va so‘zlar
  ['hi', 'salom (norasmiy)', '/haɪ/', 'HAY', 'undov'],
  ['thank', 'rahmat aytmoq (thank you — rahmat)', '/θæŋk/', 'THENK', 'fe’l'],
  ['hard', 'qattiq; qiyin (work hard — astoydil ishlamoq)', '/hɑːrd/', 'HARD', 'sifat'],
  ['mr', 'janob (erkakka murojaat)', '/ˈmɪstər/', 'MIS-ter', 'murojaat'],
  ['america', 'Amerika', '/əˈmɛrɪkə/', 'e-ME-ri-ka', 'ism'],
  ['busan', 'Pusan (Koreyadagi shahar)', '/ˈbuːsɑːn/', 'BUU-san', 'ism'],
  ['bek', 'Bek (ism)', '/bɛk/', 'BEK', 'ism'],
  ['lola', 'Lola (ism)', '/ˈloʊlə/', 'LOU-la', 'ism'],
  ['tom', 'Tom (ism)', '/tɑːm/', 'TAM', 'ism'],
  ['sara', 'Sara (ism)', '/ˈsɛrə/', 'SE-ra', 'ism'],
  ['dilnoza', 'Dilnoza (ism)', '/dɪlˈnoʊzə/', 'dil-NOU-za', 'ism'],
  ['min', 'Min-jun (koreyscha ism)', '/mɪn/', 'MIN', 'ism'],
  ['jun', 'Min-jun (koreyscha ism)', '/dʒʌn/', 'JUN', 'ism'],
];
