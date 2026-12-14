import { randomUUID } from "node:crypto";
import type { Db } from "mongodb";
import { normalizeCashbox, type Cashbox, type CashboxMethodTotals } from "@/lib/cashboxes";
import { loadPaymentMethods, PLASTIK_METHOD_KEY } from "@/lib/paymentMethods";
import { logEntry, logTransaction, nowTime, todayIso } from "@/lib/transactionLog";
import { flushSoon } from "@/lib/sync/dispatch";
import { buildPayrollRows, loadLastPureCloseMonth } from "@/lib/payrollSources";
import { isMonthKey, payrollCashLeg, payrollMonthKey, payrollPayout, payrollPeriod, payrollPeriodOf, payrollPlastikLeg } from "@/lib/salary";
import { findTeacherOfPupil, findTeacherOfStudent, isEmployeePayoutCategory, kirimTypePaysTeacher } from "@/lib/teacherOfStudent";
import { isStudentRefundCategory, refundTeacherOf } from "@/lib/studentRefund";
import { studentPaidBalance, studentPaidBalanceByName } from "@/lib/pupilsDb";
import { resolvePupilRef } from "@/lib/pupilEntries";
import { paymentSmsEnabled, sendPaymentSms } from "@/lib/paymentSms";
import { notifyPayment } from "@/lib/studentBot/notify";
import type { EntryOrigin } from "@/lib/transactionEntries";
import { monthsInNote, noteMonthConflict } from "@/lib/noteMonth";
import { attachDiscountEntry, claimDiscountForPayment, releaseDiscountClaim, type ClaimedDiscount } from "@/lib/gamification/discounts";
import { checkAdSource } from "@/lib/reportAdsServer";

// KASSAGA KIRIM / KASSADAN CHIQIM — yadro.
//
// NEGA ROUTE'DAN AJRATILGAN. Ilgari bu mantiq butunlay
// app/api/cashboxes/[id]/adjust/route.ts ichida edi va uni faqat web
// oynasi chaqirardi. Endi ikkinchi kiruvchi bor — xodimlar Telegram boti
// (lib/staffBot): kassir to'lovni botdan kiritadi. Bot HTTP route'ni
// chaqira olmaydi (unda sessiya cookie'si yo'q), mantiqni qayta yozish
// esa ikki nusxa demak — va ular albatta ajralib ketardi: birida oylik
// chegarasi, ikkinchisida o'quvchi balansi tekshirilmay qolardi.
//
// Shu bois yadro BITTA va u:
//   • to'lov turini, kassani, summani tekshiradi;
//   • xodimga avans/oylik chegarasini va o'quvchiga qaytarish chegarasini
//     qo'llaydi;
//   • kassaning `methodTotals` va `balance` ini QOROVUL SHART bilan
//     o'zgartiradi;
//   • jurnalga (`transaction_entries`) va hisobot kolleksiyasiga
//     (`transactions`) yozadi — jurnal yozuvi o'zi Sheets/Telegram
//     navbatiga tushadi (lib/transactionLog.ts);
//   • javob ketgandan keyin bajariladigan ishlarni (`flushSoon`, SMS,
//     o'quvchi botiga xabar) `defer` orqali rejalashtiradi.
//
// Route va bot faqat KIRISHNI tayyorlaydi va NATIJANI o'z tiliga
// o'giradi (HTTP javobi / Telegram xabari). Yadro `NextResponse` ni
// bilmaydi — u sof ma'lumot qaytaradi, shuning uchun uni Node skriptidan
// ham sinash mumkin.

export interface AdjustInput {
  cashboxId: number;
  mode: "kirim" | "chiqim";
  /** To'lov turining KALITI (`settings_payment_methods.key`). */
  method: string;
  amount: number;
  /** Tranzaksiya turining NOMI (`transaction_types.name`) — jurnal nom bo'yicha guruhlaydi. */
  category?: string;
  teacherName?: string;
  studentName?: string;
  /** "YYYY-MM-DD"; bo'sh bo'lsa bugun. */
  date?: string;
  note?: string;
  /**
   * To'lov qaysi oy uchun — "YYYY-MM". Berilmasa yoki bo'sh bo'lsa —
   * sananing oyi (kirimda eski mijozlar va bot uchun xulq o'zgarmaydi).
   *
   * Kirimda va boshqa chiqimlarda noto'g'ri shakl jimgina tashlanadi.
   * XODIMGA AVANS/OYLIK chiqimida esa oy doim JORIY oy (04.11.2026):
   * berilmasa o'zi qo'yiladi; noto'g'ri shakl ham, O'TGAN oy ham, KELAJAK oy
   * ham, YOPILGAN oy (oxirgi nol-yopish va undan oldingilar) ham rad etiladi —
   * pastdagi `applyCashboxAdjust` izohiga qarang.
   */
  periodMonth?: string;
  /**
   * Tanlangan o'quvchining ID si (`pupils.id`) — YOZUVNING EGASI.
   *
   * 23.09.2026 gacha bu maydon faqat SMS/bot xabariga ketardi, jurnal
   * esa ism bilan ishlardi. Endi u yozuvning o'ziga `pupilId` bo'lib
   * tushadi (lib/transactionEntries.ts): ismdosh o'quvchilar
   * bir-birining to'lovini ko'rmasin.
   *
   * NEGA ID SHART: ism yagona emas — bazada 545 ta ism takrorlanadi
   * (1 193 o'quvchi) va ularning aksariyatida telefon ham har xil
   * (lib/paymentSms.ts izohiga qarang). Berilmasa server ism bo'yicha
   * topishga uriniladi va faqat ism YAGONA bo'lsa belgilaydi.
   */
  studentId?: number;
  /** Yozuv qayerdan kiritilgani — web'da yozilmaydi, botda "telegram". */
  origin?: EntryOrigin;
  /**
   * ARALASH TO'LOVNING BO'LAGI (20.11.2026) — faqat `applyCashboxKirimSplit` beradi.
   * Yozuvga `splitId` bo'lib tushadi; SMS va o'quvchi botiga xabar bo'lak sayin
   * EMAS, o'ram tomonidan bir marta (umumiy summa bilan) yuboriladi.
   */
  splitId?: string;
  /**
   * Izohdagi oy qorovuli o'ram tomonidan BUTUN to'lov uchun allaqachon o'tkazilgan
   * (bir nechta oyli to'lov, `applyCashboxKirimSplit`) — bo'lak sayin qayta tekshirilmaydi.
   */
  noteChecked?: boolean;
  /**
   * REKLAMA MANBASI (18-qism, 02.12.2026) — «Reklama» toifali chiqimda ixtiyoriy: Sozlamalar →
   * Manbalar ro'yxatidagi nom. Yozuvga `adSource` bo'lib tushadi; Sotuv va marketing → Reklama
   * natijasi shu bo'yicha yig'adi (lib/reportAdsServer.ts → checkAdSource).
   */
  adSource?: string;
}

