# Sayra — ingliz tilini o‘zbek tilida o‘rganish

Telefon uchun ilova (PWA): Chrome’da ochib, «Ilovani o‘rnatish» tugmasi bilan bosh ekranga qo‘yiladi. Internetsiz ham ishlaydi.

## Nimalar bor

- **Darslar (A1)** — har biri 7 bo‘lim: yangi so‘zlar, grammatika, o‘qish, tinglash, gapirish, yozish, yakuniy test. Dars vaqtini o‘zingiz tanlaysiz (10/20/30/45 daqiqa); ovozli yoki ovozsiz rejim.
- **Daraja testi** — so‘z boyligi, grammatika va tinglash; savollar qiyinlashib boradi va bilim chegarasida to‘xtaydi.
- **Harflar va tovushlar** — noldan boshlovchilar uchun: alifbo, th / v–w / qisqa–uzun unlilar, o‘qilmaydigan harflar.
- **O‘qish xonasi** — tayyor hikoyalar, o‘z matningiz, rasmdan matn, AI hikoya. Notanish so‘zni bosing → ma’nosi, talaffuzi (IPA + o‘zbekcha o‘qilishi), misol → «O‘rganaman».
- **Takrorlash (FSRS)** — har bir so‘z aynan unutilishidan oldin qaytariladi; mashqlar so‘z mustahkamlangan sari qiyinlashadi (tanlash → tinglash → yozish → gapdagi bo‘sh joy → aytish).
- **Xatolar** — barcha xatolar bir joyda va ular ustida mashq (ikki marta to‘g‘ri javob — xato yopiladi).
- **AI ustoz** — bepul Gemini → Groq → OpenRouter zanjiri: biri ishlamasa, keyingisi avtomatik ulanadi.
- **Statistika, zaxira nusxa, kunduzgi/tungi ko‘rinish.**

## AI kalitlari (bepul)

Sozlamalar → «AI ustoz». Kalitlar faqat telefonda saqlanadi.

| Xizmat | Qayerdan | Izoh |
|---|---|---|
| Google Gemini | aistudio.google.com/apikey | Tavsiya. Rasmdan matn o‘qiy oladi. Bepul rejimda yuborilgan matnlar Google xizmatlarini yaxshilash uchun ishlatilishi mumkin. |
| Groq | console.groq.com/keys | Juda tez, kartasiz. |
| OpenRouter | openrouter.ai/keys | Zaxira: bepul modellar, kunlik limit kichik. |

AI’siz ham darslar, takrorlash, tayyor hikoyalar va ichki lug‘at to‘liq ishlaydi.

## Dasturchilar uchun

```bash
npm install
npm run dev        # ishlab chiqish serveri
npm test           # 69 ta avtomatik test (1 yillik takrorlash simulyatsiyasi ham)
npm run build      # dist/ — GitHub Pages uchun tayyor fayllar
```

Tuzilishi: `src/lib` (ma’lumotlar bazasi, FSRS, ovoz, matn), `src/ai` (AI zanjiri), `src/content` (darslar, lug‘at, matnlar, daraja testi), `src/screens` (ekranlar), `tests/`.

Texnologiyalar: Preact, TypeScript, Vite, Dexie (IndexedDB), ts-fsrs, Web Speech API.

© 2026 Sayra. Barcha huquqlar himoyalangan.
