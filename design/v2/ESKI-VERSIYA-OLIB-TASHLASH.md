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
   1-bosqichi esa aynan sinov domeni. Eski preview'larni o'chirishni egasi qiladi.
2. **Lokal disk.** C: 94% band. `next build` va dev kesh bir necha GB oladi.
3. **Egasining qarorlari** (pastdagi ro'yxat).

### 1. Sukutni v2 ga o'tkazish — eski versiya hali bor

- Cookie'siz foydalanuvchi **yangi versiyani** ko'radi. `v1` ni o'zi tanlagan foydalanuvchi eskisida qoladi.
  Almashtirgich ishlayveradi.
- Har bir markazni alohida o'tkazish uchun sukut env bilan boshqariladi: masalan `UI_DEFAULT=v2`
  (`lib/uiVersionServer.ts`). Avval kichik markaz, keyin tizimli24.uz. Har o'tkazish faqat env va qayta ishga
  tushirish, kod deploy'i emas.
- «Yangi versiya ishlab chiqilmoqda» qatori (DevNotice) olib tashlanadi yoki «Eski versiyaga qaytish
  mumkin» deb o'zgartiriladi.
- **Orqaga qaytish:** `UI_DEFAULT` ni o'chirish (bir daqiqa). Favqulodda holatda `UI_V2_SWITCH=off` hammani
  eskisiga qaytaradi.
- **Kuzatuv davri:** egasi belgilaydi. Xatolar va «eskisiga qaytdim» degan xodimlar so'raladi: nega qaytgani
  — v2 dagi yetishmovchilikning eng aniq belgisi.

### 2. Eskiga yo'lni yopish (kod hali o'chirilmaydi)

- `currentUiVersion()` doim `"v2"` qaytaradi, `?classic=1` e'tiborga olinmaydi. Barcha v1 tarmoqlari
  ishlamaydigan kodga aylanadi, lekin hali turadi. **Orqaga qaytish: bitta commitni revert qilish.**
- Eskiga olib boradigan tugmalar olib tashlanadi:
  - «Eski versiyaga qaytish»: `ProfileMenuV2.tsx`, `DevNotice.tsx`;
  - «Eski ko'rinishda ochish» (7 ta): `CvListV2`, `EmployeeProfileV2`, `ShopV2`, `GroupDetailV2`,
    `LeadCardV2`, `RolesPageV2`, `StudentProfileV2`.
- Ommaviy sahifalar (108–114: /tezlik, /natijalar, /sorovnoma, /activate, /me, /xodim/…) ham doim yangisi.
  Bu SAVOLLAR 854 ga javob.
- Shu holatda ham kuzatuv davri, 1-bosqichdagidan qisqaroq.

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
- Telegram Mini App'lar (o'quvchi kabineti, xodim profili) lokal sinalmaydi (initData kerak). Sinov domenida
  egasi Telegram'dan ochib ko'radi.
- Chiqarish: `v2-ui` → sinov domeni → egasi telefondan tasdiqlaydi → `main` (ikkala server).

## Egasining qarorlari

1. Vercel storage'ni bo'shatish (sinov domeni ishlashi uchun).
2. 1-bosqichdan keyingi kuzatuv davri qancha (masalan 2 hafta)? 2-bosqichdan keyingisi-chi?
3. Markazlarni birma-bir o'tkazamizmi (avval kichik markaz) yoki ikkalasini birdan?
4. SAVOLLAR 854: ommaviy sahifalarning eskisi 2-bosqichda yopiladi — ma'qulmi?
5. Xodimlarga oldindan xabar beriladimi (masalan Telegram orqali «X kundan boshlab yangi dizayn»)?

## Hajm (taxmin)

| Bosqich | Hajm |
| --- | --- |
| 1 | kichik — 1 sessiya |
| 2 | kichik — 1 sessiya |
| 3 | katta — 4–6 sessiya (sahifalar, qobiq, papkalar, ruxsatlar) |
| 4 | o'rtacha, istalgan vaqtda |