export interface AdjustDeps {
  /**
   * JAVOB KETGANDAN KEYIN bajariladigan ish. Route'da bu `after`
   * (next/server): Google va Telegram sekin javob bersa ham kassa oynasi
   * kutib turmaydi. Node skriptida — darhol chaqiradigan yoki umuman
   * chaqirmaydigan funksiya.
   *
   * Bu yerda xato bo'lsa ham to'lov allaqachon bazada: navbat uni
   * keyingi imkoniyatda yoki kunlik tekshiruvda yuboradi.
   */
  defer: (fn: () => void | Promise<void>) => void;
}

export type AdjustOutcome =
  | {
      ok: true;
      /** Yangilangan kassa — `GET /api/cashboxes` javobidagi shaklda (`methodTotals` to'ldirilgan). */
      cashbox: Cashbox;
      /** Jurnal yozuvining id'si — bot kassirga "#708 saqlandi" deb ko'rsatadi. */
      entryId: number;
      /** Yozuvga tushgan qiymatlar — tasdiq xabari uchun. */
      entry: {
        date: string;
        amount: number;
        txName: string;
        paymentType: string;
        studentName: string;
        teacherName: string;
        periodMonth?: string;
        /** Qo'llangan tanga evaziga chegirma (so'm) — tasdiq xabarida ko'rsatiladi. */
        discountSom?: number;
        discountPercent?: number;
        /** Yozuvning o'quvchisi (aniqlangan bo'lsa) — aralash to'lov o'rami xabar uchun oladi. */
        pupilId?: number;
      };
    }
  | { ok: false; error: string; status: 400 | 404 };

const fail = (error: string, status: 400 | 404 = 400): AdjustOutcome => ({ ok: false, error, status });

