# Eski versiyani (v1) olib tashlash rejasi — 14.12.2026

Holat: v2 ko'chirish tugagan (118-qism, 06e5dca). Eski ko'rinish faqat ikki yo'lda qolgan: `tizimli_ui=v1`
cookie (yoki cookie yo'q) va `?classic=1`. Bu reja eskisini **xavfsiz, orqaga qaytariladigan bosqichlarda**
olib tashlaydi.

## Hozirgi holat (raqamlar)

| Nima | Soni |
| --- | --- |
| `currentUiVersion()` chaqiriladigan fayllar | 125 |
| `classic` parametri bor `app/` fayllari | 69 |
| `uiSwitchEnabled()` ishlatadigan fayllar (ommaviy sahifalar va h.k.) | 15 |
| v2 komponentlar (`components/v2`) | 451 fayl, ~134 ming qator |
| Eski papkalardagi komponentlar | 406 fayl, ~101 ming qator |
| — shundan v2/lib/API ham ishlatadigani (QOLADI) | 136 fayl, ~30 ming qator |
| — shundan **faqat eski versiya** ishlatadigani (o'chiriladi) | **270 fayl, ~71 ming qator** |

O'chiriladiganlar eng ko'p: `finance` 43, `students` 27, `shared` 20, `settings` 18, `student-web` 17,
`nazorat` 15, `employees` 14, `groups` 14, `gamification` 12, `imtihon` 10.

**Muhim:** sukut hozir **eski versiya**. `normalizeUiVersion()` cookie bo'lmasa `"v1"` qaytaradi. Ya'ni prod'da
o'zi almashtirmagan har bir xodim hali eskisida ishlayapti. Prod'da almashtirgich 17.10.2026 dan yoqiq
(`UI_V2_SWITCH=on`).

**Muhim:** `main` ga push ikkala serverga birdan chiqadi: tizimli24.uz va ikkinchi markaz
(`.github/workflows/deploy-vps.yml`, `deploy-center.yml`).

## Bosqichlar

### 0. Tayyorgarlik (kod o'zgarmaydi)

1. **Vercel deployment storage.** Bo'shatilmaguncha sinov domeniga chiqarib bo'lmaydi, chiqarish qoidasining
   1-bosqichi esa aynan sinov domeni. Egasi 14.12.2026 da bo'shatdi.
2. **Lokal disk.** C: 94% band. `next build` va dev kesh bir necha GB oladi.
3. **Egasining qarorlari** — 14.12.2026 da olindi (pastdagi ro'yxat).

### 1. Sukutni v2 ga o'tkazish — eski versiya hali bor

**Kod tayyor — 138-qism (SAVOLLAR 882).** Sozlama — baza yozuvi (env emas): Sozlamalar → Funksiyalar →
«Yangi versiyaga o'tish» kartasida direktor o'tish kunini qo'yadi (`app_settings` «ui_v2_default»,
lib/uiDefault.ts). Kod oldindan chiqariladi; sana qo'yilmaguncha hech narsa o'zgarmaydi.

- Sana kelgach cookie'siz xodim **yangi versiyani** ko'radi. Eskisiga qaytish ishlayveradi.
- `v1` ni o'tish kunidan **oldin** tanlaganlar (eski tanlov) hisobga olinmaydi — hamma bir marta yangisini
  ko'radi, xohlasa yana qaytadi. Shuning uchun cookie'ga tanlov kuni yoziladi (`v1.2027-01-05`,
  lib/uiVersion.ts → resolveUiVersion). Aks holda bir paytlar eskisiga qaytganlar yangisini umuman ko'rmasdi.
- Egasi qarori: **ikkala markaz bir kunda**. Har markazning bazasi alohida — ikkalasida ham shu kun qo'yiladi
  (ikkinchi markazda `UI_V2_SWITCH=on`, deploy/center.env.example).
- **Xodimlarga oldindan xabar** (egasi qarori — ikkalasi):
  - CRM ichida e'lon — sana qo'yilishi bilan o'zi chiqadi, ikkala ko'rinishda: sanagacha «{kun}dan boshlab
    hamma yangi versiyada ishlaydi» (eski ko'rinishda «Yangi versiyani ochish» tugmasi bilan), sanadan keyin
    yangi ko'rinishda «Hamma yangi versiyaga o'tdi», eskisiga qaytganlarda «Eski versiya vaqtincha ishlayapti».
    × — kun oxirigacha yopiladi;
  - xodimlar botidan hammaga xabar — o'sha kartada: matn sana bilan tayyorlanadi, egasi o'zgartirishi mumkin;
    avval «O'zimga sinov», keyin «Hammaga yuborish» (tasdiqlash oynasi necha kishiga ketishini aytadi).
    Botga kirgan va botni bloklamagan xodimlarga boradi; natija (yetib bordi / bloklagan / xato) kartada.
- **Tartib:** 1) `main` ga chiqarish (sana yo'q — hech narsa o'zgarmaydi); 2) ikkala markazda sanani qo'yish,
  masalan 3–7 kun oldin — e'lon chiqadi; 3) bot xabarini yuborish; 4) kun kelganda o'zi o'tadi.
- **Orqaga qaytish:** kartada «Sanani olib tashlash» — 10 soniyada kuchga kiradi, qayta ishga tushirishsiz.
  Yangi versiyani o'zi tanlaganlar yangisida qoladi. Favqulodda holatda `UI_V2_SWITCH=off` hammani eskisiga
  qaytaradi.
- **Kuzatuv davri: 2 hafta** (egasi qarori). Xatolar va «eskisiga qaytdim» degan xodimlar so'raladi: nega
  qaytgani — v2 dagi yetishmovchilikning eng aniq belgisi.

### 2. Eskiga yo'lni yopish (kod hali o'chirilmaydi)

- `currentUiVersion()` doim `"v2"` qaytaradi, `?classic=1` e'tiborga olinmaydi. Barcha v1 tarmoqlari
  ishlamaydigan kodga aylanadi, lekin hali turadi. **Orqaga qaytish: bitta commitni revert qilish.**
- Eskiga olib boradigan tugmalar olib tashlanadi:
  - «Eski versiyaga qaytish»: `ProfileMenuV2.tsx`, `DevNotice.tsx`;
  - «Eski ko'rinishda ochish» (7 ta): `CvListV2`, `EmployeeProfileV2`, `ShopV2`, `GroupDetailV2`,
    `LeadCardV2`, `RolesPageV2`, `StudentProfileV2`.
- Ommaviy sahifalar (108–114: /tezlik, /natijalar, /sorovnoma, /activate, /me, /xodim/…) ham doim yangisi:
  `?classic=1` shu bosqichda yopiladi (egasi qarori, SAVOLLAR 854).
- **Kuzatuv davri: 1 hafta** (egasi qarori).

### 3. Eski kodni o'chirish (katta ish, bir necha qism)

Kichik bo'laklarda, har bo'lak alohida commit:

1. **Sahifalar (125 fayl):** `if (… === "v2") return <X />; return <Old />` → `return <X />`.
   `classic` parametrlari olib tashlanadi. 72-qismdagi yo'naltiruvchi `layout.tsx` lar shartsiz yo'naltirishga
   aylanadi: eski manzillar xatcho'plarda turibdi, ular o'chirilmaydi.
2. **Qobiq:** `app/(app)/layout.tsx` dan `AppShell`, `SpeedFab`, eski `Sidebar`/`UiVersionSwitch`.
3. **Eski komponentlar (270 fayl)** — papka-papka: `finance` → `students` → `settings` → … Har papkadan
   keyin tsc, eslint, `next build`.
4. **Almashtirgichning o'zi:** `lib/uiVersion*.ts`, `tizimli_ui` cookie, `UI_V2_SWITCH`, `Toast.tsx`
   dagi versiya tarmog'i, `deploy/README.md` dagi band.

#### ⚠ Xavfli nuqta: API ruxsatlari

`scripts/gen-api-permissions.mjs` har bir `/api/*` route'ni **sahifa importlari orqali** topilgan sahifalarga
bog'laydi (`@/components`, `@/hooks` bo'ylab; `@/lib` bo'ylab yurmaydi). Xaritada yo'q route uchun
`lib/apiPermissions.ts` sukut bo'yicha `{ kind: "session" }` beradi, ya'ni **tizimga kirgan har qanday xodimga
ochiq**.

Eski komponent o'chganda biror API'ni ishlatadigan yagona sahifa yo'qolishi mumkin. Shunda o'sha API jimgina
hammaga ochilib qoladi. Shuning uchun har o'chirish bo'lagida:

- generatorni o'chirishdan **oldin va keyin** yurgizib, `lib/apiPermissions.generated.ts` farqini qatorma-qator
  ko'rish;
- ro'yxati qisqargan har bir API uchun qaror qabul qilish:
  - v2 hali ishlatsa (masalan `lib/*Client.ts` orqali) — to'g'ri sahifa `MANUAL` ga yoziladi yoki generator
    `@/lib` ni ham kuzatadigan qilinadi;
  - hech kim ishlatmasa — route o'chiriladi;
- ro'yxati bo'shab qolgan API bilan **commit qilinmaydi**;
- admin bo'lmagan xodim bilan sinash (hozirgacha qilinmagan).

Bu bo'limni agentga berilmaydi — ruxsat va xavfsizlik.

### 4. Tozalash (shoshilinch emas)

- Faqat o'chirilgan kod ishlatgan tarjima kalitlari (`messages/*.json`). Dinamik kalitlar bor, shu sababli
  skript bilan topib, qo'lda ko'riladi.
- Eski CSS tokenlari va `.legacy-v2` **hozircha qoladi**: v2 ishlatadigan 136 ta eski papkadagi komponent
  (`components/ui`, `shared`, `orders`, `ai`, …) ularga tayanadi. Ularni v2 tokenlariga o'tkazish — alohida
  loyiha.
- `components/v2` papkasini qayta nomlash tavsiya etilmaydi: 451 fayl o'zgaradi, foydasi yo'q.
- `DESIGN.md`, `SAVOLLAR.md`, `deploy/README.md` yangilanadi.

## Har bosqichda tekshiruv

- tsc, eslint, kalit skani, `next build`.
- Brauzer: admin **va** oddiy xodim (o'qituvchi, kassir), telefon kengligi 375px.
- Telegram Mini App'lar (o'quvchi kabineti, xodim profili) lokal sinalmaydi (initData kerak). Bot tugmalari
  faqat prodni ochadi, shuning uchun ular prodga chiqqach egasi telefondan ko'radi
  (`design/v2/TELEGRAM-SINOV.md`).
- Chiqarish: `v2-ui` → sinov domeni → egasi telefondan tasdiqlaydi → `main` (ikkala server).

## Egasining qarorlari (14.12.2026)

1. Vercel storage — bo'shatildi.
2. Kuzatuv: 1-bosqichdan keyin **2 hafta**, 2-bosqichdan keyin **1 hafta**.
3. Markazlar: **ikkalasi birdan**.
4. SAVOLLAR 854: ommaviy sahifalarning eskisi (`?classic=1`) **2-bosqichda** yopiladi.
5. Xodimlarga xabar: **CRM ichida e'lon va botdan hammaga xabar** (botdagi imkoniyat yangidan qo'shiladi).

Hali kerak: o'tish sanasi. E'lon va bot xabari shu sanani aytadi — egasi uni o'zi kartada qo'yadi.

## Hajm (taxmin)

| Bosqich | Hajm |
| --- | --- |
| 1 | kichik — 1 sessiya |
| 2 | kichik — 1 sessiya |
| 3 | katta — 4–6 sessiya (sahifalar, qobiq, papkalar, ruxsatlar) |
| 4 | o'rtacha, istalgan vaqtda |
