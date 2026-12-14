// Moliya → Tranzaksiyalar. MongoDB `transaction_entries` kolleksiyasi — har
// bir kassa+to'lov-turi juftligi o'zining "oldingi/keyingi miqdor" ketma-
// ketligini yuritadi (Kassalar sahifasidagi har bir to'lov usuli alohida
// hisoblanishi bilan bir xil g'oya). Foydalanuvchi bilan kelishilgan qamrov:
// manba saytida 22 979 ta haqiqiy yozuv bor edi — bu yerda shunga o'xshash,
// lekin ancha kichikroq (~25-30 ta) demo to'plami.
export interface AmountEdit {
  at: string;      // ISO datetime yozuv qachon tahrirlangani
  from: number;    // avvalgi ishorali summa
  to: number;      // yangi ishorali summa
  reason: string;  // foydalanuvchi ko'rsatgan sabab
}

export interface TransactionEntry {
  id: number;
  date: string; // "YYYY-MM-DD"
  time: string; // "HH:mm"
  studentName: string;
  /**
   * Yozuv QAYSI O'QUVCHIGA tegishli (`pupils.id`).
   *
   * NIMA NOTO'G'RI EDI (23.09.2026 gacha): yozuvda faqat `studentName`
   * bor edi va o'quvchining to'lovlari ISM bo'yicha topilardi. Bazada
   * 545 ta ism takrorlanadi (1 193 o'quvchi), ya'ni ismdosh ikki
   * o'quvchi BIR-BIRINING to'lovini ko'rardi: profil tarixida ham,
   * balansida ham, qarzdorlik hisobida ham, hatto o'quvchilar botida
   * ham (begona bolaning puli). Kassir ro'yxatdan ismni tanlaganda esa
   * ikkalasi bitta qator bo'lib ko'rinardi.
   *
   * Endi yozuvning EGASI shu maydon. Ism ham yoziladi — jurnal, Sheets
   * va Telegram xabarlari uni ko'rsatadi, lekin BOG'LANISH kaliti emas.
   *
   * QACHON BO'LADI: faqat yozuv haqiqatan O'QUVCHIGA oid bo'lganda —
   * kirim (o'quvchi to'ladi) va o'quvchiga pul qaytarish. Xodimga
   * chiqarilgan avans/oylikda `studentName` da XODIM ismi turadi
   * (lib/cashboxAdjust.ts), u yerda bu maydon YOZILMAYDI.
   *
   * QACHON BO'LMAYDI: bu o'zgarishdan oldingi yozuvlarda va o'quvchisi
   * aniqlanmagan (ism takrorlanib, kassir qaysi biri ekanini
   * ko'rsatmagan) yozuvlarda. Shu bois o'qish tomonida QOIDA:
   * `pupilId` bor yozuv FAQAT o'sha o'quvchiniki, `pupilId` siz yozuv
   * esa eskicha ism bo'yicha topiladi (lib/pupilEntries.ts). Eski
   * yozuvlar `scripts/backfill-entry-pupil-id.mjs` bilan belgilanadi.
   */
  pupilId?: number;
  /**
   * `pupilId` QO'LDA biriktirilgan bo'lsa — kim va qachon.
   *
   * Faqat qoldiqni hal qilgan yozuvlarda bo'ladi (app/api/
   * transaction-entries/[id]/pupil): ism takrorlanib, mashina ajrata
   * olmagan va odam qaror qilgan. Kassa oynasidan yozilgan yoki
   * migratsiya belgilagan yozuvlarda YO'Q.
   *
   * Iz kerak, chunki bu qaror TAXMINGA asoslangan bo'lishi mumkin —
   * "bu pul nega shu bolada?" degan savolga javob beradi.
   */
  pupilIdSetBy?: string;
  pupilIdSetAt?: string;
  /** Qayta biriktirilgan bo'lsa — OLDINGI egasi. */
  pupilIdWas?: number;
  amount: number; // ishorali
  before: number;
  after: number | null; // transfer yozuvlarida ko'pincha bo'sh (manbada ham shunday)
  txType: string; // "transfer" | "payOut" | "payIn"
  txName: string;
  paymentType: string; // "Naqd" | "Plastik" | "Terminal" | ...
  group: string;
  lessonDate: string;
  moderator: string;
  /**
   * Shu yozuv QAYSI O'QITUVCHINING oyligiga ta'sir qiladi.
   *
   * • Kirim (o'quvchi to'ladi) — to'lagan o'quvchining ustozi. Uning
   *   oyligiga shu summadan foiz qo'shiladi.
   * • Chiqim (hodimga avans / hodimga oylik) — puli chiqarilayotgan
   *   xodimning o'zi. Uning oyligidan shu summa ayriladi.
   *
   * `moderator` dan FARQ QILADI: u yozuvni qayd etgan kassa mas'uli.
   * Ilgari ikkalasi bitta maydonda edi va o'qituvchi tanlanmaganda kassa
   * mas'uli o'qituvchi o'rniga tushib qolardi.
   *
   * Ixtiyoriy: bu maydon qo'shilishidan oldingi yozuvlarda yo'q.
   */
  teacherName?: string;
  reason: string;
  note: string;
  status: string; // "" | "waiting" | "cancelled"
  cashboxId: number;
  /** Miqdor har tahrirlanganda shu massivga bitta yangi yozuv qo'shiladi. */
  editHistory?: AmountEdit[];
  /**
   * Yozuv qaysi "Oylik chiqarish" partiyasidan tug'ilgani (`salary_runs.id`).
   *
   * Bog'lanish KERAK: chiqarish o'chirilganda aynan shu partiya yaratgan
   * chiqimlarni topib bekor qilish va pulni kassaga qaytarish lozim.
   * Usiz o'chirish kassadan pulni izsiz yo'qotardi. Kassa oynasidan qo'lda
   * kiritilgan yozuvlarda bu maydon yo'q.
   */
  salaryRunId?: number;
  /**
   * To'lov turining BARQAROR kaliti (`settings_payment_methods.key`).
   *
   * `paymentType` — turning KO'RINADIGAN NOMI va u Sozlamalardan
   * o'zgartirilishi mumkin. Bekor qilish esa kassaning qaysi
   * `methodTotals` maydonini tiklashni bilishi kerak; nom bo'yicha qidirish
   * nom o'zgargan zahoti ishlamay qolardi va pul kassaga QAYTMASDI.
   * Shu bois kalit yozuvning o'zida saqlanadi. Eski yozuvlarda yo'q —
   * ularda nom bo'yicha qidirishga qaytiladi.
   */
  paymentMethodKey?: string;
  /**
   * Kassalararo ko'chirmaning IKKI qatorini bog'laydigan kalit.
   *
   * NIMA UCHUN KERAK: ko'chirma har doim juft yozuv — jo'natuvchida
   * manfiy, qabul qiluvchida musbat. Tasdiqlash/rad etish ikkala qatorni
   * ham bir vaqtda o'zgartirishi shart. Ilgari bu maydon YO'Q edi va
   * juftlikni faqat qo'shni id, bir xil `txName`/`date`/`time` bo'yicha
   * TAXMIN qilish mumkin edi — qo'lda qaytarish skripti (scripts/
   * _revert-transfer-49179.mjs) shu sababli ikkala id'ni qattiq yozib
   * qo'ygan.
   *
   * Qiymat — juftlikning "chiquvchi" qatorining id'si (ikkalasida bir xil).
   * Faqat `txType: "transfer"` va faqat KASSALARARO ko'chirmada bo'ladi;
   * bitta kassa ichidagi to'lov turlari orasidagi ko'chirishda ham,
   * bu maydon qo'shilishidan oldingi yozuvlarda ham yo'q.
   */
  transferId?: number;
  /**
   * Juftlikda shu qator qaysi tomon: pul CHIQQAN kassami yoki KELGANmi.
   *
   * Miqdor ishorasidan (`amount < 0`) chiqarish ham mumkin edi, lekin
   * tasdiqlash huquqi aynan shu maydonga tayanadi — "kelgan" qatorning
   * kassa egasi tasdiqlaydi — va bunday qoidani ishoraga emas, ochiq
   * maydonga bog'lash xavfsizroq.
   */
  transferRole?: "out" | "in";
  /**
   * Ko'chirma yozilganda pul jo'natuvchi kassadan DARHOL yechilganmi.
   *
   * Faqat juftlikning "out" qatorida bo'ladi va faqat ikkita qiymati bor:
   *
   *   `false` — YANGI QOIDA. Pul jo'natuvchida QOLADI, undan faqat qabul
   *             qiluvchi ✓ bosganda yechiladi. Kassir kunlik tushumni
   *             rahbarga jo'natgach balansi darhol nolga tushib qolmasin
   *             degan talab shundan (foydalanuvchi, 10.09.2026).
   *
   *   yo'q    — ESKI QOIDA (bu maydon qo'shilishidan oldingi yozuvlar).
   *             Pul jo'natishda ALLAQACHON yechilgan va "yo'lda" turibdi:
   *             tasdiq faqat qabul qiluvchiga qo'shadi, rad etish esa
   *             jo'natuvchiga QAYTARADI.
   *
   * Farq muhim: ikkisini adashtirish pulni ikki marta yechish yoki ikki
   * marta qaytarish demakdir. Shuning uchun `lib/transferDecision.ts`
   * qaror qabul qilishdan oldin aynan shu maydonga qaraydi va sukut
   * bo'yicha ESKI qoidani tanlaydi — maydonsiz yozuvlar bazada bor.
   */
  deductedOnSend?: boolean;
  /**
   * KO'CHIRMANI QABUL QILUVCHI BEKOR QILDI (01.11.2026) — ikkala qatorda.
   *
   * Rahbar (qabul qiluvchi kassa egasi) ko'chirmani tasdiqlamasdan rad
   * etganda ham, QABUL QILGANIDAN KEYIN bekor qilganda ham yoziladi
   * (lib/transferDecision.ts → `returnTransferAs`, botdagi ✗ ham). Holat
   * "cancelled", pul jo'natuvchi kassada (qabul qilingan bo'lsa — rahbar
   * kassadan QAYTARILGAN).
   *
   *   `returnedAt`      — bekor qilingan lahza (ISO);
   *   `returnedBy`      — kim bekor qildi (xodim ismi, bo'lmasa hisob nomi);
   *   `returnComment`   — sababi (web'da majburiy, botda bo'sh bo'lishi mumkin);
   *   `returnedAfterConfirm` — `true`: ko'chirma oldin QABUL QILINGAN edi.
   *
   * Bu qo'shilishidan oldin rad etilgan ko'chirmalarda maydonlar yo'q.
   */
  returnedAt?: string;
  returnedBy?: string;
  returnComment?: string;
  returnedAfterConfirm?: boolean;
  /**
   * Faqat juftlikning "out" qatorida: JO'NATUVCHI hali «pul qaytdi» xabarini
   * ko'rmagan. Qobiqdagi oyna (components/shared/TransferReturnNotice.tsx)
   * shu bayroq bo'yicha so'raydi (qisman indeks, lib/mongodb.ts); «Tushunarli»
   * bosilganda o'chiriladi va o'rniga `returnSeenAt`/`returnSeenBy` yoziladi.
   * Bekor qilgan odamning O'ZI jo'natuvchi kassa egasi bo'lsa — qo'yilmaydi.
   */
  returnUnseen?: true;
  returnSeenAt?: string;
  returnSeenBy?: string;
  /**
   * Yozuv bazaga tushgan aniq vaqt (ISO). `date` va `time` — foydalanuvchi
   * ko'radigan, kassir o'zgartira oladigan maydonlar; bu esa tizim qo'ygan
   * o'zgarmas tamg'a. Sinxronizatsiya navbati va tekshiruvlar shunga
   * tayanadi. Bu maydon qo'shilishidan OLDINGI yozuvlarda yo'q.
   */
  createdAt?: string;
  /**
   * USTOZ ULUSHI BERILGAN (11.10.2026) — shu kirimdan ustozning foizli
   * ulushi tizimdan tashqarida (qo'lda) berilgan. Kirim ustozning TUSHUMIDA
   * QOLADI (Oylik sahifasida ko'rinadi), «To'langan» esa faqat kassa
   * yozuvlaridan; ulush keyingi oyga O'TMAYDI (lib/payrollSources.ts →
   * loadCollectedByTeacher `settled`, lib/salary.ts → applySettledShare,
   * carryContribution). Xodim daftarida 0 bilan ko'rinadi
   * (lib/salaryLedger.ts). O'quvchi to'lovi, balansi, kassa va tushum/KPI
   * hisobotlari O'ZGARMAYDI.
   *
   * Birinchi qo'llanishi: avgust «nol-yopish» oyining 30.09.2026 dagi
   * sentabr oyligi chiqarilishidan OLDIN yozilgan kirimlari (foydalanuvchi:
   * «u to'lovlar berilgan bo'ladi, 0 qilamiz») —
   * scripts/settle-august-share-20261011.mjs (kvitansiya, --undo).
   */
  teacherShareSettled?: { at: string; reason: string };
  /**
   * To'lov QAYSI OY uchun ekani — "YYYY-MM".
   *
   * `date` dan FARQI: `date` — pul kassaga kelgan kun, bu esa u qoplaydigan
   * davr. Sentabrda kelgan pul avgust darslari uchun bo'lishi mumkin, va
   * o'qituvchining foizli oyligi aynan SHU oyga hisoblanadi
   * (lib/payrollSources.ts → loadCollectedByTeacher).
   *
   * Kirim oynasida sukut bo'yicha sana oyiga teng, ya'ni odatdagi holatda
   * kassir hech narsa qilmaydi. Maydon YO'Q bo'lgan (bu qo'shilishdan
   * oldingi va import qilingan) yozuvlarda `date` ning oyi ishlatiladi.
   */
  periodMonth?: string;
  /**
   * O'QUVCHIGA PUL QAYTARILDI — chiqim yozuvi, lekin oddiy xarajat EMAS.
   *
   * `true` bo'lsa yozuv o'quvchining ILGARI TO'LAGAN pulini qaytarib
   * berish: `studentName` — o'quvchi, `amount` — manfiy summa, `teacherName`
   * — o'sha to'lov foizi hisoblangan ustoz. Uch joyga ta'sir qiladi:
   *
   *   • o'quvchi balansi — ayriladi (lib/studentRefund.ts →
   *     studentBalanceMatch; balans = payIn + shu yozuvlar, ishorali);
   *   • ustozning shu oydagi tushumi (`collected`) — ayriladi, ya'ni
   *     foizli oyligi qaytarilgan summaning foizi qadar kamayadi
   *     (lib/payrollSources.ts → loadCollectedByTeacher); qolgan qismi
   *     markaz hisobidan ketadi — u kassa chiqimi sifatida allaqachon yozilgan;
   *   • "O'quv markazga ishlab berilgan" hisoboti — o'sha ustozning
   *     summasidan ayriladi.
   *
   * QAYSI YOZUVDA `true`: Chiqim oynasida tanlangan tur "Mijoz" bo'yicha
   * O'QUVCHI ga qaratilgan bo'lsa (lib/txTarget.ts → txTarget === "student")
   * server o'zi qo'yadi (app/api/cashboxes/[id]/adjust). Nomga qarab
   * ("qaytar" so'zi) TAXMIN QILINMAYDI — tur nomi Sozlamalardan
   * o'zgartirilishi mumkin. Bu maydon qo'shilishidan OLDINGI qaytarim
   * yozuvlari `scripts/backfill-student-refund.mjs` bilan belgilanadi.
   */
  studentRefund?: boolean;
  /**
   * KURS (DARS) TO'LOVI EMAS — o'quvchi to'lagan, lekin kursga tegishli
   * bo'lmagan kirim: "Yotoqxona", "Imtihon to'lovi" kabi.
   *
   * `true` bo'lsa yozuv o'quvchining to'lovlari ro'yxatida turadi (chek,
   * tarix), lekin KURS hisobiga kirmaydi:
   *   • o'quvchi balansi va qarzi (lib/studentRefund.ts →
   *     studentBalanceMatch) — qo'shilmaydi;
   *   • kabinet va botdagi «Jami to'langan», to'lov eslatmasi
   *     (lib/studentBot/dues.ts) — qo'shilmaydi;
   *   • «to'lagan o'quvchi» sanaladigan joylar (referal, sotuv rejasi,
   *     lidlar hisoboti, tanga chegirmasi) — sanalmaydi.
   * Kassa tushumi va kirim hisobotlariga ta'siri YO'Q — pul kassaga tushgan.
   *
   * QAYSI YOZUVDA `true`: kirim turining "Mijoz" katakchalarida "Xodim" yo'q,
   * "Mijoz" to'ldirilgan va tur markazning ASOSIY o'quvchi to'lovi turi
   * bo'lmasa (lib/txTarget.ts → kirimPaysTeacher — o'qituvchi oyligiga
   * tushmaydigan tur bilan AYNAN bir qoida). Server o'zi
   * qo'yadi (lib/cashboxAdjust.ts), oyna yoki bot yubormaydi. Kurs to'lovida
   * maydon umuman yozilmaydi — shu bois bu maydon qo'shilishidan (14.12.2026)
   * oldingi hamma yozuv kurs to'lovi bo'lib qoladi.
   */
  nonTuition?: boolean;
  /**
   * Yozuv QAYERDAN kiritilgani.
   *
   * Maydon YO'Q — web (CRM sahifasi), ya'ni bugungacha bo'lgan hamma
   * yozuv. `"telegram"` — kassir xodimlar Telegram botidan kiritgan
   * (lib/staffBot). Bot web'dagi bilan AYNAN bir xil yadroni chaqiradi
   * (lib/cashboxAdjust.ts), shu bois yozuvning o'zi hech narsada farq
   * qilmaydi — belgi faqat "bu qayerdan kelgan?" savoli uchun: botdagi
   * xato aynan shu maydon bo'yicha ajratib topiladi.
   *
   * `"ai"` — CRM'dagi AI yordamchi tayyorlagan qoralama, xodim panelda
   * «Tasdiqlash» ni bosgan (lib/ai/actions, 07.10.2026). Yadro yana o'sha;
   * qoralamaning o'zi `ai_actions` da (kim, qachon, qaysi suhbatdan).
   */
  origin?: EntryOrigin;
  /**
   * TANGA EVAZIGA CHEGIRMA (gamifikatsiya, TZ 4.16) — shu to'lovga qo'llangan
   * `tuition_discounts` yozuvi va uning summasi (so'm).
   *
   * `amount` — kassaga TUSHGAN naqd pul (chegirmasiz qism), `discountSom` —
   * markaz kechgan qism. Ikkalasi birga o'quvchining shu oy uchun
   * TO'LAGANI hisoblanadi: balans, qarzdorlik, o'quvchilar boti va ustoz
   * tushumi (foizi TO'LIQ narxdan, TZ 4.16.4) `entryPaidAmount` /
   * `ENTRY_PAID_EXPR` bilan qo'shib sanaydi. Kassa, daromad, P&L va
   * Sheets'dagi summa esa faqat `amount` — chegirma pul emas.
   *
   * Yozadigan yagona joy — lib/cashboxAdjust.ts (kirim); bekor qilinsa
   * chegirma yana faol bo'ladi (transaction-entries/[id]/cancel).
   */
  discountId?: number;
  discountSom?: number;
  discountPercent?: number;
  /**
   * ARALASH TO'LOV (20.11.2026, lib/cashboxAdjust.ts → applyCashboxKirimSplit): bitta
   * kirim bir nechta to'lov turida (karta 100 000 + naqd 100 000) — har tur alohida
   * yozuv, hammasida shu umumiy kalit. Kassa, hisobot va oylik yozuvlarni odatdagidek
   * alohida o'qiydi; kalitni faqat chek (bo'laklar birga) ishlatadi. Oddiy yozuvda YO'Q.
   */
  splitId?: string;
  /**
   * REKLAMA MANBASI (18-qism, 02.12.2026) — «Reklama» toifali chiqimda kassir tanlagan lid manbasi
   * (Sozlamalar → Manbalar dagi nom). Sotuv va marketing → Reklama natijasi xarajatni shu bo'yicha
   * yig'adi (lib/reportAdsServer.ts). Yozadigan yagona joy — lib/cashboxAdjust.ts. Tanlanmagan — YO'Q.
   */
  adSource?: string;
}