export async function applyCashboxAdjust(db: Db, input: AdjustInput, deps: AdjustDeps): Promise<AdjustOutcome> {
  const { cashboxId, mode, method, amount, category, teacherName, studentName, date, note, periodMonth, studentId } = input;
  if (!Number.isFinite(cashboxId)) return fail("Noto'g'ri id");
  if (mode !== "kirim" && mode !== "chiqim") return fail("Noto'g'ri amal turi");
  if (!amount || amount <= 0) return fail("Qiymatni to'g'ri kiriting");

  // To'lov turlari Sozlamalardan keladi — ro'yxat o'zgarganda bu yerda
  // hech narsa o'zgartirilmaydi.
  const methods = await loadPaymentMethods(db);
  const chosen = methods.find((m) => m.key === method);
  if (!chosen) return fail("To'lov turini tanlang");

  const col = db.collection("cashboxes");
  const current = await col.findOne({ id: cashboxId });
  if (!current) return fail("Kassa topilmadi", 404);

  // DIVIDEND VA SARMOYA — FAQAT RAHBAR (BOSH) KASSASIDA (49-qism, 19.11.2026): saytda filial kassasida ham
  // chiqib, 1 so'mlik «test» yozuvlar qolgan edi. Rahbar paneli → Rahbar kassasi shu yerga yozadi.
  if (/divid|sarmoya|investits/i.test(String(category ?? "")) && !current.isPrimary) {
    return fail("Dividend va Sarmoya faqat Rahbar kassasida");
  }

  const signedAmount = mode === "kirim" ? amount : -amount;
  // ERTA TEKSHIRUV — pastdagi oylik chegarasi so'rovlarini bekorga
  // qilmaslik uchun. Bu HIMOYA EMAS: haqiqiy qorovul quyida,
  // `findOneAndUpdate` filtrida (o'sha yerdagi izohga qarang).
  const available = (current.methodTotals as CashboxMethodTotals)[chosen.key] ?? 0;
  if (mode === "chiqim" && available < amount) return fail("Mablag' yetarli emas");

  // XODIMGA AVANS/OYLIK — tur nomida "avans"/"oylik" (jurnal ham shu qoida
  // bilan yig'adi: lib/payrollSources.ts → loadPayoutEntries).
  const employeePayout = mode === "chiqim" && isEmployeePayoutCategory(category);
  // TO'LOV QAYSI OY UCHUN — "YYYY-MM" (oy 01–12, `isMonthKey`). CHEGARADAN
  // OLDIN aniqlanadi: xodimga avans/oylikda chegara aynan shu oyning oylik
  // qatoridan olinadi (pastda).
  //
  // XODIMGA AVANS/OYLIK — DOIM JORIY OY (04.11.2026, foydalanuvchi: "oylik
  // chiqarishda faqat bitta oydan chiqarilishi kerak"), oy yuborilmasa ham:
  // sana orqaga surilgan bo'lsa ham yozuv joriy oyga tushadi va shu oyning
  // qoldig'idan ayriladi. Toshkent vaqti bo'yicha (`payrollPeriod` → uzNow).
  const sentPeriod = typeof periodMonth === "string" && isMonthKey(periodMonth)
    ? periodMonth.trim()
    : undefined;
  const nowMonth = payrollMonthKey(payrollPeriod());
  const period = sentPeriod ?? (employeePayout ? nowMonth : undefined);
  // Yozuv oylik hisobida QAYSI OYGA tushadi (`monthMatch`): oy bo'lsa — o'sha,
  // aks holda (kirimda eski mijoz) sananing oyi.
  const payMonth = period ?? (date || todayIso()).slice(0, 7);
  if (employeePayout) {
    // Oy YUBORILGAN, lekin shakli noto'g'ri — jimgina joriy oyga tushirilmaydi.
    // Bo'sh satr — "oy yuborilmagan" degani.
    if (typeof periodMonth === "string" && periodMonth.trim() && !sentPeriod) return fail("Noto'g'ri oy");
    // KELAJAK oy uchun avans/oylik berilmaydi: u oy hali ishlanmagan
    // (payrollPeriodOf da `day = 0`) va "Oylik chiqarish" ham kelajak oyni
    // rad etadi (app/api/salary-runs/route.ts) — bir xil qoida. Kirimda
    // kelajak oy RUXSAT (oldindan to'lov) — bu shart faqat xodimga chiqimda.
    if (payMonth > nowMonth) {
      return fail("Kelajak oy uchun avans yoki oylik berilmaydi");
    }
    // O'TGAN oy uchun ham berilmaydi: o'sha oyning qoldig'i joriy oyning
    // "O'tgan oydan" qatorida turibdi — u yerdan ham, bu yerdan ham chiqsa
    // bitta pul ikki marta to'lanardi (lib/salary.ts). Eski oynada ochiq
    // qolgan sahifa va oy tanlaydigan eski bot tugmasi shu yerda to'xtaydi.
    if (payMonth < nowMonth) {
      return fail("Avans va oylik faqat joriy oydan beriladi — sahifani yangilang");
    }
    // YOPILGAN oy uchun ham berilmaydi (04.10.2026): oxirgi NOL-YOPISH oyi
    // (hozir 2026-08) va undan oldingilar. `loadCarryOver` zanjiri o'sha
    // oyda to'xtaydi — bunday oyga yozilgan pul keyingi oylarning hech
    // qaysi "O'tgan oydan" qatoridan ayrilmasdi (okladli xodimda nol-yopish
    // oyining ulushi 0), ya'ni kassadan chiqib, oylik hisobidan tashqarida
    // qolardi. O'sha oy qatori esa tizimdan oldingi davrdan quriladi va
    // butun okladni "to'lanmagan" ko'rsatib, chegarani asossiz katta
    // qilardi. Oyna ham shu oyni oldindan to'sadi (useChiqimForm → closedThrough).
    const closed = await loadLastPureCloseMonth(db);
    if (closed && payMonth <= closed) {
      return fail("Yopilgan oy uchun avans yoki oylik berilmaydi");
    }
  }

  // IZOHDAGI OY ≠ «QAYSI OY UCHUN» — MAJBURIY (04.10.2026, lib/noteMonth.ts →
  // noteMonthConflict). Faqat kirim + ustozda va oy ANIQ yuborilganda (eski
  // mijoz — tekshirilmaydi): ustoz ulushi shu oyga tushadi. Kirim oynasi
  // `teacherName` ni faqat ustoz maydoni bor turda yuboradi va aynan shu
  // holatda to'sadi; bot ham — bu zaxira qorovul.
  //
  // Xodimga avans/oylikda TEKSHIRILMAYDI (04.11.2026): oy doim joriy, izohda
  // esa "oktabr oyligi" deb yozilishi tabiiy — pul o'sha qoldiqni yopadi.
  const noteCheck = !input.noteChecked && !!period && mode === "kirim" && String(teacherName ?? "").trim() !== "";
  if (noteCheck && noteMonthConflict(note, period)) {
    return fail("Izohdagi oy «Qaysi oy uchun» maydonidagi oydan farq qiladi — oyni yoki izohni to'g'rilang");
  }

  // Xodimga oylik/avans chiqarilsa — summa xodimning shu oyda CHIQARISH
  // MUMKIN bo'lgan qoldig'idan oshmasligi kerak. Frontend (Chiqim oynasi)
  // ham tekshiradi, bu backend zaxira — ikkalasi BIR XIL funksiyalar bilan
  // (lib/salary.ts), ya'ni oyna ruxsat bergan summani server rad etmaydi va
  // aksincha.
  //
  // QOIDA (foydalanuvchi, 16.09.2026): xodim ishlab topgani avval KARTAGA
  // ketadi, qo'lga faqat undan oshgani. Shu bois:
  //   naqd (va boshqa) turida chegara → payrollCashLeg — hisoblangan −
  //                                      soliq − karta oyog'i − olingan;
  //   plastik turida               → payrollPayout  — karta + naqd.
  //
  // NIMA NOTO'G'RI EDI: chegara `fixedSalaryOf − olingan` edi — soliqni
  // ham, kartani ham hisobga olmasdi va FAQAT okladli xodimga qo'llanardi
  // (foizli o'qituvchida `fixedSalaryOf` 0, ya'ni `isSalaryConfigured`
  // yolg'on va tekshiruv umuman o'tkazib yuborilardi). Shu teshikdan
  // kartasi qoplanmagan o'qituvchiga naqd avans chiqib ketardi.
  //
  // Oyligi SOZLANMAGAN xodimga (oklad ham, foiz ham yo'q) chegara
  // qo'llanmaydi: aks holda 0 deb o'qilib, hamma to'lov rad etilgan
  // bo'lardi. Sozlanmagani "0 oylik" degani emas.
  //
  // Qator BUTUN KOMPANIYA bo'yicha quriladi (filialga kesilmaydi) — Chiqim
  // oynasi ham `branch=all` bilan so'raydi; xodim boshqa filialning oylik
  // ro'yxatida bo'lsa ham chegara o'sha yerdagi raqam bilan bir xil.
  //
  // QAYSI OY QATORI: `payMonth` — joriy oy (yuqorida). Chegara ham, yozuvning
  // oyi ham (`monthMatch`) bitta oydan — oyna, server va oylik sahifasi bitta
  // qatorga qaraydi. NIMA NOTO'G'RI EDI (04.10.2026 gacha): chegara faqat sana
  // oyidan olinardi va oy yozuvga ham yozilmasdi — oktabrda berilgan SENTABR
  // oyligi oktabrga tushardi, keyin sentabr uchun "Oylikni chiqarish" uni
  // IKKINCHI marta to'lardi.
  //
  // O'TGAN OYLARNING TO'LANMAGAN QOLDIG'I CHEGARAGA KIRADI (04.11.2026): u
  // `carryOver` da, `payrollCashLeg` / `payrollPayout` uni oladi. Berilgan pul
  // joriy oy yozuvi bo'lib shu qoldiqni yopadi — keyingi oyga o'tmaydi.
  if (employeePayout && studentName) {
    const payPeriod = payrollPeriodOf(payMonth);
    const rows = await buildPayrollRows(db, payPeriod);
    const key = studentName.trim().toLowerCase();
    const row = rows.find((e) => e.name.trim().toLowerCase() === key);
    if (row && row.configured) {
      const isPlastik = chosen.key === PLASTIK_METHOD_KEY;
      const remaining = isPlastik ? payrollPayout(row, payPeriod) : payrollCashLeg(row, payPeriod);
      if (remaining <= 0) {
        // Sabab AYNAN aytiladi: karta hali qoplanmagan bo'lsa "oylik
        // tugagan" degan xabar yolg'on bo'lardi.
        const karta = payrollPlastikLeg(row, payPeriod);
        return fail(
          !isPlastik && karta > 0
            ? `Hisoblangan oylik karta summasidan oshmaydi — naqd avans yoki oylik chiqarib bo'lmaydi (qoldiq ${karta.toLocaleString("ru-RU")} so'm kartaga ketadi)`
            : "Bu oyda xodimga chiqariladigan qoldiq yo'q — oylik to'liq chiqarilgan yoki hali hisoblanmagan",
        );
      }
      if (amount > remaining) {
        // Ikki alohida xabar (ichma-ich ternar emas): mijoz xabarni
        // lug'atdagi andozaga teskari moslab tarjima qiladi (lib/i18n.ts).
        const left = remaining.toLocaleString("ru-RU");
        return fail(
          isPlastik
            ? `Summa qolgan oylikdan ko'p bo'lmasin (qolgan: ${left} so'm)`
            : `Summa naqd chiqarish mumkin bo'lgan summadan ko'p bo'lmasin (qolgan: ${left} so'm)`,
        );
      }
    }
  }

  // O'QUVCHIGA PUL QAYTARISH — tur "Mijoz" bo'yicha O'QUVCHIGA qaratilgan
  // chiqim (lib/studentRefund.ts; oyna ham aynan shu qoida bilan o'quvchi
  // tanlovini ko'rsatadi). Bunday yozuv:
  //   • o'quvchi BALANSIDAN ayriladi — shu bois summa balansdan oshmasin
  //     (oyna tekshiradi, bu server zaxirasi; oylik chegarasi bilan bir
  //     uslub);
  //   • USTOZNING shu oydagi tushumidan ayriladi — `teacherName` ga o'sha
  //     to'lov foizi hisoblangan ustoz yoziladi (oyna tanlagan bo'lsa
  //     o'sha, aks holda o'quvchining oxirgi to'lovidagi / guruhidagi
  //     ustoz). Ustoz topilmasa yozuv ustozsiz qoladi — taxmin qilinmaydi.
  // Qolgani (markaz ulushi) shu chiqimning o'zi — kassadan chiqqan pul.
  const studentRefund = mode === "chiqim"
    && !!(studentName || "").trim()
    && (await isStudentRefundCategory(db, category || ""));

  // KURS (DARS) TO'LOVI EMAS — kirim turi o'qituvchiga tegishli bo'lmasa
  // ("Yotoqxona", "Imtihon to'lovi": "Mijoz" da faqat "O'quvchilar"; markazning
  // asosiy o'quvchi to'lovi turi hech qachon emas — lib/txTarget.ts →
  // kirimPaysTeacher). Bunday kirim:
  //   • ustoz oyligiga tushmaydi (pastda `salaryTarget` bo'sh qoladi);
  //   • o'quvchining KURS balansi va qarziga qo'shilmaydi — yozuvga
  //     `nonTuition` bayrog'i qo'yiladi (lib/transactionEntries.ts izohi);
  //   • tanga chegirmasi qo'llanmaydi — chegirma kurs to'lovi uchun.
  // Uchala qaror BITTA qoidadan: ustozga tushmagan pul kursniki ham emas.
  // Tur pul kassaga yozilishidan OLDIN aniqlanadi (qaytarim bilan bir xil).
  const nonTuition = mode === "kirim" && !(await kirimTypePaysTeacher(db, category || ""));

  // YOZUVNING O'QUVCHISI — `pupils.id`. Ism EMAS (lib/pupilEntries.ts):
  // bazada 545 ta ism takrorlanadi va ismdoshlar bir-birining to'lovini
  // ko'rardi.
  //
  // FAQAT haqiqatan o'quvchiga oid yozuvda aniqlanadi: kirim (o'quvchi
  // to'ladi) va o'quvchiga pul qaytarish. Xodimga chiqarilgan avans/
  // oylikda `studentName` da XODIM ismi turadi — u yerda o'quvchi
  // qidirilsa ismdosh o'quvchi topilib, xodimning avansi uning
  // to'lovlari orasiga tushib qolardi.
  //
  // `studentId` — oynadan/botdan kelgan tanlov; bo'lmasa ism YAGONA
  // bo'lgandagina topiladi, takrorlansa `null` qoladi va yozuv eskicha
  // (ism bo'yicha) ishlaydi.
  const pupil = (mode === "kirim" || studentRefund) && (studentName || "").trim()
    ? await resolvePupilRef(db, { id: studentId, name: studentName })
    : null;

  let refundTeacher = "";
  if (studentRefund) {
    // Chegara O'QUVCHINING O'Z balansidan olinadi. Ilgari ism bo'yicha
    // hisoblanardi, ya'ni ismdoshning puli ham "bor" deb ko'rinib,
    // o'quvchiga o'zi to'lamagan pul qaytarib berilishi mumkin edi.
    // FAQAT NAQD (`cashOnly`): tanga evaziga chegirma o'quvchining
    // balansida turadi, lekin u pul emas — uni naqd qaytarib bo'lmaydi.
    const balance = pupil
      ? await studentPaidBalance(db, pupil, { cashOnly: true })
      : await studentPaidBalanceByName(db, studentName || "", { cashOnly: true });
    if (amount > balance) {
      return fail(`Summa o'quvchi balansidan ko'p bo'lmasin (balans: ${balance.toLocaleString("ru-RU")} so'm)`);
    }
    refundTeacher = (teacherName || "").trim()
      || (await refundTeacherOf(db, pupil ?? (studentName || "")))
      || "";
  }

  // Reklama manbasi (AdjustInput.adSource) — pul harakatidan OLDIN: boshqa toifada yoki ro'yxatda
  // yo'q nom bo'lsa chiqim umuman o'tmaydi. Bo'sh — manbasiz (avvalgi xulq).
  const ad = await checkAdSource(db, mode, category, input.adSource);
  if (!ad.ok) return fail(ad.error);

  // QOROVUL SHARTNING O'ZI FILTRDA — `transfer-to` va `salary-runs` bilan
  // bir xil uslub.
  //
  // NIMA NOTO'G'RI EDI: shart yuqorida `findOne` bilan O'QIB tekshirilar,
  // yozish esa shartsiz (`{ id: cashboxId }`) ketardi. Ikkita oqibati bor edi:
  //
  //   1. O'qish bilan yozish orasida boshqa so'rov o'sha puldan sarflab
  //      ulgursa, ikkala chiqim ham o'tib ketardi.
  //   2. Shart faqat `methodTotals` ga qarardi, `balance` ga UMUMAN
  //      qaramasdi. 2026-09-03 da Nilufar kassasi aynan shundan `-1` ga
  //      tushdi: `methodTotals.plastik` da jurnalda izi yo'q soxta 1 turgan
  //      va 1 so'mlik chiqim o'shani "yeb" ketgan — to'lov turi uchun pul
  //      bor edi, balans uchun esa yo'q.
  //
  // Shu bois endi IKKALASI ham shart: to'lov turi ham, umumiy balans ham
  // yetarli bo'lishi kerak. Sog'lom kassada `balance` turlar yig'indisiga
  // teng, ya'ni ikkinchi shart hech narsani to'smaydi — u faqat hujjat
  // allaqachon buzilgan holatda ishga tushadi.
  const res = await col.findOneAndUpdate(
    mode === "chiqim"
      ? {
          id: cashboxId,
          [`methodTotals.${method}`]: { $gte: amount },
          balance: { $gte: amount },
        }
      : { id: cashboxId },
    { $inc: { [`methodTotals.${method}`]: signedAmount, balance: signedAmount } },
    { returnDocument: "after" },
  );
  if (!res) {
    // Shart bajarilmadi. Kassaning o'zi yo'qolgani kamdan-kam, deyarli
    // doim mablag' yetmagani — ikkovini ajratamiz, aks holda kassir
    // "Kassa topilmadi" degan chalg'ituvchi xabar olardi.
    const exists = await col.findOne({ id: cashboxId }, { projection: { _id: 1 } });
    return exists ? fail("Mablag' yetarli emas") : fail("Kassa topilmadi", 404);
  }

  // Jurnaldagi "oldingi/keyingi miqdor" YOZILGAN natijadan chiqariladi,
  // yuqorida o'qilgan `current` dan emas: parallel so'rov oralab ketsa u
  // eskirgan bo'lardi va jurnalda uzilgan ketma-ketlik qolardi.
  const afterTotal = (res.methodTotals as CashboxMethodTotals)[chosen.key] ?? 0;
  const beforeTotal = afterTotal - signedAmount;

  const methodLabel = chosen.name;
  const entryDate = date || todayIso();
  const txName = category || (mode === "kirim" ? "O'quvchi to'ladi" : "Boshqa");

  // Yozuv qaysi o'qituvchining oyligiga tegishli.
  //   • chiqim + "hodimga avans/oylik" → puli chiqarilayotgan xodim
  //   • chiqim + o'quvchiga pul qaytarildi → o'quvchining ustozi (uning
  //     tushumidan ayriladi, yuqoridagi `refundTeacher`)
  //   • kirim → oynada tanlangan o'qituvchi, tanlanmagan bo'lsa
  //     o'quvchining guruhidagi ustoz — FAQAT o'qituvchiga tegishli turda
  //     (lib/txTarget.ts → kirimPaysTeacher). "Yotoqxona", "Imtihon
  //     to'lovi" kabi turlarda yuborilgan ustoz ham YOZILMAYDI: bot va eski
  //     mijozlar guruh ustozini o'zi qo'shib yuboradi.
  // Topilmasa bo'sh qoladi — taxmin qilinmaydi.
  let salaryTarget = "";
  if (studentRefund) {
    salaryTarget = refundTeacher;
  } else if (mode === "chiqim") {
    // Nomida "avans"/"oylik" bo'lgan turlarda xodim `studentName` da keladi
    // (jurnaldagi "KIM" ustuni), qolgan XODIM turlarida esa — "KPI bonusi",
    // "Oyning eng yaxshi o'qituvchisi", "Bayram mukofoti" — oyna uni
    // `teacherName` da alohida yuboradi. Ilgari ikkinchi holat umuman
    // qaralmasdi va bunday chiqim hech kimga biriktirilmasdi.
    salaryTarget = isEmployeePayoutCategory(category)
      ? (studentName || "").trim()
      : (teacherName || "").trim();
  } else if (mode === "kirim" && !nonTuition) {
    // Ustoz o'quvchining GURUHIDAN topiladi — a'zolik `studentIds` da ID
    // bo'yicha yuritiladi, shuning uchun o'quvchi aniqlangan bo'lsa
    // ismdoshning ustozi tushib qolmaydi. Aniqlanmagan bo'lsa eskicha
    // ism bo'yicha (u ham endi ism takrorlansa null qaytaradi).
    salaryTarget = (teacherName || "").trim()
      || (pupil
        ? await findTeacherOfPupil(db, pupil.id)
        : await findTeacherOfStudent(db, studentName || ""))
      || "";
  }

  // TANGA EVAZIGA CHEGIRMA (gamifikatsiya, TZ 4.16.4) — o'quvchining SHU OY
  // (to'lov oyi: `periodMonth`, bo'lmasa sana oyi) uchun faol chegirmasi
  // bo'lsa va to'lov o'sha kurs ustoziga yozilayotgan bo'lsa, chegirma
  // shu yozuvga qo'llanadi: `amount` — kassaga tushgan naqd, `discountSom`
  // — markaz kechgan qism (lib/transactionEntries.ts izohi). Kassa
  // `$inc` i yuqorida faqat naqd bilan — chegirma pul emas.
  //
  // Xato bo'lsa to'lov CHEGIRMASIZ o'tadi: pul qabul qilish gamifikatsiya
  // sababli to'xtamasin (chegirma faol qoladi, keyingi to'lovga yoki oy
  // oxirida tanga qaytishiga).
  let discount: ClaimedDiscount | null = null;
  if (mode === "kirim" && pupil && !nonTuition) {
    try {
      discount = await claimDiscountForPayment(db, { pupilId: pupil.id, month: period ?? entryDate.slice(0, 7), teacherName: salaryTarget });
    } catch (e) {
      console.error("[cashbox] chegirmani qo'llab bo'lmadi:", e);
    }
  }

  let entryId: number;
  try {
    entryId = await logEntry(db, {
    date: entryDate,
    time: nowTime(),
    studentName: studentName || "",
    // Yozuvning EGASI. Ism yonida qoladi (jurnal, Sheets, Telegram uni
    // ko'rsatadi), lekin bog'lanish endi shu maydon bo'yicha
    // (lib/transactionEntries.ts → pupilId). O'quvchi aniqlanmagan
    // yozuvda maydon UMUMAN yozilmaydi — `null` emas: o'qish tomonidagi
    // zaxira shoxi `{ pupilId: { $exists: false } }` ga tayanadi.
    ...(pupil ? { pupilId: pupil.id } : {}),
    amount: signedAmount,
    before: beforeTotal,
    after: afterTotal,
    txType: mode === "kirim" ? "payIn" : "payOut",
    txName,
    paymentType: methodLabel,
    // To'lov turining BARQAROR kaliti.
    //
    // NIMA UCHUN KERAK: `paymentType` — Sozlamalardan o'zgartirilishi
    // mumkin bo'lgan KO'RINADIGAN nom, ya'ni undan kanalni aniqlash
    // ishonchsiz. Kalit esa o'zgarmaydi. Oylik hisobi shu maydondan
    // "xodimga PLASTIK bilan qancha berilgan"ni o'qiydi
    // (lib/payrollSources.ts → loadPaidByEmployee).
    //
    // NIMA NOTO'G'RI EDI: bu yerda maydon UMUMAN yozilmasdi (o'lchandi:
    // bazadagi 19 ta chiqim yozuvining birortasida ham yo'q). Kassa
    // oynasidan kartaga qo'lda berilgan oylik hisobga tushmasdi va
    // keyingi "Oylik chiqarish" kartaga YANA to'liq summa yuborardi.
    paymentMethodKey: chosen.key,
    group: "",
    lessonDate: "",
    // `moderator` — yozuvni qayd etgan kassa mas'uli.
    moderator: current.moderator || "",
    // `teacherName` — yozuv KIMNING oyligiga ta'sir qilishi:
    //   kirim  → to'lagan o'quvchining ustozi (qo'lda tanlangan bo'lsa
    //            o'sha, aks holda guruhidan topiladi),
    //   chiqim → puli chiqarilayotgan xodimning o'zi.
    teacherName: salaryTarget,
    reason: "-",
    note: note || "",
    status: "",
    cashboxId,
    // To'lov QAYSI OY uchun ekani — Kirim oynasida, 04.10.2026 dan Chiqim
    // oynasida ham (xodimga avans/oylik) tanlanadi. `date` O'ZGARMAYDI:
    // pul bugun chiqdi, bu maydon faqat qaysi oyga tegishliligini aytadi
    // (oylik hisobi uni `monthMatch` bilan o'qiydi).
    // Sana bilan bir xil bo'lsa ham yoziladi: keyinchalik "bu yozuvda oy
    // ataylab tanlanganmi yoki eski yozuvmi?" degan savol tug'ilmasin.
    ...(period ? { periodMonth: period } : {}),
    // O'quvchiga pul qaytarish belgisi — balans va ustoz tushumi shu
    // bayroq bo'yicha ayiradi (lib/transactionEntries.ts izohi). Oddiy
    // chiqimda maydon umuman yozilmaydi.
    ...(studentRefund ? { studentRefund: true } : {}),
    // Kursga kirmaydigan to'lov (yotoqxona, imtihon) — balans va qarz shu
    // bayroq bo'yicha uni tashlaydi (yuqoridagi `nonTuition` izohi). Kurs
    // to'lovida maydon umuman yozilmaydi.
    ...(nonTuition ? { nonTuition: true } : {}),
    // Qayerdan kiritilgani — faqat bot yozadi (lib/transactionEntries.ts).
    ...(input.origin ? { origin: input.origin } : {}),
    // Qo'llangan chegirma (yuqoridagi izoh) — faqat bo'lsa yoziladi.
    ...(discount ? { discountId: discount.id, discountSom: discount.amountSom, discountPercent: discount.percent } : {}),
    // Aralash to'lovning bo'lagi — bitta to'lovning boshqa to'lov turidagi qismlari bilan umumiy kalit.
    ...(input.splitId ? { splitId: input.splitId } : {}),
    // Reklama chiqimining manbasi — faqat tanlangan bo'lsa yoziladi.
    ...(ad.name ? { adSource: ad.name } : {}),
  });
  } catch (e) {
    // Yozuv saqlanmadi — egallangan chegirma yana faol bo'lsin.
    if (discount) await releaseDiscountClaim(db, discount.id).catch(() => {});
    throw e;
  }
  if (discount) {
    await attachDiscountEntry(db, discount.id, entryId).catch((e) => console.error("[cashbox] chegirma yozuvga bog'lanmadi:", e));
  }
  await logTransaction(db, {
    date: entryDate,
    time: nowTime(),
    amount: signedAmount,
    category: txName,
    method: chosen.key,
    methodLabel,
    cashboxId,
  });

  // Yozuv navbatga logEntry ichida qo'yilgan (lib/transactionLog.ts).
  // `defer` — javob KASSIRGA YUBORILGANDAN KEYIN ishlaydi, ya'ni Google
  // va Telegram sekin javob bersa ham kassa oynasi kutib turmaydi.
  deps.defer(() => flushSoon(db));

  // O'quvchiga xabarlar (SMS + bot) — `scheduleKirimNotices` izohi. Aralash to'lov
  // bo'lagida YUBORILMAYDI: o'ram (`applyCashboxKirimSplit`) hamma bo'lak saqlangach
  // bitta xabarni umumiy summa bilan yuboradi — ota-onaga ikkita SMS bormasin.
  if (mode === "kirim" && !input.splitId) {
    scheduleKirimNotices(db, deps, {
      pupilId: pupil ? pupil.id : null,
      pupilName: (studentName || "").trim(),
      amount,
      discountSom: discount?.amountSom,
      method: methodLabel,
      date: entryDate,
      moderator: current.moderator || "",
      cashboxId,
      cashboxName: current.name || "",
    });
  }

  const { _id, ...cashbox } = res;
  return {
    ok: true,
    cashbox: normalizeCashbox(cashbox, methods.map((m) => m.key)),
    entryId,
    entry: {
      date: entryDate,
      amount: signedAmount,
      txName,
      paymentType: methodLabel,
      studentName: studentName || "",
      teacherName: salaryTarget,
      periodMonth: period,
      ...(discount ? { discountSom: discount.amountSom, discountPercent: discount.percent } : {}),
      ...(pupil ? { pupilId: pupil.id } : {}),
    },
  };
}

