# v2 — ochiq savollar

Yangi versiya ustida ishlash davomida yig'ilgan savollar. Foydalanuvchi bilan **oxirida
birga ko'rib chiqiladi** (17.10.2026 kelishuvi). Har savolda — hozircha qanday taxmin
bilan ishlanayotgani: javob kelguncha ish to'xtamaydi, javob boshqacha bo'lsa o'zgartiriladi.

Holat: **ochiq** — javob kutilmoqda · **hal qilindi** — javob va sana bilan.

---

## Dizayn tizimi

**1. Fanlarni ranglarga bog'lash** — ochiq
Dizaynda 8 ta fan rangi bor (Ingliz, Ona tili, Matematika, Rus, Arab, Biologiya, Tarix,
Boshqa), bazadagi kurslar esa ko'proq (Fizika, Kimyo, Nemis tili, IELTS, CEFR, SAT,
Prezident maktablari …).
*Taxmin:* nomi aniq mos kelgani — o'z rangi; IELTS / CEFR / SAT — «Ingliz tili» rangi;
qolgani — «Boshqa».

**2. Holatlar uchun och fon** — hal qilindi (17.10, «Holat belgilari» rasmlaridan)
Kerak ekan: har holatning och foni rasmda bor — 5 ta `-bg` token, ikkala tema aniq o'lchangan.

**3. Soyalarning aniq qiymatlari** — ochiq (qisman)
Rasmlarda soya qiymati yozilmagan — ikkala temada piksellardan o'lchab, taxminiy model
yozildi (qorong'ida soya qora, menyu/oyna ostida ~40% → ~19 px gacha so'nadi).
*Taxmin:* o'lchangan qiymatlar; dizaynerdan aniq qiymat kelsa almashtiriladi.

**4. Onest shriftini yuklash** — HAL QILINDI (20.10.2026)
Google'dan (`next/font/google`) yoki loyiha ichiga joylab (`next/font/local`)?
Serverda Google shriftlari build'ni bir necha marta yiqitgan.
*Qaror (foydalanuvchi, 20.10: «ha, qil»):* HAMMA shriftlar loyiha ichida — npm `@fontsource`
paketlari (OFL): Onest (yangi qobiq), Nunito (eski versiya), Anton/Inter/Montserrat (/ariza),
Manrope/IBM Plex Sans (/sorovnoma). Build ham, sahifalar ham Google'ga murojaat qilmaydi; har
til qismi (lotin, kirill, kirill-qo'shimcha …) faqat kerak bo'lsa yuklanadi.

**5. Binafsha rang qayerda ishlatiladi** — qisman hal qilindi (komponentlar rasmidan)
Ikki joyda chiqdi: lid holati «Bog'lanildi» va «Ona tili» fan rangi (yorug'da). Boshqa
vazifasi bormi?
*Taxmin:* faqat shu ikki joyda.

**6. Shrift o'lchami sozlamasi** — ochiq
Hozirgi saytda foydalanuvchi shrift o'lchamini o'zgartira oladi. Yangi versiyada ham
ishlashi kerakmi?
*Taxmin:* ha — o'lchamlar `rem`da yozildi, sukut bo'yicha dizayndagi px bilan aynan bir xil.

**8. Lid holati nomi: «Birinchi darsga» yoki «Sinov darsiga yozildi»** — qisman hal qilindi (20.10, Lidlar rasmlari)
Komponentlar rasmida «Birinchi darsga», hozirgi saytda va Telegram xabarlarida
«Sinov darsiga yozildi».
*Taxmin (17.10):* hozirgi nom qoladi (rasmdagisi namuna yozuv).
*20.10:* 5-qism rasmlarida (Lidlar, Lid paneli, Guruhga qo'shish) izchil «Birinchi dars» /
«Birinchi darsga yozildi» — YANGI VERSIYADA shu nom. Eski sayt va Telegram xabarida «Sinov darsiga
yozildi» qoladi (holat bitta, faqat yozuvi ikki xil). *Ochiq:* Telegram xabari ham «Birinchi dars» ga
o'tsinmi?

**9. Komponentlarning aniq o'lchamlari** — ochiq
Rasm ~0.6× kichraytirilgan: o'lchamlar ±2 px aniqlikda (maydon balandligi ~40, padding,
yorliq shrifti). Ranglar esa aniq. Dizayn tizimining manba fayli (HTML yoki Figma) bormi?
*Taxmin:* 4 px to'riga yaxlitlangan qiymatlar (maydon 40, tugma 32/36/40).

**10. Qorong'i temadagi grafik ranglari** — hal qilindi (17.10, qorong'i komponentlar rasmidan)
Ikkala temada bir xil: teal 600 / 400 / 300 / 200. (Mening taxminim — boshqa pog'onalar — noto'g'ri edi.)

**11. Qorong'i temada holat belgilari, hover va skelet** — hal qilindi (17.10, qorong'i rasmlardan)
Hammasi aniq o'lchandi: holat fonlari (info `#132241` … xavf `#331715`), hover `#1C2127`
(taxmin to'g'ri chiqdi), skelet `#1F242A`. Qo'shimcha topilma: qorong'ida tugma ustidagi
matn har tugmada o'z to'q tusida — `on-brand` va `on-danger` tokenlari qo'shildi.

**12. Jadval sarlavhasi qotishi** — ochiq
Hozirgi saytda hamma jadvallarning sarlavhasi scroll paytida tepada qotib turadi.
Yangi dizaynda ham shundaymi?
*Taxmin:* ha, qotadi (ishlatuvchilar o'rganib qolgan).

## Navigatsiya (yon menyu rasmidan)

**13. «Rahbar paneli» — nima?** — ochiq
Yangi menyuda birinchi band, hozirgi saytda bunday bo'lim yo'q.
*Taxmin:* rahbar uchun umumiy ko'rsatkichlar sahifasi (filiallar, tushum, lidlar, davomat);
dizayni kelganda quriladi. Hozirgi yangi menyuda hali YO'Q (sahifasi yo'q band qo'yilmadi).

**14. «Blok test» yangi menyuda yo'q** — qisman hal qilindi (17.10)
Hozirgi saytda ham menyudan olib turilgan — 05.09.2026 dan markaz so'rovi bilan yashirin
(`constants/sidebar.js` → `hidden: true`). Dizayndagi yo'qligi shundan. Yangi menyu ham shu
bayroqqa bo'ysunadi: qaytarilsa «O'quv jarayoni» bo'limida, Imtihondan keyin chiqadi.

**15. Moliya ichida faqat 4 band** — ochiq
Rasmda: Kassalar, Kirim-chiqim, Kunlik topshiruv, Shartnomalar. Hozir Moliyada 15 band bor
(Bonus, Jarima, Oylik chiqarish, Tushum rejasi, Moliya analitikasi, P&L, Pul oqimi,
Tranzaksiyalar, Rejalashtirilgan xarajatlar, Sinxronizatsiya …).
*Taxmin:* rasm qisqartirilgan — hammasi Moliya ichida qoladi. **«Kunlik topshiruv»** —
yangi sahifa (nima ekanini tushuntirish kerak).

**16. «Lidlar 29» — son nimani sanaydi?** — ochiq
*Taxmin:* hali ishlanmagan (yangi) lidlar soni — bildirishnoma kabi. Bunday sanoq hozir
serverda yo'q (`/api/sidebar-counts` hamma lidlarni sanaydi), shu bois yangi menyuda son
hozircha ichki bandlarda: «Lidlar ro'yxati 29», «Birinchi darsga… 7» — eski menyudagidek.

**17. Filial tanlovi yon menyuga ko'chadi** — ochiq
Hozir yuqori panelda. Yangi versiyada yuqori paneldan olib tashlanadimi?
*Taxmin:* ha, faqat menyuda; Chortoq (1+2) bitta qator bo'lib qoladi.

**18. Til tanlash va kun/tun rejimi qayerda?** — ochiq (yuqori panel rasmidan)
Hozir yuqori panelda alohida tugmalar; yangi panelda yo'q.
*Taxmin:* profil menyusiga (avatar ⌄) ko'chadi.

**19. «Yangiliklar» (karnay) qayerda?** — ochiq
*Taxmin:* bildirishnomalar ichida alohida bo'lim bo'ladi.

**20. «Orqaga» tugmasi** — ochiq
Hozir yuqori panelda bor, yangisida yo'q.
*Taxmin:* olib tashlanadi — brauzerning «orqaga» tugmasi va yon menyu yetadi.

**21. MohirAI suzuvchi tugmasi** — ochiq
Hozir pastda robot tugma; yangi versiyada yuqori paneldagi «MohirAI».
*Taxmin:* suzuvchi tugma olib tashlanadi, AI paneli shu tugmadan ochiladi. Yangi qobiqda
shunday qilindi (17.10).

**25. Global qidiruv: guruh va xodim** — ochiq (yuqori panel)
Dizayndagi yozuv «O'quvchi, guruh yoki xodimni qidiring», hozirgi qidiruv esa faqat
o'quvchilarni topadi (ism, telefon, ID). Eski qidiruvdagi «Buyurtma» natijalari soxta
(demo generator) edi — yangi panelda ko'rsatilmaydi.
*Taxmin:* guruh va xodim qidiruvi qo'shilgach dizayndagi yozuv qo'yiladi; hozircha maydonda
«O'quvchini qidiring: ism, telefon yoki ID» — topa olmaydigan narsani va'da qilmasin.

**26. «Texnik yordam» qayerga olib boradi?** — ochiq (yon menyu)
Eski menyudagi «TEXNIK YORDAM» tugmasi hech narsa qilmaydi.
*Taxmin:* yordam guruhi yoki administrator Telegram'iga havola; manzil kelguncha yangi
menyuda ko'rsatilmaydi (bosilmaydigan tugma bo'lmasin).

## Sahifalar

**22. Filtrning ikki ko'rinishi — qayerda qaysi biri?** — ochiq (O'quvchilar sahifasi rasmidan)
Lidlar: bitta «Filtr» tugmasi, hammasi panelda. O'quvchilar: 3 ta asosiy filtr tepada +
«Yana filtrlar».
*Taxmin:* filtri ko'p sahifalarda (o'quvchilar, to'lovlar, guruhlar, xodimlar) — asosiy filtrlar
tepada + «Yana filtrlar»; filtri kam sahifalarda — bitta «Filtr» tugmasi.

**23. «Ustunlar» tanlovi saqlanadimi?** — ochiq
*Taxmin:* ha — har foydalanuvchining brauzerida, keyingi safar o'sha ustunlar ochiladi.

**24. Xulosa qatoridagi «Haqdorlik»** — ochiq
«Qarzdorlik» yonida turibdi (rasmda kesilgan).
*Taxmin:* oldindan to'lagan o'quvchilarning ortiqcha balansi yig'indisi.

*O'quvchilar ro'yxati qurildi (18.10.2026, `components/v2/students/StudentsListV2.tsx`).
Rasmda «Yana filtrlar» oynasi jadvalning o'rtasini yopib turgani uchun quyidagilar taxmin:*

**29. Jadvalda sukut bo'yicha qaysi ustunlar?** — qisman hal qilindi (18.10, tezkor panel rasmida
jadval boshi: O'quvchi → Guruh → O'qituvchi)
*Taxmin:* O'quvchi (doim), Guruh, O'qituvchi, Balans, Tanga, Holati, Qo'shilgan; «Ustunlar» orqali
yana ID, Manba, Moderator, Kategoriya. 1366 px noutbukda yon menyu ochiq turganda gorizontal
aylantirishsiz sig'adi (o'lchandi). Sukut o'zgargani uchun saqlangan tanlovlar qayta boshlandi.

**30. Ma'lumoti yo'q ustunlar** — ochiq
Eski jadvaldagi «To'lov sanasi», «Taklif qilganlari», «Ilovani yuklab olish sanasi»,
«Shartnoma», «Kelmagan davri» uchun o'quvchi yozuvida maydon yo'q — ular doim «—» turardi.
*Taxmin:* yangi jadvalda ko'rsatilmaydi; ma'lumoti paydo bo'lsa «Ustunlar» ga qo'shiladi.

**31. «Export» va «⋯» ichida nima?** — ochiq
*Taxmin:* «Export» — Excel va CSV (belgilangan qator bo'lsa — faqat ular); «⋯» — «Tavsiya
orqali kelganlar» (CSV). Eski «Import» bandi hech narsa qilmasdi — yangisida yo'q.

**32. Ro'yxatning sukut tartibi** — ochiq
*Taxmin:* «Qo'shilgan ↓» — yangi o'quvchi tepada; O'quvchi, Balans, Tanga va Qo'shilgan
sarlavhasi bosilsa saralanadi.

**33. «Yana filtrlar» qachon qo'llanadi?** — ochiq
*Taxmin:* faqat «Qo'llash» bosilganda (DESIGN → «Filtr paneli»); «Tozalash» faqat oynadagi
qoralamani bo'shatadi. Qo'llangan qo'shimcha filtrlar filtr qatori ostida chip bo'lib turadi
(× bilan) va tugmada soni chiqadi. Kurs / Guruh / Holati — darhol qo'llanadi.

**34. «Holati» — alohida ustunmi?** — ochiq
Eski jadvalda holat faqat ism yonida nishon edi («Aktiv» — nishonsiz).
*Taxmin:* alohida ustun, holat belgisi bilan: Aktiv — muvaffaqiyat, Muzlatilgan — ma'lumot,
Arxiv — betaraf; sabab — sichqoncha ostida.

**35. «Guruhlar» ustunida fan rangi** — qisman hal qilindi (18.10, «O'quvchi · Tezkor panel» rasmida
jadval boshi ko'rindi: O'quvchi → Guruh → O'qituvchi)
Endi «Guruh» ustuni kurs nomini fan rangidagi nuqta bilan ko'rsatadi (bir nechta guruh — «+N»),
«O'qituvchi» sukutda yoqiq; ID va Manba sukutda o'chiq («Ustunlar» da bor), «Kurs» ustuni olib
tashlandi (Guruh uni ko'rsatadi).
*Taxmin:* kurs → fan nomdan aniqlanadi: ingliz/english/IELTS/CEFR → Ingliz, «ona tili»/«adabiyot» →
Ona tili, matem → Matematika, rus, arab, bio, tarix; qolgani — «Boshqa».

*O'quvchi tezkor paneli qurildi (18.10.2026, `components/v2/students/StudentQuickPanel.tsx`):*

**36. «Yangi o'quvchi» belgisi qachon?** — ochiq
Bazada o'quvchi holati faqat Aktiv / Muzlatilgan / Arxiv; «Yangi o'quvchilar» bo'limi esa
o'quvchilar emas — «Yangi» holatidagi lidlar.
*Taxmin:* faol, lekin hali bir marta ham to'lamagan o'quvchi (balansi 0) — rasmda ham «Hali to'lov
qilinmagan» bilan birga turibdi. Qolganlari — o'z holati.

**37. «Tarix» qayerdan?** — ochiq
Profildagi «Harakatlar tarixi» manbasi (`pupil_activity`) hech qachon yozilmaydi — u doim bo'sh.
*Taxmin:* bor ma'lumotdan yig'iladi: guruhga qo'shilgan kuni (a'zolik tarixi), holat o'zgarishi
(oxirgisi, sababi bilan), ro'yxatga olingan kun va manba. Rasmdagi «Lid qo'shildi» o'rniga
«O'quvchi qo'shildi» — o'quvchi yozuvida lidga havola yo'q, lid sahifasi bu bo'limga yopiq.
To'liq harakatlar jurnali kerak bo'lsa — alohida ish (har o'zgarishni yozish).

**38. «To'lov qabul qilish» qanday ishlaydi?** — ochiq
*Taxmin:* Kassa sahifasiga o'tadi va «Kirim» oynasida o'quvchi oldindan tanlanadi; kassa bitta
bo'lsa oyna o'zi ochiladi, bir nechta bo'lsa kassir kassani tanlaydi (pul boshqa kassaga tushib
ketmasin). Summa, tur va oyni kassir o'zi kiritadi. Tugma faqat Kassaga ruxsati bor xodimga
ko'rinadi. Panelning ichida to'lov oynasi — keyinroq, kassa tanlovi aniqlangach.

**39. Guruh holati yorliqlari** — ochiq
Eski interfeysda «Yig'ilayotgan» / «Aktiv»; dizaynda «Yig'ilmoqda» / «Faol».
*Taxmin:* yangi versiyada dizayndagisi (DESIGN → «Holat belgilari»), eski versiya o'zgarmaydi.

**40. «Ma'lumotlar» bo'limida yana nima?** — ochiq
Rasmda: Telefon, Filial, Manba, Guruhga qo'shilgan.
*Taxmin:* shu to'rttasi. Ota-ona, manzil, tug'ilgan kun — to'liq profilda.

**41. To'lovlar ro'yxati** — ochiq
Rasmda faqat bo'sh holat bor.
*Taxmin:* oxirgi 5 ta to'lov (sana · to'lov turi · qaysi oy uchun, summa), tasdiq kutayotgani —
«Kutilmoqda»; ko'p bo'lsa «Hammasi (N)» — profilning tranzaksiyalar tabiga.

*Guruhlar ro'yxati va «Ustunlar» oynasi qurildi (18.10.2026, rasm «Guruhlar · Ustunlar»,
`components/v2/groups/GroupsListV2.tsx`, `components/v2/ui/ColumnsControl.tsx`):*

**42. Guruhlarda «Yana filtrlar» ichida nima?** — ochiq
Rasmda oyna ochilmagan.
*Taxmin:* eski sahifadagi qolgan filtrlar — Kun, Toq/Juft kunlar, Dars vaqti (dan – gacha, 30
daqiqalik qadam), Xona — va yangi «Ta'lim turi» (Oflayn / Onlayn). Kurs, O'qituvchi, Guruh
holati — tepada.

**43. Xulosa qatoridagi sonlar nimani sanaydi?** — ochiq
*Taxmin:* RO'YXATDAGI (filtrdan o'tgan) guruhlar bo'yicha: «N ta guruh», «O'quvchilar» —
ulardagi takrorlanmas o'quvchilar, «Muzlatilgan» — ulardagi muzlatilgan O'QUVCHILAR (eski
sahifadagi «Muzlatilgan o'quvchilar soni», guruhlar emas). Eski sahifada birinchi ikkalasi filtrga
qaramay hamma guruhlar bo'yicha edi — u o'zgarmadi.

**44. Bugun davomat qilinmagan guruh (eski sariq qator)** — ochiq
Rasmda bunday qator yo'q.
*Taxmin:* «Ogohlantirish» foni + chapda 3 px chiziq (sichqoncha ostida «Bugun davomat
qilinmagan»), xulosada «• Bugun davomat qilinmagan N» — faqat bunday guruh bo'lsa.

**45. Import qayerda?** — ochiq
Rasmda tepada faqat «Export» va «+ Guruh qo'shish» («⋯» yo'q); eski sahifada «Import (CSV)» bor.
*Taxmin:* «Export» menyusida, ajratgichdan keyin «CSV fayldan import» — fayl shakli eksport bilan
bir xil.

**46. Qator zichligi: Ixcham va Keng** — ochiq
Rasmda «Ixcham» tanlangan va qatorlar ~52 px.
*Taxmin:* Ixcham — rasmdagi (sukut), Keng — 64 px. «Ustunlar» oynasi (tartiblash, «doim»,
zichlik, «Standartga qaytarish») — hamma ro'yxatda bir xil: O'quvchilar ro'yxati ham shu oynaga
o'tkazildi («O'quvchi — doim»), saqlangan tanlovlar o'z holicha qoldi.

**47. Menyuda «Guruh» ichidagi bandlar** — ochiq
Rasmda: Guruhlar (son bilan), Barcha vazifalar, Xonalar, Jihozlar, Guruh o'quvchilari — «Dars
jadvali» yo'q.
*Taxmin:* «Dars jadvali» qoladi (haqiqiy sahifa, `/groups-schedule`); ichki band «Guruh» →
«Guruhlar» deb nomlandi (faqat yangi versiyada).

**48. Qidiruv nima bo'yicha?** — ochiq
Rasmda «Guruh nomi bo'yicha».
*Taxmin:* eski sahifadagidek guruh nomi, kurs, o'qituvchi va xona bo'yicha (sichqoncha ostidagi
izohda shunday yozilgan); yozuv rasmdagidek qoldi.

**49. Saralash** — ochiq
Rasmda saralash ko'rsatkichi yo'q; eski sahifada saralash umuman yo'q edi.
*Taxmin:* «Guruh nomi», «O'quvchilar», «Boshlanish / Tugash sanasi» sarlavhasi bosilsa
saralanadi; uchinchi bosish — sukut tartib (guruh yaratilgan tartibi).

**50. «Yana filtrlar» tugmasining ko'rinishi** — ochiq
Guruhlar rasmida yopiq tugma UZUQ chegarali, ikonkasi kamayuvchi chiziqlar; O'quvchilar rasmida u
ochiq holatda edi (brend chegara + halqa).
*Taxmin:* hamma ro'yxatda shunday: yopiq — uzuq, ochiq — brend + halqa, filtr qo'llangan — brend
fon + son. O'quvchilar sahifasi ham moslandi.

*Kassalar qurildi (18.10.2026, rasm «Kassalar», `components/v2/finance/CashboxesV2.tsx`):*

**51. Bosh kassa qayerda?** — ochiq
Rasmda: «4 ta filial kassasi · bosh kassa — Rahbar panelida», ro'yxatda bosh kassa yo'q.
*Taxmin:* «Rahbar paneli» hali yo'q — shu bois bosh kassa hozircha shu ro'yxatda, eng tepada (toj
ikonka, «Bosh kassa · mas'ul», kutilayotgan ko'chirma, «Kunlik topshiruv»). Rahbar paneli qurilganda
u yoqqa ko'chadi; sarlavhadagi «— Rahbar panelida» ham shunda qo'shiladi.

**52. «Ko'chirmalar faqat Rahbar kassasiga»** — ochiq, QAROR KERAK
Rasm pastida shunday yozilgan, hozirgi tizimda esa ko'chirma ISTALGAN kassaga yuboriladi.
*Taxmin:* qoida o'zgartirilmadi (bu biznes qarori); pastda haqiqatga mos izoh: «Ko'chirma qabul
qiluvchi ✓ bosgunicha jo'natuvchi kassada turadi». Faqat rahbar kassasiga cheklash kerak bo'lsa —
ayting, ko'chirish oynasi va server bilan birga qilinadi.

**53. Tranzaksiyalar — qaysi kassalar?** — ochiq
*Taxmin:* «Barcha kassalar» = xodimga ko'rinadigan hamma kassa (admin — hammasi, kassir — o'ziniki;
server har birini tekshiradi). Kartochka yoki «Kassa» chipi bitta kassaga toraytiradi. Sukut sana —
bugun.

**54. Ism yonidagi vaqt («Dilmurod Komilov · 11:41»)** — ochiq
*Taxmin:* rahbar oxirgi topshiruvni QABUL QILGAN vaqt (bugun — soat, aks holda kun); topshiruv
bo'lmagan kassada vaqt yo'q (rasmdagi birinchi kartochkadagidek). To'liq sana — sichqoncha ostida.

**55. «Ko'z» — summani yashirish** — ochiq
Rasmda bitta kassa ochiq, uchtasi «••••••». Eski sahifada bitta umumiy tugma edi.
*Taxmin:* har kassada alohida, shu brauzerda eslab qolinadi; sukut — ko'rinadi. Jadvaldagi summalar
yashirilmaydi.

**56. Kartochkada nima yo'q bo'ldi?** — ochiq
Eski kartochkada: «Oxirgi topshiruvdan beri chiqim», to'lov turlari bo'yicha qoldiq qatorlari (bosilsa
turlar orasida ko'chirish), Dividend / Sarmoya plitkalari.
*Taxmin:* chiqim — tushum qatorining izohida; to'lov turlari — qoldiq izohida va «⋯» menyusida
(bosilsa — o'sha ko'chirish oynasi); Dividend / Sarmoya — «⋯» da. Turlarni surib tartiblash eski
sahifada qoladi (tartib ikkala versiyada bir xil o'qiladi).

**57. «Umumiy hisobot» nima?** — ochiq
*Taxmin:* kassalar qoldig'i (har kassa: qoldiq, to'lov turlari, oxirgi topshiruvdan beri tushum /
chiqim, kutilayotgan ko'chirma) — Excel/CSV, va «Moliya hisobotlari» sahifasiga havola. «Hisobot ⌄»
(jadval ustida) — tranzaksiyalar, «Kassa» ustuni bilan. Ikkalasi faqat admin (eski qoida).

**58. Kirim / Chiqim soni va yig'indisi** — ochiq
*Taxmin:* eski sahifa qoidasi: faqat qabul qilingan yozuvlar (tasdiq kutayotgan va bekor qilingan
kirmaydi), ko'chirmalar ishorasi bo'yicha (chiquvchi — chiqim, keluvchi — kirim; «Barcha kassalar» da
bir-birini yopadi, «Farq» ga ta'sir qilmaydi).

**59. Jadvalda «Oyligiga», «Izoh», «Holati» ustunlari** — ochiq
Rasmdagi jadvalda yo'q.
*Taxmin:* izoh — «Kim / nima» ostida («Chiqim · xarajat»), holat — belgi bilan (tasdiq kutmoqda,
bekor qilingan, tahrirlangan; ✓ / × shu yerda), ustoz va qabul qilgan kassir — sichqoncha ostida va
tranzaksiya oynasida.

**60. Oy nomi imlosi** — ochiq
Rasmda «12-oktabr», ilovada hamma joyda «Oktyabr» (lib/i18n.ts).
*Taxmin:* bir xillik uchun ilovadagisi («18-oktyabr»); imlo almashsa — bitta joyda.

*Oylik chiqarish qurildi (19.10.2026, rasmlar «Oylik chiqarish» va «Oylikni chiqarish oynasi»,
`components/v2/finance/PayrollV2.tsx`):*

**61. Soliq qaysi summadan olinadi?** — ochiq, QAROR KERAK
Rasmda: «Soliq · 12% — kartadagi qismdan ushlanadi», qatorda «580 645 × 12%» (rasmiy oylik × kun/oy).
Tizimda soliq xodimga biriktirilgan qoidalar bo'yicha (bir nechta bo'lishi mumkin: foiz yoki qat'iy
summa) HISOBLANGAN oylikdan olinadi (lib/salary.ts → payrollTaxLines).
*Taxmin:* hisob o'zgartirilmadi. Sarlavhada stavka faqat soliqli hamma xodimda bitta foizli qoida
bo'lsa («Soliq · 12%»), qatorda «hisoblangan × 12%». Kartadagi qismdan olish kerak bo'lsa — ayting
(pul hisobi: server, eski sahifa, chek va bot birga o'zgaradi).

**62. Karta oy kunlariga bo'linadimi?** — ochiq
Rasmda kartaga «rasmiy 1 500 000» ning 12/31 qismi. Tizimda 16.09.2026 dan karta davrga BO'LINMAYDI —
qoldiqdan birinchi, plastik summasigacha (oy o'rtasida karta ulushi naqdga chiqib ketmasin).
*Taxmin:* tizimdagidek; rasmdagi raqamlar namuna. Qatorda «rasmiy N», yetmagani — sichqoncha ostida.

**63. «Ushlangan soliq Moliyaviy rejadagi «Soliqlar»ga qo'shiladi»** — ochiq
Hozir soliq hech qayerga qo'shilmaydi — chiqarish hujjatida (`salary_runs.soliq`, Chiqarishlar
tarixi) qayd etiladi.
*Taxmin:* oynadagi matn haqiqatga moslandi («… chiqarishlar tarixida qayd etiladi»). Moliyaviy rejaga
avtomatik qo'shish kerak bo'lsa — alohida ish.

**64. «To'lanmagan qolgan oylik keyingi oyga izoh bilan o'tadi»** — ochiq
04.10.2026 qoidasi: o'tgan oyning to'lanmagan qoldig'i keyingi oyda TO'LANMAYDI — faqat izoh
(«Sentyabr: 314 000 →»), o'z oyi sahifasidan chiqariladi.
*Taxmin:* jadval ostidagi izoh shunga moslandi.
**04.11.2026 — hal bo'ldi, qoida teskari:** egasi «oylik faqat bitta oydan chiqarilsin, oktabrga to'lov qilinsa noyabr
oyligiga qo'shilaversin, qancha qo'shilgani ko'rinib tursin» dedi. O'tgan oy qoldig'i joriy oy «Qolgan»iga QO'SHILADI,
«O'tgan oydan» ustunida qaysi oydan qancha kelgani yoziladi; o'tgan oy sahifasi faqat ko'rish uchun.
*Taxmin:* oklad, foiz yoki soliq o'zgarsa yangi stavka joriy oydan ishlaydi, o'tgan oylar eski stavkada qoladi — aks holda
oylik oshirilganda o'tgan oylar farqi ham to'lanib ketardi.

**65. «Qolgan oylik» ustuni nima?** — ochiq
Rasmda «Qolgan oylik» = kartaga + naqd (jami to'lanadigan). Eski sahifadagi «Qolgan» — faqat kartadan
keyingi naqd edi.
*Taxmin:* yangi versiyada rasmdagidek — jami (manfiy bo'lsa «qarzdor»); naqd qismi sichqoncha ostida va
chiqarish oynasida har xodim qatorida («kartaga · naqd · soliq»).

**66. «Faqat kartani chiqarish» qayerda?** — ochiq
Rasmda yo'q (30.09.2026 qo'shilgan amal).
*Taxmin:* «Oylikni chiqarish» yonidagi ⌄ menyusida; tanlanmagan bo'lsa — kartasi bor hammaning karta
qismi (eskisidek), oyna o'sha dizaynda («Kartaga chiqarish»).

**67. To'lov turini tanlash** — ochiq
Rasmda «Plastik · kartaga» va «Naqd» qat'iy. Eski oynada ikkala qismning to'lov turi tanlanardi.
*Taxmin:* qator bosilsa turlar menyusi (har tur yonida kassadagi summa); sukut eskisidek. Kassada
shu tur yetmasa — qizil qator va «Mablag' yetarli emas — N kam».

**68. Rasmda yo'q ko'rsatkichlar** — ochiq
Eski kartochkalarda «To'langan oylik» va avansning boshqa filial bilan farqi bor edi.
*Taxmin:* «Jami avans» ostida «oylik to'langan N»; filiallar farqi — sichqoncha ostida. Jadvalda
«To'langan» va «O'tgan oydan» — qiymati bo'lsa o'zi chiqadi (rasmdagi izoh); «Kartaga» — kartali
xodim bo'lsa. Yashirilgan ustunlar: Telefon, Xodim turi.

**69. Izoh (ixtiyoriy)** — ochiq
Rasmdagi maydon uchun serverga qo'shimcha: izoh har chiqim yozuviga («Oylik chiqarish #7 — …») va
chiqarish hujjatiga yoziladi (tarix oynasida ko'rinadi), 200 belgigacha.

**70. Yon menyuda «Rahbar paneli → Oylik chiqarish»** — ochiq
Rasmda Oylik chiqarish «Rahbar paneli» guruhida (Umumiy ko'rinish, Rahbar kassasi, Ko'chirmalar,
Tasdiqlar, Oylik chiqarish, Moliyaviy reja…).
*Taxmin:* menyu o'zgartirilmadi; Rahbar paneli qurilganda (51-savol) birga ko'chadi.

### 4-qism: formalar (To'lov qabul qilish, Kassa amali, Yangi o'quvchi, «+ Yangi»), 19.10.2026

**71. To'lov qabul qilish — «Qaysi oy uchun» chiplari** — ochiq
Rasmdagidek: joriy oy («· joriy») va keyingi ikki oy; o'tgan oy — «Boshqa oy» panelida (yil + 12 oy).
Sana o'zgarsa oy ham ergashadi, oy qo'lda tanlangan bo'lsa — yo'q (eski oyna qoidasi).
*Taxmin:* qarz to'lovi ko'p bo'lsa chiplarga o'tgan oy ham qo'shiladi.

**72. To'lov qabul qilish — tur, o'qituvchi, qayerdan ochiladi** — taxmin
Oynada «Toifa» yo'q (rasmdagidek): tur — «Mijoz» da O'quvchi + O'qituvchi belgilangan birinchi kirim
turi («Kurs to'lovi (oylik)»); o'qituvchi — tanlangan guruhdan (guruh almashsa o'zi almashadi).
Guruhi yo'q o'quvchida — «O'qituvchi (ixtiyoriy)» tanlovi (eski oynada o'qituvchi qo'lda tanlanardi).
Boshqa turdagi kirim — «Kassa amali → Kirim». Mantiq, tekshiruv va so'rov — eski Kirim oynasi bilan
BITTA (components/finance/useKirimForm.ts): izohdagi oy qorovuli, tanga chegirmasi o'sha-o'sha.
O'quvchilar → tezkor panel → «To'lov qabul qilish» endi shu oynani ochadi (Kassalarga o'tmaydi).

**73. To'lov qabul qilish — kassa va to'lov turi sukuti** — taxmin
Kassa — Bosh kassa (xodim faqat o'z kassasini ko'radi — o'shanisi). To'lov turi sukutsiz: kassir
ataylab tanlaydi (rasmda «Naqd» tanlangan — u kassir bosgandan keyingi holat deb olindi).

**74. «Sana va vaqt» — vaqt tanlanmaydi** — ochiq
Server yozuvga SAQLASH paytidagi vaqtni qo'yadi (lib/cashboxAdjust.ts → nowTime), shuning uchun
maydonda joriy soat ko'rsatiladi va o'zi yangilanadi. Vaqtni qo'lda kiritish kerakmi? (API'ga
ixtiyoriy `time` qo'shiladi.)

**75. Toast «Chekni ko'rish»** — qilindi
Saqlangach pastki o'ngda «To'lov qabul qilindi» + ism + «summa · tur · kassa» + «Chekni ko'rish»;
chek oynasi qobiqda ochiladi (forma allaqachon yopilgan). Kassa amali → Kirim ham; Chiqim va
Ko'chirmada chek tugmasi yo'q.

**76. Kassa amali — «Chek rasmi (ixtiyoriy)»** — ochiq
Rasmdagi yuklash maydoni QILINMADI: tranzaksiya yozuvida fayl saqlanadigan joy yo'q (jurnal,
Sheets, Telegram ham bilmaydi). Qilish uchun: Cloudinary papka, yozuvga fayl manzili, tranzaksiya
oynasida ko'rsatish. Kerakmi?

**77. Kassa amali — «To'lov turi» izohi** — taxmin
Rasmda «Shu kassa qabul qiladigan turlar»; bazada kassaga bog'langan turlar ro'yxati yo'q.
*Taxmin:* Chiqim va Ko'chirishda — shu kassada mablag'i bor turlar (eski oynalar qoidasi), izohi
«Kassada mablag'i bor turlar»; Kirimda — barcha faol turlar. Kassa ostida tanlangan turning qoldig'i
(«Plastik qoldig'i: … so'm»), kartochkada yashirilgan kassada «•••••• · summalar yashirilgan».

**78. Kassa amali — Ko'chirish manzili** — ochiq (52-savol bilan)
Eski oynadagidek — tizimdagi hamma kassa (faqat nomi). Faqat Rahbar kassasiga cheklash — 52-savol.

**79. Kassa amali — tablar** — taxmin
Tab almashganda kiritilgan narsa YO'QOLMAYDI (tab yashirinadi); «Saqlanmagan o'zgarishlar bor»
istalgan tabdagi o'zgarishga qaraydi; saqlash — faol tabniki. Kassani oyna ichida almashtirsa
bo'ladi (rasmdagi «Kassa» maydoni). Mantiq — eski oynalarniki (useKirimForm, useChiqimForm,
useTransferToForm): oylik chegarasi, kelajak/yopilgan oy, o'quvchiga qaytarish, «tasdiq kutmoqda».

**80. Kassa amali — Chiqim summasi bitta** — taxmin
Eski Chiqim oynasida bir nechta «Qiymat» qatori (+) bor edi; rasmda bitta «Summa». Bitta qoldi.
Kirimdagi «uchinchi shaxs» qatorlari (Qiymat + Oy) saqlandi.

**81. Yangi o'quvchi — majburiy maydonlar** — taxmin
Rasmda «(ixtiyoriy)» faqat Tug'ilgan sana va Guruhda. *Taxmin:* Ism, Familiya, Telefon (9 raqam),
Kategoriya, Manba — majburiy (eski oynada faqat Ism va Manba). Telefonsiz o'quvchi kerak bo'lsa —
Telefon ixtiyoriy qilinadi.

**82. Yangi o'quvchi — Filial** — ochiq
Server o'quvchini NAVBARDAGI filialga yozadi; maydon faqat ko'rsatadi («Navbardagi filial»).
Boshqa filialni shu yerda tanlash — server o'zgarishi (filial ruxsati tekshiruvi bilan). Kerakmi?

**83. Yangi o'quvchi — guruh kategoriyasi** — taxmin
Bazada guruh ↔ kategoriya bog'lanishi yo'q. *Taxmin:* guruh kategoriyasi = a'zolarining ko'pchiligi
kategoriyasi (O'quvchilar sahifasidan ochilganda); «Kategoriya bo'yicha saralangan · Hammasini
ko'rsatish». «+ Yangi» dan ochilganda saralanmaydi. Aniq bog'lanish kerak bo'lsa — kursga
«Kategoriya» maydoni.

**84. Yangi o'quvchi — «Saqlab, yana qo'shish», «Boshqa» manba, takroriy telefon** — taxmin
Keyingisi uchun kategoriya, manba va guruh qoladi, shaxsiy maydonlar tozalanadi. «Boshqa» manba —
eski ichki oyna o'rniga Manba ostida matn maydoni. Takroriy telefon — sariq ogohlantirish
(«Bu raqam O'quvchilarda bor: … Ochish» — yangi varaqda), saqlashni to'xtatmaydi.

**85. «+ Yangi» menyusi** — taxmin
O'quvchi (o'ngdan), To'lov qabul qilish va Kassa amali (markazda) — SHU JOYDA; Lid — Lidlar
sahifasida (`?add=1`, eski oyna); Topshiriq — Topshiriqlar sahifasida (`?new=1`, faqat rahbar
rejimida ko'rinadi). Rahbar (admin) bandlari: Guruh (`/groups?add=1` — oyna o'zi ochiladi), Xodim
va Bonus/jarima — sahifasiga o'tadi (formasi hali yangi versiyada yo'q). Telefonda «+ Yangi»
avvalgidek yo'q.

**86. Toast va tasdiq oynasi** — qilindi (qisman)
Yangi versiyada toast pastki o'ngda (telefonda pastki menyu ustida), 5 s, sichqoncha ustida kutadi,
xato o'zi yopilmaydi («Qayta urinish» — qayerda ma'noli bo'lsa). Xavfli amal tasdig'i (qizil tugma,
«Kassani arxivlaysizmi?» qolipi) tayyor; hozircha «Saqlanmagan o'zgarishlar bor» da ishlaydi,
qolgan joylar sahifalari yangilanganda ulanadi.

### 5-qism — Lidlar, Lid paneli, Guruhga qo'shish (20.10.2026)

**87. Lidlar — sukut davr «Shu oy»** — taxmin
Rasmda davr tanlovi «Shu oy», sarlavhada «shu oy 29 ta lid». *Taxmin:* sahifa ochilganda — shu oy
(lid KELGAN sana bo'yicha), «Butun davr» bitta bosishda. *Xavf:* o'tgan oydan qolgan, hali ishlanmagan
«Yangi» lid sukutda ko'rinmaydi. Kerak bo'lsa: sukut «Butun davr» yoki ishlanmaganlar davrdan qat'i
nazar doim ko'rsatiladi. «Bugun birinchi dars · N» filtri davrga qaramaydi.

**88. «Rad etdi» rangi** — taxmin
Komponentlar rasmida (4-fayl) rad — qizil, Lidlar sahifasi rasmida — BETARAF (kulrang belgi va
nuqta). *Taxmin:* sahifa rasmi — ro'yxat va panelda kulrang; «Rad etdi» TUGMASI qizil (xavfli amal).

**89. Ko'rsatkich kartalari ostidagi izohlar** — taxmin
Rasmda: «shu oy», «5 tasi 24 soatdan oshdi», «shu hafta», «shu oy». *Taxmin:* Barchasi va Guruhga
qo'shildi — tanlangan davr; Yangi — 24 soatdan ko'p kutayotganlar (eski sahifadagi qoida); Birinchi
darsga yozildi — darsi SHU HAFTADA bo'lganlar (hammasi bo'lsa «shu hafta», bir qismi — «N tasi shu
hafta»; hafta sana tanlovidagidek yakshanbadan). Guruhga qo'shildi ostida konversiya foizi kerakmi?

**90. «Keyingi qadam» ustuni va sukut saralash** — taxmin
Rasmda bunday maydon bazada yo'q — holatdan HISOBLANADI: Yangi — «→ Qo'ng'iroq qilish · 2 soatdan
beri» (24 soatdan oshsa sariq soat; takroriy raqamda «takroriy raqam»), Bog'lanildi — «→ Birinchi darsga
yozish», Birinchi dars — bugun: «Bugun birinchi dars 14:00 · 205-xona», oldinda: «Chorshanba, 16:00
birinchi dars», o'tgan: «→ Guruhga qo'shish · dars o'tdi» (kelmagan — «Boshqa kunga yozish · kelmadi»),
sanasiz — «Sanani belgilash»; Guruhga qo'shildi — «O'quvchilarga o'tdi», Rad — «Sabab: …». Rasmda
sarlavha qalin — sukut saralash shu ustun bo'yicha, shoshilinchi tepada: bugungi dars → kechikkan yangi
→ yangi (uzoq kutgani oldin) → bog'lanildi → o'tgan/sanasiz dars → oldindagi dars → guruh → rad.

**91. Birinchi dars qaysi guruhda (xona, «Birinchi dars shu guruhda»)** — taxmin
Bazada sinov darsining GURUHI yozilmaydi (faqat sana, vaqt, o'qituvchi). *Taxmin:* guruh topiladi —
o'sha o'qituvchi, o'sha soatda boshlanadigan, o'sha hafta kuni darsi bor guruh (bir nechta bo'lsa —
lid kursidagisi; aniq bitta chiqmasa xona ko'rsatilmaydi). «Birinchi darsga yozish» oynasida guruh
tanlansa o'qituvchi/vaqt/sana o'shandan — topish aniq ishlaydi. Aniq bog'lash kerak bo'lsa — lidga
guruh id'si (server o'zgarishi).

**92. «Birinchi darsga yozish» va «Rad etish» oynalari** — taxmin
Rasm berilmagan — «Guruhga qo'shish» qolipida yasaldi. Birinchi dars: ixtiyoriy «Guruh darsiga»
(tanlansa o'qituvchi, vaqt va guruhning keyingi darsi o'zi qo'yiladi), Sana, Vaqt («16:00»), O'qituvchi
(kurs o'qituvchilari tepada; tanlanmasa — birinchisi, eski oynadagidek). Rad: sabab chiplari (Sozlamalar
→ Lidlar ro'yxati) + «Boshqa sabab», qizil «Rad etish» bilan tasdiq (eski oynada sabab bosilishi bilan
saqlanardi). So'rov ikkalasida eski oyna bilan bir xil.

**93. Guruhga qo'shish — guruhlar va boshlash sanasi** — taxmin
Guruhlar — lid kursidagilar (yo'q bo'lsa — hammasi; «Boshqa kurslar guruhlari (N)»), lid filiali
(1+2 hovuz), ARXIV guruhlar yo'q (eski oyna «tugagan» holatini tekshirardi — bunday holat endi yo'q).
Sukut tanlov — sinov darsi bo'lgan guruh. Boshlash sanasi — guruhning KEYINGI darsi (bugungi dars hali
boshlanmagan bo'lsa — bugun); jadvali o'qilmasa — sinov darsi (o'tmagan bo'lsa) yoki bugun. «Boshqa
sana» — taqvim. «Saqlagach, to'lov oynasini ochish» — faqat Kassaga ruxsati borga; o'quvchi va guruh
tanlangan holda ochiladi.

**94. «Xato bo'lsa, 10 daqiqa ichida bekor qilish mumkin»** — ochiq
Bekor qilish LID HOLATINI qaytaradi, o'quvchi GURUHDA QOLADI (23.09.2026 qarori — guruhdan chiqarish
to'lov va davomatga tegadi). Oyna matni «lid holatini … bekor qilish mumkin» deb aniqlashtirildi, panelda
«Bekor qilish» ostida ogohlantirish bor. O'quvchini ham guruhdan chiqarsinmi?

**95. Bekor qilish qayerda** — taxmin
Rasmda yo'q. *Taxmin:* panelda bosqich kartasi ostida «Oxirgi o'zgarishni bekor qilish · 9 daq qoldi»
(10 daqiqa — har kim, keyin — faqat direktor; muddati o'tgan oddiy xodimga ko'rsatilmaydi) va holat
o'zgargandan keyingi toastda «Bekor qilish» (guruhga qo'shishda — «Profilni ochish», o'quvchi guruhda
qolgani uchun).

**96. Sarlavhadagi «⋯», «So'rovnoma havolasi», belgilash** — taxmin
Rasmda faqat «So'rovnoma havolasi» va «+ Lid qo'shish». Eski sahifadagi eksport (Excel/CSV) va «Lidlar
sozlamalari» yo'qolmasin deb «⋯» qo'shildi (+ «Birinchi darsga yozilganlar»). «So'rovnoma havolasi» —
menyu: nusxalash / sahifani ochish. Jadvaldagi katakchalar — belgilanganlarni eksport qilish (ommaviy
SMS, rad yoki mas'ul tayinlash kerak bo'lsa — keyin).

**97. Takroriy raqam belgisi** — taxmin
DESIGN.md jadval qoidasida «ism yonida Takroriy belgisi», Lidlar rasmida — telefon yonida sariq
ikonka. Sahifa rasmiga ergashildi; sichqoncha ostida «Takroriy raqam — avvalgi lid #N».

**98. Lid qo'shish/tahrirlash, SMS, chek, izohlar** — taxmin
Rasmda yo'q — hozircha ESKI oynalar (Yangi lid formasi rasmi kelganda almashadi — DESIGN.md: uzun forma
o'ngdan). Panel «⋯»: Tahrirlash, Izohlar, Chek, Telegramda yozish (botdan kelgan lid), Raqamni
nusxalash, To'liq karta (eski /orders-list/[id] — boshqa filialga o'tkazish va h.k.).

### 6-qism — Moliya analitikasi, «Hisobotni yuklab olish» (20.10.2026)

**99. Eski tablar — Kalendar, Journal, Pul oqimi** — taxmin
Rasmda yo'q — yangi versiyada yo'q, eski versiyada qoladi. Har amal — Kassalar sahifasining
«Tranzaksiyalar» jadvalida va hisobotda («Kassalar bo'yicha tranzaksiyalar»). Kunlik kalendar kerakmi?

**100. Bekor qilingan amal tushum va chiqimda** — ochiq, QAROR KERAK
`transactions` da bekor qilish teskari yozuv («… (bekor qilindi)») bilan. Eski «Pul oqimi» va P&L uni
chiqimga qo'shadi — tushum ham, chiqim ham oshib ko'rinadi (sof foyda to'g'ri). Yangi analitikada
bekor qilingan to'lov TUSHUMDAN ayriladi (bekor qilingan chiqim — chiqimdan): ko'zguda 1–19-oktyabr
tushumi 164 452 001 — Tranzaksiyalar daftaridagi bekor qilinmagan to'lovlar bilan AYNAN bir xil.
Eski sahifalar ham shunday hisoblasinmi?

**101. Sof foydada ta'sischiga chiqim, dividend, sarmoya** — ochiq
Hozir hamma chiqim — oylik, avans, ijara va «Ta'sischiga chiqim (F-INVEST)» (sentyabrda 76,7 mln) —
chiqim, «Sarmoya» — tushum (eski P&L bilan bir xil). Biznes foydasi uchun ta'sischiga chiqim va
dividend chiqim emas (foydani olish) — chiqarib tashlansinmi?

**102. «Shu oy» yoki «Bu oy»** — taxmin
Analitika rasmida «Bu oy · 1–12-oktabr», Lidlar rasmida «Shu oy». Yangi versiyada hamma joyda «Shu
oy» (sana tanlovi bilan bir xil). Davr BUGUNGACHA — kelajak kunlar sanalmaydi.

**103. Solishtirish** — taxmin
«o'tgan oy» — o'sha kunlar bir oy oldin (1–20-oktyabr ↔ 1–20-sentyabr; butun oy ↔ butun oldingi oy),
«o'tgan yil», «oldingi davr» (shuncha kun, darhol oldin), «solishtirmaslik». Rasmda lid konversiyasi
«sentabrga nisbatan» — to'rttala ko'rsatkich bitta davr bilan solishtiriladi. Oldingi davrda 0 bo'lsa
foiz yo'q («solishtirish davrida ma'lumot yo'q»). Chiqim ko'paysa — qizil, kamaysa — yashil.

**104. Filial va kassa tanlovi** — taxmin
Filial — kassaning filiali (`cashboxes.branchId`): Rahbar kassasi 1-filialniki sifatida (ijara,
ta'sischiga chiqim shundan). Lidlar — lidning filiali (kassa tanlansa — o'sha kassaning filiali).
«Barchasi»: pul — hamma kassalar (eski sahifadagidek, sahifa ruxsati bo'lsa hammasi ko'rinadi), lidlar —
foydalanuvchiga ochiq filiallar (admin — hammasi). Navbardagi filial bu sahifaga ta'sir qilmaydi (eski
sahifadagidek).

**105. Ma'lumot tarixi** — fakt
Bazada kirim-chiqim yozuvlari 2026-sentyabrdan (yangi mavsum) — «oyma-oy» grafikda may–avgust bo'sh.
Eski (edutizim) tarixi ham ko'rinishi kerakmi?

**106. Lid → o'quvchi hisobi** — taxmin
Davrda KELGAN lidlar. «Yetib bordi» — hozirgi holat yoki tarixdagi eng yuqori bosqich: rad etilgan lid —
rad etilgunicha yetgan bosqichda, bekor qilingan o'zgarish sanalmaydi, tashlab o'tilgan bosqich — o'tilgan.
«O'quvchi bo'ldi» — guruhga qo'shilgan. Konversiya o'zgarishi — foiz punktida («4 p.p.»). Ko'zguda:
oktyabr 182 lid, 47%; sentyabr 204 lid, 8% — sentyabr lidlarining ko'pi eski sahifalardan guruhga
yozilgan bo'lishi mumkin (lid holati yangilanmagan).

**107. Manbalar** — taxmin
Lidning `source` maydoni (Tavsiya, Flyer, Sayt so'rovnomasi …) — rasmdagi nomlar namuna. 7 tadan ko'p
bo'lsa — 6 tasi + «Boshqalar»; manbasiz — «Manba ko'rsatilmagan» (oxirida).

**108. Grafik** — qilindi
Oxirgi 6 oy (davr tugagan oy bilan). Ranglar rasmdan o'lchandi (Kirim ko'k, Chiqim to'q sariq,
bosqichlar ko'k shkalasi) — dataviz validatori o'tdi. Davom etayotgan oy och; raqam faqat eng katta
kirim va oxirgi oyda; sichqoncha/fokus — maslahat oynasi; «Jadval» — to'liq so'mda.

**109. Hisobot** — taxmin
«Chorak» — joriy chorak (1-oktyabr–bugun; chorakning birinchi oyida «Shu oy» bilan bir xil); «Boshqa
davr» — taqvim. PDF — chop etish oynasi orqali («PDF sifatida saqlash»): loyihada PDF kutubxonasi yo'q.
Tranzaksiyalar — `transactions` dan (sana, vaqt, kassa, turi, to'lov turi, kirim/chiqim); o'quvchi ismi
yo'q — u `transaction_entries` da, unga Moliya analitikasi ruxsati ochilmagan.

**110. «Rahbar paneli» menyusi** — ochiq (13, 51, 70 bilan bitta)
Rasmda Moliya analitikasi «Rahbar paneli» guruhida (Umumiy ko'rinish, Rahbar kassasi, Ko'chirmalar,
Tasdiqlar, Oylik chiqarish, Moliyaviy reja, Bonus, Jarima, Moliya analitikasi). Menyu o'zgartirilmadi.

### 7-qism — Sozlamalar → Kurslar, Xodimlar, Xodim profili (20.10.2026)

**111. Kurs kategoriyasi** — taxmin, QAROR KERAK
Rasmdagi «Kategoriya» (Chet tillari / Fanlar / Arab tili) tizimda yo'q edi — kursga yangi `category` maydoni
qo'shildi. Ro'yxat: rasmdagi uchtasi + kurslarda ishlatilganlar; tahrirda «+ Yangi kategoriya». Alohida
«Kategoriyalar» sahifasining dizayni kelmagan (hozirgi O'quv → Kategoriya — o'quvchining NARX toifalari, boshqa
narsa). Bazadagi 16 kursning hammasi hozir kategoriyasiz. Taklif — bir martalik to'ldirish: Chet tillari — Ingliz,
Rus, Koreys, Turk, Nemis; Fanlar — Matematika, Ona tili, Biologiya, Kimyo, Fizika, Tarix, Huquq, Geografiya; Arab
tili — Arab tili; «Sertifikat» va «IT (Web dizayn)» — qaysi? Ruxsat bersangiz prod bazada skript bilan qilaman
(yoki qatorlarda o'zingiz belgilaysiz — ✎).

**112. Sozlamalar ichki menyusi** — taxmin
Bandlar mavjud sahifalarga olib boradi: Markaz ma'lumotlari → Umumiy sozlamalar, Filiallar, Xonalar, Kurslar,
Kategoriyalar (O'quv → Kategoriya), Kassalar (Kassa sahifasi — kassa qo'shish/arxivlash shu yerda), Kirim-chiqim
toifalari (Tranzaksiya turlari), To'lov turlari (Sozlamalar → Moliya), Manbalar, So'rovnoma sahifasi (Sozlamalar →
Sotuv → Lidlar), Jarima va muddatlar (Topshiriqlar → Sozlamalar, faqat direktor), Tanga qoidalari (Gamifikatsiya →
Sabablar). TIZIMDA YO'Q — menyuda o'chiq: Bildirishnomalar, Imtihon fanlari, Bonus sabablari, Referal dasturi,
Nazorat qoidalari. Ichki menyu hozircha faqat Kurslarda: eski /settings-* sahifalarida o'z tab menyusi bor (ikki
yonma-yon menyu bo'lardi) — ular dizayni kelganda shu ramkaga o'tadi. Yon menyudagi «Sozlamalar» o'zgarmadi.
06.11.2026: «Nazorat qoidalari» ochildi — davomat qilinmagan guruhlar haqida rahbarga bot xabari (faqat admin).

**113. Kurs holati «Faol / Nofaol»** — taxmin
Rasmda hammasi «Faol». Yangi `active` maydoni: «⋯ → Nofaol qilish» — kurs YANGI lid, guruh va xodim
oynalaridagi «Kursni tanlang» ro'yxatidan chiqadi (xodimlar boti va MohirAI'ning yangi lidi ham); mavjud
guruh/lidlarda, filtrlar va hisobotlarda qoladi.

**114. Nom o'zgarsa** — qilindi
Server eski nom yozilgan guruh kursi, lid yo'nalishi, o'qituvchi fani va imtihon yozuvlarini yangi nomga ko'chiradi;
arxivdagi guruhlar va ishga arizalar tegilmaydi. Eski «Oflayn kurslar» sahifasida ham shunday (ilgari ko'chmasdi —
guruh tahririda «kurs topilmadi», qarzdorlar hisobotida narx yo'qolardi). Bir xil nomli ikki kurs endi yaratilmaydi.

**115. Kursni o'chirish** — taxmin
Guruhda ishlatilgan kurs o'chmaydi («N ta guruhda — nofaol qiling»), eski sahifada ham. Faqat lidlarda bo'lsa
o'chiriladi (lid nomini matn sifatida saqlaydi).

**116. Darajalar va narxlar** — taxmin
Rasmda yo'q — qator «⋯ → Darajalar va narxlar» (eski kurs sahifasi: darajalar, filial narxlari, kitob, mavzular) va
«Rang va filial narxlari». Rasmdagi izoh («Kategoriya va narx darajalari — «Kategoriyalar» bo'limida») bizda to'g'ri
emas — narx darajalari kursning o'zida; izoh shunga moslandi.

**117. Excel / CSV / import** — taxmin
Rasmda yo'q, eski sahifada bor — sarlavhadagi «⋯» da (fayl ustunlari eski bilan bir xil).

**118. Menyu nomlari** — taxmin
Yangi versiyada yon menyuda «Oflayn kurslar» → «Kurslar», «Rollar» → «Rollar va huquqlar». Kurslar O'quv bo'limida
ham qoldi. Rasmdagi Boshqaruv'da Filiallar va Ish jadvali yo'q — ular menyuda qoldirildi.

**119. Xodimlar — filtrlar** — taxmin
Rasmdagi uchtasi: Lavozim, Hisoblash usuli, Holati. Eski sahifadagi Kurs, Ketish sababi, Faollik va ketish sanasi
filtrlari yangi versiyada yo'q — kerakmi? «Holati» sukutda «Faol» (eski sahifadagi qaroringiz: arxivdagilar
aralashmasin), rasmda tanlanmagan ko'rinadi.

**120. «Shu filial oylik ro'yxatida yo'q»** — qilindi
Xodim shu filialda ishlaydi, oyligi esa boshqa filial ro'yxatida — ikki pul katagi o'rnida shu yozuv (ustida qaysi
filialda). Eski sahifada bunday xodim «Sozlanmagan» ko'rinardi. Haqiqatan sozlanmagani — «Ish haqi kiritilmagan —
sozlash».

**121. «Jami oylik» va «Qolgan oylik»** — taxmin
Oylik chiqarish bilan bitta manba. «Qolgan» — xodimga JAMI qarz (o'tgan oylarda to'lanmagani bilan; ostida «o'tgan
oylardan: …»), eski ro'yxat va profildagidek. Oylik chiqarishdagi «Qolgan oylik» — faqat shu oy to'lanadigani.

**122. Guruhlar ustuni** — taxmin
Guruh nomlari, o'qituvchi ismi bo'yicha (eski ro'yxatdagi bog'lanish; yordamchilik sanalmaydi — profilda «yordamchi»
belgisi bilan ko'rinadi).

**123. Birinchi qator rangi** — taxmin
Rasmda birinchi qator `brand-bg` — sichqoncha ustidami yoki tanlanganmi? Boshqa ro'yxatlardagidek kulrang hover.

**124. Soliq, plastik, tahrir** — taxmin
Eski jadvaldagi soliq va plastik tugmachalari — qator «⋯» da (eski oynalar); ustunlarini «Ustunlar»da yoqish mumkin.

**125. «Ishga qabul (CV)» soni** — ochiq
Rasmda yon menyuda «Ishga qabul (CV) 2» — yangi arizalar soni. Hozircha son yo'q (sanoq so'rovi kerak).

**126. Profilning eski tablari** — taxmin
Tranzaksiyalar, o'quvchilar to'lovlari, avans/oylik/balans tarixi, to'lanmagan to'lovlar, ish soati, KPI, eslatma —
rasmda yo'q. «Batafsil» kartasidan va «⋯ → Batafsil» dan eski ko'rinishda ochiladi (kerakli tab bilan).

**127. Guruhlar va jadval** — taxmin
Xodim o'qituvchi YOKI yordamchi bo'lgan guruhlar; «haftada N soat» — ustma-ust vaqt bir marta sanaladi (rasmdagi «12
soat» shunday chiqadi); bir vaqtga to'g'ri kelgan guruhlar sariq chegarali, ostida ogohlantirish. Kun nomlari ilova
tilidan («Cho», «Pay»; rasmda «Chor», «Pa»).

**128. Oylik kartasi** — taxmin
Rasmdagi qatorlardan tashqari, qiymati bo'lsa: Soliq va «Berilgan oylik»; «O'tgan oydan» — o'tgan oylardan shu oyga
qo'shilgan qoldiq (oylari yoziladi, 04.11.2026 dan); kartasi bor xodimda «kartaga · naqd». Qatorlar yig'indisi «Qolgan
oylik»ka teng.

**129. Topshiriqlar** — taxmin
Rasmdagi raqam — muhimlik (1–5); «Namuna» belgisi — dizaynerning izohi deb olindi, ko'rsatilmaydi. 5 tasi,
«Hammasi» — Topshiriqlar sahifasi. Holat nomi 23.10 dan «Faol» (134).

**130. «Topshiriq berish»** — qilindi
Topshiriqlar sahifasining shakli shu xodim tanlangan holda ochiladi; tugma faqat topshiriq bera oladiganlarga.

**131. «Avans berish»** — qilindi
Kassa amali oynasi «Chiqim»da, «Hodimga avans» va shu xodim tanlangan; tugma faqat Kassaga ruxsati borlarga.
Arxivdagi xodimda ikkala tugma yo'q.

**132. Huquqlar va login** — taxmin
«Huquqlar: rol bo'yicha» (xodimga alohida berilgan bo'lsa — «alohida — N bo'lim»); «login bor / taklif yuborilgan /
parol o'rnatilmagan / login yo'q» — tizim hisobidan (parol ko'rsatilmaydi).

**133. Profil amallari** — taxmin
«⋯»: Tahrirlash, Ish haqini sozlash, Soliq turlari, Plastik oylik, Parol (faqat admin), Qo'ng'iroq qilish, Batafsil,
Arxivlash — eski profildagi amallar, oynalari hozircha eski.

### 8-qism — Imtihon → Natija kiritish, Topshiriqlar, Yangi topshiriq (23.10.2026)

**134. «Faol» holat nomi** — taxmin
Ikkala rasmda ham (Xodim profili, Topshiriqlar) yangi topshiriq «Faol» — yangi versiyada «Yangi» → «Faol» (ro'yxat
va profil kartasi). Yuqoridagi «Faol» kartasi esa eski sahifadagidek hamma bajarilishi kerak bo'lganlar (yangi +
qaytarilgan + muddati o'tgan): rasmda 7 = 6 + 1, jami 10. Eski sahifa va bot nomlari o'zgarmadi.

**135. Sarlavha ostidagi yozuv** — taxmin
Rasmda «Akademiya 3 Uychi · siz bergan topshiriqlar». Ro'yxat yon menyudagi filial bilan kesilmaydi (23.09 dagi
qaror — «Filial» filtri bor) va rahbar o'z filialidagi boshqalar bergan topshiriqlarni ham ko'radi, shuning uchun:
direktor — «Barcha filiallar · barcha topshiriqlar», rahbar — «‹filial› · siz boshqaradigan topshiriqlar», xodim —
«Sizga berilgan topshiriqlar».

**136. «Holat» filtri** — taxmin
Rasmda yo'q (holatni kartalar filtrlaydi), lekin kartalarda Yakunlandi, Bekor qilindi, Qaytarildi yo'q — eski
sahifadagi holat filtri «Holat» chipi bo'lib qoldi (kartalar bilan bitta filtr).

**137. Tartib** — taxmin
Rasmdagidek rahbarga o'zi tasdiqlaydigan «Tasdiq kutilmoqda» eng tepada (binafsha qator), keyin muddati o'tgan,
faol, yopilganlar. Eski sahifada muddati o'tganlar birinchi; xodim ko'rinishida tartib o'zgarmadi.

**138. Yangi topshiriq oynasi** — taxmin
Eski formadagi tezkor muddat tugmalari («Bugun 18:00», «Ertaga 12:00», «3 kundan keyin») rasmda yo'q — olib
tashlandi (sukut baribir ertaga 18:00). «Kimga» ro'yxati filial bo'yicha guruhlangan, guruhda «Hammasini tanlash»
(eskidagidek). Ilova: maydon bosilsa fayl (sudrab tashlash ham), havola — «Havola» tugmasi; ostida «Rasm yoki PDF,
10 MB gacha» izohi qo'shildi. Sarlavha ostidagi filial — tanlangan xodimlarning filiali (topshiriq shunga yoziladi),
hali tanlanmagan bo'lsa joriy filial.

**139. Sarhisob ro'yxati** — taxmin
8-qismda faqat «Natija kiritish» bor; Imtihon sahifasining o'zi (oydagi sarhisoblar ro'yxati) rasmsiz — eski tabdagi
hamma narsa yangi qoidalar bilan qurildi (oy va fan filtri, to'rt ko'rsatkich, jadval, o'ngdan tafsilot, Eksport,
«+ Natija kiritish»). UzBMB — eski ko'rinishda. Rasmlari kelsa almashtiriladi.

**140. O'zlashtirish darajalari** — QAROR KERAK
Rasmda uch daraja: ≥ 80%, 60–79%, < 60% (< 60% — sariq chiziq va «past»). Eski sahifada to'rt rangli shkala (<50
qizil, 50–69 sariq, 70–84 och yashil, ≥85 yashil). Yangi versiyada rasmdagisi, eski sahifa o'zgarmadi — bir xil
qilinsinmi va qaysi biri?

**141. Tanlov tartibi** — taxmin
Eski panelda qat'iy Fan → Ustoz → Guruh edi. Endi erkin: guruh tanlansa fan («avto») va bo'sh bo'lsa ustoz guruhdan
to'ladi; fan tanlansa guruhlar shu fan bo'yicha; ustoz tanlansa uning guruhlari birinchi. Guruhdagi ustoz xodimlar
ro'yxatida topilmasa (import qilingan guruhlar) — ismi «guruhdagi ustoz» deb olinadi. Arxivdagi guruhlar
ko'rinmaydi.

**142. O'quvchi qatori bosilsa** — taxmin
Rasmdagi izoh bo'yicha o'ng karta o'quvchiga almashadi: guruhdagi o'rni (shu kiritishda, foiz bo'yicha) va oylar
bo'yicha natijalari (saqlangan sarhisoblardan, joriy filial, oxirgi 12 tasi). Bu ko'rinishning rasmi yo'q.

**143. Excel'dan yuklash va Eksport** — taxmin
Eksport — joriy jadval CSV (№, O'quvchi, To'g'ri javob, Savollar, %) — to'ldirib qaytarish uchun shablon ham.
Yuklash — .xlsx/.xls/.csv: ustunlar sarlavhadan («O'quvchi/Ism» va «To'g'ri javob/Ball»; sarlavha bo'lmasa — birinchi
harfli va undan keyingi raqamli ustun), ism bo'yicha («Ism Familiya» yoki «Familiya Ism»); topilmaganlar aytiladi,
savollar sonidan kattasi qisqartiriladi.

**144. Takroriy sarhisob** — QAROR KERAK
Shu guruhning shu oy sarhisobi bor bo'lsa — sariq ogohlantirish, saqlash to'xtamaydi va alohida yozuv bo'ladi (eski
panel ham shunday, ogohlantirishsiz). Yangisi eskisini almashtirsinmi yoki taqiqlansinmi? (Tahrirlash/o'chirish
API'si hozir yo'q.)

**145. Savollar soni kamaytirilsa** — qilindi
Undan katta natija qolsa saqlash to'xtaydi («N ta o'quvchining natijasi savollar sonidan ko'p»). Eski panelda bunday
natijalar jimgina saqlanmay qolardi (u yerda o'zgartirilmadi).

**146. Topshiriq tafsiloti, Jarimalar, Statistika, Sozlamalar** — taxmin
Rasmi yo'q: qator bosilsa eski batafsil panel (tarix, muddat chizig'i) ochiladi, undagi «Tahrirlash» — yangi oyna;
Jarimalar, Statistika, «Jarima va muddatlar» — «⋯» dan eski tablar (`/tasks?tab=…`), ulardagi «Topshiriqlar» tabi
yangi ro'yxatga qaytaradi. Batafsil panelda holat hali «Yangi» deb yozilgan (eski ko'rinish).

**147. Kartaning brend rangi** — taxmin (123 bilan bitta)
Rasmda «Faol» kartasi `brand-bg` fonda, jadvalda esa hamma holatlar bor — demak tanlov emas. Karta faqat filtri
yoqilganda shu rangda.

**148. «O'quvchi qo'shish»** — taxmin
Yangi versiyaning «Yangi o'quvchi» paneli (4-qism) shu guruh tanlangan holda ochiladi; saqlangan o'quvchi jadvalga
«Yangi» belgisi bilan qo'shiladi (eski Imtihon oynasi o'rniga).

### 9-qism — O'quvchi sahifasi (23.10.2026)

**149. Qarz qoidasi (O'quvchi sahifasi)** — QAROR KERAK
Har oy uchun to'lanadigan summa — guruhning oylik narxi; oy o'rtasida qo'shilgan/chiqqan oyda — darslar ulushi
(oylik × a'zolik darslari / oyning darslari). Qarz = joriy oygacha (shu oy butunligicha) hisoblangan − shu oylar uchun
to'langan («Qaysi oy uchun»), SOF: bir oyda ortiqcha to'langani (masalan 5-iyunda qo'shilib iyunni to'liq to'lagan)
boshqa oy qarzidan ayriladi — Qarzdorlar hisobotidagi (20.09 kelishuvi) kabi. Hisobotdan farqi: u bugungacha o'tgan
darslarni sanaydi va oyni 13 dars deb oladi, sahifa esa joriy oyni butunligicha va oyning haqiqiy darslari bilan —
oy o'rtasida raqamlar farq qiladi (ko'zguda: hisobotda 307 687, sahifada 400 000). «Oylar bo'yicha» jadvalida har oy o'z
to'lovi bilan («+49 231 ortiqcha»), farq izohda («ortiqcha to'langan … qarzdan ayrildi»). Rasmdagi «Balans −470 000» =
to'langan − to'lanishi kerak; O'quvchilar ro'yxatidagi «Balans» ustuni esa hamon to'lovlar yig'indisi (profildan
ochilgan to'lov oynasida — profil balansi). Variantlar: (a) shunday qolsin; (b) qisman oy ham to'liq oylik narxda;
(c) ortiqcha to'lov boshqa oy qarzini kamaytirmasin (faqat oyma-oy).

**150. «Tahrirlash» oynasi** — taxmin
Rasm yo'q — «Yangi o'quvchi» paneli qolipida: Ism, Familiya, Telefon, Qo'shimcha telefon, Tug'ilgan sana, Kategoriya,
Ota-ona (otasi va onasi — ism, telefon). Faqat o'zgargan maydonlar yuboriladi (tegilmagan telefon bazadagi shaklida
qoladi). «Tug'ilgan sana · Qo'shish» va «+ Ota-ona qo'shish» shu oynani o'sha maydonga fokus bilan ochadi. Qolgan
maydonlar (manzil, o'qish joyi, izoh, sinf, email …) — eski profilning «Tahrirlash» tabida («⋯» → «Eski ko'rinishda
ochish»).

**151. Tarix tabi** — taxmin
Rasm yo'q — «So'nggi harakatlar»ning to'liq ro'yxati, oy bo'yicha bo'lingan, segment «Hammasi | To'lovlar | Davomat |
Guruh va holat», 40 tadan. Manba — mavjud ma'lumot (eski «Harakatlar tarixi» `pupil_activity` hech qachon yozilmaydi):
to'lovlar (bir kunda bir oy uchun bir turda bir kassaga — bitta qator «2 ta to'lov · 620 000 so'm», rasmdagidek),
qoldirilgan / kechikkan / birinchi darslar (har «keldi» tarixga chiqmaydi), guruhga qo'shilish va chiqish, holat
o'zgarishi, ro'yxatga olingan kun.

**152. Guruh yonidagi belgi** — taxmin
Rasmda guruh yonida «Aktiv»; Guruhlar ro'yxati va DESIGN.md da guruh holati «Faol» (`GROUP_TONE`) — bir xil bo'lsin deb
«Faol». O'quvchining o'z holati «Aktiv» (o'quvchi holatlari ro'yxati).

**153. To'lov qaysi guruhniki** — taxmin
Kirim yozuvida guruh yo'q (`group: ""`), faqat ustoz — to'lov o'quvchining guruhlaridan ustozi shu bo'lgan YAGONA
guruhga; o'quvchining bitta guruhi bo'lsa — o'shanga. Aniqlanmasa tarixda «—», hisobda o'sha oyning qarzlariga guruhlar
tartibida taqsimlanadi (taqsimlanmay qolgani izohda).

**154. Narxi kiritilmagan guruh** — taxmin
Ko'zguda 4-filial guruhlarida kurs narxi yo'q. Bunday guruhning oylari hisoblanmaydi va unga yozilgan to'lov qarzga
qarshi qo'yilmaydi (aks holda «oldindan to'langan» bo'lib ko'rinardi); sahifa «Hisob to'liq emas: … — narx
belgilanmagan» deydi, narxli guruh umuman bo'lmasa balans va qarz «—». Havola — Sozlamalar → Kurslar.

**155. Davomat «belgilanmagan»** — taxmin
O'tgan dars kuni belgisiz bo'lsa — kalendarda uzuq chegarali «?» chip, Umumiy'da «?» doiracha; foiz faqat
belgilanganlardan («7 / 9 dars»). Belgi umuman yo'q oyda «Qoldirilgan darslar» — «Davomat belgilanmagan». Dars kunlari
guruh jadvalidan (bayram kunlari ham — hisobot qoidasi).

**156. Eski tablar va havolalar** — taxmin (58-qismda o'zgardi: 747–751)
Parol, SMS tarixi, vazifalar, shartnomalar — endi profilning o'zida yangi oyna (58-qism); qo'ng'iroqlar olib tashlandi. Eski
havolalar: `?tab=tranzaksiya` → To'lovlar, `harakatlar` → Tarix, `guruh` → Umumiy; qolgan eski tablar va buyurtma
(demo) id'lari — eski sahifa. Eski tizim (edutizim) to'lovlari — To'lovlar tarixi ostida havola.

**157. O'quvchini o'chirish** — taxmin
«⋯ → O'quvchini o'chirish» faqat to'lovi yo'q o'quvchida (server ham rad etadi — to'lovlar yetim qolardi); to'lovlida
band o'chiq, izohi «Holatni o'zgartirish orqali arxivlang».

**158. Guruh qatori amallari** — taxmin
«⇄ Ko'chirish» — guruh sahifasidagi bilan bir xil (yangisiga qo'shib, eskisidan chiqaradi; ikkinchi qadam o'tmasa —
aytiladi). «⋯» — Guruh sahifasi, Shu guruh uchun to'lov, Guruhdan chiqarish (tasdiq bilan). Chiqib ketgan guruhlar —
«Oldingi guruhlar (N)» ostida. Yig'ilayotgan guruhda narx o'rniga «qo'shilgan · sana» (rasmdagidek). SMS, holat va
guruh tanlash oynalari hozircha eski.

**159. «Shu oyni to'lash →» va «To'lash»** — qilindi
To'lov oynasi guruh, oy va o'sha oyning qolgan qarzi bilan ochiladi (summa o'zgartirilmasa yopishda tasdiq so'ralmaydi);
Umumiy'dagi «To'lash» — eng eski qarzli oy, guruhlar tartibida birinchisi. Oynadagi «Balans» — profil balansi.

### 10-qism — Guruh sahifasi (24.10.2026)

**160. Guruh holati yorlig'i** — taxmin
Rasmda «Aktiv»; Guruhlar ro'yxati va O'quvchi sahifasidagidek «Faol» (`GROUP_TONE`, 152 bilan bir xil).

**161. Belgilanmagan dars — hammasi «Keldi»** — taxmin
Belgisiz dars (bugungi yoki o'tgan — kim o'zgartira olsa) hamma o'quvchi «Keldi» bo'lib ochiladi, lekin bu QORALAMA:
«Saqlash»gacha bazaga hech narsa yozilmaydi (holat «Belgilanmoqda», pastda «Davomat hali saqlanmagan»). «Saqlash»
belgilarni bitta-bitta yozadi (eski jadvaldagi so'rov: tarix, gamifikatsiya, o'quvchilar boti xabari), jarayon
«Saqlanmoqda… 3/11». O'zgartirish huquqi yo'q darsda (ustoz — dars kunidan keyin) qoralama yo'q: faqat saqlangan
belgilar, belgisizi — «Belgilanmagan». Kelgusi dars — «Rejada», belgilanmaydi.

**162. Kechikdi va birinchi dars** — taxmin
Bugungi darsda uchta tugma (rasmdagidek); kechikib kelgan / birinchi darsi bo'lgan o'quvchi «Keldi» bo'lib ko'rinadi,
ism yonida kichik «kechikdi» belgisi, o'zgartirilmasa holati saqlanadi. Bu holatlarni Davomat jurnalidagi katak
menyusidan qo'yish mumkin (Keldi, Kechikdi, Kelmadi, Sababli, Birinchi dars, Belgini olib tashlash).

**163. Izoh ustuni** — qilindi
Izoh — darsda yo'q o'quvchida (kelmadi, sababli). Avval server izohni faqat «sababli»da saqlardi — endi «kelmadi»da ham
(lib/attendanceWrite.ts); sabab (ro'yxatdan) — faqat sababli. Holatni o'zgartirish cheklangan darsda ham izohni yozish
mumkin (server ilgari ham ruxsat berardi).

**164. «Tanga berish» bandlari** — taxmin
«Darsda faol qatnashdi» — faollik (sukut 2, oraliq 1 … bir bosishdagi chegara); «Uy vazifasini bajardi / bajarilmadi» —
tizim sabablari (miqdori Sozlamalarda, uy vazifasi bitta: ikkinchisi birinchisini almashtiradi); qolganlari —
Sozlamalar → Tanga sabablari (rolga ruxsatlilari, kunlik chegarasi tugagani o'chiq). «Yoki boshqa miqdor» — tanlangan
band oralig'ida. Izoh — faqat qo'shimcha sababda (ayiriladiganida majburiy). Darsda yo'q o'quvchiga — faqat beriladigan
sabablar. Faollik va uy vazifasi — faqat guruh ustozi (va direktor).

**165. O'quvchilar tabi** — taxmin
Rasm yo'q — yangi jadval qolipida: №, O'quvchi (profilga havola, muzlatilgani belgisi bilan), Telefon (qo'ng'iroq),
Qo'shilgan, Davomat · joriy oy (70% dan past — qizil), Tanga, «⋯» (Profil, Boshqa guruhga ko'chirish, Guruhdan
chiqarish). Qidiruv — ism yoki telefon. Eski jadvaldagi Balans, Narxi, «Oxirgi izoh» — eski ko'rinishda.

**166. Eski tablar va havolalar** — taxmin
Topshiriqlar, Mashg'ulotlar, Guruh tarixi — 60-qismdan «⋯» dan panel (759); eski ko'rinish — `?classic=1&tab=…` (eski
sahifada tab almashganda ham `classic=1` qoladi). Eski havolalar: `?tab=attendance` → Davomat jurnali, `students` →
O'quvchilar, `tasks` / `lesson` / `history` → shu panel ochiq.

**167. Tanga faqat bugungi darsda** — qoida
Gamifikatsiya qoidasi (server ham shunday): tanga faqat bugungi darsda va davomat saqlangandan keyin — «+ Tanga»
bosilganda o'quvchining saqlanmagan belgisi avval saqlanadi. Chip bosilsa «Ortga» (tasdiq bilan) — o'zi qo'ygan bugungi
yozuv, direktor — hammasi; davomat, seriya, sarhisob tangalari avtomatik — qaytarilmaydi (chip bosilmaydi). Guruh faol
bo'lmasa yoki xodimning gamifikatsiya roli yo'q bo'lsa tanga ustunlari chiqmaydi.

**168. «Dars boshlanganiga 7 daqiqa»** — taxmin
Guruh vaqti bo'yicha (Toshkent vaqti, daqiqada yangilanadi): «Dars boshlanishiga …», «Dars boshlanganiga …», tugagach
«Dars tugagan»; boshqa kunlarda «N kun oldin» / «N kundan keyin». Sarlavhada «Bugun / Kecha / Ertaga».

**169. Jurnal hisoblari** — taxmin
Foiz = kelgan (keldi, kechikdi, birinchi dars) / belgilangan dars (sababli ham maxrajda — rasmdagi 4/5 = 80%); o'tgan
darslar — bugungacha (bugun ham). «Diqqat talab» — foizi 70% dan pastlar (eng pasti nomi bilan). Qo'shilishidan oldingi
kunlar va muzlatilgan o'quvchining belgisiz darslari — bo'sh katak.

**170. «Tanga · okt» va «Berilgan tanga»** — taxmin
Shu guruhda shu oy yozilgan tangalar yig'indisi (do'kondan tashqari, bekor qilinganlarsiz; ayirilgani ham hisobda) —
`GET /api/gamification/lesson?month=` (yangi maydon `monthCoins`).

**171. Saqlanmagan belgilar** — qilindi
O'zgartirilgan, saqlanmagan belgilar bilan boshqa darsga yoki tabga o'tishda tasdiq so'raladi («Saqlamasdan o'tish»),
sahifani yopishda brauzer ogohlantiradi. Jurnal kataklari darhol yoziladi (xato bo'lsa qaytadi).

### 11-qism — Gamifikatsiya: Reyting, Do'kon, Tanga qoidalari (24.10.2026)

**172. «So'rov» nima** — taxmin
Alohida «so'rov yuborish» tugmasi tizimda yo'q edi — so'rov = o'quvchi kabinetida «♡ Istakka» qo'shgan sovg'asi, TANGASI
YETADIGANI (yetmagani hali maqsad: «Yana N ta istak — tanga yetguncha kutadi» deb sanaladi). Kabinetdagi yozuv «Tanga
yetadi — filial adminiga murojaat qil» → «Tanga yetadi — so'rovingiz adminga yuborildi». Kabinetga alohida «So'rov
yuborish» tugmasi kerak bo'lsa — keyin.

**173. Tasdiqlash va topshirish** — taxmin
«Tasdiqlash» — oddiy berish (tanga darhol ayiriladi, ombor −1, byudjet); buyum va xizmat «Topshirish kutilmoqda» ga
tushadi, o'quvchi kabinetida «Tasdiqlandi — markazdan olib ketishingiz mumkin»; «Topshirildi» bosilgach tarixga o'tadi.
To'lovga chegirma — kurs tanlash oynasi, topshirish bosqichisiz (to'lovga qo'llanadi). Eski «Berish» (profil, katalog
«⋯ → O'quvchiga berish») — o'sha payt qo'lga berilgan hisoblanadi. «⋯ → Bekor qilish» — eski qaytarish (tanga va ombor
qaytadi; admin — shu kuni, direktor — istalgan payt).

**174. Rad etish** — taxmin
Sabab majburiy (300 belgigacha); istak olinadi (o'quvchi yana ♡ qilishi mumkin), tanga joyida; sabab o'quvchi kabinetida
30 kun ko'rinadi («✕ Kepka — so'rov rad etildi: …»). Yozuv — yangi to'plam `shop_request_rejections`.

**175. Tarix** — taxmin
«Tarix: topshirilgan va rad etilganlar →» — o'ng tomondan oyna, oxirgi 90 kun: topshirilgan (eski berilganlar ham),
rad etilgan (sababi bilan), qaytarilgan (izohi bilan); huquq bo'lsa «Sovg'ani qaytarish».

**176. Eski do'kondagi qolganlar** — taxmin
Byudjet kartasi, «Keyingi oy chegirmalari», istaklar statistikasi, filial tanlovi — «⋯ → Eski ko'rinishda ochish».
Direktor — navbardagi filial (1+2 hovuzi bilan), admin — o'z filiallari; ustozga So'rovlar ko'rinmaydi (faqat katalog).

**177. Sovg'a ikonkasi** — taxmin
Rasmdagi chiziqli ikonkalar — sovg'a nomidan (bloknot, ruchka, futbolka, krujka, kitob, powerbank, sumka …; topilmasa —
🎁 ikonkasi, chegirma — %); rasm yuklangan bo'lsa — rasm. Eski emoji belgisi yangi ko'rinishda ishlatilmaydi.

**178. Reyting doirasi va «Umumiy»** — taxmin
Navbardagi filial bo'yicha (xodimning guruhlari: direktor/admin — filial, ustoz — o'z guruhlari). «Guruh: Hammasi» —
o'quvchining shu oydagi hamma tangalari; guruh tanlansa — shu guruhdagi tangalar (eski guruh reytingi qoidasi). Oylik —
olingan − ayirilgan (do'kon xaridi kirmaydi); Umumiy — hozirgi balans (rasmdagi izoh bo'yicha; eski «Jami» — guruhdagi
umrbod tangalar edi). Teng tangalilar bir xil o'rin.

**179. Uchlik** — qoida
Uchlik, 👑 va «1» belgisi faqat tangasi 0 dan katta bo'lsa (27.09 qarori — hamma 0 da hammaga «1-o'rin» chiqmasin).

**180. O'tgan oylar g'oliblari** — taxmin
Oldingi 3 oyning har birida eng ko'p tanga olgan (shu doira va filtr bo'yicha, jonli hisob); 0 bo'lsa — chiqmaydi.

**181. «Ekranga chiqarish»** — taxmin
Rasmda yo'q, lekin ishlatiladigan imkoniyat — sarlavhada ikonka tugma (eski proyektor oynasi, top-5, kosmik fon).

**182. Tanga qoidalari** — taxmin
Jadval — ustoz darsda tanlaydigan ro'yxat (guruh sahifasidagi «Tanga berish» bilan bir xil tartib): «Darsda faol
qatnashdi» (miqdori «+1…+3» — bir bosishdagi chegara; rasmda «+2» — tanga oynasidagi sukut), «Uy vazifasini bajardi»,
qo'shimcha sabablar, «Uy vazifasi bajarilmadi». Tizim qoidalari 🔒 (o'chirilmaydi); qo'shimcha sababda nom ostida kim
beradi / kuniga necha marta / izoh majburiyligi. Avtomatik tangalar (davomat, seriya, Sarhisob, do'st) — yig'iq
bo'limda. Modulni yoqish, darajalar, do'kon va byudjet sozlamalari — eski ko'rinishda (havola). Tahrir oynalari — eski.

**183. Yon menyudagi Gamifikatsiya** — ochiq
Rasmda faqat «Reyting» va «Do'kon». Hozircha «Tanga berish», «O'quvchilar», «Guruhlar musobaqasi» ham turibdi (eski
sahifalar; tanga berish endi guruh sahifasida ham bor). *Taxmin:* qoldi — olib tashlash kerak bo'lsa ayting.

**184. Inglizcha tarjima to'qnashuvlari** — qilindi
Lug'at bitta kalit — bir ma'no: «Oylik» = "Salary" bo'lgani uchun izohda «Oylik reyting» / «Umumiy reyting» yozildi;
«Umumiy» segmenti inglizchada "General", «Tugagan» — "Finished" bo'lib qoldi (kichik farq).

### 12-qism — Imtihon → UzBMB: natija kiritish, natijalar va taqqoslash, Excel eksport, Imtihon fanlari (25.10.2026)

**185. UzBMB ma'lumoti: test → guruh → natija** — taxmin
Eski UzBMB oynasi natijani o'quvchi ISMI va OY bo'yicha saqlardi (bazada 3 ta yozuv, avgust). Rasmda — test («UzBMB sinov
testi №3»), sana, guruh, yo'nalish. Yangi tuzilish: test (filial bo'yicha №1, №2 …, nomi va sanasi) → guruh varag'i →
o'quvchi natijasi (bitta testda o'quvchiga bitta natija). Natija eski to'plamga (`uzbmb_exams`) eski maydonlari bilan
yoziladi — o'quvchilar boti va kabinet ko'rsataveradi (endi o'quvchi ID bo'yicha: ism o'zgarsa ham topiladi, ismdoshniki
chiqmaydi). Testga bog'lanmagan 3 ta eski natija — jadval ostidagi «Eski natijalar» havolasi orqali eski ko'rinishda.

**186. Test** — taxmin
«Test» ro'yxati ostida «+ Yangi test» (nomi ixtiyoriy — sukut «UzBMB sinov testi №N», sana) va «Testni tahrirlash» (nomi,
sanasi; natijasi yo'q testni o'chirish). Raqam navbardagi filial (1+2 hovuzi bilan) bo'yicha ketma-ket. Ball tuzilishi test
yaratilganda sozlamadan olinadi — sozlama keyin o'zgarsa eski testlar o'zgarmaydi (rasmdagi «o'zgarsa, faqat yangi testlarga
ta'sir qiladi»). «Sana» — guruh testni topshirgan kun (sukut — test sanasi).

**187. «Yo'nalish · avto»** — taxmin
Bazada «Abituriyent · Biologiya–Kimyo» kabi guruh yo'q — kurslar fan bo'yicha (Biologiya · 9-11-sinflar …). Avto tartib:
shu testda shu guruh bilan saqlangan yo'nalish → guruhning oxirgi yo'nalishi (boshqa testda) → guruh nomida ikki blok fani
bo'lsa → guruh kursi blok fani bo'lsa 1-blok, 2-blok odatiy juftidan (Biologiya↔Kimyo, Matematika↔Fizika,
Geografiya→Matematika); topilmasa — tanlash so'raladi. Yo'nalish ballga ta'sir qilmaydi, fanlar tahlili shundan.

**188. Guruhda boshqa yo'nalishli o'quvchi** — taxmin
Varaqda yo'nalish bitta. O'quvchining saqlangan natijasi boshqa yo'nalishda bo'lsa — o'z fanlarida qoladi (ismi ostida
sariq «Matematika — Fizika yo'nalishi»), tahrirlansa ham. Varaq yo'nalishi o'zgartirilsa, shu yo'nalishdagi saqlangan
natijalar yangisiga o'tadi. Har o'quvchiga alohida yo'nalish tanlash kerak bo'lsa — keyin.

**189. Sertifikat** — taxmin
Faqat 1-blok va 2-blok fanida (eski tizimdagidek): katakdagi belgini bosib, ball qo'lda (0–93 / 0–63, bitta kasr),
koeffitsiyent qo'llanmaydi; fanlar bo'yicha o'zlashtirishga kirmaydi. Majburiy fanlarga sertifikat yo'q — kerak bo'lsa keyin.

**190. To'liq kiritilmagan natija** — taxmin
Saqlanadi («natija to'liq kiritilmagan»), lekin reytingga, o'rtachaga va o'quvchilar botiga chiqmaydi. Qator butunlay
bo'shatib saqlansa — natija o'chadi. Saqlashda faqat o'zgargan qatorlar yuboriladi.

**191. «O'quvchi qo'shish»** — taxmin
Qidiruv bilan mavjud o'quvchini SHU TESTGA qo'shish (guruh tarkibi o'zgarmaydi — boshqa guruhdan yoki tashqaridan kelgan);
«Yangi o'quvchi» — Sarhisobdagidek yangi o'quvchi oynasi (guruhga ham qo'shiladi). Bitta testda bitta natija: boshqa guruh
varag'ida tahrirlab saqlansa, natija o'sha guruhga o'tadi (ismi ostida «… bilan saqlangan»).

**192. Taqqoslash hisoblari** — taxmin
«Bu guruh · №3» — guruhning to'liq natijalari o'rtachasi; «Filial o'rtachasi · №3» — shu testdagi barcha to'liq natijalar;
«Bu guruh · №2 test» — shu o'quvchilarning oldingi testdagi o'rtachasi; «№2 testdan» — o'quvchining oldingi test jami
baliga farqi. Fanlar bo'yicha o'zlashtirish — to'g'ri javoblar ulushi; eng pasti 80% dan past bo'lsa sariq va ostida
ogohlantirish. Ball oralig'i ≥ 150 / 120–149 / < 120 (189 dan; tuzilish boshqa bo'lsa mutanosib). Qator bosilsa — o'quvchining
UzBMB testlari (o'sish bilan), «← Taqqoslash».

**193. Excel'dan yuklash** — taxmin
Natijani JADVALGA qo'yadi (saqlamaydi) — tekshirib, «Natijalarni saqlash». Shablon — guruh o'quvchilari bilan (.xlsx); ism
bo'yicha moslanadi (ism-familiya va teskarisi), sertifikat — alohida ustunda. Natijalar ko'rinishida bosilsa — kiritishga
o'tib qo'yadi. Topilmagan ismlar va chegaradan oshganlar oynada aytiladi.

**194. Eksport** — taxmin
.xlsx: «Shu guruh» — varaqdagi o'quvchilar (kiritilmaganlari ham), «Barcha guruhlar» — shu testning filialdagi hamma natijasi
(Guruh ustuni bilan); «Fanlar bo'yicha to'g'ri javoblar» va «Sertifikat belgilari» — qo'shimcha ustunlar. Faqat saqlangan
natijalar.

**195. Imtihon fanlari sozlamasi** — taxmin
Umumiy (barcha filiallar). Majburiy uchtasi qulf — nomi o'zgarmaydi, o'chirilmaydi, faqat «blokda ham» belgisi (Matematika —
sukut bilan). Blok fanlari — qo'shish, tahrirlash, faolsizlantirish (yo'nalishda chiqmaydi), o'chirish (oldingi natijalarda
nomi qoladi). Boshlang'ich ro'yxat — eski oynadagi 10 blok fani (rasmdagi «Namuna» kartasida 4 tasi). Kim o'zgartiradi —
Sozlamalar → O'quv ruxsati bor xodim (`/settings-academic?tab=exam-subjects`). Ball tuzilishi «Saqlash» qatori bilan.

**196. «Namuna» belgisi va eski ko'rinish** — qoida
«Namuna» — dizayner izohi, ko'rsatilmaydi (8-qismdagidek). Eski versiyadagi UzBMB oynasi o'zgarmadi: u yangi natijalarning
to'liqlarini ham ko'radi, ism + oy bo'yicha almashtirishi esa faqat testsiz eski yozuvlarga tegadi.

**197. Yo'lakay tuzatishlar** — qilindi
Sarhisob «Natija kiritish»dagi chiqish tasdig'i — «Chiqish» inglizchada "Log out" chiqardi → «Saqlamasdan chiqish». Sozlamalar
ramkasida uzun sahifa kartalari siqilib kesilardi (Imtihon fanlarida ko'rindi; Tanga qoidalarida ham shu xavf) — tuzatildi.

### 13-qism — Ishga qabul (CV): nomzodlar ro'yxati, nomzod paneli, ishga olish, ochiq anketa (25.10.2026)

**198. Rad etilganlar «Hammasi»da** — taxmin (17.10 qarori)
Rasmda «Hammasi 8» rad etilganni ham sanaydi va jadvalda ko'rsatadi. 17.10.2026 qarori bo'yicha (rad etilganlar CV
sahifasida yashirin) ular «Hammasi»da yo'q — faqat «Rad etildi» kartasi bosilganda, sababi bilan.

**199. Qamrov va yon menyu sanog'i** — taxmin
Admin — barcha filiallar (rasmdagi «barcha filiallar» va «Filial» filtri); boshqalar — navbar filiali + «istalgan filial» +
filialsiz eski arizalar (avvalgidek). Yon menyudagi son — javob kutayotgan («Yangi») arizalar, ro'yxat bilan bir qamrovda
(eski ko'rinishda admin uchun ham navbar filiali).

**200. Holatlar** — taxmin
Yangi → Ko'rildi (panel ochilganda o'zi, avvalgidek) → Suhbat → Ishga olindi. Rad etish — alohida yo'l (chiziqda yo'q),
«Qayta ko'rib chiqish» bilan «Ko'rildi»ga qaytadi. Ishga olingan ariza qaytarilmaydi (xodim yaratilgan).

**201. Suhbatga chaqirish — nomzodga xabar** — ochiq
Oynada sana, vaqt, joy (sukut — nomzod tanlagan filial nomi va manzili; «istalgan filial»da — navbar filiali). Nomzodga
xabar AVTOMATIK KETMAYDI — oynada «vaqtni telefonda kelishib oling» deb yozilgan. *Savol:* nomzodga SMS yuborilsinmi
(har biri pullik)? *Taxmin:* hozircha yo'q.

**202. Rad etish sababi** — taxmin
Tez tanlov (5 ta: tajriba yetarli emas, talablarga mos emas, suhbatga kelmadi, o'zi rad etdi, bo'sh o'rin qolmadi) va/yoki
o'zi yozadi; sabab majburiy — ro'yxatda holat ostida ko'rinadi (rasmdagi «Tajriba yetarli emas»). Nomzodga xabar ketmaydi.

**203. Ishga olish oynasi** — taxmin
Lavozim — Boshqaruv → Rollar (sukut: o'qituvchilik vakansiyasi → O'qituvchi; Administrator → Qabul administratori; IT →
IT mutaxassisi; farrosh/qorovul/haydovchi → Xizmat xodimi; topilmasa tanlash shart). Filial — nomzod tanlagani («istalgan»
bo'lsa — navbar filiali). Ish boshlash — nomzod yozgan sana (o'tib ketgan bo'lsa bugun). Yo'nalish — faqat o'qituvchida,
faol kurslardan (nomzod fanlaridan mosi). Oylik: o'qituvchida sukut «Foiz», boshqalarda «Oklad»; foiz — son (Oylik
foizlari darajalari ham «30»…«75» nomli). Oklad kunlarga bo'linadi, kirgan kuni ham sanaladi — oynadagi «Oktabr oyligi
15-oktabrdan boshlab: 1 000 000 × 17/31 kun» Oylik hisobi bilan bir xil.

**204. Ishga olish = «Xodim qo'shish»** — taxmin
Xodim «Xodim qo'shish» bilan BIR yo'ldan yaratiladi: telefon band bo'lsa rad etiladi, kirish taklifi SMS bilan ketadi,
jins ismdan taxmin (kartada tuzatiladi), rasm va tug'ilgan sana anketadan, izohda ariza raqami. Ruxsat — «Xodimlar»
bo'limi (faqat CV ruxsati bo'lsa tugma o'chiq, sababi yozilgan). Eski ko'rinishdagi tez «Ishga olish» o'zgarmadi.

**205. Panelda rasmda yo'q qatorlar** — taxmin
Anketada bor, rasmda ko'rinmagan ma'lumot ham chiqadi: Ta'lim darajasi, Lavozim (o'qituvchilik vakansiyasida), Bandlik,
Ish boshlash, Kutilayotgan oylik, sertifikat/diplom nusxalari, «Qo'shimcha» (Nega Akademiya, qayerdan bildi, ariza
raqami, kim kiritgan, eski anketa javoblari) va Admin izohi (faqat admin, avvalgidek). Tajriba anketada oraliq bilan
(«3–5 yil»), rasmda aniq son («4 yil») — anketa savoli shunday.

**206. Ochiq anketa (/ariza) — maydonlar** — taxmin
4 bo'lim, bittadan («Keyingisi →» bo'limni tekshiradi). Rasmda 3- va 4-bo'lim ko'rsatilmagan — server talab qiladiganlari
qo'shildi: Ta'lim darajasi (2-bo'lim boshida), Filial, Bandlik turi, Qachondan boshlay oladi, Kutilayotgan oylik, Nega
Akademiya. Rasmdagidek majburiy: oliy ta'limda mutaxassislik va bitirgan yil, «Sertifikatingiz bormi?» («Yo'q» ham javob;
bor bo'lsa daraja/ball). Ixtiyoriy: Telegram, oldingi ish joyi, ish kunlari va soatlari, yosh guruhlari, CV fayli, hujjatlar,
qayerdan bildi. Rasm va rozilik — majburiy (avvalgidek). Qoralama brauzerda saqlanadi (bosqich ham). Sarlavha vakansiyaga
qarab: «O'qituvchilikka ariza» / «Administrator lavozimiga ariza» / tanlanmagan — «Ishga ariza».

**207. /ariza — kim yangisini ko'radi** — hal qilindi (25.10.2026 deploy: hammaga yangi, eskisi `/ariza?classic=1`)
Nomzodda CRM cookie'si yo'q, shuning uchun almashtirgich yoqilgan serverda (prod'da `UI_V2_SWITCH=on`) deploy qilingach
HAMMA nomzod yangi anketani ko'radi; eskisi — `/ariza?classic=1`. *Savol:* darhol hammaga ochilsinmi?

**208. «Nomzod qo'shish»** — taxmin
Rasmda alohida oyna yo'q: ochiq anketaning o'sha 4 bo'limi o'ngdan chiqadigan oynada bitta varaqda (qog'oz CV'dan tez
to'ldirish). Rasm, rozilik, mutaxassislik, bitirgan yil, sertifikat — ixtiyoriy; kim kiritgani saqlanadi. Eski «Ishga
qabul anketasi» modali eski ko'rinishda qoldi.

**209. Fanlar** — taxmin
Rasmdagi 11 fan + bazadagi arizalarda uchragan Koreys, Turk, Nemis tillari; bir nechtasi tanlanadi. Eski ko'rinish va
Google Sheets uchun «fan» maydoni — vergul bilan qo'shilgani.

**210. Google Sheets va eski ko'rinish** — taxmin
Sheets ulangan bo'lsa (shu brauzerda, eski sahifada sozlangan) holat o'zgarishi va «Nomzod qo'shish» avvalgidek jadvalga ham
yoziladi, «Anketa havolasini nusxalash» manzilni olib yuradi. Sheets sozlamasi — ⋯ → «Eski ko'rinishda ochish».

**211. «Namuna» va ustunlar** — qoida
«Namuna» — dizayner izohi, ko'rsatilmaydi. Jadvalda rasmdagi 7 ustun; eski sahifadagi qolganlari (Lavozim, Bandlik,
Kutilayotgan oylik, Ta'lim, Ish boshlash, Manba, Admin izohi) — «Ustunlar»da yashirin.

### 14-qism — Kirish sahifasi, Filial tanlash, Amallar jurnali (25.10.2026)

**212. «Meni eslab qol»** — taxmin
Belgilangan (sukut) — avvalgidek: sessiya 30 kun, brauzer yopilsa ham saqlanadi. Belgilanmasa — cookie brauzer
yopilganda o'chadi va sessiya baribir 12 soatdan keyin tugaydi. Eski kirish sahifasi o'zgarmadi (doim eslab qoladi).

**213. Filial tanlash — qachon va qanday** — taxmin
Oyna faqat xodimga ruxsat etilgan filial bittadan ko'p bo'lsa chiqadi (bitta bo'lsa — to'g'ri bosh sahifaga). Admin —
hamma filial. Rasmda «Akademiya 1 Chortoq» va «Akademiya 2 Chortoq» alohida — tizimda 1+2 bitta hovuz, shuning uchun
BITTA qator («Akademiya Chortoq»). Lavozim — xodimning shu filialdagi roli (Boshqaruv → Rollar), bo'lmasa umumiy roli.
«oxirgi marta shu yerda» — brauzerdagi oxirgi tanlangan filial. Tanlov yuqori paneldagi filial almashtirgichi bilan bir
yo'ldan saqlanadi. Tugma matni «Davom ettirish» (rasmda «Davom etish» — u so'z tarjimada «tahrirlashni davom ettirish»
ma'nosida band).

**214. Parolni tiklash** — taxmin (rasmda yo'q)
«Parolni unutdim?» eski sahifadagi SMS-kod yo'lini ochadi: telefon → 6 xonali kod (qayta yuborish 60 soniyadan keyin) →
yangi parol (kamida 8 belgi) → «Parol yangilandi — yangi parol bilan kiring». SMS pullik — avvalgidek.

**215. Yangi kirish sahifasini kim ko'radi** — qoida
Tanlov brauzer cookie'sida (`tizimli_ui`, 27-savol): shu brauzerda yangi versiya tanlangan bo'lsa — yangi kirish sahifasi,
aks holda eskisi; `/?classic=1` — doim eski. Yangi qurilmada birinchi kirish — eski sahifa (sukut eski versiya).

**216. «Oldin → keyin»** — taxmin
Tahrirda eski qiymat so'rov bajarilishidan OLDIN o'qiladi (eng ko'pi 0,3 soniya kutiladi; baza sekin bo'lsa yozuv eski
qiymatsiz qoladi). Faqat ma'lum bo'limlarda: o'quvchi, guruh, lid, xodim, kassa, xona, kurs, rol, filial, nomzod (CV),
oylik, topshiriq, to'lov yozuvi. Parol, kod, token kabi maydonlar hech qachon yozilmaydi. Shu imkoniyatdan oldingi
yozuvlarda faqat «Yuborilgan qiymat» bor. O'chirilgan obyektning nomi ham shu nusxadan olinadi.

**217. Toifalar** — taxmin
Rasmda 5 ta chip (Hammasi, Moliya, O'quvchi va guruh, Kirishlar, O'chirilganlar). Qo'shildi: Lidlar, Davomat, Xodimlar,
Boshqa — faqat shu davrda amali bo'lsa chiqadi. Har amal bitta toifada: har qanday o'chirish → «O'chirilganlar» (qaysi
bo'limdan ekani yozuv ostida); rad etilgan urinish o'z toifasida, «Rad etildi» belgisi bilan.

**218. Rasmdagi «lidni o'chirdi»** — qoida
CRM'da lidni o'chirish yo'q (faqat holati o'zgaradi), shuning uchun sinovda o'quvchi o'chirish ko'rsatildi; boshqa bo'limdagi
o'chirish ham xuddi shunday ko'rinadi.

**219. «real» va «Namuna» belgilari** — qoida
Dizayner izohi deb hisoblandi — ko'rsatilmaydi.

**220. Sana, hisob va qidiruv** — taxmin
Sukut — kecha va bugun (rasmdagidek ikki kun). Sonlar va «Davr bo'yicha» shu oraliqdagi eng yangi 3000 ta amaldan
hisoblanadi; ko'p bo'lsa sariq ogohlantirish chiqadi. Qidiruv — ism, summa (raqamlar), guruh yoki obyekt nomi, fe'l
bo'yicha. Ro'yxat 60 tadan, «Yana yuklash». Sahifa avvalgidek faqat admin uchun; eski texnik jadval — `?classic=1`.

### 15-qism — Hisobotlar: katalog, Kelgan va ketgan, Qarzdorlar, PDF (25.10.2026)

**221. Katalog va ruxsat** — qoida
`/reports` — katalog, `/reports/<nom>` — hisobot. Sidebar daraxtida o'z bandi yo'q (Bosh sahifa kabi doim ochiq), har
hisobot o'z ESKI sahifasining ruxsati bilan ochiladi: Kirim va chiqim, To'lov turlari — Kirim chiqim; Qarzdorlar —
Qarzdor o'quvchilar; Kelgan va ketgan — O'quvchilar oqimi; Faol o'quvchilar — Aktiv o'quvchilar yoki Guruhlar;
Davomat — Davomat analitikasi (o'qituvchilar bo'yicha — Davomat qilinmagan guruhlar ham); Oylik va avans — Oylik
chiqarish; Bonus va jarimalar — Bonus yoki Jarima. Rollar oynasida yangi galochka yo'q. Yon menyuda (faqat yangi
versiyada) «Hisobotlar → Barcha hisobotlar»; eski hisobot sahifalari menyuda qoladi.

**222. Batafsil rasm faqat ikkitasiga** — taxmin
Rasmda faqat «Kelgan va ketgan» va «Qarzdorlar» chizilgan; qolgan yettitasi shu qolipda (yo'l, sarlavha, Excel/PDF,
filtrlar, ko'rsatkichlar, jadval, izoh) va mavjud hisoblardan: Moliya analitikasi (kirim/chiqim, to'lov turi), Oylik
chiqarish (oylik va avans), Bonus va Jarima yozuvlari, `attendance` belgilari.

**223. Qarzdorlar — qarz qoidasi** — QAROR KERAK (149 bilan bitta)
Rasm izohi: «qarz oylar bo'yicha — o'quvchi sahifasidagi «Oylar bo'yicha» bilan bir xil». Hozir hisobot 20.09.2026
kelishuvida qoldi: o'tgan darslar × dars narxi − to'langan (Bosh sahifadagi «Qarzdorlar» va eski «Qarzdor o'quvchilar»
bilan bir xil son). «Qaysi oylar uchun» — shu qarz oylarga bo'linadi: to'lovlar eng eski oydan yopiladi, qolgani eng
yangi oylarda («Avgust – Oktyabr · 3 oy», bitta oyning bir qismi — «(qisman)»). Variantlar: (a) shunday qolsin;
(b) oylik hisobga o'tilsin — hisobot, Bosh sahifa kartasi va eski sahifa BIRGA (aks holda raqamlar zid).

**224. «Faol o'quvchi»** — taxmin
Hisobotlarda faol — hozir guruhda o'qiyotgan (guruh a'zoligi bo'yicha; guruh sahifalaridagi ro'yxatlar bilan bir xil,
ko'zguda 793). Bosh sahifadagi «Aktiv o'quvchilar» boshqa narsani sanaydi — holati «Aktiv» (guruhsiz eski yozuvlar
ham, ko'zguda 5 050). Yana: 77 ta arxivdagi o'quvchi hali guruh ro'yxatida turibdi — tozalash kerakmi?

**225. Kelgan va ketgan — hisob** — taxmin
Oy oxiridagi holatlar farqi: guruhga kelgan = oy oxirida o'qiyotgan, oldingi oy oxirida o'qimagan; guruhdan ketgan —
aksincha; sof o'sish = farq, shu bois «Oy oxirida faol» ustuni bilan doim mos. Boshqa guruhga o'tgan — ketgan emas;
oy ichida kelib-ketgan — sanalmaydi. Guruh a'zoligi tarixi 20.09.2026 dan yuritiladi — undan oldingi oylar «—»
(ko'zguda oktabr birinchi to'liq oy: 424 kelgan, 28 ketgan). Arxivlash sanasi bazada yo'q (arxivdagi 2 455
o'quvchida `statusChangedAt` bo'sh) — shuning uchun «ketgan» arxiv sanasidan emas, guruhdan chiqqanidan olinadi.
Yorliqlar «Guruhga kelgan / Guruhdan ketgan» (rasmda «Kelgan / Ketgan»): «Kelgan» kaliti davomatda «Present» ma'nosida
band, aniq nom ta'rifni ham aytadi.

**226. Davomat hisobotlari** — taxmin
Rejadagi dars — guruh jadvali bo'yicha, guruh faol bo'lgan kundan (boshlanish sanasi, bo'lmasa birinchi o'quvchisi
qo'shilgan kun) bugungacha; qatnashish = keldi + kechikdi + birinchi dars / hamma belgi. Ko'zguda oktabrda rejadagi
845 darsdan 2 tasida davomat belgilangan — ustozlar CRM'da davomat qilmayapti; hisobot buni ochiq ko'rsatadi.

**227. Bonus va jarimalar** — taxmin
Faqat xodimlarga yozilganlari, bekor qilinganlari sanalmaydi; topshiriq jarimasi alohida ustun. Kechikish uchun
jarima tizimda YOZILMAYDI (QR «Ishga keldim» faqat xabar beradi) — rasmdagi «kechikish jarimalari» ustuni yo'q.
Bonus va jarima yozuvida filial yo'q — hisobot barcha filiallar bo'yicha.

**228. Oylik va avans** — qoida
«Oylik chiqarish» sahifasining aynan o'sha ma'lumoti va hisobi: navbar filiali (Chortoqda bino tanlovi), oy tanlovi;
Jami oylik · Jami avans · Qolgan oylik — o'sha sahifadagi kartalar. «Jami avans» shu filial kassalaridan berilgani
(boshqa filial xodimiga berilgani ham), shu bois jadvaldagi «Avans» jamidan farq qilishi mumkin.

**229. PDF** — ochiq
Loyihada PDF kutubxonasi yo'q (109 kabi): «PDF yuklab olish» va «Chop etish» ikkalasi ham brauzerning chop etish
oynasini ochadi, «PDF sifatida saqlash» — fayl (nomi hisobotdan). Oynadagi ko'rinish — chop etiladigan sahifaning
o'zi. *Savol:* haqiqiy PDF fayl kerakmi (kutubxona va o'zbek/kirill shrifti, ~300 KB)? *Taxmin:* hozircha yo'q.

**230. Ota-ona telefoni** — taxmin
Bazada hech bir o'quvchida ota-ona raqami kiritilmagan — ustunda o'quvchining asosiy telefoni (ko'pincha ota-onaniki)
turadi; ota yoki ona raqami kiritilsa — o'sha. PDF'da galochka bilan yashiriladi.

**231. Qarzdorlar — qatordagi amallar** — taxmin
💬 — SMS yuborish (o'quvchilar ro'yxatidagi oyna, SMS ruxsati bilan); 💳 — To'lov qabul qilish (Kassa ruxsati bilan):
balans — qarz, «Qaysi oy uchun» — qarzning eng eski oyi. Ism bosilsa — o'quvchi sahifasi.

**232. Moliya hisobotlari** — qoida
Moliya analitikasi bilan bir hisob (bekor qilish yozuvi teskari amal). Filial — kassa filiali (bino bo'yicha, Kassalar
sahifasidagidek), Kassa — tanlov. «To'lov turlari» — faqat tushum; turlar Sozlamalardagi to'lov turlaridan.

**233. «Namuna» belgisi** — qoida
Dizayner izohi — ko'rsatilmaydi.

**234. Ochiq imtihon natijalari (/natijalar)** — ESKIRDI (01.11.2026, o'sha kuni 236 bilan almashdi:
butun filial havolasi o'rniga har bir guruhga alohida havola; quyidagisi — tarix)
Kirishsiz sahifa, havola Imtihon → Sarhisob'dagi «Ochiq havolani nusxalash» tugmasidan (eski va yangi
versiyada): joriy filial (1+2 hovuz — Sarhisob'dagidek) va tanlangan oy; oyda natija bo'lmasa — oysiz,
sahifa natijasi bor eng oxirgi oyni ochadi. Sahifada: oy, filial (natijasi borlari), fan; Sarhisob'dagi
to'rt ko'rsatkich; guruh kartalari (fan, guruh, ustoz, sana, savollar, guruh o'rtachasi) — ochilsa taqqoslash
va o'quvchilar o'rni bilan (teng natija — teng o'rin). Qidiruv — ism (kirilda ham) yoki telefonning oxirgi
4 raqami: o'quvchining natijasi, guruhdagi o'rni va guruhga nisbatan. Telefon serverda yashiriladi
(«** *** 45 67»), o'quvchi id'si va kim kiritgani sahifaga bormaydi; qidiruv tizimlariga berilmaydi.
*Savol:* hamma o'quvchining natijasi ko'rinsinmi yoki faqat o'zini qidirib topsinmi? *Taxmin:* hammasi
(«qolgan ma'lumotlarni ko'rishsin»); faqat o'zi kerak bo'lsa — kartalar yashiriladi, qidiruv qoladi.

**235. Sarhisob: tahrirlash, arxivlash, o'chirish** — taxmin (01.11.2026, «edit/delete/archive ham bo'lishi
kerak imtihonda»; rasmi yo'q)
Ro'yxat qatoridagi ⋯ menyusi va tafsilot oynasidagi tugmalar (eski versiyada — tafsilot panelining pastida).
**Tahrirlash** — «Natija kiritish» ekrani tahrir rejimida (`/imtihon?tahrir=<id>`): fan va guruh qulf
(boshqa guruh — yangi sarhisob), ustoz, oy, sana, savollar soni va natijalar o'zgaradi; ro'yxatda guruhdan
chiqib ketgan o'quvchi ham («guruhda emas»); bo'sh qoldirilgani sarhisobdan chiqadi. **Arxivlash** — faqat
ko'rinish: Sarhisob ro'yxati, to'rt ko'rsatkich, taqqoslash va ochiq /natijalar sahifasida yo'q; tangalar,
nishonlar va o'quvchilar botidagi natija O'ZGARMAYDI; «Arxiv (n)» tugmasidan ko'rinadi va qaytariladi.
**O'chirish** — tasdiq bilan; tahrirlash kabi shu oyning Sarhisob tangalari (natija va o'sish) va botdagi
natija qayta hisoblanadi. *Savol:* arxivdagi sarhisob tangalarni ham bekor qilsinmi? *Taxmin:* yo'q — arxiv
«ro'yxatdan yashirish» uchun, hisobni o'zgartirish kerak bo'lsa — o'chirish. UzBMB'da test tahrirlash/o'chirish
bor, arxiv yo'q — kerakmi, so'raladi.

**236. Ochiq natijalar — har bir guruhga alohida havola** — qoida (01.11.2026, «har bir guruh uchun alohida
url link yaratsin … har bir guruh alohida chiqsin va table ko'rinishida tartibli chiqishi kerak»; 234 o'rniga)
Havola `/natijalar/<guruh id>-<imzo>?oy=<sarhisob oyi>`: imzo SESSION_SECRET'dan (bazaga yozilmaydi), raqamni
o'zgartirib boshqa guruh ochilmaydi — «Havola topilmadi». Olish joyi: yangi versiyada Sarhisob qatoridagi ⋯
menyusining birinchi bandi «Havolani nusxalash», eskisida sarhisob tafsiloti oynasining sarlavhasida; arxivdagi
sarhisobda yo'q. Yuqoridagi umumiy «Ochiq havolani nusxalash» olib tashlandi (ikkala versiyada). Sahifada faqat
shu guruh: fan · guruh · bosqich, oy (guruhda bir necha oy bo'lsa — tanlov, manzildagi `?oy=` ham almashadi),
sarhisob ko'rsatkichlari (sana, ustoz, savollar soni, guruh o'rtachasi) va o'quvchilar JADVALI o'rin bo'yicha
(o'rin, o'quvchi, telefon — oxirgi 4 raqam, to'g'ri javob, natija; teng natija — teng o'rin); oyda ikki
sarhisob bo'lsa — har biri o'z fani bilan. Qidiruv, filial/fan tanlovi, taqqoslash va pastdagi «faqat oxirgi 4
raqami ko'rsatiladi» yozuvi olib tashlandi. Eski umumiy havola (`/natijalar?filial=…`) — «Guruh havolasini
oching». *Savol:* havolani bekor qilish (masalan guruh tugagach) kerakmi? *Taxmin:* hozircha yo'q — kerak
bo'lsa guruhga «havola raqami» qo'shiladi va almashtiriladi.

**237. Ko'chirmani bekor qilish va «pul qaytdi» xabari** — qoida (01.11.2026, «rahbar pulni qabul/cancel
qiladi, agar qabul qilsa ham yoki qabul qilmasdan cancel qilsa ham bekor qilish tursin … bekor qilishda izoh
yozadigan bo'lim bo'lsin, pul qaytarilganda moderatorga habar kelishi kerak modal oynasida»)
Pul KELGAN kassa egasi (yoki admin) ko'chirmani SABABI BILAN bekor qiladi (sabab majburiy, 500 belgigacha):
kutilayotganini — × endi darhol rad etmaydi, «Ko'chirmani bekor qilish» oynasini ochadi, pul jo'natuvchida
qoladi; QABUL QILINGANINI — qatordagi yangi «↩ Bekor qilish» tugmasi (⋯ menyuda va yozuv tafsilotida ham):
pul rahbar kassadan yechilib jo'natuvchi kassaga qaytadi. Rahbar kassada o'sha turdagi pul yetmasa yoki u
boshqa kutilayotgan ko'chirmaga band bo'lsa — rad etiladi, hech narsa o'zgarmaydi. Ikkala qator «Bekor
qilingan», tafsilotda «Bekor qildi» (kim, qachon) va «Bekor qilish sababi». Jo'natuvchi kassa egasiga ISTALGAN
sahifada (ikkala versiyada) oyna: «Siz yuborgan pulni rahbar bekor qildi — Pul kassangizga qaytdi», summa,
kassalar, kim/qachon, sabab; boshqa oyna ochiq bo'lsa yopilishini kutadi; «Tushunarli»dan keyin qayta
chiqmaydi. Botdagi ✗ ham shu xabarni beradi, lekin sababsiz («Sabab yozilmagan»). *Savol:* botdagi ✗ ham
sabab so'rasinmi? Telegram'ga ham xabar ketsinmi? *Taxmin:* hozircha yo'q — xabar faqat CRM oynasida.

**238. Sarhisob → «Markaz reytingi»** — taxmin (01.11.2026, «Butun markazdagi natijani ham ko'ra oladimi …
Jami topshirganlarni ichidan top 3 va qolganlar kabi … Ularni ham qo'shib filtirlasa bo'ladimi»; rasmi yo'q)
Sarhisob filtr qatorining boshida «Guruhlar bo'yicha | Markaz reytingi» almashtirgichi (ikkala versiyada;
yangisida manzil `/imtihon?reyting=1`, natija kiritish/tahrirdan qaytganda saqlanadi). Reyting — tanlangan
oyning arxivda bo'lmagan barcha sarhisoblaridagi o'quvchilar bitta ro'yxatda, JORIY FILIAL qamrovida (Sarhisob
ro'yxati va «Markaz o'rtachasi» bilan bir xil; hamma filiallar birga — yo'q). O'quvchi shu oyda bir fandan
ikki guruhda bo'lsa — keyingi sarhisobi olinadi (oylik ko'zgu qoidasi); turli fanlardan — alohida qatorlar.
Tartib foiz bo'yicha, teng natija — teng o'rin (1, 1, 3 — gamifikatsiya va /natijalar kabi); 0% o'rin
kartochkasiga chiqmaydi. To'rt ko'rsatkich (qatnashgan o'quvchi, guruhlar, o'rtacha natija, 80% va yuqori),
1–3-o'rinlar kartochkasi (bir o'rinda bir necha o'quvchi bo'lishi mumkin; hamma 1-o'rinda teng bo'lsa — bitta
keng kartochka, ortig'i «yana n ta — jadvalda») va jadval (o'rin, o'quvchi, fan, guruh · bosqich, ustoz,
to'g'ri javob, natija; 50/100/200 dan sahifalab). Filtrlar: oy, fan, bosqich, ustoz, guruh (bir-biriga
moslashadi, yonida soni) — o'rin filtr ichida qayta hisoblanadi (masalan faqat Ingliz tili uchligi); ism yoki
telefon qidiruvi o'rinni o'zgartirmaydi. Qator yoki ism bosilsa — shu guruh sarhisobi. «Eksport» reyting
ko'rinishida — reyting CSV (filtr va qidiruv bo'yicha); «Arxiv» tugmasi bu ko'rinishda yo'q. Telefon ustuni
yo'q — reyting surati tarqatilishi mumkin. *Savol:* o'quvchilarga ham markaz reytingining ochiq havolasi
kerakmi (236 kabi)? — HAL QILINDI (01.11, «reytingni ulashish ishlasin»): ha, 239-band.

**239. Markaz reytingini ulashish — ochiq havola** — taxmin (01.11.2026, «reytingni ulashish ishlasin, markaz
boyicha reytingni ulashish»; o'sha kuni: «kerakmas bo'limni galochka orqali yoqish va o'chirish imkoni ham kerak,
ulashilganda galochka qo'yilgan qismlar chiqishi kerak holos. Masalan yo'nalish kerak lekin guruh nomi shartmas,
ustoz shartmas»; rasmi yo'q)
«Markaz reytingi» ko'rinishida «Ulashish» tugmasi (yangi versiyada sarlavhada «Eksport» yonida, eskisida
«Excelga chiqarish» yonida) «Reytingni ulashish» oynasini ochadi. Katakchalar: *Bo'limlar* — Ko'rsatkichlar, Eng
yaxshi uchlik, Barcha natijalar jadvali; *Ma'lumotlar* — Yo'nalish (fan), Guruh, Bosqich, Ustoz, To'g'ri javoblar
soni. Sukut — hammasi belgilangan, USTOZDAN TASHQARI; keyingi safar xodimning oxirgi tanlovi (shu brauzerda).
Uchlik yoki jadvaldan kamida bittasi shart (aks holda ogohlantirish, nusxalash o'chiq). Oynada havola ko'rinadi
(«Ochib ko'rish» — yangi oynada), «Havolani nusxalash» uni nusxalaydi va oynani yopadi:
`/natijalar/markaz/<filial>-<qismlar>-<imzo>?oy=…&fan=…`. Belgilangan qismlar kalit ichida, filial bilan birga
imzolanadi — manzilni o'zgartirib yashirilgan qismni ochib bo'lmaydi. Yashirilgan maydon sahifaga UMUMAN
yuborilmaydi (sahifa kodida ham yo'q); jadval yashirilsa — faqat 1–3-o'rinlar qatorlari. O'rin, ism va natija doim
ko'rinadi; telefon, ichki id'lar va guruhning to'liq yorlig'i (unda fan nomi bor) — hech qachon. Havolaga oy va fan
o'tadi (bosqich, ustoz, guruh filtri va qidiruv — yo'q); fan yashirilsa ham CRM'da tanlangan fan bo'yicha kesiladi,
faqat ochiq sahifada fan nomi va fan tanlovi chiqmaydi. Oyda natija bo'lmasa tugma o'chiq. Chortoq 1+2 — bitta
hovuz, bitta reyting. Ochiq sahifa kirishsiz: sarlavha va filial nomi, oy tanlovi (natijasi bor oylar), fan tanlovi
(fan ko'rinsa), ism bo'yicha qidiruv (jadval bo'lsa) va belgilangan bo'limlar. O'rin qoidasi CRM bilan bitta
(lib/examRanking.ts, lib/centerShare.ts); arxivdagi sarhisoblar kirmaydi.
*Savol:* barcha filiallar birga reyting kerakmi? Ustoz sukut bo'yicha yashirin — to'g'rimi? *Taxmin:* filiallar
alohida (CRM'dagi reyting ham shunday); ustoz kerak bo'lsa — oynada bitta katakcha, tanlov eslab qolinadi.

**240. Imtihon natijasi — guruhsiz ro'yxat** — taxmin (01.11.2026, «hali to'liq hammani guruhga joylamaganmiz …
bu safarga 1 ta umumiy ro'yxat qilaylik … qaysi guruhda o'qiysiz demasin, Markaz bo'yicha 1 ta ro'yxat … O'quvchi
ism familiyasi, to'g'ri javoblar soni, foizi, qaysi fanligi chiqib tursa bo'ldi»; savollarga javob: bazada yo'q
o'quvchiga «karta ham ochilsin», «ikkala versiyada»; rasmi yo'q)
«Natija qo'shish»ning tepasida «Guruh bo'yicha | Guruhsiz ro'yxat» (ikkala versiyada; tahrirda qulf — sarhisob
qaysi usulda kiritilgan bo'lsa shunda qoladi). Guruhsizda faqat fan, oy, sana, savollar soni — ustoz va guruh yo'q.
[O'sha kuni kechqurun o'zgardi — 241-band: ro'yxatda filialning barcha faol o'quvchilari.] O'quvchi ism yoki
telefon bo'yicha butun filial bazasidan qidirib qo'shiladi (bir xil ismlilar telefoni bilan
ajraladi); tanlangach kursor uning natija maydoniga o'tadi, Enter — keyingi qator, oxirgisida — yana qidiruv.
Bazada yo'q bo'lsa «Yangi o'quvchi» — karta ochiladi (O'quvchilar bo'limiga, GURUHSIZ: to'lov, qarz, davomatga
ta'sir yo'q; yangi versiyadagi oynada ixtiyoriy «Guruh» maydoni qoladi). Har qo'shilgan o'quvchiga natija shart —
bo'shi saqlashni to'xtatadi (× bilan olib tashlanadi). Yangi versiyada Excel/CSV yuklasa bo'ladi: butun bazadan
moslanadi, bir xil ism telefon bilan ajratiladi, ajralmasa yoki topilmasa — xabarda ro'yxat (taxmin bilan
yozilmaydi). Shu oy va fandan boshqa sarhisobda natijasi bor o'quvchi «bu oyda bor: <qayerda> · <foiz>» belgisi
bilan chiqadi (to'sib qo'ymaydi; ikkalasi saqlansa reyting va botda keyingisi). Bir oyda bir fandan bir nechta
guruhsiz ro'yxat bo'lishi mumkin (bir necha xodim parallel kiritsa bir-birini o'chirmasin). Bazada `groupId 0`,
yorlig'i «Guruhsiz». Natija markaz reytingiga, ochiq reyting havolasiga va o'quvchilar botiga tushadi; Sarhisob
tangalari va nishonlar BERILMAYDI; guruh havolasi yo'q; «Guruhlar» soniga kirmaydi; ochiq sahifada guruh katagi bo'sh.
*Savol:* guruhsiz natijaga ham tanga berilsinmi? O'quvchilar guruhga joylangach eski guruhsiz sarhisoblarni guruhga
ko'chirish kerakmi? *Taxmin:* tanga yo'q (guruh–oy yopilishiga bog'liq qoida); ko'chirish shart emas — reyting va bot
o'quvchi bo'yicha ishlaydi.

**241. Guruhsiz ro'yxat — filialning barcha faol o'quvchilari** — hal qilindi (01.11.2026 kechqurun, «guruhsiz
ro'yxat deyilgan yerda "ro'yxat bo'sh" chiqyapti, uni o'rniga markazdagi barcha o'quvchilar ro'yxati chiqsin
guruhsiz o'quvchilar chiqsin»)
240-banddagi «qidirib qo'shiladi» o'rniga ro'yxatda filialning (hovuzi bilan) BARCHA faol o'quvchilari, alifbo
bo'yicha; har qatorda telefon va guruhi (bir nechta bo'lsa «+N») yoki «guruhsiz». Tepada qidiruv (ism — so'zlar
istalgan tartibda, telefon — 3+ raqam) va filtr «Hammasi | Guruhsiz | Kiritilgan» (sonlari bilan). Natija
yozilgani saqlanadi, bo'shi — yo'q (× va «natija shart» olib tashlandi). Faollar orasida topilmasa butun bazadan
(arxivdagi, muzlatilgan) qidiruv — «Qo'shish» bilan ro'yxat boshiga («faol emas» belgisi); bazada ham yo'q bo'lsa
«Yangi o'quvchi». Enter: qidiruv bor — qidiruvga qaytadi (keyingi ism), yo'q — keyingi qator; ↑/↓ ham. Tahrirda
sukut filtr «Kiritilgan». ~5 000 qator — faqat ko'rinib turganlari chiziladi. Ikkala versiyada.
*Taxmin:* «Guruhsiz» — arxivdagi bo'lmagan hech bir guruhga biriktirilmaganlar; ro'yxatda faqat «Aktiv» holatdagilar
(muzlatilgan va arxivdagilar — qidiruv orqali qo'shiladi).

### 21-qism — Yuqori panel (02.11.2026)

**242. «+ Yangi» — raqamlar va N tugmasi** — taxmin (02.11.2026, 21-qism rasmlari)
Rasmdagidek ikki bo'lim: «Ko'p ishlatiladi» (Lid, O'quvchi, To'lov qabul qilish, Kassa amali, Topshiriq — ruxsatga
qarab) va «Rahbar uchun» (Guruh, Xodim, Bonus yoki jarima — faqat admin). Bandlar ketma-ket raqamlanadi: ruxsati
yo'q band chiqmaydi va raqamlar siljiydi (adminda 1–8, rasmdagidek). N — menyuni ochadi, ochiq turganda 1–8 — bandni
tanlaydi; yozish maydonida va biror oyna ochiq turganda ishlamaydi; klaviatura kirillda bo'lsa ham ishlaydi.
Pastdagi «Rolingiz: …» — lavozim (profildagi ism ostidagi bilan bir xil).
*Taxmin:* «Bonus yoki jarima» hozircha o'z sahifasini ochadi (forma shu joyda emas); Guruh va Xodim — o'z sahifasida
forma ochiq holda.

**243. Yordam menyusi — videolar va texnik yordam** — ochiq
Rasmda «Shu sahifa bo'yicha» video kartasi, videolar ro'yxati va «Texnik yordamga yozish» bor. Videolarning havolasi
yo'q (constants/helpTopics.js — hammasida bo'sh), texnik yordam manzili ham noma'lum.
*Savol:* videolar qayerda (YouTube, Telegram kanal)? Texnik yordam — Telegram akkaunt, guruh yoki telefon?
*Taxmin:* hozircha ro'yxat bosilmaydi, ostida «Videolar tez orada qo'shiladi»; «Texnik yordamga yozish» manzil
berilguncha ko'rinmaydi (constants/helpTopics.js → SUPPORT_URL). «Yangiliklar» — bildirishnomalarning «E'lonlar»
varag'ini ochadi; pastda tugmalar: Qidiruv Ctrl K, Yangi N, «Yangi»da tanlash 1–8, Yopish Esc.

**244. Profil menyusi — rasmdan farqlar** — taxmin
Rasmdagidek: ism, «lavozim · N ta filial» (bitta filial bo'lsa — uning nomi; Chortoq 1+2 bitta sanaladi), «Mening
profilim», «Parol va xavfsizlik», «Ko'rinish» (Til — ichki ro'yxat, Tema — quyosh/oy), «Chiqish». Rasmda yo'q, lekin
QOLDI: «Eski versiyaga qaytish» (almashtirgich boshqa joyda yo'q — 27-band) va «Qulflash» (bor imkoniyat). «Aktiv
qurilmalar» menyudan olindi — u «Parol va xavfsizlik» sahifasida bor.
*Savol:* «Eski versiyaga qaytish» va «Qulflash» menyuda qolsinmi?

**245. Ctrl K qidiruv — qamrov va bo'limlar** — taxmin
Rasmdagidek oyna: chiplar (Hammasi, O'quvchilar, Lidlar, Guruhlar, Xodimlar, To'lovlar, Sahifalar), bo'sh so'rovda
«Oxirgi qidiruvlar» va tezkor amallar, natijalar bo'lim bo'yicha (har birida 5 tagacha), pastda klaviatura. Har bo'lim
o'z sahifasining ruxsati va filial qamrovi bilan qidiriladi (ruxsat yo'q bo'lim umuman so'ralmaydi); parol, xesh, token
qaytmaydi. Ism so'z boshidan, keyin ichidan; apostrof e'tiborsiz; kirillcha yozilsa lotinga o'giriladi; rus
klaviaturasida terilgan matn ham tushuniladi.
*Savol:* rasmda «barcha filiallar» — boshqa filial yozuvlari ham chiqsinmi?
*Taxmin:* faqat JORIY filial (hovuzi bilan) — boshqa filial yozuvi u yerda ochilmaydi, «barcha filiallar» rejimi yo'q
(chiqishi uchun ochilganda filialni almashtirish kerak bo'ladi). Boshqa filialdan faqat o'zining lidlari, filial
belgisi bilan.
Qolgan taxminlar: «— oylik va avans» → /finance-payroll (xodimni oldindan tanlay olmaydi); «Qarzdorlarga SMS» →
Qarzdorlar hisoboti (ommaviy SMS yo'q, har qarzdorda alohida tugma; faqat SMS ruxsati borga); to'lovlardan faqat
o'quvchi to'lovlari (bekor qilingani «Bekor qilingan» belgisi bilan); «Oxirgi qidiruvlar» — matn emas, OCHILGAN
yozuvlar, shu brauzerda 6 ta, har xodimga alohida, ruxsat yo'qolsa yoki filial almashsa yashiriladi; sonlar «5+» —
bazadagi jami emas; lid «N daqiqa/soat/kun kutmoqda» — faqat «yangi» holatdagilarga; Esc oynani yopadi, × matnni tozalaydi.

**246. Bildirishnomalar — «Muhim», «Menga», «E'lonlar»** — taxmin
Varaqlar: Hammasi / Menga / E'lonlar. «Muhim» — tarixdan emas, topshiriqlarning HOZIRGI holatidan: muddati o'tgan
topshiriqlarim, eski uslubdagi kechikkanlar va men bergan, tasdig'imni kutayotganlar; 4 tagacha, keyin «Yana N ta»;
topshiriq hal bo'lsa qator o'zi yo'qoladi va Bugun/Kecha ostida takrorlanmaydi. «Menga» = Muhim + men ijrochi
bo'lgan topshiriq hodisalari + o'zim bergan topshiriqlar bo'yicha rahbar hodisalari; to'lov va lidlar markaz bo'yicha —
kirmaydi. Varaq raqami = Muhim + panel ochilgandagi o'qilmaganlar (nol ko'rinmaydi); qo'ng'iroq nishoni avvalgidek
faqat o'qilmaganlar — varaq raqami nishondan katta bo'lishi mumkin. Yordam → «Yangiliklar» E'lonlar varag'ini ochadi,
bildirishnomalarni o'qilgan qilmaydi; «Hammasi o'qildi» ikkalasini birga o'qilgan qiladi. «Bildirishnoma
sozlamalari» havolasi yo'q (bunday sozlama hali yo'q). E'lonlar — 31.10–02.11 dagi 6 ta haqiqiy reliz (ikkala
markazda), Face ID «yoqilgan bo'lsa» deb yozilgan; video yo'q.
*Savol:* «Menga» uchun server har bildirishnomaga «menga tegishli» belgisini qo'shsinmi (hozir topshiriq sarlavhasidan
aniqlanadi — lib/staffTasksServer.ts dagi matnlar nusxasi)?

**247. Tug'ilgan kunlar oynasi** — taxmin
Bugun / Ertaga / Shu hafta (yaqin 7 kun, Toshkent taqvimi; 29-fevral kabisa bo'lmagan yilda 28-fevralga tushadi).
Ma'lumot Tug'ilgan kunlar sahifasi bilan bitta: o'quvchilar joriy filialdan (barcha holatlar, arxivdagilar ham),
xodimlar butun jamoadan (arxivdagilarsiz); oyna birinchi ochilganda yuklanadi. «Tabriklash» — O'quvchilar
ro'yxatidagi SMS oynasi (shablon, ota-onaga ham); faqat BUGUNGI O'QUVCHIDA va SMS yuborish ruxsati borlarda.
«Tug'ilgan sana kiritilmagan» ogohlantirishi qoldi (son), «Ro'yxat» tugmasi yo'q — bunday ro'yxat yo'q. Pastda rasmdagi
SMS shabloni o'rniga «Barcha tug'ilgan kunlar» → /birthdays: «Tug'ilgan kun tabrigi» shabloni yo'q; Sozlamalar → Avto
sms dagi «Tug'ilgan kunida» yozuvi bor, lekin uni hech narsa yubormaydi.
*Savol:* xodimni tabriklash nima qilsin (SMS oynasi o'quvchi uchun — ota-onaga yuborishni taklif qiladi)? Arxivdagi
o'quvchilar bu oynada va sahifada ko'rinsinmi? Avtomatik tabrik SMS'i kerakmi?

**248. Birinchi darsga yozilganlar — o'qituvchi davomati** — ochiq (08.11.2026, 22-qism rasmlari)
Rasmda: «natijani o'qituvchi davomatda belgilaydi, shu yerdan ham belgilash mumkin», «Davomat yozilmagan» va izohda
«O'qituvchi davomatida bu kishilar "Birinchi dars" bo'limida chiqadi». Bunday bog'lanish hozir YO'Q: davomat faqat
guruh o'quvchilari bo'yicha, lid o'quvchi emas.
*Savol:* o'qituvchi davomatiga «Birinchi dars» bo'limi qo'shilsinmi (o'qituvchi «Keldi» bossa — shu sahifadagidek
guruhga qo'shilsinmi yoki faqat belgi qo'yilsinmi)?
*Taxmin:* hozircha natija FAQAT shu sahifada belgilanadi; yozuvlar shunga moslandi («Natija belgilanmagan», «natija
dars kuni shu yerda belgilanadi»), izohning uchinchi qatori chiqmaydi.

**249. «Kelmadi» → «Operator qo'ng'iroq qilsin»** — taxmin
Rasmda «Zarina Tojiboyeva · ertaga 10:00 gacha» — operatorga qo'ng'iroq TOPSHIRIG'I. Xodim topshiriqlari (/tasks)
da jarima va «dangasa» avtomatikasi bor, shuning uchun topshiriq YARATILMAYDI: lidning o'zida «× Kelmadi ·
Qo'ng'iroq: ertaga 10:00 gacha · Zarina T.» yoziladi (mas'ul — lidning mas'uli, bo'lmasa belgilagan xodim), muddat
o'tsa sariq «Qo'ng'iroq kechikdi». Lid «O'tgan kunlar — natija yo'q» da hal bo'lguncha turadi; «Keyingi qadam» menyusi
qayta ochadi.
*Savol:* /tasks ga haqiqiy topshiriq tushsinmi (jarimasiz)?

**250. «Keldi» — guruhga qo'shish va bekor qilish** — taxmin
«Keldi» bosilganda o'quvchi DARHOL guruhga yoziladi (birinchi dars sanasidan — o'sha dars ham hisobga kiradi) va lid
«Guruhga qo'shildi»; oynachada oylik narx (kurs/daraja narxi, filial bo'yicha) va «To'lov qabul qilish» (kassa ruxsati
borlarga). «Bekor qilish» faqat LID HOLATINI qaytaradi, o'quvchi guruhda qoladi (Lidlar sahifasidagi qaror, 94) —
toastda «O'quvchi guruhda qoldi — kerak bo'lsa guruhdan chiqaring». To'lov oynasiga oyning TO'LIQ narxi yoziladi —
oy o'rtasida qo'shilganda summani kassir o'zi o'zgartiradi.

**251. Bo'sh o'rinlar — xona sig'imidan** — taxmin
Guruhning o'z sig'imi yo'q; «bo'sh o'rin 5 · 7 / 12 band» — guruh XONASINING sig'imi (Guruh → Xonalar) minus
o'quvchilar. Xona topilmasa yoki sig'imi kiritilmagan bo'lsa — faqat «N o'quvchi». «Bo'sh o'rinlar →» Guruhlar
ro'yxatini ochadi (alohida bo'sh o'rinlar sahifasi yo'q). Operator uchun xona/kurs API'si yopiq — sig'im va narx
alohida «faqat o'qish» route'dan keladi (/api/first-lessons/groups-info).

**252. Eslatish qo'ng'irog'i** — taxmin
«Dars kunidan bir kun oldin eslatish» — operatorning eslatmasi: kelgusi darslar ro'yxatida eslatish kuni kelganda sariq
«Eslatish: ertaga/bugun» va «Eslatish» tugmasi (natija: Tasdiqladi / Eslatildi / Javob bermadi). Avtomatik SMS yoki
bot xabari YUBORILMAYDI. Bugun yozilgan lid — «✓ Yozildi · bugun 18:21». Belgi olib tashlansa — «Eslatish o'chirilgan».
Dars ko'chirilsa eslatish va qo'ng'iroq belgisi tozalanadi (bekor qilinsa qaytadi).

**253. Birinchi darsga yozilganlar — rasmdan farqlar** — taxmin
«Namuna» belgisi chiqmaydi (196/211). «Kelmadi → Ketdi» tavsifidagi «Bosh sahifada 6 → 7» raqamlari olindi — sahifa
Bosh sahifa raqamini bilmaydi; «Ketdi» lidni «Rad etdi» holatiga sababi bilan o'tkazadi. Yon menyudagi son (yangi
versiyada) — faqat NATIJA KUTAYOTGANLAR (eski versiyada — barcha birinchi darsga yozilganlar, o'zgarmadi). Bugun hal
bo'lganlar (keldi/ketdi) kun oxirigacha o'z qatorida ko'rinib turadi, sanoqqa kirmaydi.

**254. Natijasiz eski birinchi darslar (232 ta)** — ochiq
Haqiqiy bazada «O'tgan kunlar — natija yo'q» bo'limida ~232 lid bor (oylar oldingi, hech kim Keldi/Kelmadi bosmagan).
Hozircha: eng yangisi tepada, 20 tadan, «Yana ko'rsatish» tugmasi; guruh kartalari ham 8 tadan, «Yana N ta guruh».
Savol: eskilarini bir martalik tozalash kerakmi (masalan, 30 kundan eskisini «Rad etdi — natija yozilmagan» ga),
yoki ma'lum muddatdan keyin avtomatik arxivga tushsinmi? Yon menyudagi son ham shu sababli katta (233).

### 23-qism — Sozlamalar: Markaz ma'lumotlari, Filiallar, Xonalar, Bildirishnomalar (13.11.2026)

**255. Markaz nomi, logotip, Instagram — faqat ko'rish** — QAROR KERAK
Rasmda ular shu sahifada tahrirlanadi. Tizimda ular SERVER SOZLAMASIDA (lib/center.ts, har markazning `.env.local`,
build paytida kodga yoziladi) — ariza, so'rovnoma, natijalar sahifasi, hisobotlar, bot va sahifa sarlavhasi ham shundan
oladi. Bazaga ko'chirish — ko'p joyni o'zgartirish (har sahifa bazadan o'qishi kerak). *Taxmin:* qulf bilan
ko'rsatiladi, ostida «O'zgartirish uchun Tizimli yordamiga yozing». Savol: bazaga ko'chiraylikmi?

**256. SMS imzosi o'zgarmaydi** — taxmin
To'lov SMS'i shabloni Eskiz'da tasdiqlangan (`CENTER_SHORT` + «Murojaat: <telefon>»). Imzo o'zgarsa SMS'lar Eskiz'da
to'xtaydi — shuning uchun qulf va izoh. «Telegram kanal» maydoni tizimda yo'q — «Kiritilmagan» (qulf).

**257. Chek — endi har chekda filial manzili va telefoni** — taxmin
«Chek» bo'limi HAQIQIY kassa chekiga ulangan (Kassa → «Chek chiqarish» va ko'rib chiqish oynasi): logotip (sukut
o'chiq), sarlavha (sukut «<Markaz> CRM»), pastki matn (sukut shior). YANGI: sarlavha ostida JORIY filialning manzili
va telefoni chiqadi (ilgari kassa nomi edi; «Kassa» qatori joyida). Manzil kassa filialidan emas, NAVBARDAGI filialdan
— 1+2 Chortoq hovuzida farq qilishi mumkin. Logotip /sorovnoma'niki — OQ, rangli fon uchun; chekda QORA chiqadi.
Saqlash — faqat admin (`center_profile` kolleksiyasi). «Funksionallik, bayram kunlari, oferta…» eski tablari — sahifa
pastidagi havola orqali eski ko'rinishda.

**258. Filial «Kod»** — taxmin
Rasmda «Kod» maydoni. Tizimda filialning kodi — uning raqami (id, 1, 2, 3 …) — barcha bo'limlar shunga bog'langan.
O'zgartirib bo'lmaydi: faqat ko'rsatiladi (yangi filialda keyingi raqam).

**259. Filial holati, arxiv va o'chirish** — ochiq
Filialda «arxiv» yo'q — hamma filial «● Faol». O'chirish endi FAQAT admin va FAQAT BO'SH filialga (guruh, xona,
o'quvchi, kassa, lid, xodim yo'q) — server tekshiradi; ilgari hech qanday to'siq yo'q edi. Savol: filialni yopish
(arxiv) kerakmi?

**260. Manzil — bitta maydon** — taxmin
Bazada ikki maydon: `location` (shahar) va `address`. Yangi formada bitta «Manzil» — `address` ga yoziladi; yangi
filialda `location` = birinchi vergulgacha («Chust, markaziy bozor yonida» → «Chust»). Ko'rinishda ikkalasi
takrorlanmasdan qo'shiladi. Formada telefon 9 raqam bo'lishi tekshiriladi.

**261. Filial ish vaqti va ish kunlari** — taxmin
Yangi maydonlar (ish vaqti 08:00–22:00, ish kunlari Du–Sha). Ular Xonalar bandligining maxraji (haftalik soat).
Kiritilmagan filialda sukut 08:00–22:00, Du–Sha — jadvalda xira. Xodim kechikishi uchun eski «Xodimlar ish
boshlanishi» alohida qoladi — formadagi yig'ma «Telegram, davomat va joylashuv» bo'limida (topiklar, geo, radius ham
shu yerda). «Guruh va xona» soni bosilsa shu filialning Guruhlar / Xonalar ro'yxati ochiladi (boshqa filial bo'lsa —
navbardagi filial ham almashadi).

**262. Xona: guruh sig'imi qayerdan?** — ochiq
Rasmda «matematika kids guruhining sig'imi 10». Bazada guruhning sig'im maydoni yo'q. *Taxmin:* xona sig'imi
guruhdagi HOZIRGI o'quvchilar soni bilan solishtiriladi: «204-xona: 8 o'rin, «matematika kids» guruhida 10 o'quvchi —
2 kishiga joy yetmaydi.» Guruh formasiga sig'im maydoni kerakmi?

**263. Guruhli xonani o'chirish** — QAROR KERAK
Rasm: «Guruhi bor xona o'chirilmaydi: avval guruhni boshqa xonaga ko'chiring». 27.09.2026 qarori — o'chirish
TO'SILMAYDI, faqat ogohlantiriladi (guruh xonani nomi bilan eslaydi; shu nomli xona qayta qo'shilsa o'zi ulanadi).
*Taxmin:* eski qaror qoladi; o'chirish oynasi guruhlarni kun/vaqti bilan ko'rsatadi. Rasmdagidek to'samizmi?

**264. Xona «Holat»** — taxmin
Xonada holat yo'q — hammasi «● Faol». Kerak bo'lsa keyin «Ta'mirda / Yopiq» qo'shiladi.

**265. Xona bandligi qanday sanaladi** — taxmin
Tirik guruhlar (yig'ilmoqda, faol, muzlatilgan), muddati tugaganlar kirmaydi; har guruh: hafta kunlari × dars
davomiyligi. Maxraj — filial ish vaqti × ish kunlari (261). Ish vaqtidan tashqaridagi dars ham sanaladi (foiz 100 dan
oshishi mumkin, chiziq 100 da to'xtaydi). Pastdagi «ertalab / kechqurun joy bor» — faqat rost bo'lsa (barcha darslar
ochilishdan ≥ 2 soat keyin / yopilishdan ≥ 2 soat oldin).

**266. Xona: filial chiplari** — taxmin
Har bino alohida chip (1+2 Chortoq hovuzida ham — xona jismoniy), sukut — navbardagi filial; chip bosilsa navbardagi
filial o'zgarmaydi. Ma'lumot mavjud GET /api/rooms ning `?view=overview` dan (yangi ruxsat yo'li ochilmadi).

**267. Bildirishnomalar: qo'ng'iroq jadvalni qachon o'qiydi** — QAROR KERAK
Jadval saqlanadi, lekin qo'ng'iroq hali unga qaramaydi: hozir u yerga yangi arizalar, to'lovlar, topshiriqlar
bo'lim ruxsati bo'yicha, e'lonlar hammaga tushadi. Davomat, kelmagan va kechikkan xodim — Telegram'ga; lidga 24 soat
qo'ng'iroq — adminga MohirAI ogohlantirishi; o'quvchi 2 dars qoldirdi, birinchi dars natijasi, referal, to'lov muddati
— tizimda hali YO'Q. Sahifada halol izoh va har hodisa ustida «Hozir: …». Keyingi bosqich: (1) bor manbalarni rol
bo'yicha kesish, (2) Telegram'dagi nazorat xabarlarini qo'ng'iroqqa ham yozish, (3) yo'q hodisalarni yaratish.
Qaysi tartibda?

**268. Bildirishnomalar: ustunlar va rollar** — ochiq
Rasmdagi 5 ustun tizimda rol emas. Moslash nom bo'yicha: Rahbar = admin + nomida «rahbar/direktor/bosh admin»;
Menejer = «menejer»; Qabul admin. = «qabul»; O'qituvchi, Moderator — o'rnatilgan rollar. «IT mutaxassisi», «Xizmat
xodimi» ustunsiz («Doim» qatorlari). Boshqa markazda rollar boshqacha — ustun bo'sh qolishi mumkin («Bu markazda bunday
rol yo'q»). Muqobil: Rollar sahifasida har rolga ustun tanlash.

**269. Bildirishnomalar: vaqtlar rasmdan farq qiladi** — taxmin
Rasm: davomat 30 daqiqa, kelmadi 15 daqiqa, kechikdi 5 daqiqa. Tizimda: davomat — dars tugagach 10 daqiqa, kelmadi —
faqat o'qituvchi, dars boshlanib 5 daqiqa, kechikish — filialning ruxsat etilgan kechikishi. Sahifada haqiqiy qiymatlar.
«· Nazorat qoidasi» havolasi faqat Nazorat qoidalarida yoqiladigan hodisalarda (davomat, o'qituvchi kelmadi).

**270. Bildirishnomalar: rasmdan olinmaganlar** — ochiq
«Xodim o'zi o'chira oladi (qo'ng'iroq → sozlamalar)» izohi qo'yilmadi — bunday imkon yo'q. Kerakmi? Kanal
«Telegram — keyingi bosqichda» — o'chiq chip. Sahifa va API faqat admin; eski versiya yon menyusiga band qo'shilmadi.

### 24-qism — Sozlamalar: Kategoriyalar, Kassalar, To'lov turlari, Manbalar, So'rovnoma (13.11.2026)

**271. Narx tarixi yo'q** — QAROR KERAK
Rasm: «Narx o'zgarsa — yangi guruhlarga darhol, mavjudlariga keyingi oydan. O'tgan oylar qarzi o'zgarmaydi».
Tizimda narx TARIXI YO'Q: Qarzdorlar hisoboti (lib/debtors.ts) va o'quvchi kartasidagi qarz har oy uchun
kursning HOZIRGI narxidan sanaladi — narx oshirilsa o'tgan oylar qarzi ham oshadi. Sahifa va oynada buni
ochiq aytamiz (sariq ogohlantirish). Tuzatish yo'li: narx o'zgarishini sana bilan saqlash (`course_price_history`)
va qarz hisobida oy boshidagi narxni olish. Qilaylikmi?

**272. «Faqat yangi guruhlarga» — o'chiq** — taxmin (271 ga bog'liq)
Narx guruhda emas, KURS DARAJASIDA saqlanadi — guruh har oy shundan hisoblanadi. Shuning uchun «faqat yangi
guruhlarga» imkoni yo'q: variant ko'rsatiladi, lekin o'chiq va izohli. «Mavjud guruhlarga ham» — «darhol»
(rasmdagi «1-noyabrdan» emas).

**273. «Narx darajasi» = kurs darajasi** — taxmin
Rasmdagi «1–4-sinf · kichik guruh», «Katta guruh · 1/2-bosqich» — tizimda kurs DARAJALARI (Kurslar → daraja) va
ularning filial narxi. Kategoriyadagi bir xil nomli, bir xil narxli darajalar bitta qator (Ingliz, Rus, Turk
«Kichik guruh» 280 000). Narx turlicha bo'lsa — alohida qatorlar, ostida kurs nomlari. Darajasi yo'q kurs —
«Asosiy narx» qatori. Narx qoidasi Qarzdorlar hisoboti bilan BITTA (lib/coursePrice.ts). Narxi topilmagan
guruhlar kartada sariq qator bilan («Qarzdorlar hisobotida qarzi sanalmaydi»).

**274. Narx va guruh soni — navbardagi filial bo'yicha** — taxmin
Rasm: «Guruh — barcha filiallar bo'yicha». Narx har filialda boshqa bo'lishi mumkin, shuning uchun karta
NAVBARDAGI filial narxini va o'sha filial (1+2 Chortoq — hovuz bilan) tirik guruhlarini (yig'ilmoqda, faol,
muzlatilgan) ko'rsatadi. Narx o'zgarsa — shu filialga (1+2 da ikkalasiga) yoziladi.

**275. Rasmdagi narx qoidalari tizimda yo'q** — ochiq
«5–8-sinf o'quvchisi kichik guruhga qo'shilsa — 300 000», «1–5-sinf o'quvchisi katta guruhga qo'shilsa — bosqich
narxi» — tizimda narx o'quvchining sinfiga EMAS, guruh darajasiga qarab. «Narx qoidalari» kartasida HAQIQIY
qoidalar yozildi. O'quvchi sinfiga qarab narx kerakmi?

**276. O'quvchi kartasidagi «Kategoriya» — boshqa ro'yxat** — QAROR KERAK
Rasm: «O'quvchi kartasidagi Kategoriya ham shu ro'yxatdan». Tizimda ikkita narsa: kurs kategoriyasi
(`offline_courses.category` — shu sahifa) va o'quvchi toifasi (`edu_categories`: «1-4- sinflar», «Chet tili
bosqich 1/2» …, o'quvchi kartasi, imtihon, lidlar). Taxmin: alohida qoladi; o'quvchi toifalari sahifa pastidagi
havola orqali eski ko'rinishda. Birlashtiramizmi?

**277. Kategoriya — kurslar guruhi** — taxmin
Kategoriya alohida ro'yxat emas — kursning maydoni. «Kategoriya qo'shish»da nom + kamida bitta kurs tanlanadi
(boshqa kategoriyadagi kurs ko'chadi). «Olib tashlash» — kurslar kategoriyasiz qoladi, kurs/guruh/narx o'chmaydi.
Kursi yo'q bo'sh kategoriya saqlanmaydi.

**278. Kim o'zgartiradi** — ochiq
Narxni — faqat administrator (Qarzdorlar va qarzga ta'sir qiladi); boshqalarga qalam o'chiq. Kategoriya
tahriri — sahifa ruxsati borlarga. Nomuvofiqlik: Kurslar sahifasida daraja narxi hamon sahifa ruxsati bilan
o'zgaradi. U yerda ham faqat admin qilaylikmi?

**279. «Ta'sir» hisobi** — taxmin
Oylik tushumga ta'sir = shu qatordagi guruhlarning hozirgi o'quvchilari × narx farqi, chegirmalarsiz, faqat shu
filial. Amallar jurnaliga so'rov (eski → yangi narx, kategoriya, daraja) o'zi yoziladi.

**280. Kassalar sozlamasi — alohida sahifa** — taxmin
Pul sahifasi (Moliya → Kassalar, /finance-cash) o'zgarmagan. Sozlama — /settings-finance?tab=cashboxes: nomi,
mas'uli, filiali, bosh kassa, arxiv. Kassani boshqarish tizimda FAQAT administratorda (API shunday) — boshqa xodim
sahifaga kirsa «Kassalarni faqat administrator sozlaydi» izohi va Moliya → Kassalar havolasi. Menyuda band faqat
adminga ko'rinsin (adminOnly). Eski versiyada bu tab yo'q.

**281. «Qabul qiladigan to'lov turlari» — tizimda sozlama yo'q** — QAROR KERAK
Rasmda har kassa o'z turlarini qabul qiladi («4 ta / Rahbar kassasi, Chortoq 1…»). Tizimda bunday cheklov yo'q:
to'lov oynasi har kassaga hamma faol turni ko'rsatadi. *Taxmin:* ustunlarda HAQIQIY ishlatilish — oxirgi 90 kunda
shu kassaga shu tur bilan yozilgan tushum (sozlama emas, kuzatuv), izohda shunday deyilgan. Cheklov kerakmi? Kerak
bo'lsa — kassaga yangi maydon va uni to'lov oynasi, kassa amali, bot va SERVER tekshirishi kerak (pul yo'liga tegadi).

**282. «Xodim faqat o'z filiali kassalarini taniydi» — aslida mas'ul bo'yicha** — taxmin
Tizimda to'lov oynasidagi kassa ro'yxati FILIALGA emas, MAS'ULGA qarab kesiladi: xodim faqat o'zi mas'ul bo'lgan
kassani ko'radi, mas'ul bo'lmasa — hech qaysini; rahbar hamma faol kassani. Kartochka matni shunga moslandi,
ro'yxat filial bo'yicha guruhlangan («Kassa · Mas'ul»). Mas'ulsiz kassa «Biriktirilmagan — tushumni faqat rahbar
yozadi» bilan ajratiladi.

**283. «Boshqa kassalar pulni faqat bosh kassaga ko'chiradi» — tizimda cheklov yo'q** — QAROR KERAK
Ko'chirma istalgan kassaga yuboriladi (web, server, botda ham — bot faqat bosh kassani birinchi qo'yadi). Rasmdagi
jumla olib tashlandi; o'rniga bosh kassa HAQIQATAN nima qilishi: boshqa kassalarning «oxirgi topshiruvdan beri»
hisobi shu kassaga qabul qilingan ko'chirmadan boshlanadi; kunlik topshiruv hisobotini rahbar va bosh kassa mas'uli
ko'radi; oylik va botda sukut kassa. Ko'chirishni faqat bosh kassaga cheklaymizmi?

**284. «Rahbar paneli» va «Rahbar kassasi — faqat Rahbar panelida»** — ochiq
Tizimda «Rahbar paneli» degan joy yo'q. Filial ustunida kassaning haqiqiy filiali (bosh kassada ham); «Ko'chirmalar
4 ta filialdan» yozuvi qo'yilmadi. Bosh kassa ro'yxatda toj belgisi va «Bosh kassa» yozuvi bilan.

**285. Arxiv: qoldiqli kassa arxivlanmaydi — faqat yangi sahifada** — ochiq
Yangi sahifa qoldig'i (minus ham) yoki tasdiq kutayotgan ko'chirmasi bor kassani arxivlamaydi («avval Moliya →
Kassalar'da bosh kassaga ko'chiring»), bosh kassani ham. Server va eski sahifa buni TEKSHIRMAYDI. Serverga ham
qo'shaylikmi? O'chirish — faqat «Arxiv» ro'yxatida va faqat hech qanday yozuvi yo'q kassa (server 409).

**286. Kassa filiali va «Onlayn to'lov» belgisi** — taxmin
Filialni API o'zgartirmaydi: yangi kassa navbarda tanlangan filialga ochiladi (1+2 hovuzida — mas'ulning oylik
filiali), keyin o'zgarmaydi — oynada qulf bilan ko'rsatiladi. «Onlayn to'lov» belgisi tizimda hech narsaga ta'sir
qilmaydi — yangi oynada yo'q, tahrirda o'zgarmay qoladi.

**287. Mas'ul — faqat «Moderator» lavozimidagilar** — ochiq
Mas'ul ro'yxati eski oynadagidek /api/moderators (faol moderatorlar, navbardagi filialga kesilgan). Rasmda rahbar
ham mas'ul. Kassaning hozirgi mas'uli ro'yxatda bo'lmasa (masalan rahbar) ham saqlanadi va tanlanadi; boshqa
kassada band xodim xira. Boshqa lavozimlarni ham mas'ul qilish kerakmi?

**288. To'lov turlari tartibi — yangi `order` maydoni** — taxmin
Qatorni sudrab (yoki ⋯ → Yuqoriga/Pastga) tartib saqlanadi: `settings_payment_methods.order`, PUT
/api/payment-methods. Faqat ro'yxat tartibi — hisob, qoldiq, kalitlarga tegmaydi. Tartib: to'lov oynasi, kassa
amallari, hisobotlar (usePaymentMethods) va server ro'yxati (loadPaymentMethods → bot). «Naqd» doim birinchi va
surilmaydi: oylik oynasi sukut bo'yicha birinchi turni oladi. Yangi tur ro'yxat oxiriga tushadi. Moliya →
Kassalar sahifasida foydalanuvchi o'zi surib qo'ygan shaxsiy tartib (brauzerda) ustun bo'lib qoladi.

**289. To'lov turi rangi tanlanmaydi** — QAROR KERAK
Rasmda rang tanlanadi. Tizimda rang tur kalitidan (naqd — yashil, plastik/karta — binafsha, terminal — ko'k,
inkassa — sariq, qolgani — asosiy rang); 6 joy shu qoidaga qaraydi. Yangi turlarning hammasi bir xil rangda
chiqadi. Rang tanlovi kerakmi? (`color` maydoni + methodDot o'zgarishi.)

**290. Naqd va Plastik nofaol qilinmaydi** — taxmin
Rasmda faqat Naqd — «tizim turi». Yangi sahifada Naqd va Plastik qulf bilan: nofaol qilinmaydi (kassa hisobi va
oylikning karta qismi shu ikki kalit bilan). Server va eski sahifa buni to'smaydi. Terminal, Ilova Click — eski
qoidadagidek o'chirilmaydi, lekin nofaol qilinadi. Yangi sahifada umuman o'chirish yo'q — faqat «Nofaol».

**291. «Kassa kartasida» — faqat administratorga** — taxmin
Bosh kassaning hozirgi qoldig'i turlar bo'yicha (chiziq + summalar). Bu pul — boshqa xodimga (To'lov turlari
sahifasiga /settings-finance ruxsati bilan kirgan) karta ko'rsatilmaydi. Turlarni tahrirlash esa eski sahifadagidek
/settings-finance ruxsati borlarga ochiq.

**292. Lid qaysi manbaga yoziladi** — taxmin
Har lid BITTA qatorda (jami = lidlar soni): so'rovnoma/botdan kelgan lidda — odam tanlagan «Bizni qayerdan
bildingiz?» javobi (`orders.heardFrom`), «Boshqa» bo'lsa — kanal («Sayt so'rovnomasi», «Telegram bot»); qo'lda
qo'shilgan lidda — `orders.source` (lid qo'shilganda shu ism/telefonli o'quvchi kartasi bo'lsa, o'sha kartadagi
manba). Ikkalasi ham bo'sh — «Ko'rsatilmagan» qatori. Muqobil: «kanal» (sahifa / bot / qo'lda) va «qayerdan bildi»
ni alohida ikki ustunda ko'rsatish.

**293. «Lid → o'quvchi» qanday sanaladi** — taxmin
«O'quvchi» = lid holati «Guruhga qo'shildi» (lib/leadHolat.ts → holatOf). Davr (Bu oy / O'tgan oy / Butun davr)
lid KELGAN sana bo'yicha: «noyabrda kelgan 38 liddan 9 tasi hozirgacha guruhga qo'shilgan». Qamrov — Lidlar
ro'yxatidagi bilan bir xil (filial + xodim o'zi qo'shganlar). Har qator ostida «kartada N o'quvchi» — o'quvchi
kartalarida shu manba (eski «O'quvchilar oqimi» soni, butun davr).

**294. «Pullik / Bepul» va «Reklama natijasi»** — QAROR KERAK
«Turi» endi manbaga yoziladi (`student_sources.paid`), lekin hech narsaga ta'sir qilmaydi — faqat belgi. Rasmdagi
«Pullik manba kassada «Reklama» chiqimi yozilganda tanlanadi — Reklama natijasi shu bog'lanishdan» tizimda YO'Q:
kassa chiqimida manba tanlash ham, «Reklama natijasi» sahifasi ham yo'q — havola qo'yilmadi, sahifada halol izoh.
Savol: kassa → chiqim «Reklama» toifasiga «Manba» maydoni qo'shib, «Reklama natijasi» (sarf ÷ lid / o'quvchi)
hisobotini quraylikmi?

**295. Manba «Nofaol» va o'chirish** — taxmin
Yangi maydon `student_sources.active` (yo'q — faol). Nofaol manba yangi tanlovlarda chiqmaydi (o'quvchi formasi,
so'rovnoma va bot «Qayerdan bildingiz?», MohirAI importi), eski o'quvchi va lidlarda matn bo'lib qoladi va
hisobotda ko'rinadi. «Tavsiya» (tizimli) nofaol qilinmaydi, oxirgi faol manba ham. Yangi versiyada O'chirish —
faqat hech qayerda (o'quvchi, lid, javob) ishlatilmagan manbaga. Eski sahifadagi «Manbalar ro'yxati» oynasi
o'zgarmadi: nofaollarni ko'rmaydi va o'chirishni hamon to'smaydi.

**296. Manba nomi o'zgarsa — lidlar ham** — taxmin
Ilgari nom o'zgarsa faqat o'quvchi kartalari yangilanardi; endi lidlardagi `source` va `heardFrom` ham (eski
oynadan ham) — aks holda lid hisobi ikkiga bo'linardi. «Sayt so'rovnomasi», «Telegram bot», «Boshqa»,
«Buyurtmadan» nomli manba endi qo'shilmaydi (tizim kanallari bilan qo'shilib ketardi).

**297. Manbalar tartibi** — ochiq
Rasm: «Lid oynasida manbalar shu tartibda chiqadi». Tizimda tartib — qo'shilgan navbat (id), tartiblash yo'q.
Yuqoriga/pastga surish kerakmi?

**298. Tizim kanallari va «ro'yxatda yo'q» qatorlari** — taxmin
«Sayt so'rovnomasi» va «Telegram bot» qatorlari doim turadi (🔒, amalsiz, «Bepul»). Lidlarda uchragan, ro'yxatda
yo'q qiymatlar (eski «Sayt» — 98 lid, qo'lda yozilgan manbalar) alohida xira qatorda. Rasmdagi bot nomi
(@akademiya_uz_bot) yozilmadi — «O'quvchilar boti» (boshqa markazda boshqa bot).

**299. Eski «O'quvchilar oqimi» diagrammasi** — ochiq
Yangi versiyada `/sales-sources` — Sozlamalar → Manbalar; eski diagramma `?view=old` (sahifa pastida havola).
Yon menyudagi «Sotuv va marketing → O'quvchilar oqimi» ham endi Sozlamalar ichiga olib keladi. Shu qoladimi
yoki menyu bandi `?view=old` ga / Hisobotlarga ko'chsinmi?

**300. «Sahifa ochiq»** — taxmin
Yangi bayroq (`settings` → `sorovnoma.page`, sukut — ochiq). O'chirilsa /sorovnoma «So'rovnoma vaqtincha yopiq —
filialga qo'ng'iroq qiling» ni ko'rsatadi, ochiq turgan eski sahifadan yuborilgan javob ham lid bo'lmaydi.
Telegram botdagi «Kursga yozilish» ishlayveradi. Savol: bot ham shu tugma bilan yopilsinmi?

**301. Savol qo'shish, majburiylik, tartib** — QAROR KERAK
Rasmda «+ Savol qo'shish», har savolda majburiy/ixtiyoriy tugmasi va sudrab tartiblash bor. Tizimda savollar
qotgan: javoblar lid kartasi, Telegram xabari, Excel eksporti va botdagi anketa bilan bog'langan. Sahifada
haqiqiy 10 savol qadamlar bo'yicha, 🔒 bilan; sozlanadigani — variantlar: yo'nalishlar (yoqish, nomi, keyingi
savol), fan/til/maktab ro'yxatlari, daraja shkalasi, sinflar, qulay vaqtlar. Filial — Filiallarda, «Qayerdan
bildingiz» — Manbalarda. Savol qo'shish kerakmi (katta ish)?

**302. «Yuborilgandan keyin» matni** — ochiq
Matn sahifada qotgan («Qabul qilindi! 24 soat ichida … qo'ng'iroq qilamiz.» + kurs, filial, vaqt, filial
telefoni). Faqat ko'rsatiladi. Tahrirlash kerakmi (botdagi javob ham alohida)?

**303. Havola va QR** — taxmin
Havola — joriy domen + `/sorovnoma` (har markaz o'z serverida). Rasmdagi «tizimli24.uz/akademiya/sorovnoma»
ko'rinishidagi markaz yo'li yo'q. QR — npm `qrcode` (loyihada bor, QR davomat), brauzerda yaratiladi; «QR kod ·
PNG» — 1024 px.

**304. «Xabar boradi»** — taxmin
Rasmda rollar («Rahbar / Bosh admin, Qabul admin, Moderator»). Haqiqiy yo'l yozildi: filialning Telegram «Lidlar»
topigi (Filiallar sozlamasi) va Lidlar bo'limiga ruxsati borlarning qo'ng'irog'i. Bugungi arizalar soni va
oxirgisi — Lidlar qamrovida.

**305. Telefon ko'rinishi** — taxmin
Statik, haqiqiy sozlamalardan: sarlavha, 1-qadam yo'nalish plitkalari, qulay vaqt, ism, telefon. Rasmdagi
«Kursga yozilish», telefon birinchi tartibi haqiqiy sahifada boshqacha — haqiqiysi ko'rsatildi.

**306. Rad sabablari va «Lidlar sozlamalari»** — ochiq
Yangi «So'rovnoma sahifasi»da rad sabablari yo'q — pastda «Rad sabablari va to'liq Lidlar sozlamalari — eski
ko'rinishda» (`/settings-sales?tab=leads&view=old`). Lidlar sahifasidagi «Lidlar sozlamalari» endi yangi sahifaga
olib keladi. Rad sabablari uchun alohida yangi sahifa kerakmi?

**307. Saqlash darhol** — taxmin
Rasm pastidagi «Bekor qilish / Saqlash» qatori yo'q: har oyna o'zi saqlaydi, yo'nalish tugmasi va «Sahifa ochiq»
darhol yoziladi. Oxirgi yoqilgan yo'nalishni o'chirib bo'lmaydi (sahifani yopish — «Sahifa ochiq» bilan).

### 25-qism — Boshqaruv: Rollar va huquqlar (13.11.2026)

Jadval, xodim paneli va «Login hisoblari» — 308–331. Eski ko'rinish: /management-rollar?classic=1.

**308. «Ko'rish» darajasi yo'q — katak faqat «To'liq» yoki «Yo'q»** — QAROR KERAK
Rasmda har katakda uch daraja: «To'liq · ko'radi, o'zgartiradi», «Ko'rish · faqat o'qiydi», «Yo'q». Tizimda
bo'lim ruxsati ikki holatli — sahifa ochiq yoki yopiq (`roles.permissions` — sahifalar ro'yxati). Menyuda
«Ko'rish» o'chiq turadi («hali yo'q»). Haqiqiy «faqat o'qish» kerak bo'lsa — har API'da yozish (POST/PATCH/
DELETE) uchun alohida ruxsat tekshiruvi kerak (~200 route): katta ish. Qilaylikmi, yoki ikki holat yetadimi?

**309. Qator = bir nechta sahifa; «Qisman 2/5» va qatorni ochish** — taxmin
Jadval qatorlari bo'limlar (Lidlar, Guruhlar, Moliya · Kassalar …), ruxsat esa SAHIFA bo'yicha saqlanadi. Qator
sahifalarining bir qismi ochiq bo'lsa — kulrang «Qisman» va «2/5». «›» bilan qator ochiladi va har sahifa alohida
yoqiladi. Katak menyusidagi «To'liq / Yo'q» qatorning HAMMA sahifasini birdan ochadi yoki yopadi. Qatorlar
lib/accessRows.ts da: sahifa menyudagi guruhi bo'yicha (PERMISSION_GROUPS) aynan bitta qatorga tushadi.

**310. «To'lovlar» qatori alohida emas — Moliya uchga bo'lingan** — taxmin
Rasmda «To'lovlar», «Moliya», «Hisobotlar». Tizimda to'lov qabul qilish Kassa sahifasida, shuning uchun:
«Moliya · Kassalar» (kassa, kirim-chiqim, tranzaksiyalar, shartnoma, sinxron), «Moliya · Oylik» (oylik, bonus,
jarima), «Moliya · Tahlil» (reja, analitika, P&L, pul oqimi). «Hisobotlar» — faqat /reports-* sahifalari.

**311. «Rahbar paneli · 48-qism» qatorlari qo'yilmadi** — ochiq
Rasmdagi «Rahbar paneli» bo'limi hali qurilmagan (48-qism) — sahifasi yo'q, jadvalda qatori ham yo'q. Qurilganda
sahifasi menyuga qo'shiladi va qator o'zi chiqadi.

**312. Administrator ustuni va «Doira» chiplari** — ochiq
Administrator — rol emas, hisob belgisi (`users.role = admin`): hamma narsa ochiq, ustun qulfli. Ustundagi
«N xodim» — administratorlar soni. Doira: administrator — «Hamma filial», qolgan rollar — «O'z filiallari»
(xodim kartasidagi filiallar). Rasmdagi rol bo'yicha doira («Faqat o'zi», «Hamma filial» oddiy rolga) tizimda
yo'q — kerak bo'lsa alohida ish.

**313. Hammaga ochiq va faqat admin qatorlari** — taxmin
Gamifikatsiya (reyting, do'kon) — hammaga ochiq (ALWAYS_ALLOWED_PATHS), ichida rol bo'yicha kesiladi: qator
qulfli «To'liq». Amallar jurnali va Vaqtinchalik — faqat administrator, rolga berilmaydi. Topshiriqlar — «o'zi»:
yopiq bo'lsa ham xodim o'z topshiriqlarini ko'radi («Ko'rish · o'zi»), ochiq bo'lsa — beradi va nazorat qiladi.

**314. Saqlash — darhol, «Saqlash» tugmasi yo'q** — taxmin
Har katak o'zgarishi shu zahoti saqlanadi (PATCH /api/roles/:id) va toast chiqadi. Rolda hamma sahifa belgilansa
— «cheklovsiz» saqlanadi (keyin qo'shiladigan sahifalar ham ochiq — eski sahifadagi qoida). «O'zida borini
beradi»: administrator bo'lmagan xodim faqat o'zida bor bo'limni bera oladi — qolganlarida «To'liq» o'chiq.
Yangi rol — hamma bo'lim yopiq. Nomini o'zgartirish va o'chirish — faqat qo'lda qo'shilgan rolda; xodimi bor rol
o'chmaydi.

**315. Lavozimi belgilanmagan xodim hamma bo'limni ko'radi** — QAROR KERAK
Rolsiz (lavozim belgilanmagan, alohida ruxsatsiz) xodimga hech qanday cheklov qo'llanmaydi — u administrator
bo'lmasa ham hamma bo'limni ko'radi (lib/rolePermissions.ts: rol yo'q → `null`). Sahifa tepasida sariq
ogohlantirish va ismlar chiqadi (bosilsa — panel). Shunday qoldiraylikmi yoki rolsiz xodim hech narsani
ko'rmasinmi (faqat Bosh sahifa va Profil)?

**316. Alohida ruxsat — xodimga to'liq sahifalar ro'yxati, qatorlar faqat ko'rinish** — taxmin
Saqlash avvalgidek: `hr_employees.permissions` — xodimning TO'LIQ sahifalar ro'yxati, roldan ustun
(lib/rolePermissions.ts). Paneldagi «Moliya · Oylik — Qo'shildi» qatorlari shu ro'yxatni roldagi bilan
solishtirib chiqariladi (lib/accessRows.ts → accessDiff). Amal joriy ro'yxatga qo'llanadi; natija rolnikiga
teng bo'lsa istisno butunlay olib tashlanadi (`null`). Oqibat: rol keyin o'zgarsa, istisnosi bor xodimning
bo'limlari O'ZGARMAYDI (ro'yxat qotgan) — faqat farqlar yangi rolga nisbatan qayta ko'rsatiladi. Rol
almashtirish tasdig'ida shu aytiladi. Agar «istisno — faqat farq, rol o'zgarsa ergashsin» kerak bo'lsa —
saqlash formati o'zgaradi (qo'shilgan/olingan sahifalar alohida), bu kattaroq ish.

**317. «Ko'rish» darajasi yo'q (panelda)** — ochiq (308 bilan bitta qaror)
Rasmdagi «Daraja: Ko'rish | To'liq» tanlovida «Ko'rish» o'chirilgan (title: «Faqat ko'rish darajasi hali
yo'q»), «To'liq» doim tanlangan. Tizimda bo'lim ruxsati ikki holatli: sahifa ochiq yoki yopiq — faqat
o'qish (tahrirsiz) rejimi yo'q. «O'zi» qatorlari (topshiriqlar va h.k.) — «Ko'rish · o'zi» shu qatorlarning
yopiq holati, alohida daraja emas. Haqiqiy «faqat ko'rish» kerak bo'lsa — har API'da yozish ruxsatini
alohida tekshirish kerak bo'ladi.

**318. Sabab endi saqlanadi, eski istisnolarda sabab yo'q** — taxmin
Qo'shish/cheklashda sabab majburiy (200 belgigacha) — `hr_employees.accessNotes` (oxirgi 50 yozuv: kim,
qachon, qator, oldin → keyin). Shu kungacha qo'yilgan istisnolarda yozuv yo'q — panelda «Sababi yozilmagan —
eski istisno». Qator × bilan rolga qaytarilsa, eski sabab ko'rsatilmaydi (oxirgi yozuv — qaytarish).
So'rov tanasi (sabab bilan) Amallar jurnaliga ham tushadi (proxy).

**319. Filial biriktirish — xodim kartasida qoladi** — taxmin
Rasmda «Qo'shimcha filial» kartasi panelda tahrirlanadi. Filial a'zoligi oylik, kassa va hovuz
qoidalariga bog'liq (PATCH /api/hr-employees/:id dagi «FILIAL QOIDASI», oylik uyi) — panelda faqat ko'rinadi
va «Xodim kartasida» havolasi beriladi. Birinchi filial — asosiy deb ko'rsatiladi (`payrollBranchId`
jadval javobida yo'q).

**320. «Doira» — xodim qaysi filiallarni ko'radi** — taxmin
«Doira»: administrator — «Hamma filial»; boshqalar — «O'z filiali» (+N — qo'shimcha filiallar soni);
filiali yo'q — «Filial biriktirilmagan». Bu `branchIds` dan (navbardagi filial tanlovi shu ro'yxatda,
lib/branchScope.ts). Alohida «doira» sozlamasi (masalan bitta bo'limda hamma filial) tizimda yo'q.

**321. Rolni panelda o'zgartirish — navbardagi filial hovuzida** — taxmin
Rol PATCH /api/hr-employees/:id orqali o'zgaradi (o'sha qoidalar: Administrator'ni faqat admin beradi va
oladi, o'zini va oxirgi faol adminni chiqarib bo'lmaydi). U so'rov navbardagi filial hovuziga kesiladi —
boshqa filial xodimida panel rolni qulflaydi: «Rolni o'zgartirish uchun navbarda xodim filialini tanlang».
«Administrator» varianti ro'yxatda faqat adminga ko'rinadi.

**322. Administrator — rol tanlovi faqat admin uchun, istisno yo'q** — taxmin
Administrator cheklovdan ozod — unga alohida ruxsat yozilmaydi (server 409), panelda ko'k izoh. Admin
bo'lmagan foydalanuvchi administratorning rolini ko'radi, lekin o'zgartira olmaydi («Administratorni faqat
admin o'zgartiradi»).

**323. «Tarix» manbalari** — taxmin
Tarix = `accessNotes` (bo'lim qo'shildi/cheklandi/qaytarildi, istisno olib tashlandi, rol almashdi) +
`users` hujjati (hisob yaratilgan, taklif yuborilgan — muddatidan 72 soat orqaga hisoblanadi, faollashtirilgan).
Amallar jurnali ishlatilmadi: proxy so'rov natijasini (muvaffaqiyatli bo'ldimi) yozmaydi. Rol yozuvi panel
orqali almashtirilganda qoladi; xodim kartasidan almashtirilgani tarixda ko'rinmaydi. Oxirgi 20 ta.

**324. SMS matni — vaqtinchalik parol emas, faollashtirish havolasi va kod** — QAROR KERAK
Rasmdagi SMS: «…login: telefon raqamingiz · vaqtinchalik parol: …». Tizimda SMS — Eskiz'da moderatsiyadan
o'tgan shablon: «CRM-<markaz> tizimida hisobingizni faollashtirish uchun havola: …/activate?t=… yoki tasdiqlash
kodi: ……» (lib/invite.ts → activationMessage). Eskiz tasdiqlanmagan matnni yubormaydi (400). Oynadagi namuna —
serverdagi HAQIQIY matn, token va kod o'rnida «…» va «••••••». Vaqtinchalik parol kerakmi? Kerak bo'lsa —
yangi shablon Eskiz moderatsiyasidan o'tishi va parol oqimi (xeshlash, birinchi kirishda almashtirish) qurilishi kerak.

**325. «Birinchi kirishda parolni almashtirish majburiy»** — taxmin
Tizimda vaqtinchalik parol yo'q: xodim havola yoki kod orqali parolni O'ZI o'rnatadi. Ya'ni shart doim
bajariladi — oynada qulfli belgilangan qator «Parolni xodim o'zi o'rnatadi (havola yoki kod orqali)».

**326. «3 kun amal qiladi»** — taxmin
Taklif muddati 72 soat (lib/invite.ts → INVITE_TTL_MS) — rasmdagi «3 kun» bilan bir xil. Muddati o'tgan taklif
«Havola eskirgan» (qizil) bo'lib chiqadi va «Yuborilgan, kirmagan» kartasida sanaladi; «Qayta yuborish» yangi
havola va kod yuboradi. SMS'dagi 6 xonali kod esa 10 daqiqa amal qiladi — havoladan kirish 3 kun.

**327. Login hisoblari — faqat administratorga** — taxmin
Ro'yxatda telefonlar bor, yuborish (POST /api/temp-staff/invite) esa avvaldan faqat admin. Rollar bo'limi ochiq,
lekin admin bo'lmagan xodimga tab ko'rinmaydi; to'g'ridan so'ralsa — 403 «Bu bo'lim faqat admin uchun».

**328. Bir martada 25 tagacha** — taxmin
Server bir so'rovda 25 xodimga yuboradi (MAX_BATCH, SMS pul turadi; Vercel'da funksiya 60 s). «Hammasini
tanlash (44)» bosilsa oyna 25 talik bo'laklarga bo'lib KETMA-KET yuboradi; bitta bo'lak rad etilsa qolgani
yuborilmaydi va sababi ko'rsatiladi. Soatiga 5 tadan ko'p kod so'ralmaydi (bitta raqamga) — qayta-qayta yuborilsa
server rad etadi.

**329. «Kirishga admin tasdig'i kerak» — oynada qo'shimcha belgi** — ochiq
Rasmda yo'q. Bu mavjud ikki bosqichli tasdiq (users.adminApproval, /vaqtinchalik dagi tugmacha): parol qo'ygach
ham admin ✓ bosguncha kira olmaydi. Sukut — tanlanganlarning hammasida avval yoqiq bo'lsa yoqiq, aks holda o'chiq
(qayta yuborishda jimgina o'chib qolmasin). Kerak emasmi — olib tashlaymizmi?

**330. Holatlar va tanlov** — taxmin
Login yo'q (`users` yozuvi yo'q) · Yuborilgan (taklif, muddati ichida) · Havola eskirgan · Login bor (faol) ·
Bloklangan. Faol va bloklangan hisobga yuborilmaydi (taklif blokni jimgina olib tashlardi) — katakcha va tugma yo'q.
Telefoni yo'q xodim tanlansa oynada ogohlantirish chiqadi va unga yuborilmaydi. Hisob xodimga hrEmployeeId, bo'lmasa
telefon bo'yicha bog'lanadi (lib/staffAccounts.ts — jadvaldagi «N xodim» bilan bir xil).

**331. Ro'yxat — barcha filiallar, faqat faol xodimlar** — taxmin
Rasmdagi «Akademiya 3 Uychida hammaning logini bor — ro'yxatda boshqa filiallar xodimlari» izohi qo'yilmadi:
ro'yxat navbardagi filialga kesilmaydi (login — markaz darajasidagi narsa), «Filial» filtri bilan toraytiriladi.
Arxivdagi xodimlar ko'rinmaydi. Sahifada 50 qator (V2Pagination: 50/100/200).

### 26-qism — Hisobotlar: moliya va oylik (13.11.2026)

Kirim va chiqim (Toifalar / Kassalar), To'lov turlari, Oylik va avans, Bonus va jarimalar — 332–366. Yangi
API: /api/reports/cashbox-month, /api/reports/payment-methods, /api/reports/payroll, /api/reports/bonus-penalty.

**332. Kassa egasi ostidagi «bugun ishga kelmadi»** — ochiq
Rasm 37 da (Akademiya 3 Uychi) kassa egasining bugungi davomati bor. Tizimda davomat bor (Face ID «Ishga keldim»),
lekin kassa hisobotini davomatga bog'lash yana bir manba. Qo'yilmadi: qatorda faqat «ism · vazifa» va «… yo'lda».
Kerakmi?

**333. Kassa egasining vazifasi («Direktor»)** — taxmin
Bazada kassa egalarining hammasi `turi: moderator`, shuning uchun «Direktor» emas, «Moderator» chiqadi. Xodimga
Rollar'da qo'lda rol berilgan bo'lsa (`centerRoleId`) — o'sha rol nomi, aks holda lavozim yorlig'i.

**334. Kassalar tabini kim ko'radi** — taxmin
Moliya → Kassalar bilan bir xil: admin — hamma kassa, xodim — faqat o'ziga biriktirilgani (izoh: «Sizga faqat
o'zingizga biriktirilgan kassa ko'rinadi»). «Kirim chiqim» ruxsati bor xodim hamma kassa qoldig'ini ko'rsinmi?

**335. «Ko'chirish faqat bosh kassaga» izohi** — taxmin
Tizimda bunday cheklov yo'q (283 ga qarang): istalgan kassadan istalganiga va kassa ichida turdan turga ko'chiriladi.
Izoh umumiy: «Ko'chirish — kassalar va to'lov turlari orasida o'tgan pul…»; bosh kassaga o'tgan summa alohida aytiladi.

**336. «Har bir kassa faqat o'zi qabul qiladigan turlarda yuritiladi»** — taxmin
Kassada «qabul qiladigan turlar» ro'yxati yo'q — jumla olib tashlandi. Ochiladigan qatorda faqat oyda harakati yoki
qoldig'i bor turlar chiqadi.

**337. Toifa nomlari rasmdagidek emas** — taxmin
Rasmda «Oylik va avans» bitta qator, bazada «Oylik» va «Avans» alohida; nomlar ham uzun («Reklama va marketing (SMM,
target, flayer)»). Toifa = Moliya → Tranzaksiya turidagi nom, birlashtirilmaydi; tartib — jami bo'yicha kamayib.

**338. Bitta toifa ikkala guruhda** — taxmin
Kirim turidagi MANFIY oddiy yozuv (yoki chiqimdagi musbat) Moliya analitikasida ishorasiga qarab sanaladi. Jamilar
analitikaga teng qolishi uchun shunday toifa ikkala guruhda ham chiqadi. Bugun bazada bunday holat yo'q.

**339. Sentabr: kassa jurnali va `transactions` 300 000 ga farq qiladi** — ochiq
Sentabrda kassa jurnalida (`transaction_entries`) kirim +300 000 va chiqim −300 000 ortiq juftlik bor,
`transactions` da (analitika, Toifalar) yo'q. Shu oyda Kassalar va Toifalar tabidagi kirim/chiqim farq qiladi;
oktabr–noyabrda farq 0. Manbalar aralashtirilmadi. Juftlikni topib tekshiraymi?

**340. «Eng yaxshi oy» — tugamagan oy kirmaydi** — taxmin
Oraliqda boshqa harakatli oy bo'lsa, joriy (yarim) oy «eng yaxshi oy» bo'lmaydi.

**341. «Kassa bu turni qabul qiladi» — qayerdan** — ochiq
Bunday sozlama yo'q: to'lov oynasi har kassaga hamma faol turlarni beradi. Kassa turni «qabul qiladi», agar oxirgi
90 kunda shu kassaga shu turda tushum bo'lsa (Sozlamalar → Kassalar bilan bir manba) yoki tanlangan oylarda musbat
tushum bo'lsa. Ikkalasi yo'q — «–»; qabul qilib tushum yo'q — «0». Haqiqiy sozlama kerakmi?

**342. Ishlatilmagan faol turlarga karta chiqmaydi** — ochiq
Bazada 8 faol tur; Ilova Click, Korporativ karta, Yagona QR, Hisob raqam'da tushum ham, 90 kunlik ishlatilish ham
yo'q. Karta faqat tushumi yoki ishlatilishi bor turga; qolganlari izohda: «Ishlatilmagan turlar ko'rsatilmadi: …».

**343. «p.p.» o'zgarishi rangsiz** — taxmin
Ulush siljishi o'z-o'zidan yaxshi ham, yomon ham emas — kulrang matn va strelka (↗ / ↘ / —). Oraliqda bitta oy
bo'lsa o'zgarish yo'q.

**344. Kassa mas'uli uchun yangi API** — taxmin
`GET /api/reports/payment-methods` — kassalar (nom, filial, bosh kassa, arxiv, mas'ul) va 90 kunlik ishlatilish,
PUL YO'Q. Ruxsat — hisobot ruxsati (/finance-cashflow). /api/cashboxes?names=1 da mas'ul yo'q, to'liq ro'yxat esa
xodimga faqat o'z kassasini beradi.

**345. Bosh kassa qatori — hammasi «–»** — ochiq
Haqiqiy bazada bosh kassaga to'lov tushmaydi (u ko'chirma qabul qiladi); Terminal va Inkassa rasmdagidek Rahbar
kassasida emas, Chortoq 1 va 2 kassalarida. Qator ko'rsatiladi («Bosh kassa» belgisi bilan). Tushumsiz kassani
yashiraymi?

**346. Kartalar va «Kassalar bo'yicha» — oraliqning oxirgi oyi** — taxmin
Davom etayotgan oy — «1–12-oktabr», o'tgan — «Sentabr 2026»; yulduzcha va «hali tugamagan» faqat joriy oyda.
«Oylar bo'yicha» jadvalida «Jami» qatori yo'q (rasmdagidek), Excel/PDF'da bor.

**347. Sukut oralig'idagi bo'sh oylar** — ochiq
Sukut — oxirgi 6 oy. Moliya yozuvlari 01.09.2026 dan, shuning uchun iyun–avgust bo'sh. Oraliqni ma'lumot bor
birinchi oydan boshlaymi?

**348. Oylik: joriy oy hisobotda yo'q** — ochiq
Oy tanlagichning oxirgisi — oxirgi YOPILGAN oy (bugun oktabr); sarlavha ostida «joriy oy — Moliya → Oylik
chiqarish» havolasi. Joriy oy ham kerak bo'lsa — «hali yopilmagan» belgisi bilan qo'shiladi.

**349. Oylik avgust 2026 dan boshlanadi — iyul ko'rinmaydi** — taxmin
Tizimdan oldingi oyda okladli xodimga oklad o'z-o'zidan «hisoblanib» qoladi (iyulda 23 xodimga 3 000 000 — yolg'on
raqam). «Iyul – sentabr» tanlansa iyul tushadi, izoh chiqadi.

**350. «Jami oylik» — bonus/jarimasiz** — ochiq
Rasm formulasi: qolgan = jami oylik − avans − to'langan + o'tgan oydan + bonus − jarima, ya'ni «Jami oylik» = oklad
+ ulush. Oylik chiqarish sahifasidagi «Jami oylik» esa bonus va jarimani ham qo'shadi — shunday oyda ikkala raqam
farq qiladi (jadval ostida izoh). Sahifa bilan bir xil qilaymi?

**351. Soliq ustuni** — taxmin
Rasmda soliq yo'q, bazada bor (sentabr va oktabrda 2 598 000). «Soliq» ustuni faqat shu oyda soliq bo'lsa chiqadi
(qizil «−»), formula izohiga «− soliq» qo'shiladi.

**352. «Kirim va chiqim» bilan «bir xil» — aslida farq qiladi** — QAROR KERAK
Izohdagi raqam haqiqiy: teng bo'lsa rasmdagi matn, bo'lmasa ikkala raqam va sababi. Bazada: sentabr — avans +
to'langan 290 312 288, «Kirim va chiqim»da 271 634 787; oktabr — 270 830 350 va 293 027 835. Sabablar:
(a) «Kirim va chiqim» berilgan SANA bo'yicha, oylik QAYSI OY hisobiga bo'yicha sanaydi (04.11 dan avans/oylik doim
joriy oyga — noyabrdan farq yo'qoladi); (b) xodimlar ro'yxatida YO'Q ismga yozilgan avans/oylik: sentabrda
3 000 000, oktabrda 1 935 484. (b) dagi yozuvlarni topib, xodimga bog'laymizmi?

**353. Bitta filialda «Kirim va chiqim» bilan solishtirilmaydi** — taxmin
«Kirim va chiqim» filialni KASSA bo'yicha, oylik — xodimning OYLIK filiali bo'yicha oladi (2-bino xodimlariga
sentabrda 71,8 mln berilgan, 2-bino kassalaridan 23,5 mln chiqqan). Filial tanlansa izohda faqat «Avans + to'langan
= X so'm — shu xodimlarga».

**354. Oylik: filial filtri bino bo'yicha** — taxmin
Oylik chiqarish kabi 1- va 2-bino alohida, jadval ham bino bo'yicha guruhlanadi (boshqa hisobotlarda 1+2 bitta).

**355. «Qolgan oylik» — qatorda ishorali, jamida kassadan chiqadigani** — taxmin
Xodim qatorida ishorali (manfiy — xodim qarzi, qizil); filial, «Jami» va kartada — kassadan chiqadigan musbat
yig'indi va «xodim qarzi: …». Qator ostida «→ oktabrga o'tdi».

**356. Bir necha oyda «Qolgan oylik» — oxirgi oy** — taxmin
Qoldiq keyingi oyga o'tadi, oylar qo'shilsa bitta pul ikki marta sanaladi. Shu ko'rsatkichda «Oxirgi oyda».

**357. «To'langan» kartasidagi sana** — taxmin
Shu oy hisobiga berilgan OXIRGI oylik yozuvining sanasi (sentabr uchun — 31-oktabr, qo'shimcha chiqarish).

**358. Oylik: xodim yorlig'i** — taxmin
«Oklad + 30% · tushum 2 240 000», «Foiz 50% · tushum …», «Oklad · 4 500 000», arxivdagi — «· arxivda»,
sozlanmagan — «Sozlanmagan», raqamlari «—».

**359. «Hisoblash usuli» faqat bitta oyda** — taxmin
Rasm 43/44 da yo'q — bir necha oyda filtr yashiriladi. Usul tanlanganda «Kirim va chiqim» bilan solishtirma chiqmaydi.

**360. Avgust — nol-yopish oyi** — taxmin
Avgust eski tizimda hal qilingan: «Qolgan oylik» 0, «O'tgan oydan» zanjiri sentabrdan (Oylik chiqarishdagi kabi).

**361. Oylik hisoboti ruxsati — «Oylik chiqarish»** — taxmin
Faqat /finance-payroll ruxsati borlar ochadi (API ichida). Filial — o'ziga biriktirilganlar, admin — hammasi.
«Hisobotlar» ruxsatining o'zi yetsinmi?

**362. «Kechikish jarimasi» ustuni — tizimda bunday jarima yo'q** — QAROR KERAK
«Ishga keldim» faqat rahbarga xabar beradi, `penalties` ga yozmaydi. Ustun o'rnida «Boshqa jarima» — Moliya →
Jarima'da qo'lda yozilganlar; izohda «Kechikish uchun jarima tizimda yozilmaydi». Avtomatik kechikish jarimasi
kerakmi (necha daqiqadan, qancha so'm, qaysi lavozimga)? Shunda ustun qaytadi.

**363. Qo'lda yozilgan jarimani kim va qachon bekor qilgani saqlanmaydi** — ochiq
Topshiriq jarimasida sabab, kim, qachon bor. Moliya → Jarima'da bekor qilishda faqat sabab saqlanadi, bonusda bekor
qilish yo'q (faqat o'chirish). Hozircha qo'lda yozilganda faqat sabab. Kim/qachon ham yozilsinmi?

**364. Bonus/jarima: xodim qaysi filialda** — taxmin
Xodim oyligi chiqadigan filial (`payrollBranchId`) ostida — Oylik sahifasi bilan bir xil, ikki marta chiqmaydi.
1- va 2-bino alohida qator, filtrda bitta. Ro'yxatda yo'q ism — «Filiali noma'lum», faqat adminga.

**365. «Kutilmoqda» — qaysi topshiriqlar** — taxmin
«Muddati o'tdi» holatidagi, jarimasi bor, qayta muddati TANLANGAN OYGA tushadigan topshiriqlar. Oylikka ta'siriga
qo'shilmaydi. «Tasdiq kutilmoqda» (ijrochi bajargan) kirmaydi — ularga jarima yozilmaydi.

**366. Bonus/jarima: tartib va ochiq qator** — taxmin
Filiallar raqam, xodimlar ism, yozuvlar vaqt bo'yicha (eski tepada — limitdan oshgani pastda). Sahifa ochilganda
filiallar va birinchi xodim ochiq. «Namuna» belgisi qo'yilmadi.

### 27-qism — Hisobotlar: o'quvchilar va davomat (14.11.2026)

Faol o'quvchilar (Kurs / Guruh / O'qituvchi), Davomat — guruhlar bo'yicha, Davomat — o'qituvchilar bo'yicha —
367–393. Sarlavha rasmdagidek «Davomat — …» (katalogda `heading`), izoh oldida «Davomat ·» takrori yo'q.

**367. O'rin va «2 ta kursda»** — taxmin
O'rin = (o'quvchi, guruh) juftligi: jadvallardagi «O'quvchilar» va «Jami» o'rinlarni, «Faol o'quvchilar» kartasi esa
takrorsiz o'quvchini sanaydi («Kelgan va ketgan» bilan bir xil). Sig'im ham guruh o'rni bo'yicha. «10 nafari 2 ta
kursda» o'rniga «N nafari 2+ guruhda» (ko'zguda 66 nafar: 63 tasi turli kurslarda, 3 tasi bitta kursning ikki guruhida).

**368. To'lagan / Qarzdor / Muddati kelmagan** — QAROR KERAK
Tizimda «oylik to'lov sanasi» yo'q, qarz darslar bo'yicha hisoblanadi (Qarzdorlar hisoboti qoidasi). Qarzdor — hisob
kunida qarz > 0; To'lagan — qarz yo'q va oy oxirigacha darslar ham to'langan; Muddati kelmagan — qolganlari. To'lov
o'quvchiga yoziladi, shuning uchun holat uning shu filialdagi hamma o'rniga bir xil. Rasmdagi «guruhga qo'shilgan kunga
qarab to'lov sanasi» qoidasi kerakmi?

**369. O'qituvchi tabi** — taxmin
Rasm yo'q — Guruh tabi qolipi: filial → o'qituvchilar (avatar, ism, ostida kurslari), ustunlar Guruh tabidagidek. Bir
nechta filialda dars beradigan o'qituvchi har filialda alohida qatorda.

**370. Kurs kategoriyalari bo'sh** — ochiq
Bazada 16 kursning HAMMASIDA kategoriya bo'sh, shuning uchun Kurs tabida bitta «Kategoriyasiz» guruhi chiqadi.
Rasmdagidek bo'lishi uchun kurslarga kategoriya berish kerak (Sozlamalar → O'quv → Kategoriyalar).

**371. Sig'im qayerdan** — QAROR KERAK
Rasm izohida «guruh sig'imi guruhning o'zida yoziladi». Tizimda sig'im xonada (`rooms.capacity`), Bo'sh o'rinlar ham
xonadan oladi — biz ham shundan. Bazada 62 xonadan faqat 10 tasida sig'im bor (hammasi 2-filialda): 85 faol guruhdan
72 tasining sig'imi noma'lum, foiz qolgan 13 guruh bo'yicha. Xonalarga sig'im kiritamizmi yoki guruhga alohida
«sig'im» maydoni qo'shamizmi?

**372. 1 va 2-Chortoq — bitta qator** — taxmin
Rasmlarda «Akademiya 1 Chortoq» va «Akademiya 2 Chortoq» alohida. Tizimda bu hovuz: kassa va oylikdan boshqa hamma
joyda bitta «Akademiya Chortoq». Uchala hisobotda ham bitta qator, filtrda ham bitta. Ikki bino alohida kerakmi?

**373. Oy ustuni (+/−) qatorlar bo'yicha** — taxmin
Har qatorda «Kelgan va ketgan» qoidasi: o'tgan oy oxirida shu qatorda yo'q edi, hozir bor — «+», aksincha «−». Kursdan
kursga o'tgan bola kurslarda +1/−1 beradi, Jamida ketgan hisoblanmaydi — kurs qatorlari yig'indisi Jamidan farq qilishi
mumkin. Jami qatori «Kelgan va ketgan» oyiga teng.

**374. Qarzdorlar kartasi — faqat guruhdagilar** — taxmin
Kartada hisob kunida guruhda o'qiyotgan qarzdorlar. Qarzdorlar hisobotida guruhdan chiqqan, qarzi qolganlar ham bor
(bazada 389 ta, faollar orasida 356 ta) — farq izohda, kartada hisobotga havola.

**375. Rasmdagi raqam xatosi** — ma'lumot
Rasm 49, «3 Uychi → Ona-tili»: To'lagan 1 + Qarzdor 1 = 2, o'quvchi esa 1 ta. Rus tili (15 o'quvchi, 68%) sig'imi ham
guruhlarga butun songa bo'linmaydi.

**376. Narxi noma'lum guruhlar** — ochiq
Uchqo'rg'onda 51 o'rin narxi yoki jadvali kiritilmagan guruhlarda: hisob 0, qarzdor chiqmaydi — to'lov holati
taxminiy (izoh chiqadi). Kurslarga filial narxini kiritish kerak (Oflayn kurslar).

**377. Hisob kuni oralig'i** — taxmin
Sana — a'zolik tarixi boshidan (20.09.2026) bugungacha. O'tgan oy oxiri tarixdan oldin bo'lsa oy ustuni va «1-…da N»
o'rnida «—» va izoh. O'tgan kun uchun sig'im hozirgi xona sig'imidan.

**378. Guruh nomi** — taxmin
Rasmda «Ingliz tili», «IELTS», tizimda guruh nomi kod (MATH, KZINGLIZTILIKIDS). Birinchi qatorda shu nom, ostida
o'qituvchi; nom bo'sh — «Kurs (N-guruh)». Kurs ustunida kurs, ostida daraja. Nom bosilsa guruh sahifasi ochiladi.

**379. Sig'imi qisman ma'lum qator** — taxmin
Sig'imi noma'lum guruh foizga ham, «jami o'rin» va «bo'sh»ga ham kirmaydi; sichqoncha olib borilsa «N ta guruhda sig'im
noma'lum». Hech birida sig'im yo'q — qatorda «—», kartada «xonalarga sig'im kiritilmagan».

**380. «Ketma-ket 2 dars» qoidasi tizimda yo'q** — ochiq
Rasm ro'yxatni «Nazorat qoidalaridagi ketma-ket 2 dars bildirishnomasi bilan bir xil» deydi, lekin bu bildirishnoma
yozilmagan. Ta'rif: o'quvchining SHU GURUHDAGI oxirgi belgilari (tanlangan davrda, eng yangisidan orqaga) ketma-ket
«sababsiz», kamida 2 ta — ro'yxatda; keyingi darsga kelsa chiqadi. «Sababli» zanjirni uzadi, belgilanmagan dars uzmaydi;
faqat guruhning hozirgi a'zolari. Bildirishnoma yozilganda ham shu ta'rif (`trailingUnexcused`). To'g'rimi yoki davr
ichidagi har qanday 2+ zanjir (keyin kelgan bo'lsa ham)?

**381. «Nazorat → Qo'ng'iroqlar» bo'limi yo'q** — ochiq
Rasmdagi izoh («16:42 da qo'ng'iroq — javob bermadi») qo'ng'iroqlar jurnalidan kelishi kerak edi — bunday bo'lim yo'q.
Izoh davomat belgisidagi izohdan (zanjirdagi eng yangisi). Qo'ng'iroq natijasini yozish kerakmi (alohida ish)?

**382. «qarzdor ham» belgisi** — ochiq
Rasmdagi izohlardan biri. Avtomatik qo'yilmadi (qo'lda yozilgan izohga o'xshaydi). Ketma-ket qoldirgan o'quvchi
qarzdor bo'lsa, belgi Qarzdorlar hisobidan avtomatik chiqsinmi?

**383. Ota-ona telefoni** — taxmin
Bazada otasi/onasi raqami deyarli bo'sh. Tartib: otasi, onasi, keyin o'quvchining o'zi (Qarzdorlar hisobotidagidek);
o'zi chiqsa tugma ustida «O'quvchining o'z raqami — ota-ona raqami kiritilmagan». Qo'shimcha raqam ham ota-onaniki
sanalsinmi?

**384. «Davomat nazorati» havolasi** — taxmin
Bunday sahifa yo'q — havola «Nazorat → Davomat qilinmagan guruhlar» ga qo'yildi.

**385. Qatnashish chizig'i rangi** — taxmin
90% va yuqori — asosiy rang, pastrog'i — ogohlantirish rangi. Juda past foiz (masalan, 60% dan kam) uchun qizil kerakmi?

**386. «O'qituvchilar bo'yicha» tugmasi va ruxsat** — taxmin
Davr, filial va kurs so'rov qatorida birga o'tadi. Ikki hisobot ruxsati har xil (o'qituvchilar — «Davomat qilinmagan
guruhlar» yoki «Davomat analitikasi»); faqat analitika ruxsati bor xodim ikkala tomonga o'tadi. Ruxsati yo'q xodimga
tugmani yashiraymi?

**387. «Darslar» = belgilangan + belgilanmagan** — taxmin
Belgilangan — davomati bor kun (jadvaldan tashqari kun ham), belgilanmagan — jadval bo'yicha bo'lishi kerak, belgisi
yo'q dars. «68 / 70» va «2 belgilanmagan» doim mos. Jadvali tanilmagan guruhda «3 / —» va «jadval yo'q».

**388. «Jurnal yozilgan» (mavzu va uy vazifasi) — tizimda yo'q** — QAROR KERAK
Dars mavzusi ham, uy vazifasi ham yozilmaydi (Guruh → «Dars jurnali» — faqat davomat va tangalar). Kartochka va ustun
o'rnida «Guruhlarida davomat» («Guruhlar bo'yicha» bilan bir xil hisob). Dars jurnaliga «mavzu» va «uy vazifasi»
maydonlarini qo'shamizmi (alohida ish — keyin ustun qaytadi)?

**389. Davomat muddati — 30 emas, 10 daqiqa** — QAROR KERAK
Rasmda «tugagach 30 daqiqa ichida». Tizimda «davomat qilinmagan» xabari dars tugagach 10 daqiqada ketadi (sozlamada
o'zgarmaydi) — hisobot ham 10 ni oladi, raqam sahifada ko'rinadi. 30 kerak bo'lsa — Nazorat qoidalarida «necha daqiqa»
sozlamasi, xabar ham shunga o'tadi (269 bilan bitta savol).

**390. «Vaqtida» / «Kechikib» qanday aniqlanadi** — taxmin
Darsning BIRINCHI belgisi qo'yilgan payt (davomat tarixi, 20.09.2026 dan): muddatgacha — vaqtida, keyin — kechikib,
belgi yo'q — belgilanmagan. Kim qo'ygani hisobga olinmaydi: admin keyin belgilasa ham «kechikib». Tarixdan oldingi
darslar — «vaqti noma'lum».

**391. O'qituvchi — guruhning hozirgi ustozi** — taxmin
Oy o'rtasida ustoz almashsa, oldingi darslar ham yangisiga yoziladi («Guruhlar bo'yicha» bilan bir xil). Davomatni kim
belgilagani bo'yicha ajratish kerakmi?

**392. Bugungi hali tugamagan darslar** — ochiq
«O'qituvchilar bo'yicha»da bugungi, muddati kelmagan belgisiz dars «Belgilanmagan»ga tushmaydi (izohda yoziladi).
«Guruhlar bo'yicha» (va Nazorat analitikasi) ularni hozircha «Belgilanmagan»da sanaydi — kun davomida ikki sahifadagi
«Darslar» shu songa farq qiladi. «Guruhlar bo'yicha»ni ham shunday qilaymi? (taklif — ha)

**393. Rasmdagi izohlar** — taxmin
«Nazorat → Davomat nazoratidagi «O'qituvchilar bo'yicha»» va «O'quv bo'limi → Dars jurnali» — bunday sahifalar yo'q.
Izohlar haqiqiyga almashtirildi (Sozlamalar → Nazorat qoidalari; «Guruhlar bo'yicha» bilan bir xil hisob; mavzu va uy
vazifasi yozilmaydi).

### 28-qism — O'quvchi kabineti (Telegram Mini App /oquvchi) (15.11.2026)

Rasmlar 55–58: Asosiy va To'lovlar (yorug' + qorong'i). Darslar, Natijalar, Tanga tablarining rasmi yo'q — shu
ikki rasm tilida qurildi. Eski kabinet o'zgarmagan, menyudagi «Eski ko'rinish» bilan ochiladi.

**394. To'lov muddati — tizimda yo'q** — QAROR KERAK
Rasmda «muddati 5-oktabr», «har oy 5-sanasigacha», «muddat 2- va 5-noyabr». Guruh ham, filial ham to'lov kunini
saqlamaydi — muddatlar chizilmadi, o'rniga qarz qaysi oy(lar)dan ekani yoziladi («oktabr», «sentabr–oktabr»).
Guruhga (yoki filialga) «to'lov kuni» maydonini qo'shamizmi?

**395. To'lovda guruh yozilmaydi** — QAROR KERAK
Kassada to'lov qaysi guruh uchun ekani saqlanmaydi (faqat «qaysi oy uchun»). To'lov tarixidagi «Guruh» ustuni olib
tashlandi. «Oylar bo'yicha» jadvalida pul guruhlarga hisob bilan taqsimlanadi: oyga yozilgan to'lov shu oyning
guruhlarini (guruh raqami tartibida) yopadi, ortgani eng eski yopilmagan oyga o'tadi. Jami qarz har doim to'g'ri, lekin
qaysi guruh to'langani — taxmin. Kassir to'lov olayotganda guruhni ham tanlasinmi?

**396. Qarz = «Qarzdorlar» hisobi bilan bir xil, shuning uchun 279 994** — QAROR KERAK
Kabinetdagi qarz xodimlar «Qarzdorlar» hisobotidagi raqamga aynan teng (dev bazada 878 o'quvchidan 878 tasi mos):
o'tgan darslar × bitta dars narxi − to'langan. Dars narxi butun so'mga yaxlitlanadi, shu sabab oylik 280 000 bo'lgan
guruh katagida «279 994» (21 538 × 13 dars), «Keyingi oy» kartasida 579 991 (sarlavhada oylik 580 000) chiqadi.
Ota-onaga g'alati ko'rinadi. Ikki yo'l: (a) shunday qolsin — raqam kassadagi bilan bir xil; (b) to'liq o'tgan oy uchun
oylik narx yozilsin — xodim hisoboti ham shunga o'tadi (bitta qoida). Qaysi biri?

**397. «Namuna», qo'ng'iroqcha, «Taklif qilish» kartasi** — taxmin
Chizilmadi: o'quvchi uchun bildirishnomalar ro'yxati ham, referal (do'stni taklif qilish, sovg'a) hisobi ham tizimda
yo'q. Kerak bo'lsa — alohida ish.

**398. Yangi ko'rinish sukut bo'yicha** — taxmin
Hamma o'quvchi yangi kabinetni ko'radi. Ism menyusida: rol, ota-onada farzandlar ro'yxati (faqat ko'rish — almashtirish
botdagi «Boshqa profil» tugmasida), «Mening ma'lumotlarim» (eski Profil va Manzil tablari o'rnida), Mavzu
(Yorug'/Qorong'i; tanlanmasa — Telegram mavzusi), «Eski ko'rinish» (shu qurilmada eslab qolinadi; eski kabinet tepasida
«Yangi ko'rinishga o'tish»). Yangi kabinet hisobi xato bersa eski kabinet ochiladi. Telefonda tablar pastki panelda.

**399. Ota-ona ochganda** — taxmin
«Salom, Diyora!» o'rniga sarlavhada farzand ismi, ostida «Farzandingiz kabineti · …». To'g'rimi?

**400. Davomat chizig'i rangi** — taxmin
90% va yuqori — yashil, 75–89% — sariq (rasmdagi 80%), 75% dan past — qizil. 385 bilan bir xil qilish kerakmi?

**401. «Bu hafta» va belgisiz darslar** — taxmin
Hafta — bugungi kun turgan Dushanba–Yakshanba (yakshanba kuni deyarli hammasi o'tgan darslar). O'tgan, lekin davomati
qo'yilmagan dars — «Belgilanmagan» (kulrang), davom etayotgani — «Hozir». Rasmda bunday holatlar yo'q.

**402. Chek ota-onada** — taxmin
Telegram ichida «Chop etish» ko'p telefonda ishlamaydi — asosiy tugma «Rasm sifatida saqlash» (chek rasmga chiziladi,
telefonda ulashish oynasi ochiladi; yangi paket qo'shilmadi). Sarlavha «TO'LOV CHEKI» (qaytarilgan pul — «QAYTARISH
CHEKI»), bekor qilingan to'lov cheki «BEKOR QILINGAN» belgisi bilan. Ichki qatorlar (Tranzaksiya, Ustoz, Izoh) yo'q,
«Qaysi oy uchun» bor. Chekdagi filial — o'quvchining filiali (to'lov boshqa filial kassasiga qilingan bo'lsa ham).
Telegram'ning fayl yuklash usuli (alohida server manzili kerak) qilinmadi — kerakmi?

**403. Ro'yxat chegaralari** — taxmin
To'lov tarixi — oxirgi 200 ta (ko'p bo'lsa «yana N ta» izohi). «Oylar bo'yicha» — 6 ustun (4 o'tgan oy, joriy, kelgusi);
undan oldingi qarz jadval ostida bitta qatorda. Darslar haftasi — o'tgan oyning 1-kunidan bugun + 21 kungacha;
eskiroq oylar «Davomat» kartasida oy tanlab ko'riladi.

**404. Kelgusi oyga oldindan to'langan pul** — ochiq
Oldindan to'langan pul «Oldindan to'langan» bo'lib ko'rinadi, kelgusi oy katagi esa «kelgusi oy» bo'lib qoladi
(«to'langan» belgisi yo'q). Kelgusi oy katagida «to'langan» ham ko'rsataymi?

**405. Chekka holatlar (pul)** — taxmin
Arxivlangan guruh «Guruhlarim»da yo'q (qarzi bo'lsa «Oylar bo'yicha»da qatori bor). Sanasi kelajakdagi to'lov tarixda
bor, qarzga kirmaydi (Qarzdorlar hisobotidagidek). Ikki filialda o'qiydigan o'quvchida kabinet jamini ko'rsatadi,
hisobot esa har filialni alohida. Qaytarim to'lovlardan katta bo'lsa, ortig'i «jadvaldagi oylardan oldingi qarz»ga
yoziladi.

**406. Tanga tabi** — ochiq
Tepada qisqa xulosa (balans, shu oyda, eng yaxshi o'rin, istak), ostida mavjud o'yin bo'limi — u o'z salomlashuvi va
balansini ham chizadi (balans ikki marta ko'rinadi) va eski uslubda. O'yin bo'limini v2 ga ko'chirish — alohida qism.
«Eng yaxshi o'rin» joriy oyda tangasi bor guruhlardan olinadi (hamma 0 da bo'lsa ko'rsatilmaydi).

**407. Hafta kunlari qisqartmasi** — taxmin
Rasmda «Chor / Pa / Ya», tizimdagi umumiy qisqartma «Cho / Pay / Yak» — butun sayt bilan bir xil bo'lishi uchun
umumiysi qoldirildi.

**408. Natijalar sinalmagan** — ochiq
Sarhisob natijalari bazada bo'sh (03.11 tozalangan) — «Natijalar» tabi va «So'nggi natija» kartasi namunaviy
ma'lumotda tekshirildi. Birinchi sarhisob kiritilgach haqiqiy ma'lumotda ko'rib chiqiladi.

**409. Filiallarda manzil va telefon** — ochiq (ma'lumot)
To'lov joyi qatori Sozlamalar → Filiallar'dagi manzil va telefondan olinadi; hozir filiallarda faqat joylashuv bor,
telefon bo'sh (qator telefonsiz chiqadi). Shuningdek guruh #162 tugash sanasi boshlanish sanasiga teng (02.09.2026) —
4 o'quvchining hisobi 0; sanani tuzatish kerak.

### 30-qism — O'quvchilar bo'limi: Yangi, Aktiv, Arxiv, Obunasi tugaydiganlar, Ota-ona, Manzillar (16.11.2026)

Olti sahifa yorug' va qorong'i rasmlari bo'yicha. Hammasi bitta yig'ma javobdan (`GET /api/students/lists`) — pul qoidasi
Qarzdorlar hisoboti bilan bir xil. Eski ko'rinish — `?classic=1`.

**410. «Yangi o'quvchi» kim?** — taxmin (36-savol bilan)
Bazada «Yangi» holati yo'q. Rasm: «guruhga qo'shilgan, birinchi oy to'lovi hali to'liq emas; birinchi oy to'liq to'langach
avtomatik Aktivga o'tadi». *Taxmin:* holati Aktiv, hozir guruhda o'qiyotgan, birinchi a'zoligi so'nggi 62 kun ichida
boshlangan va to'langani hali guruh(lar)ning bir oylik narxiga yetmagan. Shu shart bajarilmay qolishi bilan o'quvchi o'zi
«Aktiv o'quvchilar»ga o'tadi (holat bazada o'zgartirilmaydi). Eski «Yangi o'quvchilar» (Yangi holatidagi LIDLAR) —
`?classic=1`. «birinchi darsdan / to'g'ridan» — o'quvchiga bog'langan lid kartasida birinchi dars yozilgan-yozilmagani.

**411. To'lov kuni — qayerdan?** — taxmin (394-savol bilan)
Rasmdagi «To'lov kuni · 15-okt», «Obuna tugaydi 14-oktabr» uchun bazada alohida maydon yo'q. *Taxmin:* o'quvchi kartasidagi
«To'lov sanasi» (`paymentDate`) kuni, u bo'lmasa birinchi guruhga qo'shilgan kuni (masalan 17-sentabrda kelgan — har oy
17-si). Joriy oy holati: oy oxirigacha hisob yopilgan — «To'langan»; o'tgan oydan qarz — «Qarzdor · N oy»; faqat joriy
oy ochiq — to'lov kuni kelmagan bo'lsa «To'lov kuni · sana», o'tgan bo'lsa «Qarzdor · oy». Guruhga (yoki filialga) to'lov
kuni maydoni qo'shilsa — o'sha olinadi.

**412. Balans — dars bo'yicha hisob** — QAROR KERAK (396-savol bilan)
Balans = to'langan − bugungacha o'tgan darslar narxi (Qarzdorlar hisobi). Oy boshida to'lagan o'quvchi oy o'rtasida
«+138 459 so'm» haqdor bo'lib ko'rinadi (oyning qolgan darslari hali o'tmagan); rasmda esa to'laganlar «0 so'm». Rasmdagi
mantiq — obuna: to'lagan kuni butun oy hisoblanadi. Qaysi biri? (a) dars bo'yicha qolsin — kassa va hisobot bilan bir
xil; (b) obuna bo'yicha — to'lov kunidan keyingi to'lov kunigacha bitta oylik.

**413. «Keyingi to'lov»** — taxmin
Rasmdagidek: guruh(lar)ning oylik narxi − balansdagi ortiqcha («300 000 − 40 000 balansda»). Ortiqcha — 412-savoldagi dars
bo'yicha hisobdan, shu sabab oy o'rtasida ko'pincha «… balansda» chiqadi. Narx kiritilmagan guruhda — joriy oyni yopish
uchun kerak summa.

**414. Avtomatik SMS eslatma yo'q** — QAROR KERAK
Rasm: «Avtomatik eslatma yoqilgan: obuna tugashidan 3 kun oldin ota-onaga SMS ketadi (18-qismdagi «To'lov eslatmasi»
shabloni)». Tizimda bunday avtomatika yo'q — bor narsa: o'quvchilar botiga ulangan ota-onaga oyning 25-kuni va oxirgi kuni
Telegram eslatmasi (`STUDENT_BOT_PUSH_ENABLED`). Qatorda shu yozildi, SMS — qo'lda (bitta yoki belgilanganlarga birdaniga).
«Eslatma» ustuni — shu oyda o'quvchi yoki ota-ona raqamiga ketgan oxirgi SMS (SMS jurnali); «avtomatik» — tizim yuborgani,
«qo'lda · kim» — xodim. Avtomatik SMS kerakmi (pullik, Eskiz shabloni tasdiqlanishi kerak)?

**415. Ota-ona kabineti** — taxmin
«Kirgan» — o'quvchilar botida shu o'quvchiga ota-ona sifatida bog'langan odam bor (sana — bog'langan kun). «Taklif ketdi /
Taklif · sana» — Ota-ona sahifasidagi «Kabinetga taklif» SMS'i yuborilgan (`pupils.parentInvitedAt`, yangi maydon).
O'quvchi o'zi kirgani hisobga olinmaydi. Taklif matni tahrirlanadi; {link} — botning havolasi (bot sozlanmagan bo'lsa —
bo'sh, oynada ogohlantirish). Eskiz tasdiqlamagan matn yuborilmasligi mumkin — shablon kerak.

**416. Manzil maydonlari** — taxmin
Rasmdagi Mahalla, Mo'ljal, Turi (Doimiy / Ijara) bazada yo'q edi — o'quvchi kartasiga uchta yangi maydon qo'shildi
(`mahalla`, `addressLandmark`, `housing`), «Manzil qo'shish» oynasidan yoziladi. Manzil matni — avvalgi «Uy manzili».
Rasmdagi «Chortoqdan tashqaridan 9» uchun shahar/tuman maydoni yo'q — o'rniga «Mahallasi noma'lum». Mahalla erkin matn
(bor mahallalar tavsiya); ro'yxatini Sozlamalarda yuritish kerakmi? Profil sahifasida bu maydonlar hali ko'rinmaydi.

**417. Arxiv — «oldingi holati», «arxivdan qaytganlar»** — ochiq
Rasmda sabab ostida «oldingi holati: Aktiv / Yangi» va xulosada «2026-yilda arxivdan qaytganlar 3». Holat tarixi bazada
saqlanmaydi (faqat oxirgi holat va sanasi) — ikkalasi chizilmadi, xulosada o'rniga «Jami arxivda». Sabab — erkin matn:
birinchi « — » gacha sabab, qolgani izoh (chiplar shu sabab bo'yicha). Holat tarixini yozishni boshlaymizmi?

**418. «Taklif qilgani» va «… orqali»** — taxmin
Referal kodi hali yo'q (Referallar moduli — keyingi qism). «5 kishi · 3 tasi to'ladi» — lid kartasidagi «Referal bergan
o'quvchi» bo'yicha: shu o'quvchi tavsiya qilgan lidlar va ulardan o'quvchiga aylanib to'lov qilganlari. Yangi o'quvchilardagi
«DIYORA27 orqali» o'rniga tavsiya qilganning ismi.

**419. «Yana filtrlar» va sahifa o'lchami** — taxmin
Rasmlarda Aktiv va Arxivda «Yana filtrlar» bor, ichi ko'rinmaydi — Aktivda o'rniga «O'qituvchi» chip'i, Arxivda Kurs.
Pastki qator — rasmdagidek «10 qator» (10/25/50/100). Sanalar o'zbekcha («14-oktabr») — interfeys ingliz tilida ham.

### 31-qism — Yangi guruh, Barcha vazifalar, Guruh o'quvchilari, Jihozlar, Yangi xodim, Ish jadvallari (16.11.2026)

Olti ekran yorug' va qorong'i rasmlari bo'yicha. Eski ko'rinish — `?classic=1` (oynalar — eski sahifalarda eskicha).
Yo'l-yo'lakay 30-qism xatosi tuzatildi: «Yig'ilmoqda» guruhdagi (yoki guruhsiz) o'quvchining to'lovi O'quvchilar
bo'limi ro'yxatlarida ko'rinmasdi — to'lagan o'quvchi «Yangi» va «0 so'm» chiqardi.

**420. Vazifa topshirildi / tekshirildi — tizimda yo'q** — QAROR KERAK
Rasmda «Topshirdi 4/6», «Tekshirildi», «Tekshirilmagan» tabi, «Muddati o'tib topshirmaganlar» paneli va «Dars jurnalida
yozilgan uy vazifasi shu yerga o'zi tushadi». Bazada vazifa bor (nomi, turi, muddati, maks. ball), lekin o'quvchi uni
topshirgani va ball yozilmaydi; darsdagi «uy vazifasi ✓/✗» (Tanga berish) vazifaga bog'lanmagan. Shu sabab bu ustun va
panellar chizilmadi. Qurilsinmi: o'qituvchi har vazifa uchun o'quvchilarga «topshirdi / ball» qo'yadi (guruh
sahifasida), shu yerda progress, ota-onaga SMS — topshirmaganlarga?

**421. Vazifa turlari** — taxmin
Bazadagi turlar: Vazifa, Test, Imtihon, Loyiha, Manba. Rasmda ikkita — «Uy vazifasi» (= Vazifa) va «Test». Tab «Test va
imtihon» — Test + Imtihon. Yangi vazifa — o'ngdan panel (rasm yo'q).

**422. Jihozlar — yangi maydonlar va kassa** — taxmin
Turi, xona(lar), soni, holat (Ishlayapti / Ta'mirda / Ishlamaydi + izoh, qachondan), olingan sana va qayerdan, mas'ul,
kafolat tugashi, filial — yangi maydonlar (eski 3 maydon — nom, inventar kodi, narx — o'zgarmagan). Eski yozuvlarda
bo'sh: xona «—», soni 1, holat Ishlayapti. Rasmdagi «kassadagi «Xo'jalik va jihozlar» chiqimidan bir bosishda» va «har yili
1-sentabrda inventarizatsiya eslatmasi» yo'q — kerakmi? Yangi sahifa faqat joriy filial jihozlarini ko'rsatadi (filiali
yo'q eski yozuv — 1-filial).

**423. Ish jadvali va kechikish** — QAROR KERAK
Jadval hozircha shablon: xodimga biriktiriladi, lekin kechikish undan EMAS — o'qituvchida birinchi darsiga, boshqalarda
xodim kartasidagi ish vaqtiga qarab o'lchanadi. Yangi xodim panelida jadval tanlansa, uning vaqti xodimning ish vaqti
bo'ladi. Jadval vaqti o'zgarganda biriktirilgan xodimlarning ish vaqti ham o'zgarsinmi (va tanaffus, dam olish kunlari
hisobga olinsinmi)? «Erta ketish» qoidasi ham yo'q — kerakmi?

**424. Guruh — oylik narx va sig'im** — taxmin
Oylik narx guruhda saqlanmaydi — kurs/daraja narxidan (Sozlamalar → Kurslar) ko'rsatiladi, tanlab o'zgartirilmaydi
(rasmdagi «320 000 so'm · 1/2-bosqich» tanlovi o'rniga). Guruhga alohida narx kerakmi? Sig'im — yangi maydon
(`capacity`); kiritilmagan guruhda xona sig'imi olinadi. Holat — yangi guruhda Yig'ilmoqda / Aktiv (tahrirda Muzlatilgan
ham). «Har kuni» o'rniga «Hafta kunlari» (Du–Ju) — mavjud qiymat; dam olish kunisiz «har kuni» kerak bo'lsa «Boshqa
kunlar»dan.

**425. Guruh o'quvchilari — «Guruhga qo'shish» va holat** — taxmin
«Guruhga qo'shish» — oyna: guruh, o'quvchi, qaysi kundan (rasm yo'q). Holat: «Yangi» — O'quvchilar bo'limi qoidasi (410),
qolganlari «Faol». «Davomat · joriy oy» — shu oyda davomat qilingan darslar (o'quvchi qo'shilgandan keyin) va kelgani.
«Qo'shilgandan beri kelmagan» — oxirgi ~6 oy davomati bo'yicha.

**426. Yangi xodim — maydonlar** — taxmin
Rasmdagi maydonlar bilan: jinsi ism oxiridan (…a — ayol) taxmin qilinadi, xodim kartasida tuzatiladi; email, foto,
izoh, daraja/bandlik, maxsus maydonlar — xodim kartasida (eski oyna). Oklad — birinchi tanlangan filialning ish haqi
qatori (Ishga olish oynasidagi kabi). «Guruhni biriktirish» — tanlangan guruhning o'qituvchisi yangi xodimga almashadi
(rasmdagi «To'qnashuv yo'qoladi …» matni o'rniga «O'qituvchi X → Y ga almashadi»). Xodimni tahrirlash — hozircha eski oyna.

**427. «Login berish» o'chiq** — taxmin
Kirish hisobi va SMS yaratilmaydi; xodim «Rollar → Login hisoblari»da «yo'q» holatida, login keyin o'sha yerdan
beriladi (Excel importidagi kabi).

**428. Ish jadvallari — filial va xodimlar** — taxmin
Jadvallar hamma filial uchun umumiy; xodimlar — ko'rinadigan filial(lar) xodimlari (xodim — `branchAssignments[].scheduleId`).
Biriktirilgan xodimi bor jadval o'chirilmaydi (arxivga olinadi). Sidebar'dagi nom «Ish jadvali» — rasmda «Ish jadvallari».

### 29-qism — Sotuv va marketing: Referallar, Sozlamalar → Referal dasturi (17.11.2026)

Tizimda faqat lid kartasidagi «Referal bergan o'quvchi» (va gamifikatsiyadagi «Do'st olib keldi» tangasi) bor edi —
referal dasturi yangidan qurildi (`ref_referrers`, `ref_links`, `ref_gifts`, `ref_requests`).

**467. Referal qachon hisoblanadi** — taxmin
Taklif qilingan o'quvchining TAKLIF SANASIDAN keyingi to'lovlari birinchi guruhining OYLIK narxiga yetgan kun — +1.
Bekor qilingan to'lov hisoblanmaydi. Narx noma'lum guruhda — «narx noma'lum», hisoblanmaydi. Keyin to'lov qaytarilsa
referal o'zi yo'qoladi (har safar qayta hisoblanadi). Boshqa qoida kerakmi (masalan, 2 oy)?

**468. Havola — ochiq so'rovnoma** — taxmin
Shaxsiy havola — `/sorovnoma?ref=KOD`: to'ldirilgan ariza Lidlarga tushadi va taklif qiluvchiga «havola» bo'lib
yoziladi. Rasmdagi `tizimli24.uz/akademiya/r/KOD` qisqa havolasi va Telegram bot `?start=KOD` qilinmadi. Bot orqali
ham kerakmi?

**469. Kodni aytgan / sertifikat — qo'lda** — taxmin
Kod og'zaki aytilsa yoki sertifikat raqami bo'lsa — «Qo'lda biriktirish». Lid formasida «referal kodi» maydoni yo'q
(bor eski «Referal bergan o'quvchi» — o'sha o'quvchi taklif qiluvchi qilib qo'shilganda uning lidlari «Tavsiya» bo'lib
ko'chiriladi). Lid formasiga kod maydoni qo'shaylikmi?

**470. Sovg'a so'rovi — kim yuboradi** — QAROR KERAK
Rasmda taklif qiluvchi sovg'ani o'zi so'raydi (kabinet/bot). Hozir so'rovni faqat xodim yaratadi: panelda «Berish» —
darhol beriladi; tasdiqlash oqimi tayyor. O'quvchi kabinetida «Referallarim» (kod, balans, sovg'a so'rash) qilaylikmi?
Ustoz/ota-ona uchun alohida kirish yo'q.

**471. Referal hisoblanganda SMS** — QAROR KERAK
Rasmda «Referal hisoblanganda SMS» va matn shabloni. SMS pulli — qilinmadi. Yoqamizmi (Eskiz)?

**472. Balans va filial** — taxmin
Balans = hisoblangan − sovg'aga sarflangan (narxicha). Taklif qiluvchi bitta filialga tegishli; uning takliflari
boshqa filialdan bo'lishi mumkin. Taklif qiluvchini tahrirlash/o'chirish hali yo'q.

**473. Gamifikatsiya bilan aloqasi** — taxmin
«Do'st olib keldi» tanga bonusi (o'quvchi hamyoni) alohida — referal dasturi uni o'zgartirmaydi. O'quvchi ikkala
joyda ham mukofot olishi mumkin. Birlashtiramizmi?

### 32-qism — Moliya: Kunlik topshiruv, Moliyaviy reja, Shartnomalar, Integratsiyalar, Oylik chiqarish (16.11.2026)

Qism bo'laklarga bo'lib qilindi: Kunlik topshiruv (16.11), qolganlari — 17.11.2026 (savollar 457–466 shu bo'lim oxirida).

**429. Kassir telefonidagi ko'rinish** — qurildi (17.11.2026)
Rahbar bo'lmagan xodim «Kunlik topshiruv»ni ochsa — o'z kassasi (kassa egasi `cashboxes.moderator` ismi bo'yicha): naqdni
kupyuralar bo'yicha sanaydi, plastikni belgilaydi va «Topshirish» bosadi — rahbar kassasiga oddiy tasdiqli ko'chirma
ketadi (rahbar sahifasida «Tasdiq kutilmoqda»). Sanalgan naqd kassadagidan kam bo'lsa — sanalgani ketadi, farq izohda;
ko'p bo'lsa — yuborilmaydi. Oldingisi tasdiqlanmaguncha yangi topshiruv yo'q.

**430. «Eslatish» — qo'lda** — QAROR KERAK
«Eslatish» kassa egasiga xodimlar botida xabar yuboradi (bot ulanmagan bo'lsa — xato chiqadi). Avtomatik eslatma
(masalan, har kuni 19:00 da topshirmaganlarga) qilinmadi — kerakmi va soat nechada?

**431. Qisman topshirish — qolgan pul kassada qoladi** — taxmin
Rahbar sanagan summa tizimdagidan kam bo'lsa — sanalgani ko'chiriladi, farq izoh bilan tarixda qoladi, qolgan pul
tizimda filial kassasida turaveradi (keyingi kartada ko'rinadi). Sanalgan summa tizimdagidan KO'P bo'lsa — qabul
qilinmaydi (kassada bunday pul yo'q). Kamomad avtomatik jarimaga yozilmaydi — rahbar Moliya → Jarima'dan qo'lda.

**432. Boshqa to'lov turlari** — taxmin
Topshiruvga faqat naqd va plastik kiradi (rasmdagidek). Click/Payme/bank o'tkazmasi kabi turlar filial kassasida qoladi
— oynada «bu topshiruvga kirmaydi» deb yoziladi. Ular ham topshirilishi kerakmi?

**433. Kim ko'radi va «N kun topshirilmagan»** — taxmin
Sahifani admin va rahbar (asosiy) kassa egasi ochadi; ruxsat — «Kassalar» bilan bir qatorda. Kartalar — asosiy bo'lmagan,
arxivlanmagan kassalar. «N kun topshirilmagan» — oxirgi qabuldan beri o'tgan kun (kassada pul bo'lsa); umuman
topshirmagan kassa — «Hali topshirmagan».

**457. Oylik chiqarish — avvaldan bor** — taxmin
Rasmdagi «Oylik chiqarish» va «Oylikni chiqarish» oynasi yangi versiyada avval qurilgan (PayrollV2 + PayoutModalV2) va
rasmga mos — qayta qurilmadi. Rasmdagi yon menyu guruhi «Rahbar paneli» (Umumiy ko'rinish, Rahbar kassasi, Ko'chirmalar,
Tasdiqlar, Oylik chiqarish, Moliyaviy reja) tizimda yo'q — sahifalar Moliya menyusida.

**458. Moliyaviy reja — tushum rejasi qoidasi** — taxmin
Reja = o'quvchilarning shu oy guruh jadvalidagi darslari × bitta dars narxi (Qarzdorlar hisoboti bilan bir xil qoida),
rasmdagi «aktiv o'quvchilar × guruh narxi − chegirmalar» emas. «Muddati o'tgan» — o'quvchilarning bugungi qarzi (shu oy
rejasining to'lanmagan qismigacha); «Kutilmoqda» — qolgani. Eski «Tushum rejasi» — `?classic=1`.

**459. «Kelgusi 7 kun» o'rniga «Eng katta qarzdorlar»** — QAROR KERAK
Rasmda kunlar bo'yicha kutilayotgan to'lovlar va «eslatma SMS to'lov kunidan 3 kun oldin». Tizimda o'quvchining
TO'LOV KUNI yo'q (to'lov — darslar bo'yicha), shuning uchun o'rniga qarzdorlar ro'yxati. To'lov kunini kiritamizmi
(masalan, guruhga qo'shilgan kun yoki oyning N-sanasi)? «12 qarzdorga eslatma yuborish» tugmasi ham shunga bog'liq.

**460. Xarajat rejasi — moddalar** — taxmin
Reja — «Rejalashtirilgan xarajatlar» (Kunlik/Haftalik/Oylik/Yillik oylikka keltiriladi). Sarflandi — shu oy kassadagi
chiqimlar, TRANZAKSIYA TURI NOMI bo'yicha bog'lanadi (nomlar bir xil bo'lsin: «Ijara» ↔ «Ijara»). Rejada yo'q chiqim —
«rejada yo'q». Rasmdagi «Keyingi to'lov» sanasi va «To'lash» tugmasi qilinmadi — xarajatda to'lov kuni maydoni yo'q.

**461. Pul oqimi — prognoz** — taxmin
Haftalar 1–7, 8–14 … (kalendar haftasi emas). Prognoz: Tushum rejasidagi «Kutilmoqda» va Xarajat rejasidagi qolgani
qolgan kunlarga TENG bo'linadi; qarzlar qo'shilmaydi; kassalararo ko'chirmalar kirim-chiqimga kirmaydi.

**462. Foyda va zarar — kassa usuli** — QAROR KERAK
Rasmda «hisoblangan usul» (to'lov qaysi oy uchun bo'lsa — o'sha oyga) va «kassa bilan solishtirish». Tizimda to'lovning
qaysi oy uchunligi saqlanmaydi — hozir kassa usuli (tushgan oyiga). Hisoblangan usul kerak bo'lsa, to'lov oynasida
«qaysi oy uchun» maydoni qo'shilishi kerak. Oylik fondi alohida qator emas — «Oylik»/«Avans» chiqimlari nomi bilan.

**463. Shartnomalar — reyestr, elektron imzo yo'q** — QAROR KERAK
Yangi `student_contracts`: raqam A{filial}-{yil}/{tartib}, imzolovchi, oylik narx, muddat (sukut — 31-may), holat.
Hozir admin tuzadi va «Imzolandi» (qog'ozda) bosadi; uzaytirish, bekor qilish (sabab bilan). Rasmdagi: guruhga
qo'shilganda AVTOMATIK tuzish, ota-onaga SMS imzo havolasi, kabinetda SMS kod bilan imzo, skan biriktirish, PDF — qilinmadi
(SMS pulli va yuridik jihati bor). Qaysilarini qilamiz? Eski «Shartnoma» (to'lov bo'laklari) — `?classic=1`.

**464. Shartnoma — narx o'zgarsa / o'quvchi ketsa** — QAROR KERAK
Rasmda: narx o'zgarsa qo'shimcha kelishuv avtomatik tuziladi; o'quvchi arxivga o'tsa shartnoma o'zi «Bekor qilingan».
Hozir ikkalasi qo'lda (bekor qilish + yangisini tuzish). Avtomatik qilaylikmi?

**465. Integratsiyalar — haqiqiy holat** — taxmin
Kartalar sozlamalardan haqiqiy holatni ko'rsatadi: Payme/Click — API ulanmagan, to'lovlar kassaga qo'lda yoziladi
(shu oydagi soni); eski tizim — Google Sheets sinxronizatsiyasi; Telegram botlar; SMS · Eskiz. Uzum Bank, bank
ko'chirmasi (Excel yuklash) va fiskal chek tizimda YO'Q — «Ulanmagan». «Biriktirilmagan to'lovlar» — mavjud oyna (ismi
bir xil o'quvchilar); rasmdagi «tizim taklifi» (telefon/summa bo'yicha) — o'sha oynada nomzodlar sifatida.

**466. Payme / Click / Uzum ulash** — QAROR KERAK
Onlayn to'lov avtomatik tushishi uchun merchant hisoblari va kalitlar kerak (Payme Business, Click Merchant, Uzum).
Qaysi biri bilan boshlaymiz? Fiskal chek (OFD) — alohida shartnoma talab qiladi.

### 33-qism — Gamifikatsiya: Tanga berish, Reyting, Hamyonlar, Guruhlar musobaqasi, Do'kon, Sozlamalar, Tangalarim (17.11.2026)

13 ta ekran (yorug' va qorong'i). Gamifikatsiya moduli tizimda bor edi (TZ v1.4) — yangi dizayn mavjud server ustiga
qurildi; eski ko'rinish — `?classic=1`. 32-qismning qolgan bo'laklari (Moliyaviy reja, Shartnomalar, Integratsiyalar,
Oylik chiqarish) to'xtatib turildi — keyin davom etadi.

**434. Faollik — bitta qiymat** — taxmin
Rasmdagidek +1…+5 dan BITTASI tanlanadi, qayta bosish — olib tashlaydi. Serverda faollik qo'shiladigan yozuv: kattaroq
qiymat tanlansa farq qo'shiladi, kichigi tanlansa avvalgi yozuv(lar) qaytarilib yangisi yoziladi. Boshqa xodim yozgan
faollikni faqat o'sha xodim yoki direktor o'zgartiradi. Guruh limitidan oshadigan tugma o'chiq.

**435. «Ortga» — 8 soniya** — taxmin
Tanga berish sahifasida pastdagi qora qator 8 soniya turadi va sanaydi (umumiy bildirishnomalar 5 soniya). Uy vazifasi
qaytarilsa avvalgi belgi tiklanadi.

**436. Reyting — endi guruh ichida** — taxmin
Yangi versiyada «Reyting» guruh bo'yicha (rasmdagidek). 11-qismdagi filial bo'yicha umumiy ro'yxat yo'qolmadi —
`?scope=branch` (o'ng ustunda havola). «Ekranga chiqarish» — avvalgi proyektor ko'rinishi.

**437. «O'quvchilar» → «Hamyonlar»** — taxmin
Yon menyuda nom o'zgardi (ikkala versiyada). Paneldagi «Sovg'a berish» — Do'konga o'tadi (sovg'a tanlanadi); istakdagi
«Berish» — shu o'quvchi bilan berish oynasi. Telegram bog'lanishini uzish va havolani qayta yaratish — eski oynada
(`?classic=1` → o'quvchi).

**438. Musobaqa — g'olibga tanga va «kamida N o'quvchi»** — QAROR KERAK
Ikkalasi tizimda yo'q edi — yangi sozlama bo'lib qo'shildi (Sozlamalar → Tanga tizimi): «G'olib guruhning har bir
o'quvchisiga» (sukut **0** — yozilmaydi) va «Qatnashish — kamida» (sukut **1** — cheklovsiz). Ya'ni hozircha avvalgidek
ishlaydi. Rasmdagi 30 tanga va 5 o'quvchini yoqaylikmi? Tanga oy yakunida (1-sanadagi tunda) guruhsiz yozuv bo'lib
tushadi — keyingi oy reytingiga kirmaydi; teng 1-o'rinli guruhlarning hammasiga.

**439. Darajani pasaytirish** — QAROR KERAK
Rasmda «Keyin chegarani oshirsangiz, erishganlar o'z darajasida qoladi — daraja hech qachon pasaymaydi». Hozirgi server
chegara o'zgarganda hamyondagi darajani qayta hisoblaydi — chegara OSHIRILSA ba'zilar pastroq darajada ko'rinadi (nishon
qoladi). Rasmdagidek qilish kerakmi (daraja — erishilgan eng yuqorisi)?

**440. Do'kon — «So'rovlar» saqlandi** — taxmin
Rasmda faqat sovg'alar ko'rinishi; o'quvchi kabinetidan so'rov yuborish (11-qism) ishlab turibdi, shu sabab «So'rovlar»
tabi qoldi, «Sovg'alar» — birinchi va sukut. To'lovga chegirmani berish — eski oyna (kurs tanlanadi). Oyna sarlavhasida
admin ismi yo'q (filial va vaqt bor).

**441. Sovg'a byudjeti — eski sahifada** — taxmin
Sozlamalar → Gamifikatsiya → «Sovg'a byudjeti» eski tabga olib boradi (rasm yo'q).

**442. Kabinet — Tangalarim** — taxmin
Rasmdagi ko'rinish — yangi; «Do'kon — sovg'alar», «+ Istak qo'shish», «hammasi» — avvalgi to'liq ko'rinish (do'kon, tarix,
istak qo'shish), «← Tangalarim» bilan qaytiladi.

**443. Tanga sabablari — «Kim beradi» matni** — taxmin
Tizim sabablarida tizimdagi matn («Avto · Davomat bo'limi», «Ustoz · ✓ tugmasi»), rasmdagi qisqa variant emas. «Darsga
tayyorlanmay keldi» — bazadagi to'liq nomi bilan («(daftar, kitob yo'q)»).

**444. Telefon ko'rinishi (ustoz)** — taxmin
«Tanga berish (ustoz) · Telefon» alohida sahifa emas — o'sha sahifa telefonda kartalarga o'tadi; pastki menyu — mavjud
xodim qobig'i.

### 34-qism — Nazorat: Davomat nazorati, Xodimlar davomati, Ustozlar reytingi, Darsni baholash, Fikr-mulohaza, Support darslari, Xabarlar (17.11.2026)

«Filiallar holati» rasmi eskirgan deb belgilangan (→ Rahbar paneli → Filiallar taqqoslash) — qurilmadi.

**445. Davomat — muddat va tahrir** — taxmin
Davomat dars boshlanganidan **30 daqiqa** ichida belgilanmasa «muddati o'tdi» bo'ladi; admin o'tgan darsni **7 kun**
ichida tahrirlaydi. Ikkalasi rasmdagi matndan olindi — boshqa raqam kerakmi?

**446. Davomat qilmagan ustozga jarima** — QAROR KERAK
«Jarima» tugmasi faqat adminda; sukut summa **20 000 so'm** (oynada o'zgartiriladi), mavjud Jarimalar bo'limiga yoziladi.
Avtomatik jarima YO'Q — faqat qo'lda. Avtomatik bo'lsinmi?

**447. Xodimlar davomati — QR kioski yo'q** — egasi qarori
QR kiosk va turniket tablari qurilmadi: belgilash — bot + joylashuv + Face ID (avvalgidek). Turniket qurilmasi ulansa —
alohida qism.

**448. «Dars kuzatuvi» va «Rahbar kuzatuvi» ustuni** — QAROR KERAK
Rasmda menyuda «Dars kuzatuvi» va reytingda rahbar bahosi ustuni bor — tizimda bunday yozuv yo'q. Qachon qilamiz?

**449. Dars bahosi — muddat va o'rtacha** — taxmin
O'quvchi KELGAN darsini **2 kun** ichida bir marta baholaydi; o'rtachaga kirishi uchun ustozda kamida **3 ta** baho bo'lsin.
Ustoz o'z bahosini ko'radigan sahifa hozircha yo'q.

**450. Fikr-mulohaza — holat va mas'ul** — taxmin
Eski yozuvlarda holat yo'q — «Yangi» deb o'qiladi. Mas'ul — adminlar ro'yxatidan (ixtiyoriy). «O'rtacha hal qilish» —
faqat shikoyatlar bo'yicha, kelgan vaqtdan «Hal qilindi» bosilgan vaqtgacha. Mas'ulga bildirishnoma ketmaydi.

**451. Fikr — o'quvchi kabinetidan / botdan** — QAROR KERAK
Rasmda manba «Telegram bot» bor; hozir fikrni faqat admin yozadi. O'quvchi/ota-ona botdan yozadigan qilaylikmi?

**452. Support darslari — yangi yozuv** — taxmin
Eski «Support analitikasi» (`support_analytics`) hech qayerdan to'ldirilmas edi — bo'sh. Yangi `support_lessons`: dars
ochiladi, o'quvchini HOZIRCHA admin yozadi; joy tugasa navbat, kimdir chiqsa navbatdagi birinchi joyga o'tadi; dars
o'tgach keldi/kelmadi. Eski ro'yxat — `?classic=1`.

**453. Support — kabinetdan yozilish va «so'ragan mavzular»** — QAROR KERAK
Rasmda o'quvchi kabinetda o'zi yoziladi va mavzu so'raydi («O'quvchilar so'ragan mavzular», «Shu mavzuda dars ochish»),
«kelmaganlar keyingi safar navbat oxirida». Bularni keyingi bosqichda qilamizmi?

**454. Xabarlar — barcha filiallar** — taxmin
Xabarlar jurnalida filial yozilmaydi, shuning uchun sahifa doim barcha filiallarni ko'rsatadi («Filial bo'yicha»
chiplari yo'q). Telegram'da «Yetkazildi» — bot xabarni chatga yubora oldi.

**455. Davomat va qarz xabarlari jurnalda yo'q** — QAROR KERAK
Hozir jurnalga to'lov xabari, taklif, parol tiklash va qo'lda SMS yoziladi. Botning «darsga kelmadi» va qarz eslatmalari
yozilmaydi — rasmdagi «Davomat: kelmadi» va «Qarzdorlik eslatmasi» qatorlari shuning uchun kam/yo'q. Yozaylikmi?

**456. Banner tugmalari** — taxmin
«To'lov SMS ini yoqish» va «N kishiga bot havolasini yuborish» qilinmadi: to'lov SMS i kodda to'xtatilgan, ommaviy havola
yuborish yo'q. O'rniga «Yetmaganlarni ko'rish» va «Kanal sozlamalari» (Integratsiyalar). SMS telefonga yetgani — Eskiz
yetkazish hisoboti ulanmaguncha noma'lum.

### 35-qism — Hisobotlar: katalog, Sotuv voronkasi, Ketish sabablari, Samaradorlik, Ustozlar tushumi, Xonalar, Chegirma va istisnolar (17.11.2026)

**474. Katalogdagi har karta ostidagi raqam** — taxmin
Rasmda har hisobot qatori ostida jonli raqam bor («oktabr: +36 444 000 kirim»). Qilinmadi — faqat tepadagi 4 ta
«Tez-tez ochiladi» kartasida (joriy filial). «★ yulduzcha bilan o'zingiz tanlaysiz» ham yo'q — to'rttasi doimiy.

**475. «Telegramga avtomatik»** — QAROR KERAK
Rasmda: har dushanba 09:00 da Qarzdorlar va Filiallar holati PDF'i direktorning Telegramiga. Qilinmadi. Yoqamizmi?

**476. Voronka bosqichlari** — taxmin
«Bog'lanildi» — lid kamida «Bog'lanildi» holatiga o'tgan; «Birinchi darsga keldi» — birinchi dars natijasi «Keldi»
yoki guruhga qo'shilgan; «Birinchi to'lov» — lid o'quvchiga aylanib, kamida bitta kirim. Rad etilgan lid o'zi
to'xtagan bosqichda «yopildi». «Reklama natijasi» havolasi yo'q (bunday sahifa yo'q).

**477. Ketish sababi qayerdan** — taxmin
Guruhdan chiqarishda sabab yozilmaydi — o'quvchi ARXIVGA o'tganda yozilgan sabab olinadi (« — » dan keyini — izoh).
Arxivga o'tmay boshqa guruhda davom etayotgan — «Boshqa guruhda davom etyapti». «Keyingi qadam» (qo'ng'iroq,
kechirish so'ralgan) yo'q — faqat «Qaytdi». Guruhdan chiqarish oynasida sabab majburiy bo'lsinmi?

**478. «Bitirdi» va «Muzlatildi»** — taxmin
Bitirdi — guruh tugagan/arxivlangan kuni chiqqan; muzlatildi — o'quvchi o'sha paytda «Muzlatilgan» holatiga o'tgan.
Ikkalasi saqlab qolishni pasaytirmaydi. Rasmdagi «Dars kuzatuvini rejalashtirish» tugmasi o'rniga «Ustozlar reytingi».

**479. Birinchi javob tezligi** — taxmin
Lid yozilgandan birinchi holat o'zgarishigacha (lid holat tarixidan). Tarixi yo'q eski lidlar — hisobga kirmaydi.
«Kechki lid» — 18:00 dan keyin yozilgan. Rasmdagi «kechki lidga darhol SMS» — taklif, qilinmadi.

**480. Ustozlar tushumi** — taxmin
Tushum — to'lovda ustoz ko'rsatilgan kirimlar (kassa filiali bo'yicha); ustozi yo'q to'lovlar — «Bog'lanmagan».
Oylik — «Oylik va avans» hisobotidagi «Jami oylik» (ism bo'yicha bog'lanadi). Rasmdagi «Guruhga bog'lash» tugmasi
o'rniga — Tranzaksiyalar sahifasiga havola.

**481. Xonalar — ish vaqti va haftasi** — taxmin
08:00–22:00, hafta 6 kun (Du–Sh), toq kunlar Du/Ch/Ju, juft — Se/Pa/Sh. «Hafta kunlari» guruhlari ikkala ko'rinishda.
Oy tanlovi yo'q — joriy jadval. Ish vaqti sozlamada bo'lsinmi?

**482. Imtiyozlar (price_exceptions)** — QAROR KERAK
Yangi yozuv: Chegirma (oyiga foiz yoki summa), Alohida narx, Kechirilgan qarz, Dars haqi (darslar × dars narxi).
30% yoki 200 000 so'mdan katta imtiyozni xodim yozsa — direktor tasdig'ini kutadi; admin yozgani darhol kuchga kiradi.
Tasdiqlangan imtiyoz QARZDORLAR hisobida to'langan hisoblanadi (oylik — har oy boshida). Kassaga yozuv tushmaydi.
Chegara va «kim tasdiqlaydi» (hozir faqat admin) to'g'rimi?

**483. Tanga chegirmasi hisobotda** — taxmin
Gamifikatsiyadagi «to'lovga chegirma» shu hisobotda «Chegirma · Tanga evaziga» bo'lib ko'rinadi (faqat o'qish uchun).

**484. Telefon ko'rinishlari** — taxmin
Telefonda sahifalar o'sha — filtrlar ustma-ust, jadvallar suriladi; voronka chiziqlari nom ostiga tushadi,
O'qituvchilar samaradorligi — kartalar ro'yxati. Rasmdagi pastki «Jarayondagi 51 lid» tugmasi yo'q.

**485. Savdo plani — «yangi o'quvchi»** — taxmin
Bajarilish — admin lidi (`moderator`) o'quvchiga aylanib, BIRINCHI to'lovi shu oyga tushgani (lid qaysi oyda yozilgani
muhim emas). Konversiya — shu oy yozilgan lidlardan to'lov qilganlar. «Orqada» — kutilgan joydan 15% dan ko'p kam.
Reja joriy filial uchun saqlanadi. Eski «Savdo plani» (bitta son, oysiz) — eski versiyada qoldi.

**486. Rasmdagi «Reja bonusi»** — QAROR KERAK
Rejani bajargan adminga bonus (Taklif kartasi) qilinmadi — oylik hisobiga ulanishi kerak. Kerakmi, qancha?

**487. Kampaniya havolasi va manba** — taxmin
Havola ochilganda sanaladi (`campaign_opens`), so'rovnoma `?c=KOD` bilan ochiladi va «Bizni qayerdan bildingiz?»
so'ralmaydi — lidga havolaning manbasi (O'quvchilar oqimidagi manbalardan biri) va kampaniya kodi yoziladi. Havola
manbasi so'rovnoma ro'yxatida bo'lmasa — savol chiqadi. «Flyer» manbasi ro'yxatda yo'q: qo'shamizmi?

**488. Kampaniya xarajati** — QAROR KERAK
Rasmda «Xarajat · kassadan». Hozir xarajat havolaga qo'lda yoziladi; kassadagi «Reklama» chiqimi bilan bog'lanmagan.
Chiqimga «kampaniya» maydoni qo'shamizmi?

**489. Natijasiz havola** — taxmin
Yaratilganiga 7 kundan oshgan, faol, tanlangan davrda bitta ham o'quvchi bermagan havola.

**490. Yangiliklar — eski ma'lumot** — taxmin
Eski «Yangiliklar» (`news`) birinchi ochilishda yangi ro'yxatga «Hammaga, e'lon qilingan» bo'lib ko'chadi. Eski
«Hikoya» (`stories`) 24 soatlik emas — ko'chirilmadi, eski versiyada turibdi. Botdagi «Yangiliklar» bo'limi hali eski
`news` ni o'qiydi.

**491. Rejalashtirilgan yangilik va Telegram** — taxmin
Alohida taymer (cron) yo'q: vaqti kelgan e'lon kabinetda o'zi chiqadi, Telegramga esa sahifa yoki kabinet keyingi
ochilganda yuboriladi (har biri bir marta). Aniq vaqtda ketishi uchun server taymeri kerak — qo'shamizmi?

**492. «Ko'rdi» qanday sanaladi** — taxmin
Kabinetda yangilik ko'ringanda (Asosiy sahifa ochilganda) o'quvchi uchun bir marta; o'zi va ota-onasi — bitta
o'quvchi. Jami — auditoriyadagi faol o'quvchilar. Botdagi xabarni o'qigani sanalmaydi (Telegram buni bermaydi).

**493. Avtomatik xabarlar — qaysilari ishlaydi** — taxmin
Botda haqiqatda 4 ta: To'lov qabul qilindi, Davomat belgilandi (rasmdagi «Dars qoldirildi» — hozir HAR belgida
ketadi), To'lov eslatmasi (25-kun va oy oxiri), Guruhga qo'shildi. Birinchi dars eslatmasi, Tug'ilgan kun tabrigi,
Sarhisob natijasi — «ulanmagan» (yuboruvchi yozilmagan). Qaysi biri birinchi kerak? «Dars eslatmalari» tabi
(darsdan oldin eslatma) ham yo'q.

**494. SMS zaxira** — QAROR KERAK
«Bot ulanmagan bo'lsa SMS» — qilinmadi: to'lov SMS i 10.09.2026 dagi qaror bilan to'xtatilgan, har shablon Eskiz'da
oldindan tasdiqlanishi kerak, pul turadi. Yoqamizmi, qaysi hodisalarga?

**495. Davomat xabari faqat «kelmadi»da?** — QAROR KERAK
Hozir keldi/kechikdi ham yuboriladi. Rasm faqat «kelmadi»ni ko'rsatadi. Faqat kelmaganda yuboramizmi?

**496. Kurs sahifasi — kitoblar va dastur** — taxmin
Kitob kursga va darajaga biriktiriladi (`course_books`); «N o'quvchida» — shu darajadagi guruhlar o'quvchilari (kitob
sotuvi kassada hisoblanmaydi). Rasmdagi «Dastur — N mavzu» ustuni yo'q (Kurs dasturi bilan bog'lanmagan); «Narxni
o'zgartirish» eski daraja-narx sahifasini ochadi.

**497. Mavsumiy baholash — chorak va muddat** — taxmin
Choraklar: 1 — sentabr–oktabr, 2 — noyabr–dekabr, 3 — yanvar–mart, 4 — aprel–may (yozda 4-chorak ochiq). Muddat —
oxirgi oyning 25-kuni. Mezonlar kurs bo'yicha (til kurslarida 5 ta, boshqalarida 4 ta sukut bo'yicha), «Mezonlar»
tugmasidan o'zgaradi. Eski «Mavsumiy baholash» (oyiga bitta ball) eski versiyada qoldi.

**498. Yuborilgan baho va ustoz telefoni** — taxmin
Faqat hamma o'quvchisi baholangan guruh yuboriladi; yuborilgandan keyin baho o'zgarmaydi. Ustoz baholashni CRM'ning
o'zidan (telefonda varaq ko'rinishida) qiladi — alohida ustoz ilovasi yo'q. Rasmdagi «3 dan past bo'lsa uchrashuv
taklifi» qilinmadi.

**499. Onlayn kurslar — o'quvchi tomoni** — QAROR KERAK
Kurs tuzilmasi (modul → video darslar, modul testi) va statistika tayyor, lekin o'quvchi kabinetida video pleer va
test hali yo'q — o'quvchi va test ko'rsatkichlari shungacha 0. Test savollarining o'zi (hozir faqat soni) va «60% dan
past — keyingi dars ochilmaydi» qoidasi pleer bilan birga qilinadi. Pullik kurs tushumi — kassadagi «Onlayn kurs»
toifali kirimlar. Navbat qanday?

**500. «Bildirishnomalar» tabi** — taxmin
Mening hisobimdagi to'rtinchi tab (shaxsiy bildirishnomalar) qilinmadi — tizimda xodim o'zi sozlaydigan
bildirishnomalar yo'q (Sozlamalar → Bildirishnomalar — markaz qoidalari, faqat direktor). Kerakmi, nimalar bo'lsin?

**501. Telefon raqamini almashtirish** — QAROR KERAK
Rasmdagi «Almashtirish» (yangi raqamga SMS kod + joriy parol) qilinmadi: raqam — login, hozir faqat direktor
Boshqaruv → Xodimlar orqali o'zgartiradi. Xodim o'zi o'zgartira olsinmi?

**502. Ism-familiya** — taxmin
Profilda Ism + Familiya saqlanganda `fullName` = «Ism Familiya» bo'ladi (xodimlar ro'yxati, chek, jurnal shuni
o'qiydi). Xodim kartasidagi ism (hr_employees) o'zgarmaydi — u Boshqaruvda. Bittaga birlashtiramizmi?

**503. «Avto» mavzu va kirilcha / ruscha** — taxmin
Mavzu: faqat Yorug' / Qorong'i («Avto» — qurilma bo'yicha — hali yo'q). Tillar: O'zbekcha, Ўзбекча, English (ruscha
yo'q — rasmda «Русский»).

**504. «Kirgandan keyin ochiladi» va jadval filtrlari** — taxmin
Sozlama saqlanadi (`users.prefs`), lekin kirish oqimi va jadvallar hali uni o'qimaydi — keyingi qadamda ulanadi.

**505. Ikki bosqichli kirish** — QAROR KERAK
«Tez orada» bo'lib turibdi. Telegram (bepul) orqali kodmi yoki SMS? Kassaga huquqi borlar uchun majburiymi?

**506. Ekran qulfi** — taxmin
Avtomatik qulf har xodimning o'zida (5/15/30/60 daqiqa yoki o'chiq), harakatsizlik barcha ochiq oynalar bo'yicha
sanaladi. 5 marta xato parol — hisobdan chiqariladi. Direktor hamma uchun majburiy qilsinmi?

**507. Qurilmalar va joylashuv** — taxmin
Shahar bo'yicha joylashuv aniqlanmaydi (IP ko'rsatiladi); «30 kun ishlatilmasa o'zi chiqadi» qilinmadi (sessiya o'z
muddati bilan tugaydi).

**508. Bayramlar** — taxmin
Sanasi o'zgarmaydigan davlat bayramlari (1-sentabr, 1-oktabr, 8-dekabr, 1-yanvar, 8-mart, 21-mart, 9-may) har o'quv
yili o'zi qo'shiladi; diniy bayramlar qo'lda, «taxminiy». Dam olish kunida Davomat nazorati darsni kutmaydi. Ota-
onalarga xabar — «Hozir yuborish» tugmasi (bot orqali), avtomatik «bir kun oldin 18:00» yuborish yo'q (taymer).
«Boshqa kunga ko'chiriladi» (dars ko'chirish) qilinmadi.

**509. Ish haftasi** — taxmin
Ish kunlari saqlanadi, lekin guruh jadvallari va xona bandligi hali undan foydalanmaydi; dars vaqti 08:00–22:00
o'zgartirib bo'lmaydi.

**510. Funksiyalar** — QAROR KERAK
Ulangan: Gamifikatsiya, So'rovnoma sahifasi, menyu bo'limlarini yashirish (yangi versiya menyusi va qidiruvida, hamma
uchun; manzil bilan ochilsa sahifa ishlaydi). Rasmdagi boshqa qoidalar (dars narxi oylikdan, kassalar o'tkazmasi
tasdiqi, abonement izohi, o'tgan darslarga davomat, ketma-ket kelmaslik, jurnal bahosi, majburiy maydonlar) — har
biri o'z joyida yoki hali yo'q; qaysi birini shu sahifaga chiqaramiz?

**511. Obuna va tariflar** — QAROR KERAK
Obuna muddati va to'lovlarni Tizimli jamoasi kiritadi (`app_settings` «subscription») — kiritish sahifasi yo'q.
Tarif narxlari (1 oy 1 500 000 … 12 oy 18 000 000, bonus oylar) rasmdan olingan — to'g'rimi? «Muddatni uzaytirish»
faqat so'rov yozadi; hisob-faktura PDF va Click/Payme yo'q. Muddat tugaganda «faqat ko'rish» rejimi qilinmadi.

**512. MohirAI rollari** — taxmin
Rollar: Rahbar (administrator) va «Rollar va huquqlar»dagi rollar (xodim kartasidagi «turi»). Rol bo'yicha ruxsat
va kunlik limit chat va panelda kuchga kiradi; yozuvi yo'q rol — ruxsatli, umumiy limit bilan (eski sozlama
o'zgarmadi). Rasmdagi Menejer / Qabul admin / IT / Xizmat — tizimda alohida rol bo'lib yaratilsa shu ro'yxatga
o'zi tushadi.

**513. Amal turlari** — taxmin
O'chirilgan amal turi (masalan Kirim) uchun MohirAI qoralama tuzmaydi, CRM'da qanday qilishni tushuntiradi.
Rasmdagi «Ota-onaga Telegram xabar» va «Guruhni uzaytirish, arxivlash» amallari tizimda yo'q.

**514. MohirAI oynasining ko'rinishi** — QAROR KERAK (872 da yopildi)
Mavjud MohirAI oynasi (to'liq ekran + suzuvchi oyna, tarix, qoralama va tasdiq, ogohlantirishlar) saqlandi; faqat
«E'tibor talab qiladi» keng ekranda o'ng ustunga o'tdi. Rasmdagi to'liq qayta chizish (yangi sarlavha, javobdagi
jadvallar, «Manba» qatori, «Sahifa bilan bog'langan» yon panel) — katta ish. Qilamizmi yoki hozirgisi yetadimi?

**515. Sahifa bilan bog'langan savol** — QAROR KERAK (879 da yopildi)
Yon panelda «Sahifa: Sotuv voronkasi · filtr» almashtirgichi (javob shu sahifa filtri bilan) — qilinmadi. Kerakmi?

**516. Xodim ilovasi — «Keldim» usullari** — taxmin
Ulangan: Joylashuv yoki Joylashuv + Face ID (mavjud sozlama), filial radiusi, ishdan ketishni belgilash. «Faqat QR
kiosk» usuli yo'q — kiosk doim zaxira. «Yuz mos kelmasa — admin tasdiqlaydi» va «Dars tartibi — ustoz ilovasida»
(Keldim → baholash → vazifa → davomat ketma-ketligi) qilinmadi.

**517. O'quvchi ilovasi** — taxmin
Ulangan: balans va qarzni ko'rsatish (o'chirilsa qarz kartasi va To'lovlardagi qarz ko'rsatkichi yashiriladi; to'lov
tarixi va cheklar qoladi), hikoyalar, yangiliklar. Arxivdagilar kirishi, profilni o'zi tahrirlash, support yozilish
limiti (kabinetdan support darsiga yozilish hali yo'q), ilovadan to'lash — «Tez orada».

**518. Telefon ko'rinishlari** — taxmin
«MohirAI (admin) · kirim qoralamasi · telefon» — mavjud oyna telefonda to'liq ekran bo'lib ochiladi (alohida dizayn
qilinmadi). «Ishga keldim · joylashuv + Face ID» — 34-qismda qilingan `/xodim/keldim` ishlatiladi.

**519. Eski «Funksionallik» va «Obuna» tablari** — taxmin
Eski versiyadagi Umumiy sozlamalar → Funksionallik (belgilar saqlanadi, lekin hech qayerda o'qilmaydi) va Obuna
(faqat ko'rsatuv) tablari tegilmadi; yangi versiyada 37-qismdagi Funksiyalar va Obuna sahifalari ishlatiladi.

**520. Oylik va soliq — qoidalar** — taxmin
Sahifa faqat ko'rsatadi: raqamlar Oylik chiqarish bilan bir xil hisobdan, oklad/foiz/soliq xodim kartasida va eski
Soliq / Oylik foizlari tablarida tahrirlanadi. Rasmdagi hisoblash qoidalari almashtirgichlari (foiz chegirmadan
keyingi summadan, kechikkan to'lov ulushi va h.k.) o'rniga «tizim qoidasi» belgisi — qoidalar kodda qat'iy, ularni
o'chirish oylik hisobini o'zgartiradi. Rasmiy oylik (kartaga), to'lash kuni, jarima chegarasi, «O'zgarishlar tarixi» —
qilinmadi (tizimda bunday maydonlar yo'q).

**521. Bonus va KPI — oylikka avtomatik qo'shish** — QAROR KERAK
Sotuv bonusi qoidalari saqlanadi va Savdo plani bo'yicha hisoblab ko'rsatiladi (Sozlamalar paneli va «Bonusim»).
Oylik chiqarishdagi «Bonus» ustuniga AVTOMATIK tushirmadik — pulga ta'sir qiladi. Yoqaylikmi (oy yopilganda
rahbar tasdiqlaydi)? Moliya bo'limi bonusi (qarz undirish, toza topshiruv), «birinchi oyda ketsa — qaytadi» va KPI
ballari hisobi hali yo'q («Tez orada»); KPI ko'rsatkichlari va vaznlari (rasmda: saqlab qolish 40%, davomat 30%...)
kelishilsa qilamiz. «Bonus sabablari» tabi qilinmadi.

**522. Avtomatik chegirmalar** — QAROR KERAK
Aka-uka (ona telefoni bir xil), ikki kurs, oldindan to'lov — foiz va almashtirgich saqlanadi, sahifada nechta
o'quvchiga mos kelishi ko'rsatiladi, lekin to'lov/qarz hisobiga QO'LLANMAYDI. Qo'llaylikmi? «Chegirmalar
qo'shilmaydi — eng kattasi» qoidasi ham shunda kerak bo'ladi. Ulangani: «Admin chegarasi» (foiz va summa) — Chegirma
va istisnolar endi shu qiymatdan kattasini direktor tasdig'iga yuboradi (ilgari 30% / 200 000 qotib turardi).

**523. Hamkorlar va 3-shaxslar** — taxmin
Ro'yxatlar eski tablar bilan umumiy; qo'shish yangi oynadan, tahrirlash/o'chirish eski tabda. Hamkor ulushi o'tgan oy
sof foydasidan (kassa amallari bo'yicha Foyda va zarar) faqat ko'rsatish uchun. 3-shaxslar kassa «Kimga» maydoni va
Xarajat rejasiga bog'lanmagan — rasmdagi «to'langan / keyingisi» ustunlari yo'q. «Qamrov» (filiallar) maydoni yo'q.

**524. Sinxronizatsiya — oqimlarni o'chirish** — taxmin
Oqimlar va Telegram guruhlari server sozlamasida (muhit o'zgaruvchilari) — sahifada faqat holati; rasmdagi oqim
almashtirgichlari qilinmadi. «Oxirgi yozuv» — navbatdan oxirgi yuborilgan vaqt.

**525. Bonusim** — taxmin
Profil menyusida «Bonusim»; xodim faqat o'z bonusini ko'radi, direktor Bonus va KPI panelidan istalgan admin
oynasini ochadi. «Birinchi javob (daqiqa)» ko'rsatkichi yo'q — lidga birinchi javob vaqti saqlanmaydi.

**526. Lavozim va stavkalar** — taxmin
39-qismda sahifasi yo'q edi; 40-qismda qo'shildi (527-savolga qarang).

**527. Sabablar** — taxmin
Uch tur: Ketdi (o'quvchi holati oynasi — endi ro'yxatdan tez tanlash chiplari bor, matnni qo'lda ham yozish mumkin),
Bekor qilindi (eski buyurtma oynasidagi rad etish), Davomat («sababli»). Soni — oxirgi 3 oy. Tur ro'yxati bo'sh
bo'lsa tizim standart ro'yxatni ishlatadi — sahifa uni «Tahrirlash uchun ro'yxatga olish» bilan ko'rsatadi; «Ketdi»
uchun standart yo'q, eng ko'p yozilganlar taklif qilinadi. Rasmdagi sudrab tartiblash qilinmadi.

**528. Lavozim va stavkalar — oklad** — QAROR KERAK
Ro'yxatlar eski «Menejer / O'qituvchilar grading tizimi» bilan bir. Rasmda «Oylik va soliq'da oklad shu jadvaldan
olinadi» deyilgan — tizimda oklad xodim kartasida filial bo'yicha alohida kiritiladi, stavkadan OLINMAYDI. Okladni
lavozim + bandlikdan avtomatik olaylikmi (kartada qo'lda kiritish o'chadi)? Hozircha misol kartasi farqni ko'rsatadi.
«O'zgarishlar tarixi» qilinmadi.

**529. Ommaviy oferta** — taxmin
Bo'limlar eski tab bilan bir hujjatda; tartib sudrash o'rniga yuqoriga/pastga tugmalari, har o'zgarish darhol
saqlanadi. «Tanishdim» tasdig'i o'quvchi kabinetida hali so'ralmaydi (42-qism — kabinet kirishi). «Majburiy bo'lim
matni o'zgarsa hamma qayta tasdiqlaydi» (Taklif) — qilinmadi.

**530. SMS qurilmalar** — taxmin
Ro'yxat eski tab bilan bir. Telefondagi SMS ilovasi bilan ulanish yo'q — barcha SMS Eskiz orqali ketadi; «Aloqa»
(Onlayn/Oflayn) qo'lda belgilanadi. SMS operatorlar: Eskiz — server sozlamasidan (ulangan/sozlanmagan); Devo SMS,
Play mobile — «Tez orada».

**531. Lid sozlamalari — belgi, teg va forma maydonlari** — QAROR KERAK
Yo'nalish va ro'yxatlar — haqiqiy (so'rovnoma va lid kartasi shu sozlamani o'qiydi). Telefon raqami belgilari va
hashtaglar saqlanadi, lekin lid/o'quvchi kartasida hali tanlanmaydi; «Forma maydonlari» saqlanadi, lekin qo'shish
oynalari hali o'qimaydi. Kartaga va formaga ulaymizmi? O'quvchi turlari — O'quv bo'limi → Kategoriya (yagona manba).

**532. «Rad etdi» oynasi** — taxmin
Sabablar — radio qatorlar, «Boshqa sabab» — matn, ixtiyoriy izoh lidning izohlariga yoziladi; tugma «Rad etildi».
Telefonda pastdan chiqadi, kompyuterda markazda.

**533. Qo'shimcha mashg'ulotlar** — taxmin
Ro'yxat eski tab bilan bir (`settings_activities`); faqat nomi. Hozircha hech qayerda ishlatilmaydi — mashg'ulotni
guruh/jadval/o'quvchiga bog'lash keyingi bosqich. Rasmdagi sudrab tartiblash qilinmadi.

**534. Baholash darajalari** — QAROR KERAK
Darajalar (nom, minimal/maksimal foiz, tayyor rang) saqlanadi, 0–100% qamrov va ustma-ust tushish tekshiriladi.
Imtihon sarhisobi va o'quvchi kabinetidagi natijalar hali bu darajani ko'rsatmaydi («Tez orada») — ulaylikmi?
Rasmdagi «Mezonlar · 9» tabi o'rniga Mavsumiy baholash sahifasiga havola (mezonlar o'sha yerda yuritiladi).
O'ngdagi sarhisob — namuna foizlar bilan.

**535. Dars eslatmalari (bot)** — QAROR KERAK
Shablonlar (oldin / davomida / keyin, daqiqa, matn, o'zgaruvchilar, Faol) eski «Bot eslatmalari» bilan bir hujjatda
saqlanadi, lekin YUBORUVCHI YO'Q — botdan xabar ketmaydi. Har guruhning har darsi uchun o'quvchi va ota-onaga
eslatma yuborishni yoqaylikmi (jadval bo'yicha har daqiqa ishlaydigan vazifa kerak)? «O'zimga sinab yuborish» va
oylik statistikasi shu bilan birga qilinadi. Telefon ko'rinishi (bot chati) — muharrirdagi «O'quvchi shunday ko'radi».

**536. Kabinetga SMS kod bilan kirish** — KEYINROQ (egasi, 18.11.2026: «keyinroq qilinadigan ishlar ro'yxatiga
yoz, keyinroq qilaman o'zim»)
Rasmlar «Kabinetga kirish · telefon raqam / SMS kod» (kompyuter va telefon) qilinmadi: kabinet hozircha faqat
Telegram ichida (bot raqamni tasdiqlagan). «Reja» bo'limiga qarang.

**537. Shartnoma imzolash** — hal qilindi (egasi, 18.11.2026: «Faqat ko'rish»)
Kabinetda shartnomalar faqat ko'rinadi (raqam, kurs, narx, muddat, holat); «imzo kutilmoqda» bo'lsa — markazga
kelish/qo'ng'iroq izohi. SMS kod bilan imzolash va PDF qilinmadi.

**538. Kabinet: oferta tasdig'i** — taxmin
Sozlamalar → Ommaviy oferta → «Kabinetga kirishda tasdiq so'ralsin» (sukut o'chiq). Yoqilsa Telegram kabineti
majburiy bo'limlar «Tanishdim» qilinmaguncha ochilmaydi; tasdiq Telegram hisobiga yoziladi (`oferta_accepts`).
Bo'lim matni o'zgarsa qayta so'ralmaydi (Taklif). «Chiqish» tugmasi yo'q — Telegram oynasi yopiladi.

**539. Kabinet: bildirishnomalar, profil, fikr** — taxmin
Bildirishnomalar alohida saqlanmaydi — kabinetdagi ma'lumotdan yig'iladi (oxirgi 14 kun: davomat, to'lov, qarz,
natija, vazifa muddati, yangilik); o'qilgani shu qurilmada. Profil: bildirishnoma almashtirgichlari va «O'zgartirishni
so'rash» yo'q (botda bunday sozlama yo'q). Fikr bildirish → Nazorat → Fikr-mulohaza (manba «Kabinet», kuniga 5 tagacha),
javob — «Hal qilish» izohi; «Rasm biriktirish» qilinmadi. «Minnatdorchilik» — tizimdagi «Maqtov» turi.

**540. Kabinet → Vazifalar: topshirish va baho** — QAROR KERAK
Vazifalar ro'yxati (bajarish kerak / muddati o'tgan) va tafsiloti — guruh topshiriqlaridan. O'quvchining javobi
(rasm/fayl yuklash), «Tekshirilmoqda / Tekshirildi 9/10», «+5 tanga / −5 tanga» va materiallar (PDF, audio, havola)
tizimda yo'q: kabinetdan yuklash uchun o'quvchiga ochiq fayl yuklash yo'li, ustozga tekshirish oynasi kerak.
Qilaylikmi? Hozircha «javob daftarda, darsda tekshiriladi» izohi.

**541. Kabinet → Support darslari** — taxmin
O'quvchi o'zi yoziladi (joy bo'lsa) yoki navbatga turadi, boshlanishidan oldin chiqa oladi (bo'shagan joyga navbatdagi
o'tadi). Ko'rinadi: o'z filiali hovuzidagi, kursi o'z guruhlariga mos (yoki kurssiz) darslar. Cheklov — haftasiga 2 ta
(joy + navbat). Shu vaqtda o'z darsi bo'lsa ogohlantirish. «Yozilib kelmasangiz navbat oxiriga» qoidasi va «Mavzu
so'rash» qilinmadi.

**542. Kabinet → Onlayn kurslar** — QAROR KERAK
Bepul kurslar ochiq: video pleer (yuklab olish tugmasi o'chiq), dars tugasa yoki «Keyingi» bosilsa ko'rilgan deb
yoziladi, «Davom ettirish». Pullik kurs — yopiq: kassada to'langach kim uchun ochilishini belgilash usuli yo'q
(o'quvchiga kurs ochish tugmasi kerakmi?). Modul testlari — savollar tizimda yo'q («Tez orada»), modullar ketma-ket
bloklanmaydi.

**543. Kabinet → Darslar: Jadval va Davomat** — taxmin
«Davomat» endi alohida tab (avval Jadval yonida edi). Hafta to'rining soatlari shu haftadagi darslardan olinadi (birinchi
darsdan 1 soat oldin — oxirgi dars tugashigacha). Kun sarlavhasidagi «Vazifa» — muddati shu kun bo'lgan vazifa. «Oylar
bo'yicha» — oxirgi 5 oy (davomat belgisi bor oylar). «Keyingi dars»dagi vazifa — muddati o'tmagan eng yaqini (guruh nomi
bo'yicha mos kelgani).

**544. Kabinet → Natijalar: Filial o'rtachasi** — taxmin
Sarhisobda «Filial o'rtachasi» = o'quvchi filialida shu oy, shu fan bo'yicha barcha Sarhisob natijalari foizining
o'rtachasi (boshqa bosqichdagi guruhlar ham kiradi). UzBMB'da guruh va filial o'rtachasi — shu testning o'zida (test
filiali bo'yicha); testsiz eski yozuvlarda taqqoslash va o'rin chiqmaydi. Rasmdagi «Guruhda 4-o'rin · 8 kishi» — shu test
guruhida.

**545. Kabinet → Natijalar: «Ustoz baholamoqda»** — taxmin
Joriy chorak bahosi hali yuborilmagan guruhda punktir quti «Ustoz baholamoqda · muddat (chorak oxirgi oyining
25-kuni)». Rasmdagi mezonlar ro'yxati («5 mezon: gapirish, …») ko'rsatilmaydi — kurs mezonlari kabinetga berilmaydi.

**546. Kabinet → Ota-ona: farzand tanlash** — QAROR KERAK
Hisob menyusidagi «Farzandlarim»dan farzand bosilsa faol farzand almashadi (botdagi «Boshqa profil» bilan bir xil —
botda ham o'sha farzand ochiladi). Qarz belgisi faqat ochilgan farzandda ko'rinadi (boshqasiniki uchun to'liq hisob
kerak — sekin); boshqalarida guruh va filial. Rasmdagi ota-ona ismi («Rahimov Bahodir · farzand: Diyora») yo'q —
tizimda ota-onaning o'z ismi saqlanmaydi, yuqorida farzand ismi turadi. Ota-ona ismi kerakmi (Telegram ismi bilan)?

**547. Kabinet → Do'kon: ombor soni** — QAROR KERAK
Rasmda «Chortoq 1 omborida 14 ta», «4 kishi kutmoqda». TZ 5.5 bo'yicha o'quvchiga ombor ko'rinmaydi — hozir faqat
«Bor / Tugagan». Soni ko'rsatilsinmi? «Oldin olgansiz» belgisi va chegirmaning «Oyiga 1 marta» qoidasi — matn,
tekshiruvi yo'q (sovg'ani admin beradi, xaridni kabinet qilmaydi).

**548. Kabinet → Taklif qilish** — taxmin
Ma'lumot — Sotuv → Referallar (29-qism). O'quvchi/ota-ona hali taklif qiluvchi bo'lmasa «Kodimni olish» uni qo'shadi
(Sozlamalar → Referal dasturida o'sha tur yoqilgan bo'lsa) — kod ISM+raqam. Havola — ariza sahifasi `/sorovnoma?ref=KOD`
(rasmdagi `/akademiya/r/KOD` manzili yo'q; Telegram botni ochmaydi). Takliflarda ism — birinchi harf bilan. Sovg'a
«So'rash» — so'rov yaratadi, rahbar Referallar → So'rovlarda tasdiqlaydi; bir vaqtda bitta so'rov.

**549. Kabinet → To'lovlar: chek** — ma'lum
Chek oynasi (28-qism, ReceiptDialogV2) rasm bilan bir xil — o'zgartirilmadi. Rasmdagi to'lov tarixidagi «Guruh» ustuni
yo'q: to'lov yozuvi guruhga bog'lanmaydi (qaysi oy uchun — bor).

**550. O'qituvchi → bosh sahifa: kim o'qituvchi** — taxmin
O'qituvchi — `hr_employees.turi = teacher` xodimi, guruhlari — guruh kartasidagi o'qituvchi ismi bo'yicha (gamifikatsiya
qoidasi bilan bir xil). Yangi versiyada uning `/home` sahifasi — o'qituvchi ish stoli; rahbar `/home?teacher=ISM` bilan
istalgan o'qituvchi ko'rinishini ochadi. Chap menyu (rol ruxsatlari) o'zgartirilmadi — «Guruhlarim» va «Tekshirish»ga
bosh sahifadan o'tiladi. Menyuga alohida band kerakmi?

**551. O'qituvchi → Dars oynasi: mavzu va kurs dasturi** — QAROR KERAK
Rasmda «Kurs dasturidan · 17 / 36 o'tilgan» va keyingi mavzu tanlovi bor — tizimda kurs dasturi (darslar ro'yxati) yo'q.
Hozir mavzu erkin matn + oldingi 3 dars mavzusi ko'rinadi (`lesson_topics`). Kurs dasturini Kurs sahifasiga kiritish
kerakmi? «18-dars» — guruhning shu kungacha davomat qo'yilgan kunlari soni + 1.

**552. Dars oynasi: «Yangi vazifadan oldin baholash»** — QAROR KERAK
Rasmdagi rahbar sozlamasi qurildi (`app_settings.teacher_desk.requireCheck`), lekin sukut bo'yicha O'CHIQ va hozircha
sozlamalar sahifasida tugmasi yo'q. Yoqilsinmi va qaysi sahifaga qo'yilsin (Sozlamalar → O'quv bo'limi)?

**553. Vazifa tekshirish: o'quvchining ishi** — QAROR KERAK
Rasmda o'quvchi yuborgan daftar rasmi va izohi bor — o'quvchi kabinetidan ish yuborish hali yo'q (fayl saqlash kerak).
Hozir o'qituvchi daftar yoki darsdagi tekshiruv bo'yicha baholaydi; «Topshirdi 7 / 10», «Vaqtida / kech» ko'rinmaydi.
Ro'yxat — guruh a'zolari (`group_memberships`), darsda yo'qlar (muddat kuni kelmadi/sababli) hisobga olinmaydi.

**554. Vazifa tekshirish: tanga qachon yoziladi** — taxmin
✓ / × tangasi gamifikatsiya qoidasi bo'yicha faqat o'quvchi BUGUN shu guruhda darsda bo'lsa yoziladi. Boshqa kunda
tekshirilsa — keyingi darsda dars oynasi ochilganda (davomatdan keyin) o'zi yoziladi. Ball tangaga ta'sir qilmaydi.

**555. Bosh sahifa: Oyligim** — taxmin
«Jami oylik» = shu oy o'qituvchi orqali tushgan pul (qaytarilgani ayirilgan) × xodim kartasidagi foiz; «Chiqarilgan
avans va oylik» — kassadan chiqqani; qolgani — farq (Moliya → Oylik bilan bir manba, oklad va bonus/jarima kirmaydi).
Xodim kartasi o'qituvchi ismi bilan topilmasa karta chiqmaydi.

**556. O'qituvchi: tez orada** — ma'lum
Vazifaga fayl / havola biriktirish, ota-onaga botdan xabar yozish, o'quvchi kartasidagi «Natijalari» (imtihon sahifasiga
o'tadi, o'quvchi bo'yicha filtrsiz), qorong'i mavzu rasmlari alohida tekshirilmadi.

**557. Qabul admin yoki Moderator — kim qaysi ish stolini ko'radi** — QAROR KERAK
Ikkalasi ham xodim kartasida «moderator» turi. Filial biriktiruvidagi rol nomi «Moderator» bo'lsa — qo'ng'iroq navbati,
qolganlari — qabul admin bosh sahifasi (yangi versiyada). Hozir ko'p xodimda rol tanlanmagan — ular qabul admin
sahifasini ko'radi. Avval moderatorlar bosh sahifada Lidlar ro'yxatiga o'tardi (eski versiyada shunday qoladi).
To'g'rimi yoki alohida «Qabul admin» lavozimi kerakmi?

**558. Qo'ng'iroqlar jurnali** — taxmin
Tizimda qo'ng'iroq yozuvi yo'q edi — yangi `lead_calls` (natija, keyingi qadam, qayta qo'ng'iroq vaqti, izoh). Faqat
navbat panelidan yoziladi; telefondan avtomatik (IP-telefoniya) olinmaydi, davomiyligi («2 daqiqa») yo'q. Lid holati:
yangi lidga «Javob berdi» — «Bog'lanildi»; «Birinchi darsga yozish» — guruh va kun bilan «Birinchi dars»; «Rad etdi»
sababi lid sahifasida tanlanadi.

**559. Navbat qoidalari** — taxmin
Shoshilinch: vaqti o'tgan qayta qo'ng'iroq va 24 soatga 3 soatdan kam qolgan yangi lid. Dars bo'yicha: bugun sababsiz
kelmagan o'quvchi (ota-onasi telefoni) va bugun birinchi darsga kelib, guruhga qo'shilmagan lid. Eslatma: ertangi birinchi
dars, hali eslatilmagan («Javob berdi» — eslatildi belgisi qo'yiladi). Ismsiz lid yozuvlari navbatga tushmaydi.

**560. Qabul admin · javobsiz lid** — taxmin
Javobsiz = holati «Yangi» va hali birorta qo'ng'iroq yozilmagan (oxirgi 14 kun). Eski lidlarda qo'ng'iroq jurnali
yo'qligi sababli ular ham javobsiz ko'rinishi mumkin. «Birinchi javob ≤ 15 daqiqa» — maqsad matni, sozlamasi yo'q.

**561. To'lov qabul qilish va chek** — QAROR KERAK
Rasmda alohida sahifa (qarz holati oylar bo'yicha, jonli chek ko'rinishi, «Chekni ota-onaga Telegram'da yuborish» va
«Chop etish» tugmalari). Hozir bosh sahifadan mavjud «To'lov qabul qilish» oynasi ochiladi (19.10 dizayni) — saqlangach
chek oynasi chiqadi. Alohida sahifa kerakmi yoki oynaga qarz holati va chek ko'rinishini qo'shaymi?

**562. Birinchi darsga yozish (qabul admin)** — ma'lum
Rasmdagi lid sahifasi (bosqichlar, so'rovnoma javoblari, tarix, guruh tanlovi «Daraja mos / pastroq / yuqori», bandlik
10/14) — lid sahifasidagi mavjud «Birinchi darsga yozish» oynasi bilan qilinadi; bosh sahifa tugmasi lid sahifasini ochadi.
Daraja mosligi va o'rin bandligi belgisi hali yo'q.

**563. Moderator · natijalarim: qoidalar** — taxmin
«Yangi lidga 24 soat ichida» — davrda tushgan filial lidlari, birinchi qo'ng'irog'i 24 soat ichida bo'lganlari.
«Birinchi darsdan keyin» va «Darsga kelmaganga» — hozircha qilingan qo'ng'iroqlar soni (kerak bo'lganlar ro'yxati
alohida hisoblanmaydi). Sotuv bonusi va «Oyligim» — mavjud sahifalarda.

**564. Menejer, IT, xizmat xodimi — qanday aniqlanadi** — QAROR KERAK
Xodim kartasida turi faqat «o'qituvchi» yoki «moderator». Ish stoli filial biriktiruvidagi ROL NOMIDAN olinadi:
«Menejer» → menejer, «IT …» → IT mutaxassisi, «Xizmat / farrosh / qorovul» → xizmat xodimi. Hozir bunday rollar
yo'q — Boshqaruv → Rollarda yaratib, xodimga biriktirish kerak. Shunday qilaylikmi yoki xodim kartasiga «lavozim»
maydoni qo'shilsinmi?

**565. Tasdiq kutmoqda: profil so'rovlari** — QAROR KERAK
Rasmda ota-ona kabinetidan «telefon / ism o'zgartirish» so'rovlari bor — kabinetda bunday so'rov yuborish yo'q (42-qismda
kabinet faqat ko'rish). Hozir ro'yxatda: tasdiq kutayotgan topshiriqlar, referal sovg'a so'rovlari va rahbardagi alohida
narx so'rovlari (faqat ko'rish). «Keldim — yuzi mos kelmadi» tasdig'i ham yo'q (Face ID xatosi faqat xabar).

**566. Menejer · tushum va reja** — taxmin
Tushum — shu oy filial kirimlari (to'lovlar); rasmdagi «rejaning 48%» uchun tushum rejasi (Moliyaviy reja) ulanmagan,
faqat to'lovlar soni. Yangi o'quvchi rejasi — Sotuv → Savdo plani bilan bir xil. Davomat — shu oy filial o'quvchilari.

**567. Menejer · E'tibor talab qiladi** — taxmin
Hozir 3 xil: 24 soatdan beri qo'ng'iroq qilinmagan yangi lidlar, 2+ oy qarzdorlar, bugun kelmagan xodimlar. Rasmdagi
«dars kuzatuvi — o'quvchilar bahosi past» (Ustozlar reytingi) hali ulanmagan.

**568. Sozlamalar faqat ko'rish** — taxmin
Menejer yangi versiyada Sozlamalar → Nazorat qoidalarini ko'radi, o'zgartira olmaydi (server ham rad etadi). Rasmdagi
yangi ko'rinish (belgilash muddati, ketma-ket qoldirish, qo'ng'iroq 24 soat, dars kuzatuvi mezonlari) — bu sahifada
hozir faqat avtomatik xabarlar; qolgan qoidalar sozlanmaydi (kod ichida). Boshqa sozlamalar menejerga ochilmadi.

**569. IT · tizim holati** — taxmin
Sinxron — oxirgi `sync_runs`; SMS qurilma — 3 soatdan ko'p aloqasiz bo'lsa «Oflayn»; QR/turniket — bugungi qaydlar;
xodim ilovasi — ulangan qurilmalar; loginlar — 3 kun kirmagan hisoblar. Faqat ko'rish — sozlash rahbarda.

**570. IT / xizmat · qolgan oylik** — taxmin
Oklad (filial biriktiruvlaridagi ish haqi) × o'tgan ish kunlari / oydagi ish kunlari (ish jadvali bo'yicha) − shu oy
chiqarilgan avans va oylik. Bonus, jarima, soliq kirmaydi — aniq hisob Moliya → Oylikda. «Bajardim»dan keyin rasm
qo'shish — Topshiriqlar sahifasida.

**571. Rahbar paneli — kim ko'radi** — taxmin
Rasmdagi «Rahbar» roli = tizimdagi admin (`users.role = admin`). Panel faqat adminga; filial so'ralmasdan ochilishi
(kirgach to'g'ridan-to'g'ri panel) hozircha yo'q — admin kirgach odatdagidek Bosh sahifa ochiladi, panel menyuda
birinchi. Kirganda darhol panel ochilsinmi?

**572. Moliya menyusidan ko'chirish** — QAROR KERAK
Rasmda Oylik chiqarish, Moliyaviy reja, Bonus, Jarima, Moliya analitikasi va Rahbar kassasi Moliya menyusidan
«Rahbar paneli»ga ko'chgan. Hozir ular ikkala joyda: Moliya menyusidan olib tashlansa, ularga ruxsati bor boshqa
rollar (menejer — Hisobotlar orqali) yo'qotadi. Moliya → Kassalarda Rahbar kassasi kartasi hali turibdi. 49-qismda
birga hal qilaylikmi?

**573. Filiallar taqqoslash raqamlari** — taxmin
Tushum va reja — Moliyaviy reja → Tushum (filial bo'yicha); qarzdorlar — aktiv o'quvchilardan; foyda prognozi — oy
boshidan foyda ÷ o'tgan kunlar × oy kunlari (sodda chiziqli); lid → birinchi to'lov — shu oy lidlaridan guruhga
qo'shilganlar; guruh to'liqligi — guruhdagi o'quvchilar ÷ sig'im; ustozlar bahosi — shu oy darsdan keyingi baholar.
«Aktivdan ketganlar» qatori yo'q — o'quvchi arxivga qachon o'tgani saqlanmaydi. Filial ustuni bosilsa kunlik bosh
sahifa ochilishi hali yo'q.

**574. Kassa filialga bog'lanishi** — QAROR KERAK
Kassalarda `branchId` ko'p hollarda yo'q (eski kassalar). Panel kassani filialga o'quvchi filiali yoki kassa egasi
orqali bog'laydi. Sozlamalar → Kassalarda har kassaga filial tanlash majburiy bo'lsinmi?

**575. Almashtirish va kvitansiya** — taxmin
Almashtirish — mavjud «turdan turga ko'chirish» (jami o'zgarmaydi). Sabab (bankka / kartaga / boshqa) va kvitansiya
rasmi hozir saqlanmaydi — mavjud amal izoh va fayl qabul qilmaydi.

**576. Filialga pul berish — «Oldim»** — taxmin
Mavjud kassalararo ko'chirma: Rahbar kassasidan jo'natiladi, filial kassasi egasi Kassalarda ✓ bosguncha «yo'lda»
(pul Rahbar kassasida turadi). Kupyuralar va «Olib boruvchi» tanlash yo'q; maqsad izohga yoziladi.

**577. Dividend davri** — taxmin
Dividend — mavjud «Divident» chiqimi; qaysi oy foydasidan olingani izohga `[YYYY-MM]` bo'lib yoziladi va oynada
«oldin olingan» shu belgidan hisoblanadi. Sarmoya — mavjud «Sarmoya» kirimi.

**578. Avans so'rovi va oylik chegarasi** — QAROR KERAK
Admin so'rov yozadi → Rahbar tasdiqlaydi → admin pulni beradi va «Berdim» bosadi (shunda kassa chiqimi yoziladi).
Rasmda «farq oy oxiridagi oylikdan ushlanadi» — lekin kassa hozir hisoblangan oylikdan ortiq avans chiqimini rad
etadi. Ortig'iga ruxsat beraylikmi (oylik minusga ketadi) yoki «X qilib tasdiqlash» yetarlimi? Bot xabarlari
(Rahbarga yangi so'rov, adminga «tasdiqlandi») hali yuborilmaydi.

**579. Jarimani bekor qilish so'rovi** — QAROR KERAK
Rasmdagi «menejer jarimani bekor qilishni so'raydi» tizimda yo'q (jarimani admin o'zi bekor qiladi). Tasdiqlar
ro'yxatida hozir faqat avans va narx/chegirma. Qo'shaylikmi?

**580. Rahbar telefoni — pastki menyu** — taxmin
Rasmdagi «Panel · Kassa · Tasdiqlar · Filiallar · Menyu» pastki menyusi qilinmadi — telefonda sahifalar odatdagi
yon menyu orqali ochiladi. Ko'chirmani telefonda sanab qabul qilish — o'sha oyna (moslashgan).

**581. Chortoqni ikki filialga ajratish (49-qism, 22-band)** — SIZ QILASIZ
Saytda «Akademiya 1 Chortoq» va «Akademiya 2 Chortoq» hali bitta filial. Bu kod emas, ma'lumot: Boshqaruv →
Filiallar → «Filial qo'shish», so'ng guruh, xodim va kassalarni yangi filialga biriktirish. Kassalarga filial
biriktirish (574) bilan birga qilinsa, Rahbar panelidagi taqqoslash to'g'ri bo'ladi.

**582. Saytdagi 1 so'mlik «test» dividend yozuvlari (23-band)** — SIZ QILASIZ
Endi filial kassasida Dividend/Sarmoya tugmasi yo'q va server rad etadi. 16-oktabrdagi eski «test» yozuvlarni
Moliya → Kirim-chiqimda bekor qilish kerak (men prod bazaga tegmayman).

**583. Nomlar xaritasi (24-band)** — ma'lumot uchun
Yangi versiyada: «Blok testlar» → Imtihon → UzBMB, «Blok test turlari» → Sozlamalar → Imtihon fanlari (menyuda
yashirilgan, havolalar ishlaydi), «Vaqtinchalik tugma» → «Vaqtinchalik bo'lim». Eski versiya menyusi o'zgarmadi.

**584. Moslashning qolgan qismi** — taxmin
Rasmdagi Rahbar telefoni pastki menyusi (12-band) va Rollar jadvalidagi Rahbar qatorlari (13-band) qilinmadi:
Rahbar paneli `adminOnly`, rollarga berilmaydi. Moliya menyusidagi bandlar ikki joyda qoldi (572).

### 50-qism — Moliya: eski sahifalar yangi dizaynda — Kirim chiqim, Moliya hisobotlari, P&L, Pul oqimi, Tranzaksiyalar, Kirim-chiqim toifalari, Rejalashtirilgan xarajatlar, Bonus, Jarima (20.11.2026)

**585. Rasmsiz qurildi** — taxmin
Bu to'qqiz sahifaga dizayn rasmi yo'q edi — tayyor yangi Moliya va Hisobotlar sahifalari uslubida qurildi (qolip,
ranglar, jadval, oynalar o'sha). Eski versiya, ma'lumot va API o'zgarmadi. Rasm kelsa — o'sha sahifa rasmga moslanadi.

**586. Kirim chiqim: ro'yxatda yo'q turdagi pul summaga kirmaydi** — QAROR KERAK
Eski sahifa Kirim/Chiqim yorlig'ida faqat «Tranzaksiya turi» ro'yxatidagi turlarni jamlaydi — o'chirilgan yoki nomi
o'zgargan turdagi pul hech qayerda ko'rinmaydi. Yangi versiyada raqamlar eskisi bilan bir xil, pastda «Faqat
ro'yxatdagi turlar ko'rsatiladi» izohi bor. «Moliya hisobotlari»dagidek «Boshqa (ro'yxatda yo'q)» qatori qo'shilsinmi?

**587. P&L: «Dars bo'yicha daromad» doim 0** — QAROR KERAK
Hisob `O'quvchi to'ladi` kategoriyasini qidiradi, lekin hisobot API'si bunday kategoriya qaytarmaydi — qator har oy 0,
butun tushum «Boshqa daromad»da. Ikkala versiyada shunday (raqamlar o'zgarmasin). Qaysi kategoriyalar «dars bo'yicha
daromad» ekanini aytsangiz — ikkalasida birga tuzatiladi.

**588. Donut diagrammalar → ulush chiziqlari** — taxmin
Yangi tokenlarda kategoriyalar uchun rang palitrasi yo'q — «Moliya hisobotlari» va «Kirim chiqim»dagi donutlar o'rniga
har qatorda nom, summa, foiz va ingichka chiziq. Raqam va foizlar eskisi bilan bir xil.

**589. «Tranzaksiya bo'yicha» paneli alohida chiqmadi** — taxmin
U Kirim/Chiqim taqsimotini takrorlardi; yangi versiyada Kirim va Chiqim panellarida «Tranzaksiya turi | To'lov usuli»
almashtirgichi bor — ma'lumot yo'qolmadi.

**590. Kunma-kun grafik: «Grafik | Jadval»** — taxmin
Maydon (area) grafigi olib tashlandi: ustunli grafik (kirim va chiqim yonma-yon) va shu kunlar jadvali (Kirim, Chiqim,
Farq, Jami).

**591. Taqsimot katta summadan kichigiga** — taxmin
Eskisida ro'yxat tartibida edi; yangisida eng kattasi tepada. Excel/CSV tartibi eskisicha.

**592. O'zgarish belgisi ranglari** — taxmin
Kirim va Qoldiq o'sishi yashil, Chiqim o'sishi qizil (Moliya analitikasidagidek); foiz bitta kasr bilan, oldingi davr 0
bo'lsa — eski qoida.

**593. Hisob — eski sahifadan aynan nusxa** — taxmin
Eski komponentlarga tegmaslik uchun hisob funksiyalari `components/v2/finance/finReportsCalc.ts` ga ko'chirildi (ichida
«eskisi bilan birga o'zgartiring» izohi). Eski versiya o'chirilganda yagona manba bo'ladi.

**594. P&L: kelgusi oylar «—»** — taxmin
Hali boshlanmagan oylar 0 o'rniga xira «—»; joriy oy ostida «hozircha». Jami — eskisicha barcha oylar yig'indisi.

**595. P&L: «Foyda ulushi» va «Eng yaxshi oy»** — taxmin
Mavjud raqamlardan hisoblanadi (yangi ma'lumot emas). Qatorlar tartibi eksportdagidek.

**596. Filtr o'zgarganda** — taxmin
Kirim chiqim, P&L va Pul oqimida eski raqamlar xiralashib turadi, yangisi kelgach almashadi; Moliya hisobotlarida —
skelet. Yuklash xatosida qizil xabar va «Qayta urinish», filtrlar joyida qoladi.

**597. Sarlavha «Pul oqimi»** — taxmin
Eski sahifada «Pul oqimi hisoboti» edi — yangisida menyu nomi bilan bir xil. Investitsion va Moliyaviy faoliyat — «—»
(tizimda bunday belgi yo'q, eskisicha).

**598. Sof foyda rangi** — taxmin
Eskisida manfiy rang o'zbekcha matnga qarab tanlanardi (inglizchada adashardi); yangisida raqam ishorasiga qarab.

**599. Tranzaksiyalar: eski sahifa sana filtrini bir kun oldinga suradi** — QAROR KERAK
Eski /finance-transactions sanani `toISOString()` bilan yuboradi — Toshkentda (UTC+5) tanlangan oraliqdan BIR KUN
OLDINGI kunlar ketadi, ro'yxat va «Umumiy soni» boshqa kunni ko'rsatadi. Yangi versiya mahalliy sanani yuboradi
(Kassalardagidek). Eski sahifani ham tuzatamizmi? (Topshiriq bo'yicha eskisiga tegilmadi.)

**600. Tranzaksiyalar: «Turi» yozuvlari** — taxmin
«Kirim (payIn)» o'rniga «Kirim / Chiqim / Ko'chirish» (Kassalardagidek); serverga o'sha qiymat ketadi.

**601. Tranzaksiyalar: 15 ustun → 11** — taxmin
Hech biri tushmadi, yonmalari birlashdi: Summa + To'lov turi, Tranzaksiya turi + nomi, Guruh + Dars sanasi, Sabab +
Izoh. Faqat ko'rish jurnali. Eski «guruhsiz o'quvchilar» banneri (u yerda o'chiq) ko'chirilmadi.

**602. Kirim-chiqim toifalari: qo'shish va tahrirlash — oynada** — taxmin
Sozlamalar ramkasi ichida. Alohida /finance-tx-types/add va /[id]/edit sahifalari o'rniga oyna (so'rov va tekshiruv
o'sha); ikki eski yo'l o'zgarmadi — havola bilan kirilsa eski forma ochiladi.

**603. Kirim-chiqim toifalari: «Mijoz» va miqdor chegarasi ustunlari** — taxmin
Eski ro'yxatda faqat nom va kategoriya bor edi; turda saqlangan «Mijoz» belgilari va min/max ham ko'rsatildi (0 —
chegarasiz).

**604. Rejalashtirilgan xarajatlar: yangi yozuvda «Holati» bo'sh** — ochiq
Eskisicha sukut bo'sh (so'rov o'zgarmasin). Moliyaviy reja bo'sh holatni «Faol» deb hisoblaydi, lekin «Faol N» uni
sanamaydi. Sukutni «Faol» qilsakmi?

**605. Rejalashtirilgan xarajatlar: tabletkalar** — taxmin
Eski «Umumiy soni» faqat faollarni sanardi — endi «Hammasi / Faol / Nofaol» tabletkalari. Oynada turi tanlanganda
Moliyaviy reja uni oyga qanday keltirishi yoziladi (lib/financialPlan.ts qoidasi).

**606. Bonus: doim bo'sh ustunlar sukutda yashirin** — taxmin
«Sababi», «Holat», «To'lov tranzaksiyasi» bonus formasida to'ldirilmaydi — «Ustunlar» oynasida bor, sukutda o'chiq.

**607. Bonus: CSV BOM'siz** — ochiq
CSV eskisi bilan aynan bir xil — UTF-8 BOM'siz (Excel'da o'zbekcha harflar buzilishi mumkin); Excel fayli to'g'ri.
CSV'ga BOM qo'shamizmi?

**608. Bonus/Jarima: tekshiruv xatolari maydon ostida** — taxmin
Matnlar o'sha («Xodimni tanlang», «Qiymatni to'g'ri kiriting», «Tranzaksiya turini tanlang»), toast o'rniga maydon
ostida qizil.

**609. Bonus/Jarima: o'quvchi tanlovi** — taxmin
Eskisicha ismlar ro'yxati (faqat «O'quvchi» turi tanlanganda yuklanadi); ismdoshlar bitta qator — baribir faqat ism
saqlanadi.

**610. Jarima: holat yozuvlari** — taxmin
Eskisi xom yozardi («cancelled» yoki «—»). Endi: «Amalda» (sariq), «Bekor qilingan» (kulrang, summa ustidan chizilgan).

**611. Jarima: «Amaldagi jarimalar» yig'indisi** — QAROR KERAK
Yangi raqam: joriy filtrdagi bekor qilinmagan jarimalar yig'indisi — xodim va o'quvchi jarimalari ARALASH (Bonusdagi
«Umumiy bonuslar» kabi). Faqat xodim jarimalari (oylikdan ushlanadigani) bo'lsinmi yoki umuman olib tashlansinmi?

**612. Jarima: filtrlar va bekor qilish oynasi** — taxmin
Eskisida filtr yo'q edi — «Hammasi / Amalda / Bekor qilingan» va ism qidiruvi qo'shildi. Bekor qilishda server xato
qaytarsa oyna ochiq qoladi (eskisida yopilardi).

**613. Qarzdor o'quvchilar → yangi «Qarzdorlar» hisoboti** — qilindi
Yangi versiya menyusida «Hisobotlar → Qarzdor o'quvchilar» endi /reports/qarzdorlar ni ochadi (`V2_ITEM_HREFS`): o'sha
/api/reports/debtors va o'sha ruxsat (/reports-unpaid). Eski versiya menyusi o'zgarmadi.

### 51-qism — Hisobotlar: eski sahifalar yangi dizaynda — Kurs narxidan farqli to'lovlar, Bekor qilingan to'lovlar, Davomati bekor qilinganlar, O'quv markazga ishlab berilgan (20.11.2026)

**614. Yangi pul raqamlari: ustun yig'indilari, «Farq» va «Ulushi»** — QAROR KERAK
Eski sahifalarda faqat «Umumiy soni» bor edi. Yangisida ko'rsatkichlar kartasi jadvaldagi ustunlarning yig'indisini
ko'rsatadi: «To'lanmagan darslar soni» va «Jami to'lanmagan summa» (Bekor qilingan to'lovlar), «Miqdori» (Davomati
bekor qilinganlar); farqli to'lovlarda har qatorga «Farq» = O'quvchi narxi − Kurs narxi; /reports-served da «Ulushi» =
o'qituvchi summasi ÷ barcha o'qituvchilar jami (o'qituvchi tanlansa ham butun jamidan). Yangi formula yo'q, faqat
ko'rsatilgan sonlar qo'shilgan/ayirilgan; bazada takror yozuv bo'lsa yig'indi oshib ketadi — qoldirilsinmi yoki faqat
sonlar ko'rsatilsinmi?

**615. Eski kod qayerda turadi** — taxmin
Uchta jadvalli sahifaning eski kodi aynan `components/reports/reportTableLegacy.tsx` ga ko'chdi: page.tsx endi server
komponent, ustunlardagi `render` funksiyalari esa serverdan mijozga o'tolmaydi. `components/reports/` ga bu ishda
faqat ServedReportPage.tsx yaratishga ruxsat bor edi; xohlansa uchala eski komponentni `components/reports/` ga
ko'chirish mumkin (ko'rinish o'zgarmaydi).

**616. Excel va PDF qo'shildi** — taxmin
Eski sahifalarda eksport yo'q edi. Yangilari qo'shni /reports/<slug> hisobotlaridek Excel va PDF beradi — joriy
filtrdagi BARCHA qatorlar (faqat ko'rinayotgan sahifa emas), so'rovsiz, brauzerda.

**617. Sarlavhalar** — taxmin
«Kurs narxidan farqli to'lovlar» (menyuda «…tranzaksiyalari»), «Davomati bekor qilinganlar» (menyuda «…analitikasi»),
«O'quv markazga ishlab berilgan» (eski sahifa sarlavhasi «O'qituvchilar oylik to'lov analitikasi» edi) — qo'shni
hisobotlardagidek qisqa nom; eski versiya matnlari o'zgarmadi.

**618. Yo'ldagi guruh** — taxmin
Farqli va bekor qilingan to'lovlar — «Moliya»; davomati bekor qilinganlar — «O'quv sifati» (eski menyudagi «O'quv»);
ishlab berilgan — «Xodimlar va oylik» («Ustozlar tushumi» bilan bir guruh; eski menyuda «O'quv» edi).

**619. Katalog va yangi menyu** — ochiq
To'rttala sahifa /reports katalogida ko'rinmaydi va yangi menyuda eski manzillariga olib boradi (`V2_ITEM_HREFS` va
`lib/reportsCatalog.ts` ga bu ishda tegilmadi). Katalogga havola kerak bo'lsa — `REPORT_LINKS` ga qo'shish mumkin.

**620. Filial yorlig'i** — taxmin
/api/student-reports va served-summary filial bo'yicha kesmaydi, filial tanlovi qo'shilmadi; Excel/PDF sarlavhasida
«Barcha filiallar».

**621. «Ustozlar tushumi →» havolasi** — taxmin
/reports-served filtrlar qatorining o'ngida. /reports-served ruxsati bor xodim «Ustozlar tushumi» ni ham ochadi
(katalogdagi ruxsatlar ro'yxatida bor). Raqamlari boshqa hisob (oylik ulushi bilan) — sahifaga aralashtirilmadi.

**622. Kirimsiz oraliq (/reports-served)** — taxmin
Oraliqda kirim umuman bo'lmasa «o'qituvchi ko'rsatilmagan» ogohlantirishi chiqmaydi (eskisida chiqardi —
chalg'ituvchi), ko'rsatkich ostida «Bu davrda kirim yo'q»; summa baribir «—» — eskisidagidek.

**623. Xato holati** — taxmin
So'rov yiqilsa — xato qatori va «Qayta urinish», ko'rsatkichlar chizilmaydi. Eskisida xato yutilib, bo'sh jadval yoki
«—» qolardi.

**624. O'quvchilar yig'indisi berilmadi** — taxmin
/reports-served ko'rsatkichlarida faqat o'qituvchilar va guruhlar soni; o'quvchilar yig'indisi chiqarilmadi — bir
o'quvchi ikki ustoz guruhida bo'lsa ikki marta sanalardi. Jadvaldagi har ustoz qatoridagi son — eskisidagidek.

**625. Qo'shimcha filtrlar** — taxmin
Qidiruv, Turi segmenti, O'qituvchi / Guruh / Kurs / «Kim bekor qildi?» tanlovlari va «Kim bekor qildi?» qatori — faqat
brauzerda, API'ga yangi parametr yuborilmaydi; variantlar yuklangan ma'lumotning o'zidan.


### 52-qism — Nazorat: eski sahifalar yangi dizaynda — Davomat analitikasi, Davomat qilinmagan guruhlar, Turniket analitikasi, Turniket kirish-chiqish (20.11.2026)

**626. Rasmsiz qurildi** — taxmin
Bu to'rt sahifaga dizayn rasmi yo'q — tayyor 34-qism Nazorat (Davomat nazorati, Xodimlar davomati) va 35-qism
Hisobotlar uslubida qurildi. Eski versiya, API va raqamlar o'zgarmadi; versiya `page.tsx` da serverda tanlanadi
(Moliya 50-qism kabi, `?classic=1` yo'q).

**627. Davomat analitikasi: «Davomat qilinmagan» va «Muzlatilgan» kataklari olib tashlandi** — taxmin
Eskisida ikki katak doim «—» bilan turardi (kunlik son bazada yo'q). Yangisida ular kataklar qatoridan olindi, sababi
izoh kartasida yozilgan va «Davomat qilinmagan guruhlar» sahifasiga tugma bor.

**628. Davomat analitikasi: holat ranglari va nomlari** — taxmin
Eski hex ranglar o'rniga yangi tokenlar — Keldi yashil, Kechikdi sariq, Birinchi dars ko'k, Sababli kulrang, Sababsiz
qizil («Davomat nazorati»dagidek); yorliqlar qisqa («Keldi», «Sababsiz»). CSV fayl eskisi bilan aynan bir xil (o'sha
nom va o'zbekcha ustun nomlari).

**629. Davomat analitikasi: yig'iladigan filtr paneli o'rniga filtr qatori** — taxmin
Chapdagi «Filtr» paneli (yig'ish tugmasi bilan) o'rniga sarlavha ostida bir qator: sana oralig'i, Kurs, Guruh,
O'qituvchi, Holati chiplari + «Tozalash». Guruh filtri eskisidagidek guruh NOMI bo'yicha; ro'yxatda nom yonida kurs ·
daraja izohi.

**630. Davomat analitikasi: ulush foizi va «Grafik | Jadval»** — taxmin
Har holat katagida «N% belgilar» (holat soni ÷ jami belgilar) — yangi hisob emas, ko'rinish. «Jadval» — CSV dagi
sonlarning o'zi (kunlar, besh holat, Jami).

**631. Davomat qilinmagan guruhlar: «Jami summa —»** — QAROR KERAK
Eskisidagidek chiziqcha: guruhda dars narxi maydoni yo'q, yo'qotilgan tushum hisoblanmaydi. Kurs narxi ÷ oydagi
darslar bo'yicha hisoblaymizmi yoki bu ko'rsatkichni ikkala versiyadan olib tashlaymizmi?

**632. Uch joyda «belgilanmagan dars» soni har xil chiqishi mumkin** — QAROR KERAK
Bu sahifa boshlanish sanasi yo'q guruhlarni umuman sanamaydi; «Hisobotlar → Davomat» ularni a'zolik tarixi boshlangan
kundan sanaydi; «Davomat nazorati → Belgilanmagan darslar» o'z API'sidan. Qaysi qoida asosiy bo'lsin — bittasiga
birlashtiramizmi?

**633. Davomat qilinmagan guruhlar: boshlanish sanasi yo'q guruhlar** — taxmin
Eski kulrang izoh o'rniga sariq ogohlantirish; guruh nomlari guruh sahifasiga havola (birinchi 8 tasi + «va yana N
ta»), shunda sanani darhol to'ldirish mumkin.

**634. Davomat qilinmagan guruhlar: qatorda kurs · daraja** — taxmin
Guruh nomi ko'pincha raqam — qatorda sarlavha «kurs · daraja» (fan nuqtasi bilan), ostida nomi va dars vaqti, sana
ostida hafta kuni; sarlavha guruh jurnaliga olib boradi. Hisob o'zgarmagan.

**635. «Davomat nazorati» tugmasi va ruxsat** — ochiq
«Davomat qilinmagan guruhlar» sarlavhasida «Davomat nazorati →» (eslatma va jarima o'sha yerda). Shu sahifaga ruxsati
yo'q xodim bossa — ruxsat yo'q sahifasi. Tugmani ruxsatga qarab yashiraymi?

**636. Turniket analitikasi: ma'lumot manbasi yo'q** — QAROR KERAK
Turniket ulanmagan (SAVOLLAR 447), sahifa hech qanday API o'qimaydi. Yangisida bo'sh holat kartasi, «Turniket
kirish-chiqish analitikasi» va «Xodimlar davomati» havolalari va «qurilma ulanganda ustunlar» ro'yxati. Menyu bandini
yangi versiyada yashiramizmi?

**637. Turniket kirish-chiqish: donut o'rniga bosiladigan holat kataklari** — taxmin
Jami (segmentli chiziq) · Kelgan · Kechikkan · Kelmagan — bosilsa jadval o'sha holatga filtrlanadi («Holati» tanlovi
o'rniga). Sonlar eskisidagidek holat filtridan mustaqil. Eski «Bugungi statistika» sarlavhasi boshqa kun tanlanganda
ham «bugungi» derdi — endi tanlangan davr yoziladi.

**638. Turniket kirish-chiqish: sana, sahifalash, xato holati** — taxmin
Bir necha kunlik oraliqda eskisida qator qaysi kunniki ekani ko'rinmasdi — ism ostida sana; 50/100/200 qatordan
sahifalash; yuklanmasa «Qayta urinish». Ism (xodim bo'lsa) profilga havola.

**639. Turniket kirish-chiqish: chiqish joylashuvi ko'rsatilmaydi** — ochiq
Yozuvda ketgan paytdagi joylashuv (`exitLocation`) ham bor, eskisida faqat kelgan joylashuv chiqadi — yangisida ham
shunday. Ikkalasini ko'rsataymi? Xarita oynasi eskisi bilan bir xil (o'sha vidjet va «Yandex xaritada ochish»).

**640. «Turniket» nomi, lekin yozuvlar botdan** — ochiq
Yozuvlar xodimlar botidagi «Ishga keldim»dan — sahifa tepasida shu haqda izoh qatori qo'yildi. Menyu nomini
o'zgartirish (masalan «Kirish-chiqish jurnali») kerakmi?

### 53-qism — Sotuv: eski sahifalar yangi dizaynda — Marketing, SMS shablonlari, Xabarlar ro'yhati, Shartnoma (20.11.2026)

**641. Rasmsiz qurildi** — taxmin
To'rt sahifaga dizayn rasmi yo'q — 50-qism (Bonus, Rejalashtirilgan xarajatlar) ro'yxat qolipida qurildi: `PageShell`,
`PageHead`, `SummaryLine`, jadval kartada ichidan aylanadi, oynalar `V2Dialog` / `V2Confirm`. Eski komponentlar, API
va yuboriladigan ma'lumot o'zgarmadi; versiya `page.tsx` da serverda tanlanadi.

**642. Marketing va «Kampaniya havolalari» bir ishni qiladi** — QAROR KERAK
/sales-marketing faqat manba kodini saqlaydi (s26 …), bu kodni hech qaysi joy o'qimaydi (`?survey=` o'quvchisi yo'q)
va yangi Lidlar sahifasida «So'rovnoma» filtri ham yo'q (faqat eski Lidlar ro'yxatida bor). 36-qismdagi
/sales-campaigns esa haqiqiy qisqa havola, QR va statistika beradi. Ikkalasi qoladimi, Marketing menyudan
yashiriladimi yoki kodlar kampaniyaga ko'chiriladimi?

**643. Marketing: eski sahifadagi izoh eskirgan** — ochiq
Eski sahifa «ilovada lid qabul qiladigan ommaviy forma yo'q» deydi — endi /sorovnoma bor. Qoidaga ko'ra eskisi
o'zgartirilmadi; yangisida rosti yozildi («ochiq so'rovnoma sahifasi bu kodni o'qimaydi») va «Kampaniya havolalari →»
havolasi qo'yildi. Eski izohni ham tuzatamizmi?

**644. Marketing: «So'rovnoma» so'zi ikki narsani anglatadi** — ochiq
Sozlamalar → «So'rovnoma sahifasi» (24-qism, `SurveySettingsV2`) /api/lead-settings bilan ishlaydi — ochiq /sorovnoma
savollari; bu sahifa esa /api/surveys — lid manbalari kodlari. Ma'lumot umumiy emas, faqat ko'rinish qoliplari olindi.
Tugma va oyna nomlari eskisidek «So'rovnoma qo'shish» qoldi; «Manba qo'shish» deb o'zgartirsak tushunarliroq bo'ladi.

**645. Marketing: havola tugmalari faqat ruxsat bo'lsa** — taxmin
«O'quvchilar oqimi» (eskisida doim ko'rinardi) va yangi «Kampaniya havolalari →» faqat o'sha sahifaga ruxsati bor
xodimga ko'rinadi (`useCanOpen`, Rejalashtirilgan xarajatlardagi kabi). Qo'shilgani: manba yoki kod bo'yicha qidiruv,
«N ta manba · kodsiz N» xulosasi, rasm ochilmasa kulrang belgi.

**646. SMS shablonlari: o'zgaruvchi kursor joyiga qo'yiladi** — taxmin
Eskisida {name} tugmasi matn OXIRIGA qo'shardi; yangisida maydon fokusda bo'lsa kursor joyiga (Avtomatik xabarlardagi
kabi), aks holda oxiriga. Yuboriladigan { title, audience, text } va tekshiruv o'sha; xatolar toast o'rniga maydon
ostida.

**647. SMS shablonlari: {group}, {amount}, {date} hamma oynada to'ldirilmaydi** — ochiq
Lid / o'quvchi SMS oynasi (`components/orders/SmsModal.tsx`) faqat {name} ni almashtiradi; ommaviy SMS — sahifasiga
qarab (obunasi tugaydiganlarda name/amount/date, ota-onada name/link). Qolgani matnda shundayligicha qoladi — oynadagi
«Namuna» ostida shu aytildi. Yuboruvchilar to'rttasini ham to'ldirsinmi?

**648. SMS shablonlari: SMS bo'laklari soni ko'rsatilmadi** — QAROR KERAK
Oynada faqat «N belgi» bor. «N ta SMS» (narxga ta'sir qiladi) uchun Eskiz qoidasi kerak — odatda lotin 160 / kirill 70
belgi, uzun xabarda 153 / 67; shu bilan ko'rsataylikmi?

**649. SMS shablonlari: jadval va tabletkalar** — taxmin
«Turi» tabletkalari (Hammasi, O'quvchi, Ota-ona, Moderator, O'qituvchi — soni bilan) va sarlavha/matn qidiruvi
qo'shildi (brauzerda). Matn 20 belgi o'rniga 2 qatorgacha ko'rinadi; Turi — rangli belgi (O'quvchi `success`, Ota-ona
`info`, Moderator `warning`, O'qituvchi neytral).

**650. en.json: «O'rinbosarlar:» → "Deputies:"** — hal qilindi
Lug'atda xato tarjima (to'g'risi "Placeholders:"); eski sahifa shu kalitni ishlatadi. Yangi oynada boshqa, to'g'ri
tarjimali kalit olindi («O'zgaruvchi qo'shish — bosing»). Birlashtirishda tuzatildi: endi "Placeholders:" (20.11).

**651. Xabarlar ro'yhati: «Avto sms» tabidagi eski izoh noto'g'ri** — ochiq
Eski sahifa «avtomatik SMS umuman yaratilmaydi» deydi, lekin to'lov xabari (bot), xodim taklifi va parol tiklash
`kind: "auto"` bilan yoziladi (lib/smsLog.ts, lib/studentBot/notify.ts). Yangisida bu izoh yo'q; «Guruhlangan sms»
izohi to'g'ri bo'lgani uchun qoldi. Eskisini ham tuzatamizmi?

**652. Xabarlar ro'yhati: qatorda qo'shimcha ma'lumot** — taxmin
O'sha /api/sms-messages javobidan: ism ostida telefon, xabar ostida sababi («To'lov qabul qilindi» · kassa),
«Yuborilmadi» ostida operator xatosi (`providerError`), xulosa qatorida holatlar soni, tablarda son. Filtrlar va
ularning shartlari eskisidek; yangi so'rov yo'q.

**653. Xabarlar ro'yhati: «Qabul qilindi» ma'nosi** — taxmin
Jadval ostida izoh: «Qabul qilindi» — operator yoki bot qabul qildi, telefonga yetgani tekshirilmaydi
(`deliveryStatus` hozircha doim noma'lum); parol/kodli xabar matni jurnalda yashirin. Sarlavhada «Avtomatik xabarlar
→» (ruxsat bo'lsa).

**654. Shartnoma: yaratish va tahrirlash eski dizaynda** — taxmin
/contract/add va /contract/[id]/edit (RichTextEditor + birlashtirish maydonlari paneli) o'zgarmadi — yangi ro'yxat
ularga havola beradi. Muharrirni oynaga ko'chirish katta ish (boy matn muharriri), keyingi qismda alohida qilinishi
mumkin.

**655. Shartnoma: «Ko'rish» oynasi va HTML tozalash** — taxmin
Yangi — faqat ko'rish oynasi: andoza hujjat ko'rinishida, {{ism}} kabi joylar maydon nomi bilan belgilangan. Matn
foydalanuvchi yozgan HTML bo'lgani uchun oynaga qo'yishdan oldin script/iframe, on* atributlar va javascript:
havolalar olib tashlanadi, matn rangi ham (qorong'i temada qora matn o'qilmasin).

**656. Shartnoma: turi nomi** — taxmin
Eskisi «Shartnoma turi» ustunida xom qiymatni («student») ko'rsatadi; yangisida constants/contracts.js dagi nom —
«O'quvchi» belgisi. Qatorga matn boshlanishi va «Maydonlar» (matndagi turli {{token}} soni) qo'shildi.

**657. Shartnoma: Moliya → Shartnomalar bilan bog'lanmagan** — ochiq
`components/v2/finance/ContractsV2.tsx` (/finance-fin-contract) — imzolanadigan o'quvchi shartnomalari (narx, muddat),
bu andozalarni ishlatmaydi; andozalar faqat o'quvchi profilidagi «Shartnoma biriktirish» tabida. «Shartnoma tuzish»
oynasi matnni shu andozalardan olsinmi?

**658. Telefon (375 px)** — taxmin
Sarlavha amallari, filtrlar va tabletkalar o'raladi, qidiruv butun qatorga tushadi; jadvallar o'z qutisida gorizontal
suriladi (sahifada surish yo'q); oynalar pastdan chiqadi, SMS shablonidagi «Turi» segmenti to'rt bo'lakda sig'adi.

### 54-qism — O'quv: eski sahifalar yangi dizaynda — Dars jadvali, Blok test turlari, Blok testlar (20.11.2026)

**659. Rasmsiz qurildi** — taxmin
Uch sahifaga dizayn rasmi yo'q edi. Dars jadvali Xonalar hisoboti va Ish jadvali uslubida, blok test sahifalari esa
Imtihon va Sozlamalar ro'yxatlari uslubida qurildi. Eski versiya, ma'lumot va API o'zgarmadi; rasm kelsa, sahifa unga
moslanadi.

**660. Dars jadvali: hafta dushanbadan** — taxmin
Kun yorliqlari Du…Yak tartibida (eski ro'yxat yakshanbadan boshlanardi). Har yorliqda o'sha kundagi darslar soni,
bugungi kunda nuqta bor. Sahifa eskisidagidek bugungi kun bilan ochiladi.

**661. Ustma-ust darslar endi ko'rinadi** — taxmin
Eskisida bitta xona yoki o'qituvchi ustunida vaqti kesishgan ikkinchi dars jim tushib qolardi. Yangisida ikkalasi
yonma-yon turadi, sariq chiziq va «vaqti kesishadi» izohi bilan; tepadagi qatorda kesishuvlar soni chiqadi.

**662. Soat o'qi qisqa, blok aniq daqiqasida** — taxmin
Eski setka doim 06:00–22:00, 30 daqiqalik katakchalardan iborat edi. Yangisida soat o'qi kunning eng erta va eng kech
darsiga qarab qisqaradi, blok aniq daqiqasida turadi (masalan 09:15), «hozir» chizig'i ham bor.

**663. Telefonda «Ro'yxat» ko'rinishi** — taxmin
640 px dan tor ekranda sukut bo'yicha yangi «Ro'yxat» ko'rinishi ochiladi: darslar boshlanish vaqti bo'yicha
guruhlangan kartalar. «Ustunlar» va «Qatorlar» ham tanlanadi, ular quti ichida aylanadi, sahifa yonga surilmaydi.

**664. To'liq ekran va filtrlar** — taxmin
To'liq ekran endi sahifa ustidagi qatlam (Esc yopadi), eski body klassi emas. Alohida filtr paneli o'rniga O'qituvchi,
Kurs, Xona, Kun turi chip-tanlovlari va «Tozalash» tugmasi bor. CSV fayli eskisi bilan aynan bir xil.

**665. Jadval blokida o'qituvchi havolasi** — taxmin
Blokni bosish eskisidagidek guruh sahifasini ochadi. Eskisida blok ichidagi o'qituvchi ismi alohida havola edi;
yangisida u ustiga olib borilganda chiqadigan kartada (o'qituvchi, xona, vaqt, kunlar, daraja, o'quvchilar, davri).
Kartadagi yorliqlar endi tarjima qilinadi.

**666. Bosh sahifa /home hali eski jadval** — hal qilindi (57-qism, 12.12.2026)
Boshqa bosh sahifasi yo'q va jadvalga huquqi bor foydalanuvchiga /home yangi versiyada ham eski `GroupSchedulePage
showStats` ni ko'rsatadi. Bu ishda home/page.tsx ga tegilmadi; yangi jadvalni u yerga qo'yish keyingi qismga.
*57-qism:* endi yangi versiyada 12 ta ko'rsatkich (HomeKpisV2) + yangi jadval (GroupScheduleV2) — 740-savol.

**667. Blok testlar va UzBMB ustma-ust (583)** — QAROR KERAK
Yangi menyuda bu ikki sahifa yashirin: o'rnini Imtihon → UzBMB va Sozlamalar → Imtihon fanlari egallagan (SAVOLLAR
583), lekin havola orqali ochiladi va o'z ma'lumoti (/api/block-test-*) bor. Yangi dizaynda tepasida UzBMB bo'limiga
havolali izoh bilan ochildi. Ikkala tizim qoladimi yoki blok testlar UzBMB ga qo'shilib, bu sahifalar yopiladimi?

**668. «Kurslar» ustuni → «Fanlar»** — taxmin
Blok test turlari jadvalida eski sarlavha «Kurslar» edi, oynada esa «Fanlar» — yangisida ikkalasi ham «Fanlar». Har
fan chip ko'rinishida (savol × ball), ostida jami savol va ball.

**669. Qo'shimcha holat tanlovlari** — taxmin
Turlar sahifasiga «Hammasi / Faol / Nofaol», blok testlarga «Hammasi / Rejalashtirilgan / Bugun / Tugagan» tanlovi
qo'shildi (brauzerda, so'rovsiz). Eskisida faqat qidiruv bor edi.

**670. Excel va CSV eski fayldan** — taxmin
Yangi versiyadagi fayllar eskisi bilan aynan bir xil. Excel qolipi eski `BlockTestTypesPage.tsx` ichidan `excelHtml`
funksiyasiga ajratildi (eskisining natijasi o'zgarmadi), ustunlar ham o'sha `HEADERS`.

**671. Blok test oynasi: vaqt tekshiruvi va sanani tozalash** — taxmin
Boshlanish vaqti chala kiritilsa (masalan «9:»), endi «Vaqtni to'g'ri kiriting» xatosi chiqadi — eskisi uni
shundayligicha saqlardi. Sana yonida tozalash (×) tugmasi bor. Yuboriladigan ma'lumot eskisi bilan bir xil.

**672. Oyna ro'yxatlarni sahifadan oladi** — taxmin
Eski blok test oynasi har ochilganda turlar va xodimlarni qayta so'rardi; yangisi sahifa yuklagan ro'yxatlardan
foydalanadi. Shu sababli oyna ochiqligida boshqa joyda qo'shilgan tur sahifa yangilanmaguncha ko'rinmaydi.

### 55-qism — Sozlamalar va Vaqtinchalik: oxirgi eski sahifalar — Boshqaruv, Ilova sozlamalari, Vaqtinchalik tugma (20.11.2026)

**673. Boshqaruv → «Lavozim va stavkalar»** — taxmin
Eski Sozlamalar → «Boshqaruv» (Menejer va O'qituvchilar grading tizimi) yangi versiyada alohida qurilmadi: o'sha ikki
ro'yxat (degrees-manager, degrees-teacher) 40-qismdagi «Lavozim va stavkalar» sahifasida allaqachon bor. Yangi
versiyada /settings-management o'zi /settings-positions ga yo'naltiradi, menyuda band nomi «Lavozim va stavkalar».
Eski versiya o'zgarmadi.

**674. Ilova sozlamalari → «Ilovalar» sahifalari** — taxmin
Yangi versiyada /settings-app tab bo'yicha yo'naltiradi: «AI yordamchi» → MohirAI, «O'quvchi super ilovasi» va
«Kontent» → O'quvchi ilovasi, qolgani → Xodim ilovasi (38-qism sahifalari). Robot panelidagi «AI sozlamalari» havolasi
(/settings-app?tab=ai) ham MohirAI'ga tushadi. Menyudagi «Ilova sozlamalari» bandi Xodim ilovasini ochadi.

**675. Eski ilova sozlamalarini hech narsa o'qimaydi** — ochiq
Eski «Kontent», «Xodim super ilovasi», «O'quvchi super ilovasi» tablaridagi sozlamalar (masalan «Mobil Face ID orqali
davomat», «Arxivlangan talabalar ilovaga kirishi mumkin») saqlanadi, lekin ularni hech qaysi kod o'qimaydi — eski
sahifaning o'zi «ilova ulanmagan» deydi. Yangi versiyada ular ko'rsatilmaydi, o'rnida ishlaydigan sozlamalar bor. Eski
versiyadan ham olib tashlaymizmi?

**676. Cheklangan rollar uchun yangi Sozlamalar sahifalari** — QAROR KERAK
«Lavozim va stavkalar», Xodim/O'quvchi ilovasi va MohirAI rollar oynasida alohida belgilanmaydi — ularni faqat to'liq
huquqli foydalanuvchi (direktor) ochadi. Eski «Boshqaruv» yoki «Ilova sozlamalari» ruxsati berilgan cheklangan rol
yangi versiyada shu bandni bosganda bosh sahifaga qaytadi. Shunday qolsinmi yoki eski ruxsat yangi sahifalarga ham
o'tsinmi?

**677. Rasmsiz qurildi** — taxmin
Bu sahifaga dizayn rasmi yo'q. Bonus va Blok testlar ro'yxatlari qolipida qurildi. Eski sahifa, API, yuboriladigan
ma'lumot va admin qo'riqchisi o'zgarmadi; rasm kelsa, sahifa unga moslanadi.

**678. Sarlavha «Vaqtinchalik bo'lim»** — taxmin
Yangi menyuda band shu nom bilan turibdi (SAVOLLAR 583), shuning uchun sahifa sarlavhasi ham shunday. Eski versiyada
«Vaqtinchalik tugma» qoldi. Eski sariq izohdagi «Vaqtinchalik bo'lim.» so'zi sarlavhaga o'tdi, izohda faqat «O'chirish
butunlay» ogohlantirishi qoldi.

**679. Holat filtri — tabletkalar** — taxmin
Eskisidagi «Barcha holatlar» tanlovi o'rniga «Hammasi / Aktiv / Arxivda» tabletkalari, har birida soni bor (qidiruv,
filial va hisob filtrlari hisobga olinadi). Filial va Hisob — chip-tanlov, «Tozalash» hammasini tozalaydi.

**680. Telefon ism ostida** — taxmin
Alohida «Telefon» ustuni yo'q: raqam ism ostida kulrang qatorda, boshqa yangi ro'yxatlardagidek. Telefon bo'yicha
qidiruv eskisidagidek ishlaydi.

**681. Arxiv sababi ko'rinib turadi** — taxmin
Eskisida sabab va sana faqat sichqoncha ostida chiqardi. Endi «Arxivda» belgisi ostida kichik qatorda ham yozilgan
(telefonda sichqoncha yo'q).

**682. Xulosa qatoriga ikki son qo'shildi** — taxmin
«Topildi: N / M» dan tashqari «Hisob yo'q: N» (qizil) va bor bo'lsa «Tasdiq kutmoqda: N» — ko'rinib turgan qatorlar
bo'yicha. 25 tadan ko'p belgilansa, chegara ogohlantirishi ham shu qatorda.

**683. Tahrirlash: telefon +998 bilan** — taxmin
Telefon maydoni yangi formalardagidek: chapda «+998», o'ngda 9 raqam. Maydonga tegilmasa, server eskisidagidek
bazadagi raqamni oladi. Chala raqam (9 tadan kam) maydon ostida «Telefon raqami noto'g'ri» deb to'xtatadi. «Ismni
kiriting» va arxiv sanasi xatosi ham toast emas, maydon ostida chiqadi. Server xatolari eskisidagidek toast bo'lib
chiqadi.

**684. Ish vaqti oynasi: yopishda so'raydi** — taxmin
Saqlanmagan o'zgarish bo'lsa ×, «Bekor qilish» yoki Esc «Saqlanmagan o'zgarishlar bor» deb so'raydi (eskisida Esc
yopmasdi, × esa so'ramay yopardi). Enter bu oynada saqlamaydi. «Faqat kiritilmaganlar» tugmachasi o'rniga chip.

**685. O'chirish tasdig'i** — taxmin
Yangi tasdiq oynasi: nima o'chishi ro'yxat bilan (xodim yozuvi, hisob, sessiyalar, SMS kodlari) va «Amal
qaytarilmaydi»; tugma nomi «Butunlay o'chirish» (eskisida «Ha, o'chirilsin»). O'chirilgan xodim belgilanganlardan ham
chiqadi — eskisida «Tanlanganlarga SMS (N)» soni o'chirilgan xodimni ham sanab qolardi.

**686. SMS oynasida chegara ogohlantirishi** — taxmin
Belgilanganlar 25 tadan (server chegarasi) ko'p bo'lsa, SMS oynasida ham qizil ogohlantirish chiqadi. «Yuborish»
tugmasi eskisidagidek ochiq: server rad etadi va sababini toastda aytadi.

**687. SMS natijasi — ikonka bilan** — taxmin
✅/❌ belgilari o'rniga yashil va qizil ikonka, sabab matni tarjima qilinadi. Blok eskisidagidek «Yopish» bosilguncha
turadi.

**688. Sahifalash yo'q** — taxmin
Eskisidagidek hamma xodim bitta jadvalda (60–100 qator), jadval kartaning ichida aylanadi. Sarlavhadagi katakcha
ko'rinib turgan (filtrlangan) HAMMA qatorni belgilaydi — ko'rinmayotgan xodimga SMS ketmaydi.

**689. Ketish sabablari tarjimasi yo'q** — ochiq
«Shaxsiy» va «Ish o'zgarishi» (constants/employees) inglizcha lug'atda yo'q, EN rejimida o'zbekcha chiqadi (eskisida
ham shunday). Bazaga qiymat o'zbekcha yoziladi, faqat yorliq tarjima qilinishi kerak — lug'atga qo'shilsa bo'ldi.

**690. Qo'lda qo'shilgan rol nomi** — ochiq
Vazifa ustuni eskisidagidek ROLE_LABELS dan: qo'lda qo'shilgan rol (centerRoleId) «Xodim» deb ko'rinadi, Rollar'dagi
aniq nomi emas. Tahrir oynasida ham faqat to'rtta vazifa tanlanadi.

**691. Bu sahifa qachon olib tashlanadi?** — QAROR KERAK
Sahifa «vaqtinchalik» deb qurilgan (SMS oqimini bitta raqam bilan qayta-qayta sinash uchun), xodimni izlari bilan
butunlay o'chirish faqat shu yerda bor. Yangi dizaynga ham ko'chirildi. Qoladimi (masalan, keyin Boshqaruv → Xodimlar
ichiga «butunlay o'chirish» bo'lib o'tadimi) yoki sinovlar tugagach olib tashlanadimi?

**692. Telefon (375 px)** — taxmin
Sarlavha tugmalari, filtrlar va tabletkalar o'raladi; jadval o'z kartasi ichida yonga suriladi, sahifada gorizontal
surish yo'q. Oynalar pastdan chiqadi. Ish vaqti oynasida qatorlar ikki qavat (ism tepada, vaqt maydonlari pastda),
filtr va «hammasiga qo'yish» qatori tepada qotib turadi.

### 56-qism — Kanvasdagi qolgan ekranlar: O'quv bo'limi, Dars kuzatuvi, Reklama natijasi, telefon menyusi, bildirishnoma sozlamalari, PIN qulfi (02.12.2026)

*O'quv bo'limi — O'qituvchilar yuklamasi, Kurs dasturi, Dars jurnali, darsda mavzuni dasturdan tanlash (kanvas 17-qism):*

**693. «Jurnalga yozish» faqat bugungi dars uchun** — ochiq
Tugma o'qituvchining dars oynasiga (/teacher-lesson) olib boradi, u esa faqat BUGUNGI darsni yozadi (lib/teacherDesk.ts lessonDesk).
O'tgan kun mavzusini (masalan, unutilgan «12-oktabr yozilmagan») hech qayerdan to'ldirib bo'lmaydi.
Taklif: jurnal qatorida «Mavzu yozilmagan» bosilsa — shu sana uchun kichik oyna (dasturdan tanlash + izoh). Kerakmi?

**694. Jurnalga kim yozadi** — taxmin
Havola: rahbar (admin) — `?teacher=ISM` bilan istalgan guruhga; o'qituvchi (hr_employees turi «teacher») — faqat ismi guruh
`teacher` maydoniga teng guruhda. Boshqa xodimlarda tugma o'chiq (izoh bilan). Metodist/moderatorga ham ruxsat kerakmi?

**695. «Rejaga mos / N mavzu orqada» formulasi** — taxmin
Reja = dastur bo'yicha birinchi yozuv sanasidan beri o'tgan darslar soni (davomat YOKI mavzu yozilgan kunlar); birinchi k mavzuning
davomiyligi (N dars) shu songa sig'adigan eng katta k — rejadagi mavzu. Orqada = reja − o'tilgan. Dastur boshlanmagan guruh —
«dastur boshlanmagan» (rejaga solinmaydi). Guruh ochilgan sanadan hisoblash kerakmi?

**696. Holat ustuvorligi: «sana yozilmagan»** — taxmin
O'ngdagi ro'yxatda: oxirgi davomatli dars kunida mavzu yozilmagan bo'lsa — qizil «<sana> yozilmagan» (orqada/rejaga mosdan ustun).
Faqat 62 kun ichidagi davomat qaraladi. Dasturi yo'q guruhda ham shu ogohlantirish chiqadi.

**697. Davomat «kim va qachon»** — taxmin
`attendance` da belgilagan odam yo'q — `attendance_history` dagi o'sha kunning eng oxirgi yozuvi (muallif + soat) olindi. Ba'zi o'quvchini
boshqa odam keyin tuzatgan bo'lsa, shu odam ko'rinadi.

**698. Uy vazifasi qaysi darsga tegishli** — taxmin
`group_tasks` da dars sanasi yo'q — vazifa YARATILGAN kun (createdAt) shu kungi darsning vazifasi deb olindi («Manba» turi chiqarilgan).
Darsdan keyin uyda berilgan vazifa keyingi kunga tushib, alohida «darssiz» qator bo'lib qolishi mumkin.

**699. Bosqich nomi o'zgarsa dastur uziladi** — ochiq
Dastur kurs id + bosqich NOMI bilan bog'langan (offline_courses.levels da bosqich id yo'q). Kurs sahifasida bosqich nomi o'zgartirilsa,
guruhlar dasturni «ko'rmay» qoladi (dastur o'chmaydi, katalogda eski nom bilan qoladi). Bosqichga barqaror id kerakmi?

**700. Bosqichsiz guruhlar** — taxmin
`level` bo'sh guruhlar uchun kursda «Umumiy (bosqichsiz)» qatori chiqadi va unga alohida dastur ochish mumkin.

**701. KPI «o'quvchilar … o'rtacha bir o'qituvchiga»** — taxmin
O'quvchilar — filtrdagi guruhlarning takrorsiz faol a'zolari; o'rtacha = o'quvchilar / ismi bor o'qituvchilar (yaxlitlangan).
Bir o'quvchi ikki o'qituvchida bo'lsa ikkalasida ham sanaladi, umumiy sonda — bir marta.

**702. Haftalik chiziq kunlari** — taxmin
Chiziq jadvali AYNAN bir xil kunlarni bitta ko'rinishga birlashtiradi (masalan Du/Chor/Ju); har ko'rinishda faqat o'sha kunlarda darsi bor
o'qituvchilar chiziladi. «Hamma o'qituvchi bo'sh» oralig'i 08:00–22:00 ichida, kamida 60 daqiqa.

**703. Rasmdagi «Namuna» belgisi** — taxmin
Dizayndagi «Namuna» (brauzer ulanmagan) belgisi qo'yilmadi — sahifalar haqiqiy ma'lumot bilan ishlaydi.

**704. Ruxsat: ko'rish va tahrir bitta** — taxmin
Uchala sahifa — `/edu-workload`, `/edu-program`, `/edu-journal` ruxsati yoki admin. Kurs dasturini ko'ra olgan xodim tahrirlay ham oladi
(alohida «faqat ko'rish» darajasi yo'q). O'qituvchi dars oynasida dasturni bu ruxsatsiz ham ko'radi (faqat o'z guruhining dasturi).

**705. lesson_topics indeksi** — taxmin
`course_programs` ({id} unique, {courseId, levelKey} unique) va `lesson_topics` ({groupId, date}) indekslari lib/courseProgram.ts
ensureProgramIndexes da yaratiladi (lib/mongodb.ts ga tegilmadi). Kerak bo'lsa ensureIndexes ga ko'chiriladi.

*Nazorat → Dars kuzatuvi (kanvas 16-qism):*

**706. Dars kuzatuvi: «Kuzatuvlar» jadvali oy oxirigacha, faqat tanlangan oy emas** — taxmin
Rasmda «Oktabr 2026» tanlangan, jadvalda esa 21-sentabr kuzatuvi ham bor. Shu sabab jadval tanlangan oy OXIRIGACHA
bo'lgan barcha kuzatuvlarni ko'rsatadi (yangilari tepada, sahifalab), «Oktabr rejasi» kartasi esa faqat shu oyni sanaydi.
Agar jadval ham faqat tanlangan oy bo'lishi kerak bo'lsa — `ObservationV2.tsx` da `rows` ni `date >= oy boshi` bilan kesish kifoya.

**707. Dars kuzatuvi: oy rejasidagi o'qituvchilar ro'yxati** — taxmin
Y = joriy filial (hovuz) qamrovidagi `status: "active"` guruhlarning o'qituvchilari, guruh `startDate` oy oxiridan keyin
yoki `endDate` oy boshidan oldin bo'lsa — sanalmaydi; ustiga shu oyda kuzatilgan (guruhi keyin arxivga tushgan) o'qituvchilar.
O'tgan oylarga qaralganda hozir arxivdagi guruhlar hisobga kirmaydi (arxiv kolleksiyasi o'qilmaydi). Rejada kuzatilmaganlar
tepada; 12 tadan ko'p bo'lsa «Yana N ta o'qituvchi» bilan ochiladi; o'qituvchi bosilsa jadval unga filtrlanadi.

**708. Dars kuzatuvi: «Kuchli tomonlari» majburiy** — taxmin
Rasmda «Yaxshilash kerak (ixtiyoriy)» deyilgan, «Kuchli tomonlari» yonida esa yo'q — shuning uchun u majburiy: 5 mezon +
kuchli tomonlari to'ldirilmaguncha «Saqlash» o'chiq, pastda «Kuchli tomonlarini yozing» chiqadi. Bitta kuzatuvchi bitta
guruhni bir kunda bir marta kuzatadi (ikkinchisi — «o'shani tahrirlang», noyob indeks).

**709. Dars kuzatuvi: tahrirdan keyin o'qituvchida yana «Yangi»** — taxmin
Ball yoki izoh o'zgartirilsa `seenAt` tozalanadi — o'qituvchi yangilangan bahoni qayta ochadi va rahbarda yana «Ko'rilmagan»
bo'ladi. Tahrir/o'chirish — rahbar (admin) yoki kuzatuvchining o'zi (server ham tekshiradi). O'chirish tugmasi tahrir
oynasining pastida (rasmda faqat ✎ va × bor).

**710. Dars kuzatuvi: o'qituvchining bosh sahifasidagi karta** — taxmin
O'ng ustunda «Oyligim» ostida «Dars kuzatuvi» kartasi: oxirgi 3 ta (qolgani «Yana N ta»), o'rtacha ball, dars, sana, kuzatuvchi,
«Yangi» belgisi; bosilsa mezonlar va izohlar oynasi ochiladi va «Ko'rildi» yoziladi. Kuzatuv umuman bo'lmasa karta
CHIQMAYDI (bo'sh karta bosh sahifani to'ldirmasin). Rahbar `/home?teacher=ISM` bilan ochsa — faqat ko'rish, «Ko'rildi»
yozilmaydi. Kuzatuvchi ismi o'qituvchiga ko'rinadi (o'quvchi bahosidagidek yashirilmaydi) — kerak bo'lsa yashiramiz.

**711. Dars kuzatuvi: API ruxsatlari generatori** — ochiq
`scripts/gen-api-permissions.mjs` qayta yurgizilganda `/api/lesson-observations/mine` ni `SHARED_EXTRA` ga qo'shish kerak
(bosh sahifa kartasi — hamma o'qituvchi, bo'lim ruxsatisiz). Aks holda generator uni biror bo'lim ruxsatiga bog'lab,
o'qituvchida 403 qilishi mumkin. `/api/lesson-observations` — `/nazorat-observation` ga bog'lansa to'g'ri (handler ham tekshiradi).

**712. Dars kuzatuvi: telefondagi forma va rasmdagi «Dars ketyapti» kartasi** — taxmin
Telefonda forma to'liq ekran (× chapda, pastda qotgan «N ta mezon qoldi» + «Saqlash»). Rasmdagi dars kartasi — tanlangan
guruhdan: o'qituvchi, fan · xona, «Bugun · 14:00–16:00 · N o'quvchi» (N — guruhdagi faol a'zoliklar), holat «Dars ketyapti» /
«16:00 da boshlanadi» / «Dars tugagan». Darsni tanlash — qidiruvli ro'yxat: hozir ketayotganlar, keyin shu kuni darsi
borlar, oxirida «bu kuni darsi yo'q» (jadvaldan tashqari dars ham kuzatilishi mumkin). Kelajak sana — saqlanmaydi.

*Sotuv va marketing → Reklama natijasi (kanvas 18-qism):*

**713. Eski reklama chiqimlari manbasiz** — ochiq
Bazada «Reklama va marketing (SMM, target, flayer)» toifasida chiqimlar bor (sentabr 2 620 000, noyabr 840 000),
lekin ularda manba yo'q. Ular yashirilmaydi: «Manba ko'rsatilmagan» qatorida, Jami'ga kiradi, lekin manbalarning
«bir lid / bir o'quvchi» narxiga kirmaydi. Manbani keyin biriktiradigan oyna yo'q (faqat yangi chiqimda tanlanadi).
Egasi: eskilariga manba kerakmi (kerak bo'lsa, bir martalik skript yoki «Tranzaksiyalar»da tahrir)?

**714. «Pullik» belgisi hech bir manbada yo'q** — ochiq
«bepul» / «chiqim yo'q» Sozlamalar → Manbalar dagi «Pullik» belgisidan olinadi. Hozir bitta manba ham pullik
emas, shuning uchun Flyer, Banner, Telegram ham «bepul» ko'rinadi. Egasi Instagram, Telegram, Flyer, Banner kabi
manbalarni «Pullik» deb belgilasin. Unda chiqimi yo'q pullik manbada «chiqim yo'q» chiqadi. Xulosadagi
«… orqali kelganlar bepul» gapi manbasiz chiqim bo'lsa umuman chiqmaydi.

**715. Manba tanlovi faqat Sozlamalar → Manbalar ro'yxatidan** — taxmin
Chiqim oynasidagi «Manba» ro'yxati: faol manbalar, pulliklari oldinda. Tizim kanallari («Sayt so'rovnomasi»,
«Telegram bot») ro'yxatda yo'q, chunki ular bepul kanal. Server faqat ro'yxatdagi nomni qabul qiladi
(nofaol manba ham o'tadi, katta-kichik harf farq qilmaydi), boshqa toifada esa rad etadi.

**716. Manba ixtiyoriy** — taxmin
«Reklama» toifasida «Manba» majburiy emas: tanlanmasa chiqim avvalgidek o'tadi va «Manba ko'rsatilmagan»
qatoriga tushadi. Majburiy qilish kerakmi? Xodimlar boti (kassa oqimi) manba so'ramaydi, u yerdan tushgan
reklama chiqimlari manbasiz bo'ladi.

**717. «Reklama» toifasini qanday taniymiz** — taxmin
Toifa nomida «reklama» so'zi bo'lsa (katta-kichik harf farqsiz), u reklama toifasi hisoblanadi. Hozirgi nom:
«Reklama va marketing (SMM, target, flayer)». Nom o'zgarib, «reklama» so'zi tushib qolsa, sahifa bu chiqimlarni
ko'rmaydi (lekin manbasi bor chiqimlar baribir ko'rinadi).

**718. Xarajat qaysi filialga tushadi** — taxmin
Xarajat kassaning filiali bo'yicha olinadi (lidlar ham shu filial qamrovidan, ro'yxat va raqamlar bitta
qamrovda). «Rahbar kassasi» 1-filialniki, shuning uchun uning reklama chiqimi «Filial: 1» tanlanganda ko'rinadi,
boshqa filialda ko'rinmaydi. Umumiy reklama (hamma filial uchun) filiallar o'rtasida bo'linmaydi. Shu to'g'rimi?

**719. Ruxsat: kim ko'radi** — taxmin
Sahifa va API faqat `/sales-ads` bo'limi ochilganlarga yoki adminga ochiq. Bunday xodim o'z filiallaridagi
HAMMA kassalarning reklama chiqimini (summa, izoh) ko'radi, garchi Kassalar bo'limi unga yopiq bo'lsa ham.
«Kassalarda ochish» havolasi faqat Kassalar ruxsati borlarga chiqadi.

**720. «Kassalarda ochish» — filtrsiz** — taxmin
Kassalar sahifasi URL orqali filtr (toifa, sana) qabul qilmaydi, shuning uchun havola oddiy `/finance-cash`
ga olib boradi. Filtrli ochish kerak bo'lsa, Kassalar sahifasiga parametr qo'shish kerak (boshqa vazifa).

**721. «Birinchi dars» qanday sanaladi** — taxmin
Lidda birinchi dars sanasi bor yoki holati «Sinov darsiga yozildi» bo'lsa, yoki tarixida shu holat bo'lgan
bo'lsa (bekor qilingan o'zgarish sanalmaydi), u sanaladi. Bazada ko'p lidlarda sana yaratilishdayoq yozilgan
(noyabr: 166 liddan 143 tasi), shuning uchun raqam baland chiqadi. «Darsga keldi» (davomat) kerakmi?

**722. Solishtirish kompyuterda ham** — taxmin
Dizaynda «O'tgan oy bilan» faqat telefon rasmida. U kompyuterda ham filtrlar qatorida turadi. Yoqilganda har
kartochkada o'tgan oyning shu kunlaridagi qiymat va o'zgarish foizi chiqadi (lid/o'quvchi o'sishi yashil,
bir o'quvchi narxining oshishi qizil).

**723. Topilgan xato (boshqa sahifa): Sotuv voronkasi `createdAt` o'qiydi** — ochiq
`lib/reportLeads.ts` (Hisobotlar → Sotuv voronkasi) lid sanasini `orders.createdAt` dan oladi. Bazada
738 lidning HAMMASIDA `created` bor, `createdAt` esa bittasida ham yo'q. Bu hisobot bo'sh chiqishi mumkin.
Men tegmadim (fayl chegaramdan tashqarida), alohida tekshirish kerak.

*Telefonda pastki menyu (kanvas 25-qism) va o'z bildirishnoma sozlamalari (kanvas 23-qism):*

**724. «Oyligim» tugmasi alohida sahifaga emas, Bosh sahifadagi kartaga olib boradi** — taxmin
Xodimning o'z oyligi uchun alohida sahifa yo'q: o'qituvchida /home dagi «Oyligim · {oy}» kartasi
(TeacherHomeV2), IT/xizmat xodimida «Qolgan oylik · {oy}» kartasi (WorkerHomeV2). Tugma /home ni
ochib, shu kartagacha suradi (sarlavha matni bo'yicha topadi). Ishonchliroq bo'lishi uchun o'sha
kartalarga `id="oyligim"` qo'yish kerak (fayllar menga tegishli emas) — yoki alohida «Oyligim» sahifasi.

**725. «Filiallar» (rahbar) — /owner ichidagi «Filiallar taqqoslash» bo'limi** — taxmin
Filiallarni solishtirish uchun alohida sahifa yo'q, bo'lim /owner da. Tugma /owner ni ochib, shu
kartaga suradi; /management-filiallar va /nazorat-branches da ham faol ko'rinadi. OwnerOverviewV2
dagi kartaga `id="filiallar"` qo'yilsa qidiruv matnga bog'liq bo'lmaydi.

**726. Kassa topshirish sahifasining pastki tugmasi menyu ustiga tushadi** — ochiq
CashierHandoverV2 telefonda `fixed bottom-0` tugma paneli bilan ishlaydi — u pastki menyuni
yopib qo'yadi. Shu sahifada menyuni yashirishmi yoki panelni menyu ustiga ko'tarishmi — moliya
fayli, menga tegishli emas.

**727. Uchinchi bo'lim «Qo'ng'iroqqa hali kelmaydi · tez orada»** — taxmin
Rasmda faqat «Doim keladi» va «O'zingiz tanlaysiz» bor. Lekin ko'p hodisa (davomat belgilanmadi,
lid qo'ng'iroq qilinmadi, to'lov kechikdi…) hali qo'ng'iroqqa umuman kelmaydi — ularga soxta
tugma qo'ymadim, alohida bo'limda «Tez orada» belgisi va «Hozir: …» izohi bilan ko'rsatdim.

**728. Kassa egalarida qo'ng'iroq o'chiq — ularning sahifasi deyarli bo'sh** — taxmin
Markaz qarori bilan kassa egasi (admin emas) qo'ng'iroqni umuman olmaydi. Sahifada ogohlantirish
chiqadi, hodisalar «tez orada» bo'limiga tushadi, faqat «Tizimli yangiliklari» tanlanadi.

**729. «Tizimli yangiliklari» qoidalarda «Hammaga, qulf», lekin bu yerda o'chirsa bo'ladi** — taxmin
Rasm bo'yicha o'zi tanlaydi. O'chirilsa faqat qo'ng'iroqdagi «E'lonlar» yangilik nuqtasi
yo'qoladi, E'lonlar bo'limida baribir ko'rinadi. Yordam menyusidagi «N ta yangi» (HelpMenuV2)
bunga bo'ysunmaydi — fayl menga tegishli emas.

**730. Lavozim ustuni qanday aniqlanadi** — taxmin
Rahbar → «rahbar». Vazifa (centerRoleId) bo'lsa — shu ustun. Bo'lmasa filialdagi nomli rollar
(rahbar/menejer/qabul) birlashmasi, keyin xodim turi (o'qituvchi/moderator). Bir necha ustun bo'lsa
har birida bor hodisa ko'rinadi. «Yangi lid» jadvalda ustunda bo'lmasa ham ko'rinadi, chunki
qo'ng'iroq uni Lidlar ruxsati bo'yicha yuboradi (jadvalga qaramaydi).

**731. To'lov bildirishnomasini o'chirib bo'lmaydi** — ochiq
Qo'ng'iroqdagi «to'lov» manbasi bildirishnoma qoidalari jadvalida yo'q, shuning uchun bu sahifada
ham yo'q. Kerak bo'lsa qoidalarga yangi hodisa qo'shish kerak.

**732. Rolni aniqlab bo'lmagan xodimning menyusi** — taxmin
Hech bir rolga tushmasa: Bosh sahifa, Topshiriqlar, Menyu. Ruxsati yo'q yoki filialda yashirilgan
bo'lim tugmasi chiqmaydi.

**733. Menyu belgisi va matn yozganda yashirinish** — taxmin
«Menyu» belgisi — to'rt katakcha (rahbar rasmida uch chiziq edi, yuqori paneldagi burger bilan
adashmasin deb). Matn maydoniga yozayotganda klaviatura ustida menyu chiqmasligi uchun yashirinadi.

*Ilova qulfi — PIN (kanvas 37-qism):*

**734. PIN o'rnatish/o'zgartirish — hisob paroli bilan, o'chirish — parolsiz** — taxmin
POST /api/auth/pin `{pin, password}`: har o'rnatish va almashtirishda hisob paroli so'raladi (joriy PIN emas).
Sabab: qulfi ochiq qolgan telefonni bir daqiqa qo'liga olgan odam o'z PIN'ini qo'yib, keyin qulfni parolsiz
ochib yurmasin. Joriy PIN bilan almashtirish qulayroq, lekin PIN'ni bilgan (yelkadan qarab olgan) odam ham
uni almashtira olardi. O'chirish (DELETE) parolsiz: PIN'siz qulf faqat parol bilan ochiladi — himoya kuchayadi.
Xato parol qulf ekranidagi xatolar bilan bir sanoqda (5-xatoda sessiya yopiladi). Egasi: «joriy PIN ham bo'lsin»mi?

**735. Fonga ketganda qulflanish — 1 daqiqa (autoLockMin emas)** — taxmin
PIN yoqilgan qurilmada ilova fonga ketib (visibilitychange → hidden) 60 soniyadan ko'p o'tib qaytilsa — qulflanadi
(AutoLock.tsx, BG_LOCK_MS). autoLockMin — kompyuterdagi harakatsizlik (5–60 daq, sukut o'chiq), telefonda ilovadan
chiqish esa qurilmani qo'ldan qo'yish degani; bank ilovalari ham qisqa. Telegram/qo'ng'iroqqa chiqib darhol qaytishda
so'ralmaydi. Boshqa CRM vkladkasida ish davom etsa — qulflamaydi. Kompyuterda ham PIN yoqilgan bo'lsa shu ishlaydi
(oynani yig'ib 1 daqiqadan keyin ochsa). Egasi: muddat 1 daqiqa ma'qulmi, kompyuterda o'chirib qo'yish kerakmi?

**736. Xato urinishlar sanog'i endi qurilma sessiyasida (PIN va parol birga)** — taxmin
Ilgari qulf ekranidagi xato parol `users.lockFails` da sanalardi va /api/auth/lock uni 0 ga tushirardi — /lock
qulflangan qurilmadan ham chaqirilsa bo'ladi (LOCKED_ALLOWED_API), ya'ni «4 xato → qulflash → yana 4» bilan
cheksiz taxmin mumkin edi. Endi `user_sessions.authFails` (lock route unga tegmaydi): PIN xatosi, parol xatosi va
PIN o'rnatishdagi xato parol BIR sanoq; 5-xatoda shu sessiya yopiladi. Urinish solishtirishdan OLDIN atomik band
qilinadi (parallel 30 so'rovdan faqat qolgani o'tdi — sinaldi). `sid`siz eski cookie'larda eski yo'l qoldi.

**737. Oddiy PIN'lar qabul qilinmaydi** — taxmin
0000…9999 (bir xil raqam) va 0123/1234…/9876 (ketma-ket) — «Juda oddiy PIN — boshqasini tanlang» (mijozda ham,
serverda ham, lib/pinRules.ts). 5 urinishda birinchi sinab ko'riladiganlari shular. 1212, 2580 kabilar o'tadi.

**738. Dizayndagi «Taklif» belgisi ko'rsatilmadi** — taxmin
Rasmda «PIN-kodni kiriting» yonida binafsha «Taklif» yorlig'i bor — bu dizayner belgisi (taklif qilingan funksiya)
deb tushunildi, haqiqiy ekranda chizilmadi. «Mening hisobim · Xavfsizlik» va «Parol va xavfsizlik (direktor) ·
Telefon» .dc.html fayllari yuklab olinmagan (faqat Qulf-tel bor) — PIN bandi mavjud Xavfsizlik kartochkalari
uslubida «Ekran qulfi» ostiga qo'yildi. Qorong'i rejim — v2 tokenlari (alohida maket fayli ham yo'q edi).

**739. Qulfdan keyin brauzer «orqaga» (bfcache) teshigi yopildi** — taxmin
Qulf sahifasiga o'tgach «orqaga» bosilsa brauzer oldingi sahifani xotiradan (bfcache) ko'rsatib yuborishi mumkin edi —
proxy ishlamaydi. AutoLock endi `pageshow (persisted)` da API'ni so'raydi: 401 «Ekran qulflangan» bo'lsa /lock ga
qaytaradi, ochilgan bo'lsa sahifa (yozilgan ma'lumot bilan) qoladi va taymer qayta yuradi (ilgari u o'lik qolardi).

### 57-qism — Eski sahifalar yangi dizaynda: bosh sahifa (/home), lidning to'liq kartasi, «Yangi lid» paneli (12.12.2026)

Rasm yo'q — mavjud v2 qoliplari asosida (Dars jadvali 54-qism, Lidlar ro'yxati va lid paneli, «Yangi o'quvchi»
paneli). Eski ko'rinish hamma joyda `?classic=1` bilan ochiladi.

**740. /home — 12 ta ko'rsatkich + yangi dars jadvali** — taxmin
O'z bosh sahifasi yo'q xodimga (rahbar; rol tanlanmagan, lekin «Dars jadvali» ruxsati bor) yangi versiyada endi
yangi jadval (GroupScheduleV2) va uning tepasida eskisidagi 12 ta ko'rsatkich (/api/home-stats, ruxsat bo'yicha
saralash o'sha) — 6 / 3 / 2 ustun (kompyuter / planshet / telefon). Eski «Statistika» tugmasi o'rnida
«Ko'rsatkichlar» — kartalarni yashiradi; sukut ko'rinadi, tanlov sahifa yangilanganda eslab qolinmaydi (eskisidagidek).
Jadvalga ham ruxsati yo'q xodim — «Xush kelibsiz» bo'sh holati. Tanlov eslab qolinsinmi?

**741. Lidning to'liq kartasi (/orders-list/[id])** — taxmin
Sarlavha kartasi (ism, holat, «Lid #N · filial», Qo'ng'iroq / SMS / ⋯ / «+ Yangi lid») va «Lidlari N» jadvali —
shu o'quvchining BARCHA lidlari (telefon bo'yicha, telefon yo'q bo'lsa ism bo'yicha — eski kartadagidek; ismi ham
telefoni ham yo'q lid bog'lanmaydi). Eskisidan farqi: guruhga qo'shilgan lidlar ham ro'yxatda; har qatorda keyingi
bosqich tugmasi; qator bosilsa — Lidlar ro'yxatidagi lid paneli (bosqichlar, izoh, tarix). Holat o'tishlari va
oynalar ro'yxat bilan BITTA kod (components/v2/leads/useLeadDesk.tsx).

**742. «Transfer» → «Boshqa filialga yo'naltirish»** — ochiq
Eskisidagidek faqat `toBranch` matn maydoni yoziladi (kartada «Yo'naltirilgan filial»); lidning o'zi o'z filialida
qoladi — API `branchId` ni so'rov tanasidan o'zgartirmaydi (xavfsizlik chegarasi). Lid haqiqatan boshqa filialga
o'tishi (u yerning ro'yxatida chiqishi) kerakmi? Kerak bo'lsa — alohida server amali (kim ruxsatli, tarixga yozish).

**743. Ism va kurs havolalari** — taxmin
Eski kartada ism `/student-edit/<LID id>` ga olib borardi (o'quvchi id emas — boshqa o'quvchi ochilishi mumkin edi);
yangisida ism faqat o'quvchi ro'yxatda TOPILSA va «O'quvchilar» ruxsati bo'lsa uning profiliga havola (⋯ → «O'quvchi
profili» ham). Jadvaldagi kurs nomi kurs tahririga olib borardi — olib tashlandi: qator bosilishi lid panelini ochadi.

**744. «Yangi lid» / «Lidni tahrirlash» — yangi panel** — taxmin
Eski «Yangi buyurtma» yon oynasi o'rniga o'ngdan chiqadigan panel (telefonda pastdan; components/v2/leads/LeadFormV2.tsx).
Maydonlar, majburiylik va saqlanadigan qiymat AYNAN eskisi: O'quvchi*, Referal bergan o'quvchi, Kurs* (faqat faol
kurslar), Dars kunlari* («Du,Ch,Ju»), boshlanish vaqti, O'qituvchi, Yig'ilayotgan guruh, birinchi darsga kelish sanasi
va vaqti (vaqt yozilsa sana majburiy), Izoh. Farqi: kunlar — chiplar + «Toq kunlar» / «Juft kunlar»; o'quvchi ism
yoki telefon raqami bo'yicha qidiriladi; «Yangi o'quvchi qo'shish» — yangi versiyadagi «Yangi o'quvchi» paneli;
saqlanmagan o'zgarish bilan yopilsa — so'raladi. Lid kartasidagi «+ Yangi lid» dan ochilsa o'quvchi qulflangan
(almashtirilmaydi). SMS, izohlar va chek oynalari hozircha eski.

**745. /orders-list/add (eski to'liq sahifa forma)** — QAROR KERAK
Yangi versiyada bu manzil Lidlar ro'yxatiga «Yangi lid» paneli ochiq holda yo'naltiradi (`/orders-list?add=1`);
Qabul admin bosh sahifasi va qo'ng'iroqlar navbatidagi «Yangi lid» tugmalari ham shu panelga. Eski sahifada panelda
YO'Q narsalar bor: Kanban bosqichini tanlash, Mas'ul shaxs, o'quvchini shu yerda yaratish (Ism, Familiya, Telefon)
va «Sozlamalar» varag'i (maxsus maydonlar). Ular kerakmi? Kerak bo'lsa qaysi biri panelga qo'shiladi; hozircha
`?classic=1` bilan eski sahifa ochiladi.

**746. Tanlov ro'yxatidagi qidiruv birinchi ochilishda fokus olmasdi** — tuzatildi (qayd)
Ochiladigan panel (components/v2/ui/FloatingPanel.tsx) joyi hisoblanguncha `visibility: hidden` bilan chizilardi —
yashirin maydon fokus ololmaydi, shuning uchun HAR BIR V2Picker / V2Select qidiruvi sahifa ochilgandan keyingi
BIRINCHI ochilishda fokussiz qolardi (yozilgan harflar boshqa maydonga ketardi). Endi `opacity: 0` — joy baribir
bo'yalishdan oldin hisoblanadi, ko'rinishda farq yo'q.

### 58-qism — O'quvchi profilidagi «⋯» bandlari yangi dizaynda: Parol, SMS tarixi, Vazifalar, Shartnomalar (12.12.2026)

Rasm yo'q — mavjud v2 qoliplari asosida (V2Dialog: o'rtadagi oyna / o'ngdan panel, telefonda pastdan). Oldin bu
bandlar profilni eski ko'rinishda (`?classic=1&tab=…`) ochardi; endi profilning o'zida oyna bo'lib ochiladi. Eski
havolalar ham ishlaydi: `?tab=parol | sms | vazifa | shartnomalar` — yangi profil shu oyna ochiq holda (O'quvchilar
ro'yxati va tezkor paneldagi «SMS tarixi», «Vazifalar» havolalari shu yo'l bilan); oyna yopilsa `tab` manzildan
olib tashlanadi. Fayllar: components/v2/students/profile/Profile{Password,Sms,Reminders,Contracts}DialogV2.tsx.

**747. Parol o'rnatish** — taxmin
O'rtadagi oyna: «O'quvchi / Ota-ona» almashtirgich, Login va Parol (o'sha /api/pupils/:id/password). O'quvchi logini
bo'sh bo'lsa telefon raqami taklif qilinadi (+998…). Login majburiy; parol kamida 6 belgi, bo'sh qoldirilsa faqat
login yangilanadi. Parol o'rnatilgan bo'lsa «o'rnatilgan» belgisi chiqadi (parol shifrlangan, qayta ko'rsatilmaydi).
Eslatma: bu login/parol hozir tizimda HECH QAYERDA kirish uchun ishlatilmaydi (o'quvchi/ota-ona kabineti yo'q) —
shuning uchun oynada «kabinetga kirish uchun» degan gap yozilmadi. «Reja»dagi kabinet SMS kod bilan kirishni
ko'zda tutadi — u qurilganda bu login/parol kerak bo'ladimi yoki band olib tashlanadimi?

**748. SMS tarixi** — taxmin
O'ngdan panel: shu o'quvchiga yuborilgan SMS'lar (yangisi tepada) — sana/vaqt, holat (Qabul qilindi / Kutilmoqda /
Yuborilmadi), to'liq matn, maqsadi, kassa, kanal, kim yubordi; yuborilmagan bo'lsa provayder xatosi qizil bilan.
«SMS yuborish» — panel yopilib, profildagi SMS yuborish oynasi ochiladi. Cheklov ESKISIDAGIDEK: SMS o'quvchiga ISM
bo'yicha bog'lanadi (yozuvda o'quvchi id'si yo'q) — adash ismli o'quvchilarda bir-birining SMS'i ko'rinadi, ism
o'zgartirilsa eski SMS'lar yo'qoladi. Kerak bo'lsa — SMS yozuviga `pupilId` qo'shish (alohida ish).

**749. Vazifalar** — taxmin
O'ngdan panel: «Jarayonda · N» (eng yaqin muddat tepada) va «Tugatilgan · N» (eng oxirgisi tepada); eskisida ikkalasi
ham yangidan eskiga edi. Muddati o'tgan vazifa sanasi qizil + «muddati o'tgan». Yangi: har jarayondagi vazifada
«Bajarildi» tugmasi (vazifa holati `bajarilgan` bo'ladi — Vazifalar sahifasidagi bilan bir xil). «Vazifa qo'shish»
oynasi — eskisidagi maydonlar va AYNAN o'sha yozuv (Mas'ul*, Turi*, Sana*, Vaqt*, Izoh; muhimlik «o'rta», takrorlanmaydi);
mas'ul sukut bo'yicha o'quvchining moderatori (ro'yxatda bo'lsa). Vazifa ham ISM bo'yicha bog'lanadi (748 dagi cheklov).

**750. Shartnomalar** — taxmin
Eski tab bo'sh namuna edi (doim «Umumiy soni: 0»). Yangisi — Moliya → Shartnomalar reyestridagi shu o'quvchining
HAQIQIY shartnomalari (raqam, guruh, holat, oylik narx, amal qilish muddati, imzolovchi) va «Shartnoma tuzish» —
reyestrdagi o'sha oyna, o'quvchi oldindan tanlangan. Imzolash, uzaytirish, bekor qilish — reyestrning o'zida (havola
bor). Band faqat «Moliya → Shartnomalar» ruxsati bor xodimga ko'rinadi; ruxsat O'quvchilar ruxsatiga kengaytirilmadi
(shartnomada narx va imzolovchi ma'lumotlari bor). O'quvchilar bilan ishlaydigan, lekin moliyaga ruxsati yo'q xodim
ham shartnomani ko'rishi kerakmi?

**751. Qo'ng'iroqlar tarixi** — taxmin
«⋯» dan olib tashlandi: eski tab ham bo'sh namuna edi, qo'ng'iroqlar hech qayerda yozilmaydi (ma'lumot manbai yo'q).
Telefoniya ulansa — qaytariladi. «Eski ko'rinishda ochish» bandi qoldi.

### 59-qism — Kursni tahrirlash va darajalar (narxlar) yangi dizaynda (12.12.2026)

Rasm yo'q — v2 qoliplari asosida (V2Dialog: o'rtadagi oyna, telefonda pastdan). Oldin kurs sahifasidagi
«Tahrirlash», «Narxni o'zgartirish →» va Sozlamalar → Kurslar «⋯ → Rang va filial narxlari» eski to'liq sahifa
formalariga (/offline-courses/:id/edit, /level-add, /level-edit/:id) yoki `?classic=1` ga olib borardi. Endi —
kurs sahifasining o'zida oyna. Maydonlar, saqlanadigan qiymat va API ESKISIDAGIDEK. Fayl:
components/v2/academic/CourseDialogsV2.tsx.

**752. Kursni tahrirlash** — taxmin
Oyna: Kurs nomi, Rang, «Filiallar va oylik narx» (har filial: «mavjud» belgisi + oylik narx). 1+2 «Akademiya Chortoq»
— bitta qator, narx ikkala binoga yoziladi (eskisidagidek). Nom o'zgarsa — izoh: «shu kursdagi barcha guruh va
o'quvchilarda ham yangilanadi», saqlangach qayerlarda yangilangani toast'da (Sozlamalar → Kurslar'dagi bilan bir xil).
Bir xil nomli kurs bo'lsa — saqlanmaydi. Farq: ro'yxatda yo'q (o'chirilgan) filialning eski narx yozuvi endi o'chib
ketmaydi — saqlanib qoladi. Kurs sahifasida «Tahrirlash», Sozlamalar → Kurslar'da «⋯ → Rang va filial narxlari»
shu oynani ochadi.

**753. Darajalar: qo'shish, tahrirlash, o'chirish** — taxmin
Kurs sahifasi «Darajalar va narx» jadvali: sarlavhada «+ Daraja qo'shish», har daraja qatorida ✎ (tahrir) va 🗑
(o'chirish, tasdiq oynasi bilan). Daraja oynasi: nom, rang, har filial uchun oylik narx. Qo'shimcha:
• guruhlarda bor, lekin kursda yo'q daraja (masalan, guruhga qo'lda yozilgan) — «+» → «Yangi daraja» oynasi shu
  nom bilan to'ldirilgan holda (narx kiritish uchun);
• «Darajasiz» qatori — ✎ kursning asosiy narxini (752) ochadi.
Daraja nomi bir kurs ichida takrorlanmasin. Telefonda amallar ustuni jadvalning o'ng chetida qotib turadi.

**754. 50 000 so'mdan kam narx** — taxmin
Yoqilgan filialga 1…49 999 so'm kiritilsa — saqlanmaydi, «Oylik narx 50 000 so'mdan kam bo'lmasin» (hisob uni baribir
«kiritilmagan» deb oladi — lib/coursePrice.ts). Eski forma buni qabul qilardi. Bo'sh narx ruxsat — maydon sariq,
«narx kiritilmagan» (darajada narx bo'lmasa guruh kursning asosiy narxidan hisoblanadi).

**755. Daraja nomi o'zgarsa yoki daraja o'chirilsa** — QAROR KERAK
Guruh darajaga NOM bilan bog'langan (`groups.level`). Kurs nomi o'zgarsa guruhlar ham yangilanadi (114), lekin daraja
nomi o'zgarsa — YO'Q: guruhlar eski nomda qoladi, darajaning narxini yo'qotadi va kursning asosiy narxidan hisoblanadi
(narx tarixi yo'qligi sababli o'tgan oylar ham — 271). Hozircha to'xtatmaymiz, ogohlantiramiz: tahrir oynasida
«Joriy filialda N ta guruh «…» darajasida — ular eski nomda qoladi…», o'chirishda «…endi kursning asosiy narxidan
hisoblanadi (o'tgan oylar ham)». Taklif: daraja nomi o'zgarsa guruhlardagi nom ham yangilansin (kurs nomidagidek),
guruhi bor darajani o'chirish esa taqiqlansin. Qilaylikmi?

**756. Narx o'zgarishi Amallar jurnalida** — QAROR KERAK
Kurs va daraja o'zgarishlari Amallar jurnaliga yoziladi (kim, qachon, YANGI narxlar), lekin «oldingi holat» faqat
nomni saqlaydi — ESKI narx ko'rinmaydi (Kategoriyalar → narx oynasida eski → yangi bor). Kurs/daraja narxi uchun ham
eski qiymat yozilsinmi?

**757. Kurs sahifasidagi narx izohi** — qilindi
Jadval ostida «Narx o'zgarsa — keyingi oy to'lovlariga qo'llanadi; hozirgi oy hisob-kitobi o'zgarmaydi» deyilardi —
NOTO'G'RI: narx tarixi yo'q (271), Qarzdorlar hisoboti o'tgan oylarni ham yangi narxdan sanaydi. Izoh oynadagi sariq
ogohlantirish bilan bir xil qilindi. Narx o'zgarganda oynada ham shu ogohlantirish chiqadi.

**758. Eski manzillar** — qilindi
/offline-courses/:id/edit, /level-add, /level-edit/:id — yangi versiyada kurs sahifasi tegishli oyna ochiq holda
(daraja topilmasa — oynasiz); oyna yopilsa manzil /offline-courses/:id ga qaytadi. /offline-courses/add?name=… (lid
tafsilotidagi «kurs qo'shish») — Sozlamalar → Kurslar, yangi kurs qatori shu nom bilan ochiq. `?classic=1` — eski
formalar. Yo'l-yo'lakay: telefonda «Dars vaqtlari» bo'limi ekrandan kengayib ketardi — tuzatildi.

### 60-qism — Guruh sahifasi: Topshiriqlar, Mashg'ulotlar, Guruh tarixi yangi dizaynda (12.12.2026)

Rasm yo'q — v2 qoliplari asosida (V2Dialog: o'ngdan panel, telefonda pastdan). Oldin guruh sahifasidagi «⋯» →
Topshiriqlar, Mashg'ulot qo'shish, Guruh tarixi eski ko'rinishga (`?classic=1&tab=…`) olib borardi. Endi — guruh
sahifasining o'zida panel. Saqlanadigan qiymatlar va API ESKISIDAGIDEK. Fayllar: components/v2/groups/detail/GroupExtrasV2.tsx,
components/v2/groups/TaskDialogV2.tsx (vazifa oynasi — Barcha vazifalar sahifasi bilan umumiy).

**759. Panellar va eski havolalar** — qilindi
«⋯» → Topshiriqlar, Mashg'ulotlar, Guruh tarixi — panel. Eski havolalar `/groups/:id?tab=tasks|lesson|history`
(Guruhlar ro'yxatidagi «Guruh tarixi» ham) — guruh sahifasi panel ochiq holda; panel yopilsa manzildan `tab` olib
tashlanadi. `?classic=1` — eski tablar (166 yangilandi).

**760. Topshiriqlar paneli** — taxmin
Ikki bo'lim: «Joriy» (muddatsiz yoki muddati bugun va keyin — eng yaqini birinchi) va «Muddati o'tgan» (oxirgisi
birinchi). Kartada: tur, nom, izoh, muddat («N kun qoldi», «bugun», «muddati o'tdi»), maks. ball, berilgan sana, fayl
nomi. «Vazifa berish» — o'rtadagi oyna; guruh tanlanmaydi, o'qituvchi va guruh nomi guruhdan olinadi (eskisidagidek).
Tahrirlash, o'chirish va «Barcha vazifalar →» — faqat Barcha vazifalar sahifasiga ruxsati borlarga: server ham
tahrir/o'chirishni shu ruxsat bilan qabul qiladi, boshqalarga tugma bosilsa xato chiqardi.

**761. Vazifaga fayl biriktirish** — QAROR KERAK
Eski formada «Fayl tanlang» bor edi, lekin fayl serverga YUKLANMASDI — faqat nomi saqlanardi (o'quvchi ham, o'qituvchi
ham faylni ocholmaydi). Yangi oynada bu maydon yo'q. Eski vazifalardagi fayl nomi kartada 📎 bilan qoladi (ustiga
borilsa: «faqat fayl nomi saqlangan»), tahrirlansa o'chib ketmaydi. Haqiqiy fayl yuklash kerakmi (o'quvchi botda
yoki kabinetda yuklab oladigan)?

**762. Vazifa turlari guruh sahifasida** — taxmin
Eski guruh sahifasida faqat ikki tur bor edi — Vazifa va Manba; Barcha vazifalar sahifasida esa Manba yo'q edi. Endi
ikkalasida ham beshta: Uy vazifasi, Test, Imtihon, Loyiha, Manba (421). Manba — «O'quv materiali — uy vazifasi
hisoblanmaydi»: o'qituvchi kabineti va elektron jurnal uni uy vazifasiga sanamaydi. Telefonda turlar siqilib nomi
kesilmasin deb — qatorga o'tadigan tugmalar (to'lov turidagidek).

**763. Mashg'ulotlar nima uchun?** — QAROR KERAK
Panel: ro'yxat (nom, yordamchi o'qituvchilar, qo'shilgan sana), «Mashg'ulot qo'shish» (nom majburiy, yordamchilar
ixtiyoriy — qidiruv bilan), o'chirish (tasdiq bilan). Tahrir yo'q (server ham bermaydi). Lekin bu yozuvlar tizimning
BOSHQA HECH QAYERIDA ishlatilmaydi: oylik, davomat, dars jadvali, o'qituvchi kabineti ularni ko'rmaydi. Nima uchun
kerak: yordamchi o'qituvchiga oylik hisoblanishimi, dars jadvalida ko'rinishimi? Kerak bo'lmasa — «⋯» dan olib
tashlaymizmi?

**764. Guruh tarixi** — taxmin
Davomat o'zgarishlari: o'quvchi (profilga havola), qaysi kun darsi, oldingi → yangi holat, baho, sabab, izoh, kim va
qachon o'zgartirgani. Eski jadvaldagi «Eski o'qituvchi» va «O'qituvchi» ustunlari olib tashlandi — bazaga bunday
ma'lumot yozilmaydi, doim «—» edi. Oldingi holat shu o'quvchi va shu darsning avvalgi yozuvidan hisoblanadi (birinchi
yozuvda — faqat yangi holat). Belgi olib tashlansa — «Belgi olib tashlandi». Guruhdan chiqqan o'quvchi — «O'quvchi #id».
Filtr: o'quvchi, dars oyi. Server eng ko'pi 2000 ta yozuv beradi — undan ko'p bo'lsa panelda ogohlantirish.

**765. Boshqa filial guruhining ma'lumoti** — qilindi (egasi 12.12: «Ha, qo'sh»)
Topshiriqlar va mashg'ulotlar ro'yxati, guruh tarixi hamda mashg'ulotni o'chirish so'rovlari guruh JORIY FILIALDA
ekanini tekshirmasdi (faqat qo'shish tekshirardi): guruh raqamini bilgan xodim boshqa filial guruhining shu
ma'lumotlarini ko'ra olardi va mashg'ulotini o'chira olardi. Endi qo'shishdagi tekshiruv bularda ham — boshqa filial
guruhi «Guruh topilmadi». Xuddi shu kamchilik hali qolgan joylar: o'quvchi izohlari (ko'rish va o'chirish) va
davomat (ko'rish; o'chirish — gamifikatsiya o'chiq bo'lsa).

### 61-qism — Tug'ilgan kunlar sahifasi yangi dizaynda (12.12.2026)

Rasm yo'q — yuqori paneldagi tort oynasi (247) uslubida. Oldin oynadagi «Barcha tug'ilgan kunlar» eski sahifani
ochardi. Ma'lumot ESKISIDAGIDEK (o'quvchilar — joriy filial, xodimlar — arxivdagilarsiz). Fayl:
components/v2/birthdays/BirthdaysV2.tsx; eski sahifa o'zgarmadi.

**766. Sahifa tuzilishi** — taxmin
Filtr: Hammasi / O'quvchilar / Xodimlar (soni bilan). Oylik — dushanbadan boshlanadigan kalendar: katakda 3 tagacha ism
(o'quvchi va xodim — har xil rangda), qolgani «+N ta yana», bugungi kun belgilangan; oy — boshqa sahifalardagi oy
tanlagich. Telefonda kalendar sig'maydi — o'rniga shu oyning kunma-kun ro'yxati. Yillik — 12 oy kartasi (6 tagacha ism,
joriy oy ajratilgan), karta bosilsa o'sha oy ochiladi; yil — «‹ 2026 ›». Eski sahifadagi yil ro'yxati (±3 yil) o'rniga
chegara yo'q.

**767. Kun paneli** — taxmin
Ismli kun bosilsa o'ngdan panel: ism (profilga — ochish ruxsati bo'lsa), o'quvchida «kurs toifasi · N yoshga to'ladi»
(ko'rilayotgan yil bo'yicha), xodimda lavozimi, telefon (bosilsa qo'ng'iroq). Eski oynadagidek «Telefon: …» matni emas.
«Tabriklash» — tort oynasidagidek faqat BUGUNGI o'quvchida va SMS ruxsati borlarda.
*Savol:* xodimning yoshi ko'rsatilsinmi (hozir yo'q — shaxsiy ma'lumot deb)?

**768. 29-fevralda tug'ilganlar** — qilindi
Kabisa bo'lmagan yilda 28-fevralda ko'rinadi (eski sahifada bunday odam uch yil kalendarda umuman chiqmasdi). Qoida
bitta joyda (lib/birthdays.ts) — tort oynasi ham shundan foydalanadi.

**769. Sanasi kiritilmaganlar** — taxmin
Sariq ogohlantirish: «N ta o'quvchi va M ta xodimda tug'ilgan sana kiritilmagan — ular kalendarda ko'rinmaydi»
(filtrga qarab). Ro'yxati yo'q (247dagidek). Hech kimda sana bo'lmasa — «Sana o'quvchi yoki xodim profilidagi
«Tahrirlash» oynasida kiritiladi».

### 62-qism — Oylik chiqarishlar tarixi yangi dizaynda (12.12.2026)

Rasm yo'q — v2 ro'yxat qolipi. Oldin yangi «Oylik chiqarish» sahifasidagi «Chiqarishlar tarixi» tugmasi eski sahifani
ochardi. Ma'lumot va o'chirish ESKISIDAGIDEK (/api/salary-runs). Fayl: components/v2/finance/SalaryRunsV2.tsx; eski
sahifa o'zgarmadi.

**770. Jadval ustunlari** — taxmin
Sana (ostida №, vaqt), Oy (ostida hisob davri, «faqat karta» belgisi), Xodim, Oylik, Bonus, Avans, Jarima, Soliq,
To'langan, To'lanmagan, Qarzdorlik, o'chirish. Davomat / Davomatdan foiz / Akladi faqat birorta yozuvda 0 dan farqli bo'lsa
chiqadi — tizimda ularning manbasi yo'q, yangi chiqarishlarda doim 0. Filial ustuni faqat keng ekranda (1536 px dan);
panelda doim bor. Ko'rish — qatorni bosish (alohida «ko'z» tugmasi yo'q). Ustida — filtrdagi qatorlar bo'yicha jami.
Qidiruv xodim ismi, kassa va izoh bo'yicha ham ishlaydi.

**771. Hisob davri** — qilindi
Eski sahifa davrni chiqarilgan KUNdan olardi: 5-dekabrda yopilgan noyabr «1 — 5-noyabr (5/30 kun)» bo'lib chiqardi.
Endi oy tugagandan keyin qilingan chiqarishda — to'liq oy («1–30-noyabr»), o'sha oy ichida bo'lsa — chiqarilgan kungacha.
Qoida lib/salary.ts → payrollPeriodOf bilan bir xil.

**772. Batafsil panel** — taxmin
O'ngdan panel: hisob davri, filial, kassa (karta va naqd bo'linishi bilan), izoh, summalar (eski oynadagi 9 ta), xodimlar
kesimi — ism (profilga, ochish ruxsati bo'lsa), to'langan / qarzdor / to'lanmagan, pul chiqarilgan bo'lsa ham qolgan
qoldiq izoh bo'lib. Chek — ESKI chek oynasi (chop etish bilan), panel ustida ochiladi; yangi dizayndagi chek alohida rasm
kelganda.

**773. Boshqa filiallarning chiqarishlari ko'rinadi** — egasi: hozircha yo'q (12.12.2026)
Ro'yxat (GET /api/salary-runs) filialni tekshirmaydi: istalgan filial foydalanuvchisi BARCHA filiallarning chiqarishlarini
(xodim ismlari va summalari bilan) ko'radi. O'chirish esa filialni tekshiradi (boshqa filialnikini o'chira olmaydi).
Bu eski sahifada ham shunday. *Savol:* ro'yxat ham joriy filialga cheklansinmi (admin — hammasini ko'radi)?

### 63-qism — Onlayn kurs: yaratish, tahrirlash va kurs sahifasi yangi dizaynda (12.12.2026)

Rasm yo'q — v2 forma va karta qoliplari. Oldin yangi «Onlayn kurslar» ro'yxatidagi «Kurs yaratish» va «Kurs ma'lumotlari»
eski sahifalarni ochardi. Fayllar: components/v2/academic/OnlineCourseFormV2.tsx (/online-courses/add va /:id/edit),
OnlineCourseViewV2.tsx (/online-courses/:id); eski g'ilofchi va kurs sahifasi o'zgarmadi.

**774. Bitta sahifali forma** — taxmin
Eski 4 bosqichli g'ilofchi o'rniga bitta sahifa: Asosiy (nom, nima o'rgatiladi, tavsif, USTOZ, til, bosqich, kategoriya),
Muqova va reklama video (yuklash qoidalari eskisidek), Kurs talablari (3 savol), Narx (Bepul / Pullik). Eski 4-bosqich
«Kurs materiallari» (bo'lim nomi + natija) YO'Q — tuzilma (modul → video darslar) ro'yxatdagi «Tuzilma»da yuritiladi, eski
bo'limlar u yerda modul bo'lib ko'rinadi. Saqlangach: yangi kurs — ro'yxatga, shu kurs tanlangan holda (`?course=ID`);
tahrir — kurs sahifasiga.

**775. Yangi kurs qoralama bo'lib yaratiladi** — qilindi
Eski g'ilofchi kursni darhol «Faol» qilardi va har tahrirda yana «Faol» qilardi: o'quvchi kabineti barcha e'lon qilingan
kurslarni ko'rsatadi, darssiz kurs u yerda chiqib qolardi. Endi yangi forma kursni QORALAMA qilib yaratadi, tahrir holatni
o'zgartirmaydi; e'lon qilish — ro'yxatdagi kabi, kamida bitta videoli dars bo'lsa. API (POST /api/online-courses) faqat
`published: false` kelganda qoralama yaratadi — eski g'ilofchi uchun hech narsa o'zgarmadi.

**776. Kurs sahifasi** — taxmin
Chapda: kurs haqida (muqova, reklama video, tavsif), talablar, tuzilma xulosasi («Tuzilmani ochish» — ro'yxatga). O'ngda:
ko'rsatkichlar (o'quvchilar, tugatganlar, o'rtacha test — ro'yxatdagi bilan bir manba), narx, asosiy ma'lumot, biriktirilgan
guruhlar. Tepada: Tuzilma, Tahrirlash, E'lon qilish / Qoralamaga qaytarish, o'chirish. Eski sahifadagi «Sotib olganlar» va
«Topshiriqlar» tablari YO'Q — ularning ma'lumot manbai yo'q edi (eski sahifa ham «Ma'lumot manbai yo'q» deb turardi).

**777. Kursni o'chirish qaytdi** — qilindi; savol bor
Yangi ro'yxatda o'chirish yo'q edi (eskisida bor edi) — endi kurs sahifasida, tasdiq oynasi bilan (kursni boshlagan
o'quvchilar soni ko'rsatiladi). O'quvchilar progressi (online_progress) O'CHIRILMAYDI; ro'yxat ko'rsatkichlari endi faqat
mavjud kurslar bo'yicha sanaydi (o'chirilgan kursning yozuvlari «O'quvchilar»ni shishirmaydi). *Savol:* kurs
o'chirilganda o'quvchilarning shu kurs bo'yicha progressi ham butunlay o'chirilsinmi?

**778. Guruh biriktirish — hozircha faqat qayd** — savol
Kurs sahifasida guruh biriktiriladi va ajratiladi (eskisidek, joriy filial guruhlari). Biriktirish hech narsani
cheklamaydi: o'quvchi kabinetida BARCHA e'lon qilingan kurslar ko'rinadi — sahifada shu yoziladi. Eski oynadagi «Kurs»
(kategoriya) rejimi olib tashlandi: u formadagi «Kategoriya» bilan bitta maydon edi. *Savol:* e'lon qilingan kurs faqat
biriktirilgan guruh o'quvchilariga ko'rinsinmi (guruh biriktirilmagan bo'lsa — hammaga)?

### 64-qism — Shartnoma andozasi: yaratish va tahrirlash yangi dizaynda (12.12.2026)

Rasm yo'q — v2 forma qolipi. Oldin yangi «Shartnoma» ro'yxatidagi «Yangi shartnoma» va «Tahrirlash» eski formani
ochardi. Fayl: components/v2/academic/ContractFormV2.tsx (/contract/add va /contract/:id/edit); eski forma o'zgarmadi.

**779. Bitta sahifali forma** — taxmin
Chapda: shartnoma turi va birlashtirish maydonlari (bosilsa nusxalanadi, tahrirlagichdagi «@» tugmasi esa kursor joyiga
qo'yadi). O'ngda: sarlavha va matn (tahrirlagich), pastda yopishqoq «Saqlash» paneli. Telefonda sarlavha va matn TEPADA,
maydonlar ro'yxati (~20 ta) pastda — aks holda matnga yetish uchun uzoq aylantirish kerak edi. Saqlangach — ro'yxatga.
Topilmagan id — «Shartnoma topilmadi.» xabari.

**780. Tahrirlagich xatosi tuzatildi (eski formada ham)** — qilindi
Shartnomani tahrirlashda matn BO'SH ko'rinardi — eski andoza matni tahrirlagichga tushmasdi; yozishni boshlasa, eski matn
o'chib ketib, faqat yangi yozilgani saqlanardi. «Kod ko'rinishi»dan qaytganda ham matn yo'qolardi. Sabab umumiy
RichTextEditor'da edi — tuzatildi, eski (v1) formada ham ishlaydi. Tahrirlagich faqat shu ikki formada ishlatiladi.

**781. «keys.ofertaAcceptances» maydoni** — savol
Maydonlar ro'yxatida bitta element tarjimasiz, xom kalit nomi bilan chiqadi (constants/contracts.js). O'quvchiga
biriktirilganda bu maydon doim «—» bilan to'ldiriladi — ya'ni hozir hech narsa bermaydi. Eskisida ham shunday edi,
o'zgartirmadim. *Savol:* bu maydon ro'yxatdan olib tashlansinmi yoki nom berib, biror qiymat bilan to'ldirilsinmi
(masalan, oferta qabul qilingan sana)?

### 65-qism — O'quvchi holatini o'zgartirish oynasi yangi dizaynda (12.12.2026)

Rasm yo'q — v2 oyna qolipi. Oldin yangi o'quvchilar ro'yxatlari (umumiy, aktiv, arxiv), tez panel va o'quvchi profilida
«Holatni o'zgartirish» eski oynani ochardi. Fayl: components/v2/students/StudentStatusDialogV2.tsx; eski oyna o'zgarmadi.

**782. Holat oynasi** — qilindi
Holatlar segment tugmalarida, har biriga qisqa izoh; «Arxiv» tanlansa ogohlantirish chiqadi. Qoidalar eskisidek:
«Muzlatilgan» va «Arxiv» uchun sabab majburiy (sababsiz «Saqlash» o'chiq), mavjud sabab oldindan to'ldiriladi,
«Aktiv»ga qaytarilganda sabab tozalanadi. Sozlamalardagi «Ketdi» sabablari tez tanlash tugmalari bo'lib chiqadi
(lokal bazada bunday sabab yo'q edi — bu qism ko'rib chiqilmadi). Tez panel ustida ham to'g'ri ochiladi.

### 66-qism — Xodim: soliq turlari va plastik oylik oynalari yangi dizaynda (12.12.2026)

Rasm yo'q — v2 oyna qolipi. Oldin yangi xodimlar ro'yxati va xodim profilidagi «Soliq turlari» va «Plastik oylik» eski
oynalarni ochardi. Fayl: components/v2/employees/EmployeeTaxPlastikDialogsV2.tsx; eski oynalar o'zgarmadi.

**783. Soliq turlari** — qilindi
Qoidalar eskisidek: faqat faol turlar ko'rsatiladi, lekin xodimga allaqachon biriktirilgan nofaol tur ham «nofaol»
belgisi bilan qoladi; Sozlamalarda o'chirib yuborilgan turlar saqlashda tushib qoladi; hech biri tanlanmasa — soliq
solinmaydi. Yangi: turlar ro'yxati bo'sh bo'lsa — Sozlamalar → Moliya → Soliq ga havola; o'zgarish qilib yopilsa —
«Saqlanmagan o'zgarishlar bor» tasdig'i; turlarning izohi («12% (hisoblangan oylikdan)», «500 000 so'm (qat'iy)»)
tarjima qilinadi (eskisida doim o'zbekcha edi).

**784. Plastik oylik** — qilindi
Summa maydoni; 0 yoki undan kichik — «Summa 0 dan katta bo'lsin» xatosi va saqlash o'chiq; bo'sh qoldirilsa —
biriktirilmaydi. Plastik oylik biriktirilgan xodimda chap pastda «Biriktirilmagan qilish» tugmasi. Soliqning shu
summadan hisoblanishi haqidagi izoh eskisidek saqlandi.

### 67-qism — Xodim: parol va arxivlash oynalari yangi dizaynda (12.12.2026)

Rasm yo'q — v2 oyna qolipi. Oldin xodim profilidagi «Parol» va «Arxivlash / Arxivdan chiqarish» eski oynalarni ochardi.
Fayllar: components/v2/employees/EmployeePasswordDialogV2.tsx, EmployeeArchiveDialogV2.tsx; eski oynalar o'zgarmadi.

**785. Parol oynasi** — qilindi
Joriy parol yashirin turadi, ko'z tugmasi bilan ochiladi; o'rnida holat yoziladi: «Tizim hisobi yo'q», «Parol hali
o'rnatilmagan» va h.k. Yangi parol eskisidek ochiq matn bo'lib yoziladi (admin nima yozganini ko'rsin), kamida 8 belgi.
Tizim hisobi yo'q xodimda ogohlantirish chiqadi va saqlash o'chiq; taklif yuborilgan, lekin hali faollashtirmagan xodimda —
«parol qo'yilsa taklif kuchini yo'qotadi» izohi. Ruxsat eskisidek: faqat administrator.

**786. Arxivlash oynasi** — qilindi; kichik o'zgarish
Ketish sababi ro'yxat (select) o'rniga segment tugmalar (Shaxsiy / Ish o'zgarishi / Boshqa), sana — sana tanlagich.
Xodimda aktiv o'quvchilar yoki guruhlar bo'lsa — ogohlantirish (eskisidek). Arxivdan chiqarishda sabab va sana
tozalanadi. Sarlavha endi umumiy: «Xodimni arxivlash» (eskisida «O'qituvchini arxivlash» kabi rol nomi bilan edi),
rol esa ism yonida pastki satrda.

### 68-qism — SMS yuborish oynasi yangi dizaynda (12.12.2026)

Rasm yo'q — v2 oyna qolipi. Oldin yangi dizayndagi 10 ta joy eski «SMS yuborish» oynasini ochardi: o'quvchilar
ro'yxatlari (umumiy, yangi, aktiv, arxiv), o'quvchi profili, guruh o'quvchilari, lidlar, qarzdorlar hisoboti,
tug'ilgan kunlar sahifasi va yuqori paneldagi tug'ilgan kunlar oynasi. Fayl: components/v2/students/SmsDialogV2.tsx;
eski oyna o'zgarmadi (eski dizayn ishlatadi).

**787. SMS yuborish** — qilindi; kichik o'zgarishlar
Eskisidek: shablonlar ikki manbadan («SMS shablonlari» va matni yozilgan «Avto sms»), tanlansa matn {name} o'rniga
o'quvchi ismi bilan tushadi; ota-ona raqamlari o'quvchi kartasidan; har raqamga alohida yuboriladi va jurnalga
yoziladi. Yangi:
- eski ikki tugma («Ota onaga», «Faqat ota-onaga») o'rniga ikki belgi — «O'quvchiga» va «Ota-onaga»; kartada ota-ona
  raqami yozilmagan bo'lsa «Ota-onaga» o'chiq turadi va sababi yoziladi;
- bir xil raqam (masalan, onaning raqami o'quvchinikiga teng) bir marta yuboriladi;
- matn ostida belgilar soni, necha SMS bo'lishi va jami; kirill yoki maxsus belgi bo'lsa — «bitta SMS 70 belgigacha»
  izohi; to'ldirilmagan {…} qolsa — ogohlantirish;
- bir nechta raqamdan biriga ketmasa — tugma «Qolganlarga yuborish (n)» bo'ladi, qayta bosilsa faqat yuborilmaganlarga
  ketadi (eskisida qayta bosish hammasiga qayta yuborardi);
- Enter bilan yuborilmaydi — SMS pulli, faqat tugma bilan.

### 69-qism — Guruh tanlash oynasi yangi dizaynda (12.12.2026)

Rasm yo'q — v2 oyna qolipi. Oldin o'quvchilar ro'yxatidagi «Guruhga qo'shish», o'quvchi profilidagi «Guruhga qo'shish»
va «Ko'chirish», guruh sahifasi va guruh o'quvchilari ro'yxatidagi «Boshqa guruhga ko'chirish» eski oynani ochardi.
Fayl: components/v2/groups/GroupPickerDialogV2.tsx; eski oyna o'zgarmadi.

**788. Guruh tanlash** — qilindi; o'zgarish
Eskisida guruh bosilishi bilan darhol qo'shilar/ko'chirilar edi. Endi guruh kartasi avval tanlanadi (lid oynasidagi
kabi: kurs, o'quvchilar soni, o'qituvchi, kun va vaqt), keyin «Guruhga qo'shish» yoki «Ko'chirish» tugmasi. So'rov
ketayotganda tugma kutish holatida — ikki marta bosilmaydi. O'quvchi allaqachon turgan guruhlar ro'yxatga chiqmaydi;
hammasida tursa — «Tanlash uchun boshqa faol guruh yo'q». Guruh 6 tadan ko'p bo'lsa — qidiruv (kurs, guruh,
o'qituvchi, kun, vaqt); qidiruvda bitta guruh qolsa, Enter uni tanlaydi.

**789. Savol: arxivdagi va tugagan guruhlar**
Ro'yxatda faqat yig'ilayotgan, faol va muzlatilgan guruhlar. Eski oyna arxivdagi va tugagan guruhlarni ham ko'rsatardi.
Ularga o'quvchi qo'shish yoki ko'chirish kerak bo'ladigan holat bormi? Bo'lsa — alohida «Arxivdagilarni ham ko'rsatish»
belgisini qo'shaman.

### 70-qism — Guruhga o'quvchi qo'shish oynasi yangi dizaynda (12.12.2026)

Rasm yo'q — v2 oyna qolipi. Oldin guruh sahifasidagi «O'quvchi qo'shish» eski oynani ochardi. Fayl:
components/v2/groups/AddStudentDialogV2.tsx; eski oyna o'zgarmadi.

**790. O'quvchi qo'shish** — qilindi; o'zgarish
Eskisida butun o'quvchilar ro'yxati brauzerga yuklanib, ochiladigan ro'yxatdan tanlanardi. Endi ism yoki telefon
bo'yicha serverda qidiriladi (filial qamrovi eskisidek). Guruhda turganlar natijada «guruhda» belgisi bilan chiqadi,
tanlab bo'lmaydi. Tanlangan o'quvchi karta bo'lib ko'rinadi, × bilan boshqasini tanlash mumkin. «Darslar boshlangan
sana» (sukut — bugun) va «Qarz shu kundan…» izohi eskisidek.

**791. Savol: aktiv bo'lmagan o'quvchi**
Muzlatilgan yoki arxivdagi o'quvchi ham qidiruvda chiqadi va qo'shiladi, faqat «holati o'zgarmaydi» ogohlantirishi
bilan. Ularni guruhga qo'shishni butunlay taqiqlash kerakmi?

### 71-qism — Lid: filialga yo'naltirish, chek va izohlar yangi dizaynda (12.12.2026)

Rasm yo'q — v2 oyna qolipi. Oldin lid kartasidagi «Boshqa filialga yo'naltirish», lidlar ro'yxatidagi «Chek» va
«Izohlar» eski oynalarni ochardi. Fayllar: components/v2/leads/BranchPickerDialogV2.tsx, LeadReceiptDialogV2.tsx,
LeadNotesPanelV2.tsx; eski oynalar o'zgarmadi.

**792. Filialga yo'naltirish** — qilindi; o'zgarish
Filiallar radio kartalarda; lidning hozirgi filiali (bir hovuzdagi binolar bilan) «Hozirgi filial» belgisi bilan
o'chiq, allaqachon yo'naltirilgani «Yo'naltirilgan» belgisi bilan. Tanlab «Yo'naltirish» yoki Enter; strelkalar bilan
yurish mumkin.

**793. Chek va izohlar** — qilindi
Chek ko'rinishi va chop etish eskisidek (bosma qolipi o'sha). Izohlar paneli o'ng pastki burchakda, eskisidek: izoh
yozib Enter, Esc bilan yopiladi.

**794. Barcha yangi oynalar: Enter radio kartada** — qilindi (umumiy o'zgarish)
Oyna pastida «Enter — saqlash» deb yozilgan, lekin radio kartaga fokus tushganda Enter hech narsa qilmasdi. Endi
tanlangan radio kartada Enter saqlaydi, tanlanmaganida avval uni tanlaydi. Bu lidni guruhga qo'shish oynasiga ham
tegishli (components/v2/form/V2Dialog.tsx).

### 72-qism — Eski hisobot manzillari yangi katalogga yo'naltirildi (12.12.2026)

Rasm yo'q. Eski manzillar v2 rejimida o'z sahifasini emas, hisobotlar katalogidagi yangi sahifani ochadi:
reports-unpaid → /reports/qarzdorlar, reports-funnel → /reports/sotuv-voronkasi, reports-teachers-perf →
/reports/oqituvchilar-samaradorligi, reports-admins-perf → /reports/adminlar-samaradorligi, reports-discounts →
/reports/chegirmalar, reports-leave-reasons → /reports/ketish-sabablari, reports-rooms → /reports/xonalar;
finance-tx-types/add va finance-tx-types/[id] → /finance-tx-types (yangi sahifada oynada ochiladi). Moliya rejasi,
qabulxona, egasi bosh sahifasi, kategoriyalar, chegirmalar va arxiv sahifalaridagi havolalar ham to'g'ridan-to'g'ri
yangi manzilga o'tkazildi. Klassik rejimda hammasi eskisidek.

**795. Savol: faqat klassik qolgan ikki sahifa**
seasonal-assessment/add va nazorat-davomat/viewing hali yangi dizaynga ko'chirilmadi — ular v2 menyudan
ochilmaydi. Ularni ham ko'chiraylikmi yoki klassik rejimda qolaversinmi?

### 73-qism — Yoqish/o'chirish tugmasi (V2Switch) (12.12.2026)

**796. Umumiy tugma** — qilindi
Sozlamalardagi «Davomat ogohlantirishi», «Markaz ma'lumotlari» va «So'rovnoma» sahifalarida har biri o'zicha
chizilgan almashtirgichlar bitta umumiy komponentga (components/v2/ui/V2Switch.tsx) o'tkazildi: klaviatura
(Space/Enter), fokus halqasi va o'chiq holat bir xil.

### 74-qism — Xodim formasi, qo'shimcha maydon va ish haqi sozlamasi yangi dizaynda (12.12.2026)

Fayllar: components/v2/employees/EmployeeFormDialogV2.tsx, EmployeeCustomFieldDialogV2.tsx,
EmployeeSalaryConfigDialogV2.tsx. Saqlanadigan ma'lumot eski oynalarnikidan farq qilmaydi.

**797. Xodim qo'shish/tahrirlash** — qilindi
Bo'limlar: «Asosiy ma'lumotlar», «Ish ma'lumotlari», qo'shimcha maydonlar. O'chirilgan filialdagi biriktirishlar
eskisidek saqlanib qoladi; filiallar yuklanmagan bo'lsa saqlash to'xtatiladi.

**798. Ish haqi sozlamasi** — qilindi; o'zgarish
Sanalar «kk.oo.yyyy» ko'rinishida yoziladi. Chala yoki noto'g'ri sana, yoki tugash sanasi boshlanishidan oldin
bo'lsa saqlanmaydi (eskisida brauzer sana maydoni chala sanani jim o'chirib yuborardi). Tugash sanasi kelajakda
bo'lsa eskisidek tasdiq so'raladi.

**799. Savol: o'chirilgan filialdagi oklad**
Ish haqi oynasi (eskisi ham) faqat hozir mavjud filiallarni ko'rsatadi va saqlaganda o'chirilgan filialdagi
biriktirishni tushirib yuboradi. Xodim formasi esa ularni saqlab qoladi. Ish haqi oynasi ham saqlab qolsinmi?

### 75-qism — Tanga do'koni va hamyon oynalari (12.12.2026)

**800. Do'kon** — qilindi
Mahsulot qo'shish/tahrirlash (rasm yuklash bilan), chegirma, o'chirish, sotish va qaytarish oynalari yangi
dizaynda (ShopDialogsV2.tsx). So'rovlar eskisidek.

**801. Hamyon** — qilindi
Tanga berish/ayirish, bekor qilish va «tavsiya» (referral) oynalari yangi dizaynda (WalletDialogsV2.tsx).

**802. Savol: hamyon va eski o'quvchi profili**
Reytingda qatorni bosganda eski «o'quvchi profili» oynasi o'rniga yangi hamyon paneli ochiladi. Eski oynadagi
hamma bo'limlar panelda bormi — ko'rib chiqib, yetishmayotgani bo'lsa ayting.

### 76-qism — Proyektor (12.12.2026)

**803. Ekranga chiqarish** — qilindi
Reytingdagi «Ekranga chiqarish» yangi oynada (ProjectorV2.tsx): to'liq ekran, top-5, Esc bilan yopiladi.

### 77-qism — UzBMB: eski natijalar (12.12.2026)

**804. Eski natijalar** — qilindi
«Imtihon» sahifasidagi «Eski natijalar» endi yangi dizaynda (UzbmbV2.tsx, UzbmbV2Dialogs.tsx): natija kiritish,
Excel'dan yuklash, o'chirish. Ballar hisobi eskisidek.

### 78–79-qism — Xodim topshiriqlari (12.12.2026)

**805. Topshiriq kartasi va turlari** — qilindi
Topshiriq tafsiloti o'ngdan ochiladigan panelda (TaskDetailDrawerV2.tsx), turlar ro'yxati va tahriri yangi oynada
(TaskTypesDialogV2.tsx).

**806. Jarimalar, statistika, sozlamalar** — qilindi
Uchala yorliq yangi dizaynda (TaskFinesV2, TaskStatsV2, TaskSettingsV2). Sozlamalarni saqlash eskisidek.

### 80–81-qism — Cheklar va kassa amali tafsiloti (12.12.2026)

**807. Oylik cheki** — qilindi (SalaryReceiptDialogV2.tsx). Chop etish qolipi eskisidek.

**808. Kassa cheki, amal tafsiloti, tahrir tarixi** — qilindi
Kassa sahifasi va umumiy chek oynasi (ReceiptHost) endi yangi oynalarni ishlatadi. Amalni bekor qilish shartlari
va so'rovi eskisidek.

### 82-qism — Tanga sabablari oynalari (12.12.2026)

**809. Sabab qo'shish/tahrirlash/o'chirish** — qilindi; o'zgarish
Sozlamalar → Tangalar sahifasidagi uchta oyna yangi dizaynda (CoinReasonDialogsV2.tsx). Yangi: saqlanmagan
o'zgarish bo'lsa yopishdan oldin so'raladi, Enter saqlaydi, o'chirish tugmasi ikki marta bosilsa ham bitta so'rov
ketadi.

### 83-qism — Kassa oynalari, ustoz almashuvi va egasi noma'lum to'lovlar (12.12.2026)

**810. Kassalar** — qilindi
Kassa yaratish/tahrirlash/o'chirish, to'lov turlari orasida ko'chirish, dividend/investitsiya, kunlik topshiruv
va «Kassa amali» ichidagi oylik/guruhlar ma'lumoti yangi oynalarda. So'rovlar eskisidek.

**811. Ustoz almashuvi** — qilindi
Oylik hisobidagi «Ustoz almashuvi» oynasi yangi dizaynda; bo'lish usuli, dars kunlari va hisob eskisidek. Enter
endi saqlamaydi (tasodifan saqlab yuborilmasin).

**812. Egasi aniqlanmagan to'lovlar** — qilindi
Integratsiyalar sahifasidagi oyna yangi dizaynda: nomzod kartalari («ustozi mos» belgisi), ro'yxatda yo'q
bo'lsa hamma o'quvchidan qidirish, «Oldingisi/Keyingisi».

**813. Savol: umumiy tugma o'zgarishi**
Asosiy (ko'k) tugma o'chiq holatda endi biroz xira ko'rinadi (hamma yangi oynalarda). Shunday qolsinmi?

**814. Savol: «Mohira» yordamchi paneli** — javob: 821–822
Yuqori paneldagi AI yordamchi paneli hali eski dizaynda. Uni ham ko'chiraylikmi?

**815. Brauzerda sinaldi** — qilindi (13.12.2026)
72–83-qismlar lokal serverda bosib ko'rildi: kassa (yaratish, tahrir, o'chirish, kirim/chiqim, ko'chirish, chek, bekor
qilish, tahrirlar tarixi, topshirish), xodim formasi va oylik sozlamasi, «Oylik ma'lumoti» va «Guruhlar» oynalari,
ustoz almashuvi, oylik cheki, tanga sabablari, do'kon, hamyon (tanga yozish, bekor qilish, taklif), proyektor,
topshiriqlar (tur, sozlama, berish, bekor qilish), UzBMB va egasi aniqlanmagan to'lovlar. Hisob-kitoblar eskisidek.
Bitta kamchilik tuzatildi: «Ustoz almashuvi» oynasida «Kalendar kunlari bo'yicha» yozuvi kesilib qolardi.

**816. Yon menyuda «UzBMB» belgilanishi** — qilindi (13.12.2026)
«Imtihon → UzBMB» ochilganda yon menyuda endi «UzBMB» belgilanadi (avval «Sarhisob» yonib turardi);
«Sarhisob» yorlig'iga qaytilganda — «Sarhisob». Boshqa bandlarning belgilanishi o'zgarmadi.

### 84-qism — O'quvchilar davomatini ko'rish (13.12.2026)

**817. Davomatni ko'rish sahifasi** — qilindi; o'zgarish
«O'quvchilarni davomatini ko'rish» sahifasi yangi dizaynda: «Keldi»/«Ketdi», sana oralig'i, o'quvchi tanlash, jami soni.
Yangi: ro'yxat sahifalarga bo'linadi (eskida hammasi bitta ro'yxatda edi). Eski `?studentId=` havolalari ham ishlaydi.

**818. «Davomat nazorati»da yangi tugma** — o'zgarish (869 da yopildi)
Yangi dizayndan bu sahifaga kirish yo'li yo'q edi. «Davomat nazorati» sahifasiga, Excel yoniga, «O'quvchilarni
davomatini ko'rish» tugmasi qo'shildi. Shu joy ma'qulmi?

### 85-qism — Baholash qo'shish, eski ball tizimi (13.12.2026)

**819. Savol: eski ball tizimi kerakmi?** (870 da yopildi)
«Baholash qo'shish» (oyiga bitta ball va izoh) yangi dizaynda. Saqlash eskisidek, keyin eski ro'yxatga (`?classic=1`)
qaytadi, chunki ro'yxatning yangi versiyasi — kurs mezonlari bo'yicha chorak baholash. Sahifada shu haqda ogohlantirish
bor. Eski ball tizimi hali kerakmi yoki keyinroq butunlay olib tashlaymizmi?

### 86-qism — «Balans» hisoboti (13.12.2026)

**820. Balans hisoboti** — qilindi; savol (871 da yopildi)
Xodimlar balansi (bonus, avans, jarima, qoldiq) hisobotlar uslubida: yuqorida to'rtta jami, manfiy qoldiq qizil,
Excel/PDF. Hisob eskisidek (bekor qilinganlar sanalmaydi); eskisi bilan bir xil raqam chiqishi tekshirildi. Sahifa
avvalgidek menyuda va «Barcha hisobotlar» ro'yxatida yo'q — faqat havola bilan ochiladi. Ro'yxatga qo'shaylikmi?

### 87-qism — «Mohira» AI paneli (13.12.2026)

**821. Mohira paneli yangi ranglarda** — qilindi
Yuqori paneldagi «MohirAI» tugmasi ochadigan panel (to'liq ekran, suzuvchi oyna, tarix, yozish maydoni, misollar)
endi yangi dizayn ranglari va shriftida, qorong'i rejimda ham. Ishlashi o'zgarmadi; eski dizayndagi panel avvalgidek.
Lokal kompyuterda AI kaliti yo'q — javob yozish sinalmadi, faqat ko'rinish tekshirildi.

**822. Savol: Mohira — to'liq qayta chizish** (872 da yopildi)
814-savolga javob: hozircha ranglar almashtirildi xolos. 514-banddagi to'liq qayta chizish (yangi sarlavha, javobdagi
jadvallar, «Manba» qatori, yon panel) hali ochiq. Qilamizmi?

### 88-qism — «Sovg'a byudjeti» (13.12.2026)

**823. Sovg'a byudjeti** — qilindi
Sozlamalar → Gamifikatsiya → «Sovg'a byudjeti» endi yangi dizaynda (ilgari menyudan eski tab ochilardi). Har filial
uchun oylik chegara, shu oy berilgan buyumlar tannarxi va qoldiq. Qoldiq manfiy bo'lsa qizil. Maydondan chiqqanda
yoki Enter bosilganda saqlanadi, bo'sh qoldirilsa — cheklanmagan. Ishlashi eskisidek.

### 89-qism — Hamkorlar va 3-shaxslarni tahrirlash (13.12.2026)

**824. Hamkorlar sahifasida tahrirlash va o'chirish** — qilindi
«Hamkorlar va 3-shaxslar» sahifasida har qatorda «Tahrirlash» va «O'chirish» tugmalari bor. Ilgari bu ish eski tabda
edi. Ulush kasr bo'lishi mumkin (12,5%). Tahrirlashda «Qolgan ulush» shu hamkorning ulushini hisobga oladi. Eski
`/settings-finance?tab=partners` va `?tab=third-persons` manzillari direktorni yangi sahifaga o'tkazadi.

**825. Savol: direktor bo'lmagan xodim** — savol (873 da yopildi)
Yangi sahifa faqat direktor uchun. Ilgari ro'yxatni «Sozlamalar → Moliya» ruxsati bor xodim ham tahrirlay olardi. Unga
eski tab qoldirildi. Bu ro'yxatlar ham faqat direktorniki bo'lsinmi yoki shunday qolsinmi?

### 90-qism — Soliqlar va foiz darajalarini tahrirlash (13.12.2026)

**826. Oylik va soliq sahifasida tahrirlash** — qilindi
«Oylik va soliq» sahifasidagi «Soliq va ushlanmalar» hamda «Foiz darajalari» kartalarida qo'shish, tahrirlash va
o'chirish bor. Soliq oynasida turi tanlanadi (Foiz yoki Aniq summa), mos maydon ko'rinadi, holati Faol/Nofaol. Foiz
0 dan katta va 100 dan oshmasligi tekshiriladi. Eski `?tab=tax` va `?tab=monthly` manzillari direktorni shu
sahifaga o'tkazadi.

**827. Savol: foiz darajasi nomi bilan bog'langan** — savol
Xodim kartasidagi «Oladigan foizi» darajaga NOMI bilan bog'langan. Darajaning nomini o'zgartirsangiz yoki uni
o'chirsangiz, shu xodimlarning foizi topilmay qoladi. Eski tabda ham shunday edi. Endi oyna va o'chirish tasdig'ida
ogohlantirish bor. Nom o'zgarganda xodim kartalari ham avtomatik yangilansinmi yoki xodimi bor darajani o'chirish
taqiqlansinmi?

### 91-qism — «O'quvchi toifalari» (13.12.2026)

**828. O'quvchi toifalari** — qilindi
O'quvchi kartasidagi «Kategoriya» ro'yxati (`/edu-category?tab=oquvchi`) yangi dizaynda: qo'shish, tahrirlash,
o'chirish. Kurs kategoriyalari sahifasidagi havola endi shu yerga olib boradi (ilgari «eski ko'rinish» edi).

**829. Qolgan eski oynalar** — reja
Yangi dizayndan hali eski ko'rinishda ochiladiganlar:
- ~~xodim profilining «Batafsil» tablari~~ — 92–94-qismlarda qilindi (830);
- «Sozlamalar → Savdo»ning eski tablari (rang, hashtag, toifa, maydon);
- «Sozlamalar → Umumiy»dagi «Foydalanuvchi sozlamalari».

### 92–94-qismlar — Xodim profili: «Batafsil» tablari (13.12.2026)

**830. «Batafsil» tablari yangi dizaynda** — qilindi
Xodim profilidagi «Batafsil» kartasida ilgari eski profilga 9 ta havola turardi. Endi eski profilning ma'lumotli 11
tabi shu kartaning o'zida ochiladi:
- 92-qism: «Tranzaksiyalar tarixi» va «O'quvchilar to'lovlari» — sana, turi, guruh va o'quvchi filtri, sahifalash,
  «Oyligiga ta'siri» va «Qoldiq keyin/oldin» ustunlari. Raqamlar eski profil bilan solishtirildi — bir xil.
- 93-qism: «Avans tarixi», «Oylik tarixi», «Balans tarixi», «KPI». Avans va oylik ro'yxati ustida endi
  «Jami (bekor qilinganlarsiz)» summasi bor — eskisida yo'q edi.
- 94-qism: «To'lanmagan to'lovlar», «To'lanmagan tarixi», «Ish soati» (turniket), «O'qituvchining hisoboti»,
  «Eslatma» (qo'shish va tasdiq bilan o'chirish).
Tab manzilda turadi (`?tab=kpi` …), eski havolalar ham shu tabni ochadi. Har tab ma'lumotini faqat birinchi
ochilganda so'raydi (eskisi 15 so'rovni birdaniga yuborardi). Pul ko'rsatadigan tab (Balans, KPI, avans, oylik)
manbalaridan birortasi kelmasa — chala raqam emas, xato va «Qayta urinish» chiqadi. Eski profil — «⋯ → Eski
ko'rinishda ochish».

**831. Manbasi yo'q 5 tab ko'chirilmadi** — taxmin
Eski profildagi «Reyting», «Qo'ng'iroqlar», «Harakatlar tarixi», «Harakatlar auditi» va «Ish soati tarixi» tablari
hech qanday ma'lumot ko'rsatmasdi — faqat «ma'lumot yig'ilmaydi» yozuvi edi. Yangi dizaynda ular yo'q.
*Taxmin:* ma'lumot yig'ila boshlaganda qo'shiladi.

**832. Savol: «Tablarni sozlash»** — savol
Eski profilda admin tablarni yashira oladi («Tablarni sozlash»). Yangi profil shu sozlamani hisobga oladi —
yashirilgan tab ko'rinmaydi, hammasi yashirilgan bo'lsa hammasi ko'rinadi. Lekin sozlashning o'zi hozircha faqat
eski profilda. Yangi dizaynda ham kerakmi?

### 95–98-qismlar — O'quvchi kartasi: qolgan eski tablar (13.12.2026)

**833. Eski kartaning tablari yangi dizaynda** — qilindi
O'quvchi kartasining eski tablari endi yangi sahifada. Eski havolalar (`?tab=…`) ham yangisini ochadi:
- 95-qism: «Tahrirlash» oynasi to'liq bo'ldi. Ilgari unda faqat ism, telefon, tug'ilgan sana, kategoriya va
  ota-ona bor edi. Endi qo'shilgan bo'limlar:
  - «O'qish»: sinf, dars vaqti, o'qish tili, to'lov sanasi, o'qish joyi, maqsadidagi universitet;
  - ota-onaning ish joyi;
  - «CRM»: moderator, qarzdorlik limiti, marketing so'rovnomasi, teglar, izoh.
  Eski «Moderatorni tahrirlash» va «Qarzdorlik limiti» tablari shu oynani CRM bo'limida ochadi.
- 96-qism: «Manzil» bo'limi shu oynada. Unda mahalla, uy manzili, mo'ljal, yashash turi («O'quvchilar
  manzillari» sahifasidagi oyna bilan bir xil) va eski tabdagi «boshqa manzillar» ro'yxati (qo'shish, o'chirish)
  bor. Eski tabdagi soxta xarita olib tashlandi.
- 97-qism: chap kartadagi «Tanga» katagi bosiladigan bo'ldi. U o'quvchi hamyonini ochadi: tanga tarixi,
  filtrlar, bekor qilish va istaklar.
- 98-qism: «Eski tizimdagi to'lovlar (09.2026 gacha)» havolasi endi eski kartaga o'tkazmaydi, o'z oynasini
  ochadi. Oynada jadval bor: sana, summa, to'lov turi, nomi, izoh, qabul qilgan, holati. Ustida
  «Jami (bekor qilinganlarsiz)» summasi turadi. Bu yozuvlarni faqat ko'rish mumkin.
Tahrirlashda faqat o'zgargan maydonlar yuboriladi. Tegilmagan telefon bazadagi shaklida qoladi.

**834. Savol: qarzdorlik limiti nimaga ta'sir qilishi kerak?** — savol (868 da yopildi)
«Qarzdorlik limiti» eski kartada ham, yangisida ham faqat saqlanadi. U hech qayerda hisobga olinmaydi:
to'lov oynasi, qarzdorlar ro'yxati va SMS eslatmalar unga qaramaydi. Oynada buni ochiq yozdik: «Hozircha faqat
saqlanadi». Limit nima qilishi kerak? Variantlar: limitdan oshgan qarzdorni ro'yxatda ajratib ko'rsatish yoki
darsga kiritishni to'xtatish.

**835. «Blok», «Buyurtma», «LTV» olib tashlandi; «Shartnoma biriktirish» hozircha eski** — taxmin (839 da yopildi)
Eski kartadagi «Blok xolatini tekshirish», «Buyurtma» va «LTV» tablari hech qanday ma'lumot o'qimasdi, qo'lda
yozilgan namunani ko'rsatardi. Yangi dizaynda ular yo'q, eski havolasi «Umumiy»ni ochadi.
«Shartnoma biriktirish» (shablon ko'rinishi) hozircha faqat eski kartada (`?tab=shartnoma-biriktirish`).
*Taxmin:* keyingi qismlardan birida «Shartnomalar» oynasiga qo'shiladi.

**836. Eski to'lovlar arxivi filial bilan cheklandi** — qilindi
`/api/legacy-entries` ilgari o'quvchi id'si bo'yicha hech qanday tekshiruvsiz javob berardi. Id'ni qo'lda yozib,
boshqa filial o'quvchisining eski to'lovlarini ko'rish mumkin edi. Endi o'quvchi kartasi bilan bir xil
qoida ishlaydi: boshqa filialning o'quvchisi uchun «O'quvchi topilmadi» qaytadi.

### 99–102-qismlar — Do'kon chegirmalari, Manbalar diagrammasi, shartnoma ko'rinishi, eski havolalar (13.12.2026)

**837. Do'konda «To'lovga chegirmalar» ro'yxati** — qilindi
99-qism. Ilgari bu ro'yxat faqat eski do'kon sahifasida edi (`/gamification-shop?classic=1`). Endi u yangi
do'konning «Sovg'alar» tabi pastida, har oy uchun alohida jadval: shu oy va keyingi oy to'lovlariga.
- Ustunlar: o'quvchi (kartasiga havola), kurs va ustoz, oylik narx, chegirma (summa va foiz), to'lanadi, holat
  («Qo'llandi · sana» yoki «To'lov kutilmoqda»).
- Sarlavha yonida: nechta chegirma va jami summa.
- Faqat direktor va filial admini ko'radi (eskisidagidek). Do'kon tepasidagi filial tanlovi bo'yicha
  ajratiladi. Buning uchun do'kon javobiga chegirmaning filiali qo'shildi.
Eski jadvaldagi «Ustoz foizi» ustuni o'rniga sarlavha ostida bitta qator turadi: «ustoz foizi to'liq narxdan
hisoblanadi». Eski ustun har qatorda faqat oylik narxni qaytarardi.

**838. Manbalar: «O'quvchilar oqimi» diagrammasi yangi oynada** — qilindi
100-qism. «Manbalar» sahifasi pastidagi havola ilgari eski sahifani ochardi (`/sales-sources?view=old`).
Endi u o'z oynasini ochadi. Oynadagi ma'lumot eski sahifa bilan bir xil manbadan olinadi (o'quvchi kartasidagi
«Manba», butun davr, filial qamrovida):
- uchta raqam: eng ko'p manba (2-o'rindan farqi bilan), manbasi ma'lum, ko'rsatilmagan;
- «Manbasi ko'rsatilgan o'quvchilar» chizig'i va 04.09.2026 izohi;
- har manba bo'yicha chiziq, soni va ulushi; ostida «Jami (manbasi ma'lum)».
Eski sahifadagi «Manbalar ro'yxati» tugmasi oynaga qo'yilmadi: ro'yxatni «Manbalar» sahifasining o'zi
boshqaradi. Eski sahifa `?view=old` bilan ochilaveradi, lekin yangi dizayndan unga havola qolmadi.

**839. «Shartnoma biriktirish» — «Shartnoma ko'rinishi» oynasi** — qilindi (savoli 876 da yopildi)
101-qism. Bu o'quvchi kartasidagi oxirgi eski tab edi (835-banddagi taxmin shu bilan yopildi). Endi
«⋯ → Shartnoma ko'rinishi» oynasi bor, eski havola (`?tab=shartnoma-biriktirish`) ham uni ochadi.
- Andoza tanlanadi, matni shu o'quvchining ma'lumoti bilan to'ldiriladi. Andoza bitta bo'lsa, o'zi tanlanadi.
- Andozada bor, lekin kartada bo'sh maydon sariq yorliq bilan ko'rinadi. Tepada «To'ldirilmagan: …»
  qatori va «Ma'lumotlarni tahrirlash» tugmasi turadi. Eskisida bunday joyga «—» qo'yilardi, nima
  yetishmasligi ko'rinmasdi.
- Bazada umuman yo'q tokenlar (kategoriya ID, so'rov ID, takliflar soni, teg ID lari, oferta) eskisidagidek
  «—» bo'lib qoladi.
- Eski tabdagi forma maydonlari (ism, ota-ona, manzil …) bu oynaga ko'chirilmadi: ular «Tahrirlash»
  oynasida bor (95-qism).
- Andoza matnidagi xavfli teglar olib tashlanadi. O'quvchi ma'lumoti HTML sifatida o'qilmaydi.
- Tanlangan andoza eskisidagidek saqlanmaydi, chunki bazada buning uchun maydon yo'q. Oynada shu ochiq yozilgan.
*Savol:* shartnomani shu oynadan chop etish yoki PDF qilib olish kerakmi? Eskisida bu yo'q edi.

**840. Savol: eski «Funksionallik» va «Foydalanuvchi filtrlari» tablari kerakmi?** — savol
102-qism. «Markaz ma'lumotlari» pastidagi havola ilgari eski «Umumiy sozlamalar»ga olib borardi.
Endi uning o'rnida yangi sahifalarga havolalar turadi: «Ish kunlari va bayramlar», «Ommaviy oferta»,
«Funksiyalar», «Obuna va to'lov».
Eski sahifada yana ikki tab bor edi: «Funksionallik» kartalari va «Foydalanuvchi filtrlari». Ular
sozlamani saqlaydi, lekin uni tizimda hech qaysi kod o'qimaydi. Shuning uchun ulardagi o'zgarish hech narsaga
ta'sir qilmaydi. Shu sababli yangi dizayndan ularga havola qo'yilmadi.
Eski «Chek», «Obuna» tablarining kalitlari ham o'qilmaydi. Yangi «Markaz ma'lumotlari» va «Obuna va to'lov»
sahifalari o'z ma'lumotidan foydalanadi.
To'g'ridan-to'g'ri manzil (`/settings-general?tab=general`) bilan eski tablar ochilaveradi.
Bu tablarni butunlay olib tashlaymizmi?

**841. Eskirgan havola va izohlar tuzatildi** — qilindi
102-qism:
- «So'rovnoma sahifasi»dagi havola endi eski Lidlar tabiga emas, «Lid sozlamalari» sahifasiga olib boradi.
  Rad sabablari va boshqa lid ro'yxatlari hammasi o'sha yerda.
- Kod izohlarida «oyna hozircha eski» degan joylar yangilandi. Bu oynalar allaqachon yangi dizaynda edi:
  - guruh sahifasidagi o'quvchi qo'shish va guruh tanlash;
  - xodimlar ro'yxatidagi tahrir, soliq va plastik;
  - do'kondagi to'lovga chegirma berish;
  - onlayn kurs yaratish.

### 103–114-qismlar — Sozlamalar eski tablari, Avto SMS, ball ro'yxati, xodim tablari, ommaviy sahifalar (13.12.2026)

**842. Eski sozlama tablaridan yangi sahifalarga yo'naltirish** — qilindi; taxmin
103-qism. Yangi dizaynda eski sozlama tabi ochilsa (`/settings-general?tab=…`, `settings-academic`, `settings-sales`,
`settings-finance`, `settings-gamification`), o'sha ish turgan yangi sahifaga o'tkaziladi. Masalan: «Bayramlar» →
«Ish kunlari va bayramlar», «Hashtag»/«Rang» → «Lid sozlamalari → Teglar», «KPI/KVI» → «Bonus sozlamalari»,
«Sovg'alar» → «Do'kon». Qoidalar `lib/settingsMovedTabs.ts` da.
- Faqat foydalanuvchi yangi sahifani ocha olsa yo'naltiriladi (admin yoki rolida o'sha bo'lim bor). Aks holda eski tab ochiladi.
- `&classic=1` bilan eski tab har doim ochiladi.
- *Taxmin:* «Funksionallik», «Chek» va «Foydalanuvchi filtrlari» tablarini hech qaysi kod o'qimaydi (840), shuning uchun
  ular «Funksiyalar» va «Markaz ma'lumotlari» sahifalariga yo'naltirildi. Eski tab `classic=1` bilan ochiladi. 840 shu bilan yopiladi.
- Admin bo'lmagan foydalanuvchi bilan brauzerda sinalmadi.

**843. «Avto SMS»** — qilindi; savol (877 da yopildi)
104-qism. Sozlamalar → Umumiy → «Avto SMS» (`/settings-sales?tab=auto-sms`). Sozlama eskisidagi kalit va shaklda
saqlanadi. O'zgaruvchilar kursor turgan joyga qo'yiladi.
Sahifada ochiq yozilgan: bu sozlamani hozir hech qaysi kod o'qimaydi, ya'ni SMS avtomatik ketmaydi (eskisida ham shunday edi).
*Savol:* avtomatik yuborishni ishga tushiramizmi yoki bo'limni yashiramizmi?

**844. Eski ball ro'yxati yangi dizaynda** — qilindi; taxmin (870 da yopildi)
105-qism. «Baholash qo'shish»dan keyin endi eski sahifaga emas, `/seasonal-assessment?view=ball` ga qaytiladi.
U yerda oylik ballar ro'yxati, tahrir, o'chirish va Excel/CSV bor. «Sana» ustuni «Oy» deb nomlandi.
*Taxmin (819):* eski ball tizimi qoladi va ikkala ro'yxat yonma-yon turadi. Olib tashlash qarori hali sizda.

**845. «Tablarni sozlash» yangi profilda** — qilindi
106-qism. Xodim profili → «⋯» → «Tablarni sozlash». Belgini bosish darhol saqlanadi, kamida bitta tab ochiq qoladi.
Eski profil bilan bitta sozlama: yangisida yo'q tablarning holati o'zgarmaydi. Eskisidagidek sahifani ko'ra
oladigan har kimga ochiq. 832 shu bilan yopiladi.

**846. Telegram Mini App «Profilim» yangi dizaynda** — qilindi; savol (878 da yopildi)
107-qism. Xodimlar botidagi «👤 Profilim» endi yangi profilni faqat ko'rish rejimida chizadi. Hamma so'rov avvalgidek
`/api/xodim/data` orqali va faqat u ruxsat bergan manzillarga ketadi.
- Bu rejimda tahrir, avans, topshiriq, parol, «Eslatma» tabi, Face ID va «Xodimlar» havolalari yo'q.
- «Guruhlar va jadval» va «Topshiriqlar» kartalari ham yo'q, chunki ularning manbasi Mini App ruxsat ro'yxatida emas.
  Bugungi darslar tepadagi kartada bor.
- Telegram ichida sinalmadi (initData kerak). Faqat kod va CRM'dagi profil tekshirildi.
*Savol:* Mini App'da guruhlar jadvali kerakmi? Kerak bo'lsa, `/api/xodim/data` ga xodimning o'z guruhlari qo'shiladi.

**847. «Tezlik sinovi» (/tezlik)** — qilindi
108-qism. O'lchash mantiqi eskisidek.

**848. «Face ID sinovi» (/xodim/yuz-sinov)** — qilindi; taxmin
109-qism. Sahifa yangi dizaynda. Kamera oynasining ichki ko'rinishi (FaceCapture) eskicha qoldi.
U «Ishga keldim» va faollashtirishda ham ishlatiladi, shuning uchun alohida qilinadi.

**849. Akkauntni faollashtirish (/activate)** — qilindi; taxmin
110-qism. Bosqichlar va so'rovlar eskisidek. Tasdiqlash kodi endi bitta maydon (telefon SMS kodni o'zi qo'yadi).
Eskisida chetda qolib ketgan «Kassalar» rasmi olib tashlandi.

**850. Ommaviy imtihon natijalari (/natijalar)** — qilindi
111-qism. Guruh va markaz havolalari (`/natijalar/<kalit>`, `/natijalar/markaz/<kalit>`) ham yangi dizaynda.

**851. «Bepul sinov darsi» so'rovnomasi (/sorovnoma)** — qilindi; taxmin
112-qism. Savollar va yuboriladigan ma'lumot eskisidek. Animatsiya va avtomatik aylantirish olib tashlandi.
Daraja shkalasi oddiy surgich bo'ldi.

**852. O'quvchining shaxsiy sahifasi (/me/…, Mini App)** — qilindi; taxmin
113-qism. O'yin sahifasi yangi dizaynda, mavzu (yorug'/qorong'i) eskisidek saqlanadi.
Xabarnomadagi «Bekor qilish» tugmasi yo'q.

**853. «Ishga keldim» (/xodim/keldim)** — qilindi
114-qism. Telegram tekshiruvi, joylashuv va yuz bosqichlari eskisidek.

**854. Ommaviy sahifalar hamma uchun almashadi** — taxmin; savol (881 da yopildi)
108–114-qismlardagi sahifalar CRM tashqarisida (login yo'q). Ular `uiSwitchEnabled()` bo'lgan joyda hamma uchun yangi
dizaynda ochiladi. Prod'da bu 17.10.2026 dan yoqiq, ya'ni `main` ga chiqqach hamma tashrif buyuruvchi yangisini ko'radi.
Eskisi `?classic=1` bilan ochiladi. Hammasi lokal sinovda telefon kengligida (375px) gorizontal siljishsiz ochildi.
*Savol:* telefonda ko'rib chiqqach, eskilarini qachon olib tashlaymiz?

### 115–118-qismlar — oxirgi eski bo'laklar: kabinet «Tangalar», shartnoma muharriri, Face ID oynasi, 404 (14.12.2026)

Yangi qidiruv: yangi dizayndagi komponentlar ichida eski ko'rinishli bo'laklar qidirildi. Bundan tashqari CRM
tashqarisidagi sahifalar va maxsus fayllar (404, yuklanish) ko'rildi. To'rtta bo'lak topildi va hammasi qilindi.

**855. O'quvchi kabinetidagi to'liq «Tangalar» ko'rinishi** — qilindi
115-qism. Kabinetdagi «Tangalar» tabidan ochiladigan to'liq ko'rinish (do'kon, tarix, istak qo'shish) eski
o'yin sahifasini ko'rsatardi. Endi uning yangi versiyasi (113-qism, /me bilan bitta) ochiladi. API va mantiq bir xil.
Telegram ichida sinalmadi (initData kerak).

**856. Shartnoma andozasi muharriri** — qilindi
116-qism. «Shartnoma qo'shish/tahrirlash»dagi matn muharriri endi yangi dizayn ranglari va burchaklarida.
«Shrift o'lchami» va «Format» tanlovlari yangi ro'yxat bilan. Sinovda belgilangan matnga o'lcham va sarlavha
to'g'ri qo'llandi, kursor muharrirda qoldi. Eski sahifadagi muharrir o'zgarmadi.

**857. Face ID kamera oynasi** — qilindi; taxmin
117-qism. «Ishga keldim» va «Face ID sinovi»dagi kamera oynasining tugmasi va matnlari yangi dizayn ranglarida.
*Taxmin:* kamera doirasining holat ranglari (yashil, sariq, qizil) va qahramon rasmi o'zgarmadi. Rasmni o'zingiz
tanlagansiz, ranglar esa holatni bildiradi. Kamera brauzer panelida yopiq, shuning uchun faqat xato holati ko'rildi.

**858. 404 sahifa va yuklanish belgisi** — qilindi; taxmin
118-qism. Yangi versiyadagi foydalanuvchiga 404 «Sahifa topilmadi» yangi ko'rinishda chiqadi, holat kodi 404.
Sahifa yuklanayotgandagi aylana belgisi ham yangi dizaynda brend rangida.
*Taxmin:* 404 versiyani foydalanuvchi tanlovi (cookie) bo'yicha oladi. Bu faylga manzil parametri kelmaydi,
shuning uchun `?classic=1` ishlamaydi, eski ko'rinish versiya almashtirgichi orqali ochiladi.
Tizimga kirmagan odam 404 ga yetmaydi, uni login'ga yuboriladi.

**859. O'qituvchi dars oynasidan davomat qila olmasdi** — qilindi
119-qism (admin bo'lmagan xodim sinovi, 14.12.2026). «Darsga» oynasi davomatni `/api/groups/[id]/attendance`
ga yozardi. Bu route «Guruhlar» yoki «Davomat nazorati» ruxsatini so'raydi. Shu ruxsati yo'q o'qituvchi o'z
guruhida ham davomat qila olmasdi (403). Endi davomat `/api/teacher` ning yangi «mark» amali orqali yoziladi.
Bu amal faqat o'qituvchining O'Z guruhiga va faqat BUGUNGI kunga yozadi. Saqlash mantiqi eskisi bilan bir xil
(`saveAttendanceMark`). Sinovda hech qanday ruxsati yo'q o'qituvchi tekshiruvlardan o'tdi. Begona guruh, kecha,
noto'g'ri holat va kassir — rad etildi.
*Sinalmagan:* haqiqiy yozuv — sinov guruhida bugun o'quvchi yo'q edi.

**860. Ruxsati yo'q tugmalar yashirildi** — qilindi
119-qism. Ish stoli va ro'yxatlardagi ba'zi tugmalar ruxsati yo'q xodimga ham ko'rinardi. Bosilganda oyna ochilib,
saqlashda 403 chiqardi. Endi ular bo'lim ruxsati bo'yicha ko'rinadi (`useCanOpen`):
- Administrator ish stoli: «To'lov qabul qilish», Kirim/Chiqim — Kassa ruxsati bilan; «Yangi lid» — Lidlar bilan;
  «Topshirish» — Kassa topshirish bilan. Hech biri bo'lmasa, tugmalar qatori chiqmaydi.
- Menejer ish stoli va «Faol o'quvchilar»: «To'lov qabul qilish» — Kassa ruxsati bilan.
- «Yangi o'quvchilar»: «O'quvchi qo'shish» — O'quvchilar ro'yxati ruxsati bilan.

**861. Guruh vazifasini o'chirish va avatar yuklash** — qilindi
119-qism. Ruxsatlar xaritasiga (`lib/apiPermissions.generated.ts`) ikki tuzatish kiritildi:
- «Guruhlar» ruxsati bor xodim guruh kartasida vazifa qo'sha olardi, lekin o'chira olmasdi (403). Endi
  `/api/group-tasks` va `/api/group-tasks/[id]` «Guruhlar» ruxsatiga ham ochiq.
- «Mening hisobim»da avatar yuklash (`/api/upload/image`) oddiy xodimga 403 berardi. Endi tizimga kirgan har
  bir xodimga ochiq. Route faqat rasm (PNG/JPG/WEBP, 5 MB gacha) qabul qiladi.

**862. Ruxsatlar generatori xavfsizroq qilindi** — qilindi; ochiq savol
119-qism. `scripts/gen-api-permissions.mjs` build'da ishlamaydi, xarita esa 21.11.2026 dan beri qo'lda
yangilanadi. Sinovda generator eski holida qayta ishga tushirilsa, 19 ta route hammaga ochilib ketishi topildi.
Ular orasida kassani tuzatish, kassalararo ko'chirish, kassa yozuvlari, xodimlar oyligi va rollar bor. Sababi:
«+ Yangi» menyusidagi pul oynalari qobiq orqali import qilinadi. Endi bu oynalar o'z bo'limiga bog'lanadi
(SECTION_GATED). Chek oynasi xosti qobiq tahlilidan chiqarildi (SHELL_SKIP). Ichma-ich `${…}` li manzillar
to'g'ri o'qiladi. `/api/roles` qo'lda bog'landi.
*Ochiq savol:* generator hali ham `/api/reports/*` ni TORAYTIRADI — yangi hisobotlar ruxsatni
`lib/reportsCatalog.ts` dan ishlash paytida oladi. Shuning uchun xarita qayta generatsiya QILINMADI, ikki
tuzatish qo'lda kiritildi. Skript boshida ogohlantirish yozildi.
*Tuzatilmagan mayda narsalar:*
- «Tasdiqlashlar» va «Qo'ng'iroqlar»/«Natijalar» boshqa rol uchun umumiy «Ma'lumot yuklanmadi» deydi
  (aniq «ruxsat yo'q» emas).
- «Tug'ilgan kunlar»da `/api/roles` 403, rol nomlari chiqmaydi, sahifa ishlaydi.
- Administrator ish stolida lid holatini o'zgartirish «Lidlar» ruxsatini so'raydi.
- Eski versiya olib tashlanganda `/api/reports/*` eski sahifa kalitlarini yo'qotmasligi kerak.

**863. Ruxsatlar generatori hisobotlarni tushunadi, xarita qayta yaratildi** — qilindi
120-qism (14.12.2026). 862 dagi ochiq savol yopildi. Generator endi hisobot komponentlarini `ReportView` va
`lib/reportsCatalog.ts` dan o'qiydi va har birini o'z hisobotining ruxsatiga bog'laydi. Katalog sahifasi —
barcha hisobot ruxsatlari birlashmasiga. Katalog va `ReportView` mos kelmasa, skript to'xtaydi. Xarita
21.11.2026 dan beri birinchi marta skriptdan qayta yaratildi. Farqi qator-baqator ko'rildi:
- **Hisobotlar toraymadi.** `/api/reports/summary` hisobot ruxsati bor har bir xodimga ochiq — raqamlarni route
  o'zi ruxsat bo'yicha kesadi.
- **Avval hammaga ochiq bo'lgan 9 ta route endi o'z sahifasiga bog'landi:** davomat ogohlantirishi, o'quv
  jurnali, dastur, yuklama, imtihon havolasi, dars kuzatuvi, reklama hisoboti va manbalari, vaqtinchalik
  xodim ish vaqti. Ular xaritada yo'q edi, shuning uchun tizimga kirgan har kim chaqira olardi.
- **Sahifa kodi ishlatadigan, lekin xaritada yo'q route'lar qo'shildi:** kassa sozlamalari (Sozlamalar →
  Moliya), ega kassasidagi tuzatish va ko'chirish, «Blok testlar» turlari va kurslari, CV kurs tanlovi, guruh
  o'quvchilari va vazifalari sahifalari.
- **Keraksiz kengayish to'xtatildi (MANUAL):** kassa yozuvlari, bonus va jarima, o'qituvchilar va adminlar
  samaradorligi — avvalgi kesimda qoldi. «Akademik sozlamalar» faqat UzBMB sozlamasini oladi: `useUbConfig`
  va `fmtNum` `ubConfig.ts` ga ajratildi. Aks holda unga UzBMB testlari va guruh o'quvchilari ham ochilardi.
- **Chek sarlavhasi** (`/api/center-profile`) — hammaga. Uni o'zgartirish route ichida faqat adminga.
- **Toraydi:** `/settings-profile` kaliti 10 ta sozlama route'idan olib tashlandi (geymifikatsiya sozlamalari,
  lid sozlamalari, ro'yxatlar, filiallar). `/settings-leads` kaliti esa `/api/edu-categories` dan olib tashlandi.
  Bu sahifalar ularni endi chaqirmaydi.
Sinov: hisobot ruxsatli vaqtinchalik xodimlar. O'z hisobotlari API'si 200, boshqasiniki 403. Ruxsati yo'q
hisobot sahifasi katalogga qaytaradi. «Kirim va chiqim» va «Imtihon fanlari» brauzerda 403siz ochildi.

**864. Qabul admini navbati «Lidlar» va «Guruhlar» ruxsatisiz ishlaydi** — qilindi
121-qism (14.12.2026). Qo'ng'iroq navbati «Birinchi darsga yozish» uchun guruhlarni `/api/groups` dan, lid holatini
esa `/api/orders/:id/holat` dan olardi. Ikkalasi «Guruhlar» va «Lidlar» ruxsatini so'raydi. Shu ruxsati yo'q qabul
admini uchun guruh ro'yxati bo'sh chiqardi, holat esa o'zgarmasdi. Natijada lid «Birinchi dars» bosqichiga
o'tmas, ustoz uni bosh sahifasida ko'rmasdi.
- Endi navbat ish stolining o'z API'sidan foydalanadi:
  - `/api/front?view=groups` — xodim filiali(lar)idagi faol guruhlar;
  - `POST /api/front {action: "holat"}` — faqat ikki o'tish: «Bog'lanildi» va «Birinchi dars».
- Lid ham, guruh ham xodimning o'z filiali(lar)idan bo'lishi kerak. O'qituvchi so'rovdan emas, guruh kartasidan
  olinadi. Rad etish, guruhga yozish va bekor qilish avvalgidek Lidlar sahifasida qoladi.
- Guruhdagi xabarning «Status:» qatori va botdan kelgan lidga xabar `/api/orders/:id/holat` dagidek yuboriladi.
  Rahbar `as=` bilan ko'rib turganda muallif sifatida rahbarning o'zi yoziladi.
- «Lidlar» ruxsati bo'lmasa, navbatdagi «Yangi lid» va «Lid sahifasini ochish» havolalari ko'rsatilmaydi.
- Xaritadan `/api/groups` va `/api/orders/[id]/holat` dagi ta'sirsiz `/front-calls`, `/front-results` kalitlari
  olib tashlandi.
Sinov: faqat `/front-calls` va `/front-results` ruxsatli vaqtinchalik xodim. Eski ikki API unga 403 qaytardi.
Brauzerda «Javob berdi» → «Birinchi darsga yozish» → guruh → kun → «Saqlash» bosildi. Lid «Birinchi dars»
bosqichiga o'tdi, o'qituvchi guruhdan olindi, sahifada 403 bo'lmadi. Noto'g'ri so'rovlar (rad, boshqa guruh,
noto'g'ri sana, guruhsiz, yo'q lid) 400/404 qaytardi.

**865. «Ruxsat yo'q» kartasi va «Tug'ilgan kunlar»dagi rol nomlari** — qilindi
122-qism (14.12.2026). 862 dagi qolgan ikki mayda kamchilik yopildi.
- **«Tasdiqlashlar», «Qo'ng'iroq navbati», «Natijalarim»** hammaga ochiq sahifalar, lekin ma'lumoti bitta lavozimga
  tegishli. Boshqa xodim ochganda API 403 qaytaradi, sahifa esa umumiy «Ma'lumot yuklanmadi» der edi. Endi
  `NoAccessV2` kartasi chiqadi: «Ruxsat yo'q», serverning izohi («Bu sahifa qabul admin va moderatorlar uchun»,
  «Bu sahifa menejer, IT va xizmat xodimlari uchun»), «Kerak bo'lsa, rahbaringizga murojaat qiling» va «Bosh
  sahifaga» tugmasi.
  - Buning uchun `fetchJson` HTTP xatosida server izohini `ApiError.serverError` ga saqlaydi (`message`
    o'zgarmadi).
  - `useReportData` endi `errorStatus` va `errorText` ni ham qaytaradi.
- **Rol nomlari** (`useRoleNames`) endi `/api/roles/names` dan olinadi: faqat `{id, name}`, tizimga kirgan har bir
  xodimga ochiq (SHARED). `/api/roles` rollarning ruxsatlari bilan keladi va «Rollar»/«Xodimlar» ruxsatisiz yopiq
  qoladi. Ilgari shu ruxsati yo'q xodim «Tug'ilgan kunlar»da qo'lda qo'shilgan rol nomi o'rniga faqat «Xodim» ko'rardi.
Sinov: faqat bitta hisobot ruxsati bor vaqtinchalik o'qituvchi.
- Uch sahifada karta aniq izoh bilan chiqdi.
- «Tug'ilgan kunlar»da vaqtinchalik rol bilan «Xodim · Ofis menejeri (sinov)» ko'rindi, sahifada 403 yo'q.
- `/api/roles` unga 403 bo'lib qoldi.
Xaritada farq: faqat `/api/roles/names` (SHARED) qo'shildi.

**866. O'qituvchi sahifalarida ham «Ruxsat yo'q» kartasi** — qilindi
123-qism (14.12.2026). 865 dagi kartaning davomi.
- O'qituvchi bo'lmagan xodim quyidagi sahifalarni ochsa, `/api/teacher` 403 «Bu sahifa o'qituvchilar uchun»
  qaytaradi. Sahifa endi umumiy «Ma'lumot yuklanmadi» o'rniga `NoAccessV2` kartasini shu izoh bilan ko'rsatadi:
  - «Uy vazifalarini tekshirish» (`/teacher-check`);
  - «Guruhlarim» (`/teacher-groups`);
  - «Dars» (`/teacher-lesson`).
- «Dars» sahifasi ma'lumotni `useReportData` siz oladi. Unda javob holati ham o'qiladi: 403 bo'lsa karta chiqadi,
  boshqa xatoda avvalgi izoh qatori qoladi.
- O'qituvchi bosh sahifasi (`TeacherHomeV2`) faqat o'qituvchiga chiqadi. Unga ham xuddi shu 403 tekshiruvi
  qo'shildi.
Sinov:
- vaqtinchalik moderator uchala sahifada kartani to'g'ri izoh bilan ko'rdi;
- vaqtinchalik o'qituvchi uchun to'rtala sahifa avvalgidek ochildi, API'da xato yo'q.
Xarita o'zgarmadi.

**867. Foiz darajasi nomi: xodim kartalari ergashadi, xodimi bor daraja o'chirilmaydi** — qilindi (827 javobi)
124-qism (14.12.2026). Egasi: «Ha, qil». Xodim kartasidagi «Oladigan foizi» avvalgidek darajaga NOMI bilan
bog'langan. Endi shu bog'lanish buzilmaydi (`lib/percentTiers.ts`):
- **Nom o'zgarsa** — shu nomdagi barcha xodim kartalari (arxivdagilar ham) yangi nomga o'tkaziladi. Server
  javobida `relinked` soni bor. O'tgan oy stavkalari avvalgidek oldindan muzlatiladi (`freezePayrollRates`).
- **O'chirish** — darajada shu oy oylik ro'yxatidagi xodim bo'lsa, server 409 qaytaradi: «Bu darajada xodimlar bor.
  Avval ularni xodim kartasida boshqa darajaga o'tkazing.» Ro'yxatdagi xodim — faol yoki ketgan sanasi shu oy yo
  keyin bo'lgan arxivdagi (`isInPayrollPeriod`). Ketgan sanasiz arxivdagi xodim o'chirishga to'sqinlik qilmaydi.
- **Bir xil nom** — ikki darajaning nomi bir xil bo'lolmaydi (katta-kichik harf va chetdagi bo'shliq hisobga
  olinmaydi). Qo'shishda ham, nomni o'zgartirishda ham 409 «Bu nomli daraja bor» qaytadi.
- «Oylik va soliq» sahifasida darajadagi xodim soni endi nomi bo'yicha va shu sanoqdan olinadi. Ilgari u foiz raqami
  bo'yicha sanalardi: bir xil foizli ikki daraja bir-birining xodimini sanardi.
  - Tahrir oynasida: «N xodim shu darajada. Nomini o'zgartirsangiz, ularning kartasi ham yangilanadi…».
  - Xodimi bor darajada «O'chirish» bosilsa, tasdiq o'rniga «Darajani o'chirib bo'lmaydi» izohi chiqadi.
- Eski sahifa (`SettingsListTab`) ham shu API'ni ishlatadi: serverning xato matnini ko'rsatadi.
Sinov (admin, lokal):
- takroriy nom 409 qaytardi;
- «50 foiz» → «Yashil» 2 ta kartani yangiladi, oylik hisobi ularni 55% da o'qidi;
- faqat foiz o'zgarganda kartalarga tegilmadi;
- xodimi bor ikkala darajani o'chirish 409 qaytardi;
- ketgan sanasiz arxivdagi xodim sanoqqa kirmadi, lekin nom o'zgarganda uning kartasi ham yangilandi;
- brauzerda o'chirish izohi chiqdi, nomni o'zgartirgandan keyin ham «2 xodim» saqlandi.
Xarita o'zgarmadi.

**868. Qarzdorlik limiti: limitdan oshgan qarz ajratib ko'rsatiladi** — qilindi (834 javobi)
125-qism (14.12.2026). Egasi «Ajratib ko'rsatish» variantini tanladi. Limit endi faqat belgi va filtr beradi:
to'lov, dars, davomat va SMS o'zgarmaydi. Limit kiritilmagan o'quvchi (0) uchun hech narsa o'zgarmaydi.
Qoida bitta joyda: `isOverDebtLimit` (`lib/debtorsTypes.ts`) — limit 0 dan katta va qarz undan oshgan bo'lsa.
- **«Qarzdorlar» hisoboti.** Server qatorga kartadagi limitni qo'shadi (`DebtorRow.debtLimit`, `lib/debtors.ts`).
  - «Qarz» ustunida summa ostida «Limitdan oshgan» belgisi chiqadi. Sichqoncha ustida limit summasi ko'rinadi.
  - Yangi «Limit» filtri: «Hammasi» yoki «Limitdan oshgan».
  - Yangi «Limitdan oshgan» katagi: o'quvchilar soni va ular qarzining jami.
  - PDF'da shu katak va filtr nomi bor; o'quvchi ismi yoniga «(limitdan oshgan)» yoziladi.
- **O'quvchi sahifasi.** Qarz profil hisobi (`buildLedger`) bo'yicha olinadi.
  - «To'lovlar» kartasidagi qarz qutisida: «Qarzdorlik limiti (X so'm) oshgan».
  - Chap kartada balans ostida «Qarzdorlik» o'rniga «Qarz limitdan oshgan». Hisob to'liq bo'lmasa, avvalgidek
    «hisob to'liq emas» yozuvi turadi.
- Tahrir oynasidagi izoh yangilandi: «Qarz shu summadan oshsa, «Qarzdorlar» hisobotida va o'quvchi sahifasida
  ajratib ko'rsatiladi. To'lov va davomatga ta'sir qilmaydi.»
- Eslatma: hisobot qarzni bugungacha o'tgan darslar bo'yicha, profil esa joriy oyni butun hisoblaydi (avvaldan
  shunday). Shuning uchun oy o'rtasida o'quvchi profilda limitdan oshgan, hisobotda esa hali oshmagan bo'lishi mumkin.
Sinov (admin, lokal; 2 o'quvchi vaqtincha guruhga qo'shildi):
- limit 100 000 qo'yilgan o'quvchida belgi chiqdi, 5 000 000 qo'yilganda chiqmadi;
- «Limitdan oshgan» filtri faqat birinchisini qoldirdi, tozalanganda ikkalasi qaytdi;
- profilda qutidagi yozuv va chap kartadagi yozuv chiqdi, limit katta bo'lganda chiqmadi;
- /api xatosi yo'q. Baza tiklandi.
Xarita o'zgarmadi.

**869. «Davomat nazorati»dagi tugma: joyi qoladi, nomi qisqa** — qilindi (818 javobi)
126-qism (14.12.2026). Egasi «Shu joyda, qisqa nom» variantini tanladi. Tugma Excel yonida qoldi, nomi
«O'quvchilarni davomatini ko'rish» o'rniga endi «Kelish-ketish». Avval noutbukda (1024 px) tugma ikkinchi qatorga
tushardi, endi Davr, Filial va Excel bilan bir qatorga sig'adi. To'liq nom sichqoncha ustida (`title`) va ochiladigan
sahifaning sarlavhasida qoldi. Sahifaning o'zi va eski versiyadagi tugma o'zgarmadi.
Sinov (admin, lokal): 1024 px'da to'rttala boshqaruv bir qatorda turdi, tugma `/nazorat-davomat/viewing`ni ochdi,
/api xatosi yo'q.
Xarita o'zgarmadi.

**870. Eski oylik ballar — faqat arxiv** — qilindi (819 javobi)
127-qism (14.12.2026). Egasi «Faqat arxiv» variantini tanladi. Yangi versiyada baholashning yagona yo'li — chorak
baholash (kurs mezonlari, ota-onalarga yuborish). Eski oylik ballar (`seasonal_assessments`) faqat ko'rish uchun qoldi:
- «Mavsumiy baholash» sarlavhasida yangi havola — «Eski ballar (arxiv)» (`/seasonal-assessment?view=ball`).
- Arxiv sahifasi: filtrlar (oy, o'quvchi, kurs, guruh), jami soni, CSV va Excel. Qo'shish, tahrirlash va o'chirish
  olib tashlandi. Baho bo'lmasa: «Arxivda baho yo'q».
- `/seasonal-assessment/add` yangi versiyada chorak baholashga o'tkaziladi.
- Ishlatilmay qolgan ikki fayl o'chirildi: `SeasonalAssessmentAddV2.tsx` (85-qism) va `SeasonalBallEditDialogV2.tsx`
  (105-qism).
- Eski versiya o'zgarmadi: u yerda oylik ball avvalgidek qo'shiladi va tahrirlanadi (`?classic=1` ham shunday). API
  ham o'zgarmadi. Eski versiya olib tashlanganda ma'lumot bazada qoladi va arxivda ko'rinaveradi.
Sinov (admin, lokal; 2 ta ball vaqtincha qo'shildi):
- chorak baholashdagi havola arxivni ochdi, 2 ta qator chiqdi, qatorlarda tugma yo'q;
- `/seasonal-assessment/add` chorak baholashga o'tdi, eski versiyada esa avvalgidek ochildi;
- arxiv bo'sh bo'lganda tushuntirish chiqdi;
- /api xatosi yo'q. Baza tiklandi.
Xarita o'zgarmadi.

**871. Balans hisoboti o'rniga «Oylik va avans»** — qilindi (820 javobi)
128-qism (14.12.2026). Balans hisobotidagi «Ish haqi» = bonus − jarima − avans: hisoblangan oylik unda yo'q, shuning
uchun deyarli hamma xodim minusda chiqadi (shu sabab u menyudan ham yashirilgan). To'g'ri qoldiq — oylik, avans,
to'langan, o'tgan oydan, bonus, jarima — «Oylik va avans» hisobotida bor. Egasi yo'naltirishni tanladi:
- yangi versiyada `/reports-balance` manzili `/reports/oylik-avans` ni ochadi; ro'yxatga hech narsa qo'shilmadi;
- 86-qismdagi yangi dizayn (`BalansReportV2.tsx`) o'chirildi;
- ruxsat: `/reports-balance` rollar oynasida yo'q (uni faqat cheklovsiz xodim ochadi), «Oylik va avans» esa «Oylik
  chiqarish» ruxsatini so'raydi — kirish kengaymaydi;
- eski versiya (va `?classic=1`) hamda `/api/reports/balance` o'zgarmadi.
Sinov (admin, lokal): yangi versiyada manzil «Oylik va avans»ni ochdi (ustunlar: jami oylik, avans, to'langan, o'tgan
oydan, bonus, jarima, qolgan oylik), /api xatosi yo'q; eski versiyada va `?classic=1` da Balans avvalgidek ochildi.
Xarita o'zgarmadi.

**872. Mohira javobi ostida «Manba» qatori** — qilindi (822 va 514 javobi)
129-qism (14.12.2026). Egasi to'liq qayta chizish o'rniga faqat «Manba» qatorini tanladi (rasm kompyuterda
saqlanmagan; ranglar 821 da, javobdagi jadvallar va qadamlar ro'yxati avvaldan bor). Endi har javob ostida
«Manba: Qarzdorlar ↗ · Kassa qoldiqlari ↗ · Ma'lumotlar bazasi» kabi qator chiqadi: ma'lumot qaysi CRM bo'limidan
olingani, sahifasi bo'lsa bosib ochiladi. Qadamlar ro'yxati («N ta qadam bajarildi») javob tugagach yig'iladi, manba
esa doim ko'rinadi.
- Manba nomlari faqat ma'lumot o'qiydigan vositalarda (16 ta, `lib/ai/toolLabels.ts` → TOOL_SOURCES). Qoralama,
  tanlovlar, reja va savol manba emas; xato bergan qadam ham kirmaydi.
- Bir nom bir marta (masalan, ikki o'quvchi profili ko'rilsa — bitta «O'quvchi profili», birinchisining havolasi),
  ko'pi bilan 8 ta.
- Manbalar javob bilan suhbatga saqlanadi — tarixdan ochilganda ham chiqadi. Modelga yuborilmaydi. Shu kungacha
  saqlangan eski javoblarda manba yo'q.
- Yangi sarlavha va «Sahifa bilan bog'langan» yon panel qilinmadi (515 ochiq qoladi).
Sinov (admin, lokal; AI kaliti yo'q):
- bazaga vaqtincha manbali suhbat yozildi — tarixdan ochilganda qator va havolalar chiqdi, manbasiz javobda yo'q;
- jonli javob brauzerda soxta oqim bilan sinaldi — takror profil bitta bo'ldi, xato bergan qadam kirmadi.
Baza va brauzer sozlamasi tiklandi. Xarita o'zgarmadi.

**873. Hamkorlar, 3-shaxs, soliq va foiz darajalari — faqat direktor** — qilindi (825 javobi)
130-qism (14.12.2026). Egasi «Faqat direktor»ni tanladi. Bu to'rt ro'yxatni endi faqat direktor qo'shadi, tahrirlaydi va o'chiradi.
- Eski «Sozlamalar → Moliya»da boshqa xodimga «Hamkorlar», «3 - shaxs», «Oylik foizlari» va «Soliq» tablari
  ko'rinmaydi (eski versiyada ham). Ular so'ralsa birinchi ko'rinadigan tab — «To'lov turlari» ochiladi.
- Server ham rad etadi (`lib/settingsListAccess.ts`): boshqa xodim bu to'rt ro'yxatga yoza olmaydi, hamkorlar va
  3-shaxslarni o'qiy ham olmaydi («Bu ro'yxat faqat direktor uchun», 403).
- Tekshiruvda topilgan teshik ham yopildi. `/api/settings-lists` ni 27 ta sahifa ishlatgani uchun ilgari, masalan,
  faqat «Guruhlar» ruxsati bor xodim ham to'g'ridan-to'g'ri so'rov bilan hamkor ulushini yoki soliqni o'zgartira olardi.
- Soliq va foiz darajalari ro'yxatini o'qish ochiq qoldi — xodim kartasida tanlash avvalgidek ishlaydi.
- Xodim kartasidagi «Soliq turlari ro'yxati bo'sh» oynasi: direktorga havola endi «Oylik va soliq» sahifasiga
  (ilgari eski tabga), boshqa xodimga havolasiz «Soliq turlarini direktor qo'shadi».
Sinov (lokal; vaqtincha moderator va o'qituvchi hisoblari, keyin o'chirildi): direktorda hammasi avvalgidek;
moderator va o'qituvchida to'rt ro'yxatga yozish 403, hamkorlar va 3-shaxsni o'qish 403, soliq va foizni o'qish 200,
boshqa ro'yxat («Sabablar») avvalgidek. Eski «Moliya»da moderatorga 5 ta tab. Xarita o'zgarmadi.

**874. Savol: qolgan sozlama ro'yxatlariga yozish** — savol (875 da yopildi)
Shu umumiy `/api/settings-lists` orqali qolgan 11 ta ro'yxat (to'lov turlari, sabablar, bayramlar, hashtaglar,
baho darajalari va boshqalar) hali ham 27 ta sahifadan istalgan birining ruxsati bilan yoziladi. Masalan, faqat
«Guruhlar» ruxsati bor xodim to'lov turini qo'sha yoki o'chira oladi (sahifada tugma yo'q, lekin so'rov o'tadi).
Har ro'yxatga yozishni o'z sozlama sahifasining ruxsati bilan cheklaymizmi?

**875. Sozlama ro'yxatlariga yozish — o'z bo'limi ruxsati bilan** — qilindi (874 javobi)
131-qism (14.12.2026). Egasi «Ha» dedi. Endi `/api/settings-lists` ga yozish (qo'shish, tahrirlash, o'chirish)
ro'yxat tahrirlanadigan sozlama bo'limining ruxsatini so'raydi (`lib/settingsLists.ts` → LIST_WRITE_PAGE):
- Bayram kunlari — «Sozlamalar → Umumiy» (`/settings-general`);
- To'lov turlari — «Sozlamalar → Moliya» (`/settings-finance`);
- Sabablar, qo'shimcha mashg'ulotlar, baholash darajalari — «Sozlamalar → O'quv» (`/settings-academic`);
- Lid ranglari, hashtaglar, o'quvchi toifalari, SMS qurilmalari — «Sozlamalar → Sotuv» (`/settings-sales`);
- Menejer va o'qituvchi darajalari — «Sozlamalar → Boshqaruv» (`/settings-management`);
- hamkorlar, 3-shaxs, soliq, foiz darajalari — faqat direktor (873).
Direktor va cheklovsiz xodim avvalgidek hammasini yozadi. O'qish o'zgarmadi — xodim kartasi va boshqa sahifalar
ro'yxatlarni avvalgidek o'qiydi. Yangi versiyadagi alohida sahifalar (`/settings-reasons`, `/settings-leads`, …)
rollar oynasida yo'q, shuning uchun kalit — eski bo'lim. Jadval hamma ro'yxat turini qamrashi shart: yangi tur
qo'shilsa va jadvalga yozilmasa, tsc xato beradi.
Sinov (lokal; vaqtincha moderator va o'qituvchi hisoblari, moderator roliga vaqtincha ruxsat ro'yxati — keyin
hammasi tiklandi): faqat «Guruhlar» ruxsati bilan — 11 ro'yxatning hammasiga yozish 403 (ilgari qo'shish o'tardi);
«O'quv» ruxsati qo'shilgach — sabablar, mashg'ulotlar, baholash darajalari ochildi, qolganlari 403; cheklovsiz
o'qituvchi va direktor — avvalgidek. Xarita o'zgarmadi.

**876. «Shartnoma ko'rinishi» oynasida «Chop etish»** — qilindi (839 savoli javobi)
132-qism (14.12.2026). Egasi «Chop etish» tugmasini va bo'sh maydonda qo'lda yozish chizig'ini tanladi.
- O'quvchi kartasi → «⋯ → Shartnoma ko'rinishi» oynasi pastida «Chop etish» tugmasi. U brauzerning chop etish
  oynasini ochadi: printer yoki «PDF sifatida saqlash» tanlanadi (hisobotlardagidek; loyihada PDF kutubxonasi yo'q).
  PDF faylining nomi — «andoza nomi — o'quvchi».
- Qog'ozga faqat andoza matni tushadi: A4, oq varaq, qora matn (Times New Roman, 12 pt), jadvallar qora chiziqli.
  Sarlavha, sana yoki markaz nomi qo'shilmaydi — ular andozaning o'zida bo'ladi.
- O'quvchi kartasida bo'sh maydon qog'ozda «______________» bo'lib chiqadi (qo'lda yoziladi). Oynadagi sariq
  «To'ldirilmagan: …» ogohlantirishi o'z joyida. Bazada umuman yo'q tokenlar avvalgidek «—».
- Andoza tanlanmagan yoki matni bo'sh bo'lsa tugma o'chiq.
- Andozada rasm (logotip, muhr) bo'lsa, chop etish uni yuklanguncha kutadi (ko'pi bilan 3 s). Bu umumiy chop etish
  yordamchisida (`reportExport.ts → printHtml`); rasmsiz hisobotlar avvalgidek darrov ochiladi.
Sinov (admin, lokal; vaqtincha andoza, keyin o'chirildi): qog'ozga ketgan HTML tekshirildi — qiymatlar to'ldirildi,
5 ta bo'sh maydon chiziq, «Kategoriya» «—», andozadagi qizil rang olib tashlandi; uchta rasm (ichki, sayt, yo'q
fayl) kutildi va chop etish ~1 s da ochildi. Haqiqiy printer va PDF fayl sinalmadi (brauzer oynasi avtomatik
sinovda ochilmaydi).

**877. «Avto SMS» yashirildi** — qilindi (843 savoli javobi)
133-qism (14.12.2026). Egasi «Yashirish»ni tanladi.
- Sahifa SMS'ni avtomatik yubormas edi: belgi va matnlar saqlanardi, lekin ularni o'qib yuboradigan kod yo'q edi.
  Avtomatik SMS uchun har matnni Eskiz oldindan tasdiqlashi kerak va har xabar pulli. Shu hodisalar haqida bot
  bepul xabar yuboradi: «Sotuv → Avtomatik xabarlar» (to'lov, davomat, qarz eslatmasi, guruhga qo'shilish).
- Yangi sozlamalar menyusidan «Avto SMS» olib tashlandi. Eski sahifada (ikkala versiyada ham) «Avto sms» tabi yo'q.
- Eski havola `/settings-sales?tab=auto-sms` «Avtomatik xabarlar»ga olib boradi. Uni ocha olmaydigan xodimga
  eski «Sotuv va marketing» sahifasining birinchi tabi ochiladi.
- Saqlangan matnlar (`sale-marketing.auto-sms`) o'chirilmadi. «SMS yuborish» oynalari ularni avvalgidek «Avto sms»
  guruhida shablon qilib ko'rsatadi. Yangi shablonlar «SMS shablonlari» (/sales-sms) sahifasida yoziladi.
- Yangi versiyadagi `AutoSmsV2.tsx` o'chirildi (git tarixida 104-qismda bor). Eski «SMS xabarlar» sahifasidagi
  «Avto sms» tabi izohi endi yashirin sahifaga ishora qilmaydi.
- Ikkinchi markazdagi ota-onaga «darsga kelmadi» SMS'i (`lib/absenceSms.ts`, Eskiz shabloni) bunga aloqasiz va
  avvalgidek ishlaydi.
Sinov (admin, lokal): eski havola `/sales-auto-messages` ga o'tdi; sozlamalar menyusida «Avto SMS» yo'q;
`?classic=1` da 7 ta tab, «Avto sms» yo'q. Ruxsati cheklangan xodim alohida sinalmadi (yo'l 130-qismdagi
yashirin tablar bilan bir xil).

**878. Mini App «Profilim»da «Guruhlar va jadval»** — qilindi (846 savoli javobi)
134-qism (14.12.2026). Egasi «Ha, qo'shilsin»ni tanladi.
- Xodimlar botidagi «👤 Profilim»da bugungi darslar ostida CRM profilidagi «Guruhlar va jadval» kartasi chiqadi:
  haftalik jadval, bir vaqtga to'g'ri kelgan darslar ogohlantirishi va guruhlar ro'yxati («yordamchi» belgisi,
  o'quvchilar soni, holat).
- Ma'lumot `/api/xodim/data` ning yangi `/api/groups` manzilidan keladi. Server faqat xodim o'qituvchi yoki
  yordamchi bo'lgan guruhlarni beradi (ism katta-kichik harf va chetdagi bo'shliq farqsiz), hamma filialdan.
  O'quvchilar ro'yxati berilmaydi, faqat soni.
- Mini App'da guruh nomi havola emas (CRM sessiyasi yo'q). CRM'dagi profilda havolalar avvalgidek.
- Guruhi yo'q xodimda (masalan, moderator) karta chiqmaydi.
Sinov (lokal; dev server vaqtincha SINOV tokeni bilan yoqildi, haqiqiy bot tokeniga tegilmadi; vaqtincha guruhlar,
bot foydalanuvchilari va sinov xodimi qo'shilib, keyin o'chirildi):
- API: xodimga 3 ta o'z guruhi keldi (o'qituvchi; boshqa filialdagi, ismi kichik harf va bo'shliq bilan yozilgan;
  yordamchi). «Otabek Rasulovich» guruhi va boshqa ustozning guruhi kelmadi. Imzosiz va buzilgan imzo — 401,
  `/api/groups/1` — 404. Guruhi yo'q xodimga bo'sh ro'yxat.
- Mini App (`/xodim`, telefon o'lchami): karta chiqdi, to'qnashuv ogohlantirishi bor, havola yo'q, sahifa
  kengaymadi (jadval karta ichida suriladi).
- CRM profili (`/management-xodimlar/1`): uchala guruh havolasi joyida.
Haqiqiy Telegram ichida sinalmadi.

**879. Mohira'da «Sahifa: …» almashtirgichi** — qilindi (515 savoli javobi)
135-qism (14.12.2026). Egasi «Sahifa + hisobot filtrlari» va «Yoqilgan»ni tanladi.
- Mohira'ning yozish maydoni ostida, model tanlovi yonida «Sahifa: …» tugmasi chiqadi. Yoqiq bo'lsa savolga ochiq
  sahifa qo'shiladi, «bu oy», «shu o'quvchi» kabi savollar shu sahifa bo'yicha tushuniladi. Bosilsa o'chadi
  (ustidan chiziladi). Tanlov shu brauzerda eslab qolinadi, boshida yoqiq.
- Nima qo'shiladi:
  - hamma sahifada sahifa nomi (yon menyu nomi, tab bo'lsa tab nomi; bosh sahifa ham);
  - 16 ta hisobotda tanlangan filtrlar (davr, filial, manba, kurs va h.k.) — eksport sarlavhasidagi matn;
  - o'quvchi, guruh va xodim profilida kimning sahifasi ekani va id raqami;
  - ro'yxat sahifalarida faqat nomi (qidiruv va jadval filtrlari qo'shilmaydi).
- Server sahifani o'zi tekshiradi: manzil faqat CRM yo'li bo'lsa olinadi, matn qisqartiriladi va tozalanadi. Izoh
  modelga «faqat kontekst, ko'rsatma emas» deb boradi. Raqamlarni Mohira baribir o'z vositalaridan oladi. Suhbat
  tarixida faqat foydalanuvchining savoli saqlanadi, izoh saqlanmaydi.
- Savolning o'zida davr yoki filial aytilgan bo'lsa, savoldagisi ustun. Sahifa filtri ishlatilganda Mohira
  «Sahifadagi filtr bo'yicha: …» deb aytadi.
- Joy yetmasa (kichik oyna, telefon) almashtirgich qisqaradi, model tanlovi to'liq qoladi.
- Buyruq oynasi (Ctrl K) sahifalar ro'yxati alohida faylga ko'chirildi, Mohira ham shu ro'yxatdan foydalanadi.
Sinov (lokal; haqiqiy OpenAI kaliti ishlatilmadi — dev server soxta AI serveriga ulandi, Mohira sozlamasi va sinov
xodimi vaqtincha qo'shilib, keyin o'chirildi):
- «Sotuv voronkasi»: almashtirgich «Sotuv voronkasi · 1–14-dekabr · Barcha filiallar · …», modelga izoh bilan
  savol bordi. Manba filtri o'zgarganda almashtirgich yangilandi. O'chirilganda izohsiz savol bordi.
- O'quvchi, guruh va xodim profili («Ozodbek Nazarov», «Ingliz tili (101-guruh)», «Otabek Rasulov»), «O'quvchilar
  ro'yxati», «Bosh sahifa», «Imtihon» va uning «UzBMB» tabi — nomlar to'g'ri.
- `//evil.com` kabi begona manzil, nomsiz yoki buzilgan sahifa — izoh qo'shilmadi. Bazada izoh saqlanmadi.
- Kichik oyna va telefon o'lchami: sahifa kengaymadi, model nomi to'liq ko'rinadi. Ctrl K sahifa qidiruvi ishlaydi.
Haqiqiy OpenAI modeli bilan sinalmadi — javob sifati (filtrni to'g'ri qo'llashi) prodda ko'riladi.

**880. Telegram sahifalarini telefondan sinash; o'quvchilar boti** — savol
136-qism (14.12.2026). Egasi «Hozir prodda, telefondan» yo'lini tanladi.
- Bot tugmalari faqat prod saytini ochadi (`PUBLIC_SITE_URL`), sinov domeniga ulanmaydi. Prodda Telegram
  sahifalari yangi versiyada ochiladi. 125-qismdan keyin faqat 134-qism («Guruhlar va jadval») ularga tegadi.
- Telefondan sinash ro'yxati: `design/v2/TELEGRAM-SINOV.md`. Xodimlar botidagi «Profilim», bugungi dars
  davomati, «Davomatni boshlash» xabari, «Topshiriqlar», «Kassam» va «Ishga keldim» kiradi. Bazaga yozadigan
  qadamlar belgilangan, kassa amallari kirmaydi.
- Savol: @tizimli_akademiya_bot ga 17.10.2026 dan ManyChat ulangan. Botning xabarlari CRM'ga kelmaydi, shuning
  uchun «🌐 Shaxsiy kabinet» va «🏆 Mening sahifam» tugmalari o'quvchilarga chiqmaydi. ManyChat menyusida shu
  sahifalarga tugma bormi? Bo'lmasa, o'quvchi kabinetiga Telegram'dan qanday kiriladi?

**881. Eski versiyani olib tashlash — egasining qarorlari** — qaror (854 javobi)
137-qism (14.12.2026). Reja: `design/v2/ESKI-VERSIYA-OLIB-TASHLASH.md`.
- Kuzatuv: 1-bosqichdan (hamma yangi versiyada, eskisiga qaytish mumkin) keyin 2 hafta, 2-bosqichdan (eskiga
  yo'l yopiladi) keyin 1 hafta.
- Ikkala markaz bir kunda o'tadi.
- 854: ommaviy sahifalarning eski ko'rinishi (`?classic=1`) 2-bosqichda yopiladi.
- Xodimlarga oldindan xabar: CRM ichida e'lon va xodimlar botidan hammaga xabar. Botda bunday imkoniyat yo'q,
  1-bosqichda qo'shiladi. Xabar matnini va yuborishni egasi tasdiqlaydi.
- Hali kerak: o'tish sanasi.

**882. Yangi versiyaga o'tish — sozlama, e'lon va botdan xabar** — bajarildi; savol
138-qism (14.12.2026), 881 qarorlari bo'yicha 1-bosqich kodi. Reja: `design/v2/ESKI-VERSIYA-OLIB-TASHLASH.md`.
- Sozlamalar → Funksiyalar → «Yangi versiyaga o'tish»: direktor o'tish kunini qo'yadi (bazada, env emas).
  Sana kelgach cookie'siz xodim yangi versiyada; o'tishdan oldin eskisini tanlaganlar ham bir marta yangisini
  ko'radi; o'tish kuni yoki keyin eskisiga qaytganlar eskisida qoladi. «Sanani olib tashlash» — to'liq orqaga
  qaytish.
- E'lon sana qo'yilishi bilan ikkala ko'rinishda o'zi chiqadi (sanagacha va sanadan keyin matni boshqa).
- Botdan hammaga xabar: o'sha kartada, matn sana bilan tayyor; «O'zimga sinov» → «Hammaga yuborish»
  (tasdiqlash oynasi). Natija va oxirgi 5 ta yuborish kartada.
- Lokal sinov: sana qoidasi, e'lonlar (kompyuter va telefon 375px), tasdiqlash oynasi, orqaga qaytish. Haqiqiy
  Telegram'ga yuborilmagan — sinov serverida Telegram'ga yozish o'chiq; yuborish sikli soxta yuboruvchi bilan
  sinaldi.
- *Savol:* o'tish kuni qaysi sana? Ikkinchi markazning o'z xodimlar boti bormi (bot xabarini u yerdan ham
  yuborish kerakmi)?

**883. Yotoqxona to'lovi o'qituvchi oyligiga tushmasin** — bajarildi; savol
139-qism (14.12.2026). Ikkinchi markazda yotoqxona to'lovidan o'quvchining ustoziga foizli oylik hisoblandi.
- Sabab: kirimda ustoz bo'sh kelsa yadro (lib/cashboxAdjust.ts) o'quvchining guruhidagi ustozni o'zi yozardi —
  tur o'qituvchini so'ramasa ham. Bot va AI yordamchi ham guruh ustozini qo'shib yuborardi.
- Endi qoida turning «Mijoz» katakchalaridan (lib/txTarget.ts → kirimPaysTeacher): ustoz faqat «Xodim» belgilangan
  turda yoziladi. Faqat «O'quvchilar» (yotoqxona, imtihon), «Boshqa», «Uchinchi shaxs» — ustozsiz. «Mijoz» umuman
  to'ldirilmagan turda va tur topilmasa — eskicha (ustozni tushirib qoldirish oylikni jimgina kamaytirardi).
- Faqat yangi yozuvlarga ta'sir qiladi. Yozilib bo'lgan yotoqxona to'lovi — yangi kod chiqqach bekor qilib, qayta
  kiritiladi.
- Asosiy markazda «Imtihon to'lovi» (faqat «O'quvchilar») ham endi ustozga tushmaydi; tushishi kerak bo'lsa —
  turda «Xodim» belgilanadi.
- Lokal sinov: alohida vaqtincha bazada kurs / yotoqxona / sozlanmagan tur / nomsiz kirim → ustoz tushumi faqat
  kurs, sozlanmagan va nomsizdan; kassaga hammasi tushdi.
- *Savol:* ikkinchi markazda «Yotoqxona» turining «Mijoz»i — faqat «O'quvchilar» belgilanganmi (bo'sh bo'lsa tuzatish
  ishlamaydi)? Yotoqxona to'lovi o'quvchining kurs balansiga ham qo'shiladi (qarzdorlar ro'yxatida kurs uchun
  to'lagandek ko'rinadi) — buni ham ajratish kerakmi? *Javob (14.12): «Ha, ajrat» — 884.*

**884. Yotoqxona to'lovi kurs balansiga qo'shilmasin** — bajarildi; savol
140-qism (14.12.2026). Egasi 883 savoliga «Ha, ajrat» dedi.
- Qoida 883 bilan bitta: ustozga tushmaydigan kirim turi (yotoqxona, imtihon — «Mijoz»da faqat «O'quvchilar»)
  kursga ham kirmaydi. Server yozuvga `nonTuition` belgisini qo'yadi (lib/cashboxAdjust.ts). Kurs to'lovida belgi
  yo'q — yozilib bo'lgan hamma yozuv kurs to'lovi bo'lib qoladi.
- Qo'shilmaydi: o'quvchining kurs balansi va qarzi (qarzdorlar, profildagi «Klient hisobi»), kabinet va botdagi
  «Jami to'langan», to'lov eslatmasi, qaytarim chegarasi, referal (+1), sotuv rejasi, lidlar hisobotidagi «To'ladi».
  Tanga chegirmasi yotoqxonaga qo'llanmaydi (kirim oynasi, bot va AI ham uni ko'rsatmaydi).
- Ko'rinadi: kabinet, bot, profil va eski web'dagi to'lovlar ro'yxatida tur nomi bilan — «Yotoqxona — kursga
  kirmaydi». Kassa tushumi, kirim hisobotlari va o'quvchi kartasini o'chirishni to'sish o'zgarmaydi (pul kassada).
- HIMOYA (883 ga ham): markazning asosiy o'quvchi to'lovi turi — «To'lov qabul qilish» oynasi o'zi tanlaydigani
  («O'quvchilar» + «Xodim» belgilangan birinchisi, bo'lmasa «O'quvchilar» birinchisi) — har doim kurs to'lovi
  (lib/txTarget.ts → mainStudentKirimType). Kurs turida «Xodim» belgilanmagan markazda busiz HAMMA kurs to'lovi
  ustozsiz va balansdan tashqari yozilib ketardi.
- Qaytarim oynasi ustozni o'quvchining oxirgi ustozli to'lovidan oladi (yotoqxonada ustoz yo'q).
- Lokal sinov: alohida vaqtincha bazada 39 tekshiruv — yotoqxona va kurs kirimi, balans, qaytarim chegarasi,
  qarzdorlar, eslatma, tanga, bot, kabinet, profil, kassa, himoya (Xodimsiz kurs turi).
- *Savollar:*
  1. Yotoqxona pulini qaytarish: «O'quvchiga pul qaytarildi» kabi «O'quvchilar» belgilangan chiqim turi kurs
     balansidan ayiradi (balans yetmasa to'xtatadi). Yotoqxona qaytarimi uchun «Mijoz»i «Boshqa» bo'lgan alohida
     chiqim turi ochilsinmi (o'quvchi ismi izohga yoziladi)?
  2. Ikkinchi markazdagi oldingi yotoqxona yozuvi yangi kod chiqqach bekor qilinib, qayta kiritiladi — shunda
     ustozdan ham, kurs balansidan ham chiqadi.
  3. Ikkala markazda Sozlamalar → Tranzaksiya turi: kurs to'lovida «O'quvchilar» + «Xodim», yotoqxona va
     imtihonda — faqat «O'quvchilar» belgilanganini tekshirish.

## Reja

**Keyinroq — o'quvchi va ota-ona kabinetiga SMS kod bilan kirish** (egasi, 18.11.2026; 42-qism rasmlari)
Brauzerdan: telefon raqam → 6 xonali SMS kod (5 daqiqa, 0:60 dan keyin qayta yuborish) → sessiya; raqam o'quvchi
yoki ota-ona kartasida bo'lishi kerak, ota-ona barcha farzandlarini ko'radi. Kerak: urinishlar cheklovi, Eskiz SMS
(pullik), sessiya cookie, chiqish. Egasi o'zi qiladi/keyin qaytamiz.

**7. Yangi versiya qanday quriladi** — ochiq (foydalanuvchi tushuntiradi)
Dizayn manbasi (Figma / HTML / rasm), qaysi sahifalardan boshlanadi, yangi versiyani
avval kim ko'radi (adminlar yoki hamma).

**27. Versiya almashtirgichi — qanday ishlaydi** — qisman hal qilindi (17.10, «verceldagi test
bazaga yangi versiya/eski versiya o'zgartiradigan joy qo'shib tur»; o'sha kuni «tizimli24.uz ga
ham qo'sh bugungi yangi dizayn bo'yicha ishlarni» — prod'da ochildi, pastda)
Qilingani: tanlov brauzer cookie'sida (`tizimli_ui`), manzillar o'zgarmaydi; almashtirgich
eski versiyada yuqori panelda, yangisida yon menyuning pastida va profil menyusida
(«Eski versiyaga qaytish»). FAQAT sinov saytida (Vercel) va lokal dev'da ko'rinadi — prod
serverda hamma eski versiyada, kod u yerga tushsa ham. Yangi versiyada hozircha qobiq
(yon menyu + yuqori panel) yangi, sahifalarning ichi eski — bo'limma-bo'lim almashadi.
PROD (17.10.2026): server `.env.local` da `UI_V2_SWITCH=on` — almashtirgich tizimli24.uz da
ham, HAMMA xodimga ko'rinadi; sukut eski versiya, har kim o'zi o'tadi va qaytadi.
*Ochiq:* faqat adminlarga cheklash kerakmi (7-savoldagi «avval kim ko'radi»).
*Taxmin:* hammaga — sinov saytidagidek; cheklash kerak bo'lsa rol bo'yicha qo'shiladi.

**28. «Ishlab chiqilmoqda» belgisi — matn va yopilishi** — ochiq (17.10, «yangi versiyaga
o'tganda qayerdadir "yangi versiya hozir texnik ish davom etmoqda" yoki shunga o'xshash
professional so'z turishi kerak, xodimlarga bilintirish uchun»)
Qilingani: logotip yonida DOIM «Beta» (sichqoncha ostida «Yangi versiya ishlab chiqilmoqda»);
yuqori panel ostida qator — «Yangi versiya ishlab chiqilmoqda. Bo'limlar bosqichma-bosqich
yangilanmoqda, ma'lumotlar ikkala versiyada bir xil.» + «Eski versiyaga qaytish» + ×.
*Taxmin:* × qatorni KUN OXIRIGACHA yopadi, ertasi kuni yana chiqadi (har kuni bir marta
eslatadi, ish paytida xalaqit bermaydi); «Beta» yopilmaydi. Butunlay yopilmaydigan qator
kerak bo'lsa — × olib tashlanadi.