/**
 * O'quvchiga hisoblanadigan summa: naqd + tanga evaziga chegirma (yuqoridagi
 * `discountSom` izohi). Kassa va daromad hisoblarida ishlatilMAYDI.
 */
export function entryPaidAmount(e: { amount?: unknown; discountSom?: unknown }): number {
  return (Number(e.amount) || 0) + (Number(e.discountSom) || 0);
}

/** Xuddi shu qoida Mongo yig'indisi uchun: `{ $sum: ENTRY_PAID_EXPR }`. */
export const ENTRY_PAID_EXPR = { $add: ["$amount", { $ifNull: ["$discountSom", 0] }] };

/** `TransactionEntry.origin` qiymatlari. */
export type EntryOrigin = "telegram" | "ai";

/**
 * Yozuv o'quvchiga pul qaytarish yozuvimi — YAGONA qoida, klient va server
 * uchun bir xil. Faqat `studentRefund` bayrog'iga qaraladi; `txName` dagi
 * "qaytar" so'zi qoida EMAS (yuqoridagi izoh).
 */
export function isStudentRefundEntry(
  e: Pick<TransactionEntry, "txType" | "studentRefund"> | null | undefined,
): boolean {
  return !!e && e.txType === "payOut" && e.studentRefund === true;
}

/**
 * Yozuv KURS hisobiga kiradimi — `nonTuition` bayrog'i yo'q (yuqoridagi
 * izoh). Klient va server uchun bir xil qoida.
 */
export function isTuitionEntry(e: Pick<TransactionEntry, "nonTuition"> | null | undefined): boolean {
  return !!e && e.nonTuition !== true;
}

/**
 * Xuddi shu qoida Mongo sharti uchun: «o'quvchi to'ladimi» degan so'rovga
 * `$and` bilan qo'shiladi (`{ $and: [{ txType: "payIn", … }, TUITION_ONLY] }`).
 * `$ne: true` — maydon yo'q ESKI yozuvlarni ham tutadi.
 */
export const TUITION_ONLY = { nonTuition: { $ne: true } } as const;