interface KirimNotice {
  pupilId: number | null;
  pupilName: string;
  /** Kassaga tushgan naqd (aralash to'lovda — hamma bo'lak yig'indisi). */
  amount: number;
  discountSom?: number;
  /** To'lov turining ko'rinadigan nomi; aralash to'lovda — «Naqd + Plastik». */
  method: string;
  date: string;
  moderator: string;
  cashboxId: number;
  cashboxName: string;
}

/**
 * KIRIMDAN KEYIN O'QUVCHIGA XABARLAR — javob ketgandan keyin (`defer`).
 *
 * TO'LOV SMS I — faqat o'quvchi ismi bo'lsa (Kitob sotuvi kabi "Uchinchi shaxs"
 * turlarida o'quvchi yo'q) va sozlama yoqilgan bo'lsa. SMS to'lovni BLOKLAMAYDI:
 * Eskiz sekin javob bersa yoki yiqilsa ham pul allaqachon kassada. `sendPaymentSms`
 * o'zi hech qachon otmaydi, natijani `sms_messages` jurnaliga yozadi. O'quvchi
 * yozuv bilan BIR XIL — `pupil` id yoki (id berilmasa) yagona ism bo'yicha.
 *
 * O'QUVCHILAR BOTI — SMS bilan YONMA-YON (SMS hammaga, bot faqat ulanganlarga).
 * FAQAT O'QUVCHI ANIQLANGANDA: ism bo'yicha taxmin qilinmaydi — bazada 545 ta ism
 * takrorlanadi va begona odamga boshqa birovning to'lovi haqida xabar ketardi
 * (lib/studentBot/notify.ts). `notifyPayment` o'zi otmaydi, sozlama o'chiq bo'lsa
 * jimgina qaytadi.
 */
function scheduleKirimNotices(db: Db, deps: AdjustDeps, n: KirimNotice): void {
  if (n.pupilName && paymentSmsEnabled()) {
    deps.defer(() =>
      sendPaymentSms(db, {
        pupilId: n.pupilId,
        pupilName: n.pupilName,
        amount: n.amount,
        moderator: n.moderator,
        cashboxId: n.cashboxId,
        cashboxName: n.cashboxName,
      }),
    );
  }
  const pupilId = n.pupilId;
  if (pupilId !== null) {
    deps.defer(() =>
      notifyPayment(db, {
        pupilId,
        amount: n.amount,
        ...(n.discountSom ? { discount: n.discountSom } : {}),
        method: n.method,
        date: n.date,
        // Xabarlar jurnali uchun — SMS yozuvidagi bilan bir xil maydonlar.
        pupilName: n.pupilName,
        moderator: n.moderator,
        cashboxId: n.cashboxId,
        cashboxName: n.cashboxName,
      }),
    );
  }
}

/**
 * Bo'lingan kirimning bitta bo'lagi: to'lov turi kaliti + summa, ixtiyoriy — QAYSI OY
 * uchun ("YYYY-MM"; berilmasa — umumiy `periodMonth`).
 *
 * BIR NECHTA OY (21.11.2026, foydalanuvchi 04.10 da so'ragan: "bir nechta oyni
 * tanlasin, har oyga qancha kirim bo'lishini yozsin") — bir xil to'lov turida har oy
 * alohida bo'lak. Ustoz ulushi oy bo'yicha (`periodMonth` → monthMatch), shuning
 * uchun «sentabr + oktabr» to'lovi bitta yozuvga yig'ilmaydi.
 */
export interface KirimSplitLeg {
  method: string;
  amount: number;
  periodMonth?: string;
}

export type SplitOutcome =
  | { ok: true; cashbox: Cashbox; entryIds: number[]; total: number }
  | { ok: false; error: string; status: 400 | 404 };

/** Bitta to'lovda nechta bo'lak bo'lishi mumkin (to'lov turlari yoki oylar — bir yil). */
const MAX_SPLIT_LEGS = 12;

/**
 * ARALASH TO'LOV — BITTA KIRIM, BIR NECHTA TO'LOV TURIDA (20.11.2026, foydalanuvchi:
 * "o'quvchi karta 100 000, naqd 100 000 to'laydi — 2 ta kirim qilishga to'g'ri
 * kelyapti").
 *
 * HAR BO'LAK — ODDIY KIRIM YOZUVI (`applyCashboxAdjust`), umumiy `splitId` bilan.
 * Ataylab bitta yozuvga yig'ilmaydi: kassaning `methodTotals` i, «Naqd / Plastik»
 * qatorlari, hisobotlar, Sheets va oylik hisobi yozuvni TO'LOV TURI bo'yicha o'qiydi —
 * bitta yozuvda ikki tur bo'lsa ularning har biri qayta yozilishi kerak bo'lardi.
 * Ustoz ulushi yozuvlar yig'indisidan, ya'ni bo'linish unga ta'sir qilmaydi; tanga
 * chegirmasi birinchi bo'lakka tushadi (ikkinchisida u allaqachon `applied`).
 *
 * BIR MARTA bo'ladigan ishlar o'ramda: o'quvchiga SMS va bot xabari umumiy summa va
 * «Naqd + Plastik» bilan (bo'lak sayin emas). Chek `splitId` bo'yicha bo'laklarni
 * birga ko'rsatadi (components/finance/cashReceipt.tsx). Telegram guruh va Sheets
 * har bo'lakni alohida qator qilib oladi — har birida o'z to'lov turi.
 *
 * TEKSHIRUV BIRINCHI YOZUVDAN OLDIN: turlar mavjud va takrorlanmaydi, summalar
 * butun musbat. Qolgan tekshiruvlar (kassa, tur nomi, izohdagi oy) har bo'lakda
 * bir xil kirish bilan yuradi — birinchi bo'lak o'tsa, keyingilari ham o'tadi
 * (kirimda kassa qoldig'i chegarasi yo'q).
 *
 * BIR NECHTA OY (21.11.2026) — xuddi shu yo'l: bo'laklar bir turda, har biri o'z
 * `periodMonth` i bilan (KirimSplitLeg izohi). Farqi — izohdagi oy BUTUN to'lov uchun
 * oldindan tekshiriladi (pastda), tanga chegirmasi esa har bo'lakda o'z oyi uchun.
 */
export async function applyCashboxKirimSplit(
  db: Db,
  input: Omit<AdjustInput, "method" | "amount" | "splitId" | "mode">,
  legs: KirimSplitLeg[],
  deps: AdjustDeps,
): Promise<SplitOutcome> {
  // Oyli bo'laklar (bir nechta oy) — xabarlar shunga qarab aytiladi.
  const byMonth = Array.isArray(legs) && legs.some((l) => l && typeof l.periodMonth === "string" && l.periodMonth !== "");
  if (!Array.isArray(legs) || legs.length < 2) {
    return { ok: false, error: byMonth ? "Kamida ikkita oy kerak" : "Kamida ikkita to'lov turi kerak", status: 400 };
  }
  if (legs.length > MAX_SPLIT_LEGS) return { ok: false, error: byMonth ? "Oylar juda ko'p" : "To'lov turlari juda ko'p", status: 400 };
  const methods = await loadPaymentMethods(db);
  // Bo'lakning kaliti — tur + oy: bir turda ikki oy (bir nechta oy) yoki bir oyda ikki tur
  // (aralash to'lov) bo'lishi mumkin, bir xil tur + oy esa ikki marta yozilmaydi.
  const seen = new Set<string>();
  for (const leg of legs) {
    if (!leg || typeof leg.method !== "string" || !methods.some((m) => m.key === leg.method)) {
      return { ok: false, error: "To'lov turini tanlang", status: 400 };
    }
    if (leg.periodMonth !== undefined && !isMonthKey(leg.periodMonth)) return { ok: false, error: "Noto'g'ri oy", status: 400 };
    const legKey = `${leg.method}|${leg.periodMonth ?? ""}`;
    if (seen.has(legKey)) {
      return { ok: false, error: byMonth ? "Bir oy ikki marta yozilgan" : "Bir to'lov turi ikki marta yozilgan", status: 400 };
    }
    seen.add(legKey);
    if (!Number.isSafeInteger(leg.amount) || leg.amount <= 0) return { ok: false, error: "Qiymatni to'g'ri kiriting", status: 400 };
  }

  // IZOHDAGI OY — BUTUN TO'LOV UCHUN, BIRINCHI YOZUVDAN OLDIN (bir nechta oyda). Bo'lak
  // sayin tekshirilsa «sentabr» izohli sentabr + oktabr to'lovining sentabr bo'lagi saqlanib,
  // oktabr bo'lagi rad etilardi — yarim to'lov qolardi. Qoida o'sha (lib/noteMonth.ts):
  // izohda oy bo'lsa, ulardan BIRI tanlangan oylardan biri bo'lsin. Faqat ustozli kirimda —
  // `applyCashboxAdjust` dagi shart bilan bir xil.
  const legMonths = byMonth ? legs.map((l) => l.periodMonth ?? input.periodMonth ?? "").filter((m) => isMonthKey(m)) : [];
  if (byMonth && String(input.teacherName ?? "").trim() !== "") {
    const inNote = monthsInNote(input.note);
    if (inNote.length > 0 && !legMonths.some((m) => inNote.includes(Number(m.slice(5, 7))))) {
      return { ok: false, error: "Izohdagi oy tanlangan oylarning hech biriga to'g'ri kelmaydi — oyni yoki izohni to'g'rilang", status: 400 };
    }
  }

  const splitId = randomUUID();
  const entryIds: number[] = [];
  let last: Extract<AdjustOutcome, { ok: true }> | null = null;
  let discountSom = 0;
  let pupilId: number | null = null;
  for (const leg of legs) {
    const out = await applyCashboxAdjust(
      db,
      {
        ...input,
        mode: "kirim",
        method: leg.method,
        amount: leg.amount,
        splitId,
        ...(leg.periodMonth ? { periodMonth: leg.periodMonth } : {}),
        ...(byMonth ? { noteChecked: true } : {}),
      },
      deps,
    );
    if (!out.ok) {
      // Birinchi bo'lak rad etilsa — hech narsa yozilmagan, xato o'zicha qaytadi.
      if (entryIds.length === 0) return out;
      // Keyingi bo'lak rad etilishi deyarli imkonsiz (kirish bir xil). Bo'lsa —
      // saqlangan bo'lak YASHIRILMAYDI: kassir qayta kiritib ikki baravar qilmasin.
      console.error("[cashbox] aralash to'lov bo'lagi saqlanmadi:", splitId, entryIds, out.error);
      const ids = entryIds.join(", #");
      return { ok: false, error: `To'lovning bir qismi saqlanmadi (saqlangani: #${ids}) — Tranzaksiyalarni tekshiring`, status: 400 };
    }
    entryIds.push(out.entryId);
    discountSom += out.entry.discountSom ?? 0;
    if (out.entry.pupilId !== undefined) pupilId = out.entry.pupilId;
    last = out;
  }
  if (!last) return { ok: false, error: "Saqlanmadi", status: 400 };

  const total = legs.reduce((s, l) => s + l.amount, 0);
  const label = (key: string) => methods.find((m) => m.key === key)?.name ?? key;
  scheduleKirimNotices(db, deps, {
    pupilId,
    pupilName: (input.studentName || "").trim(),
    amount: total,
    ...(discountSom > 0 ? { discountSom } : {}),
    // Bir nechta oyda tur bir xil — «Naqd + Naqd» emas, «Naqd».
    method: [...new Set(legs.map((l) => label(l.method)))].join(" + "),
    date: last.entry.date,
    moderator: last.cashbox.moderator || "",
    cashboxId: input.cashboxId,
    cashboxName: last.cashbox.name || "",
  });

  return { ok: true, cashbox: last.cashbox, entryIds, total };
}
