import type { Db, Filter } from "mongodb";
import { TUITION_ONLY, type TransactionEntry } from "@/lib/transactionEntries";
import type { TransactionType } from "@/lib/transactionTypes";
import { txTarget } from "@/lib/txTarget";
import { findTeacherOfPupil, findTeacherOfStudent } from "@/lib/teacherOfStudent";
import { nameEq, pupilEntryMatch, type EntryFilter, type PupilRef } from "@/lib/pupilEntries";

// O'QUVCHIGA PUL QAYTARISH — server tomonidagi yagona qoidalar to'plami.
//
// Foydalanuvchi talabi (18.09.2026): o'quvchi 200 to'lagan bo'lsa va 100 ni
// qaytarib olsa, bu 100 HAMMA JOYDAN ayrilsin — o'quvchi balansidan, ustoz
// oyligidan (foizi qadar: 50% bo'lsa 50 ustozdan), qolgani markaz
// hisobidan. Amalga oshirish:
//
//   • Qaytarim — oddiy chiqim yozuvi (`txType: "payOut"`, manfiy summa,
//     kassadan pul chiqadi) + `studentRefund: true` bayrog'i
//     (lib/transactionEntries.ts). Kassa qoldig'i, xarajat hisobotlari va
//     Sheets/Telegram uchun u hech qanday maxsus emas — pul kassadan
//     haqiqatan chiqdi va "O'quvchiga pul qaytarildi" turida ko'rinadi.
//     Markazning ulushi shu chiqim orqali o'z-o'zidan ayriladi.
//   • O'quvchi BALANSI — `studentBalanceMatch()`: payIn va qaytarim
//     yozuvlarining ISHORALI yig'indisi (qaytarim manfiy).
//   • Ustoz TUSHUMI — lib/payrollSources.ts → loadCollectedByTeacher:
//     qaytarim `teacherName` bo'yicha o'sha oy tushumidan ayriladi, foizli
//     oylik esa tushumdan hisoblanadi — ya'ni ustozdan aynan foizi ketadi.
//
// NEGA BAYROQ, NOM EMAS: tur nomi ("O'quvchiga pul qaytarildi") admin
// tomonidan o'zgartiriladi; nomdagi "qaytar" so'ziga bog'lanish nom
// o'zgarishi bilan balansni jimgina buzardi. Bayroq esa yozuvning o'zida
// turadi va yozilgan paytdagi ma'noni saqlaydi.

/**
 * O'quvchiga TEGISHLI hamma yozuv — kurs to'lovi, kursga kirmaydigan to'lov
 * (yotoqxona, imtihon — `nonTuition`) va unga qaytarilgan pul; bekor
 * qilinganlarsiz. BALANS EMAS: «bu o'quvchining to'lovi bormi» degan savol
 * uchun (masalan kartani o'chirishni to'sish — lib/pupilDeleteGuard.ts).
 */
export function studentOwnedMatch(): Filter<TransactionEntry> {
  return {
    $or: [{ txType: "payIn" }, { txType: "payOut", studentRefund: true }],
    status: { $ne: "cancelled" },
    studentName: { $nin: ["", null] },
  } as Filter<TransactionEntry>;
}

/**
 * O'quvchining KURS uchun TO'LAGAN puli (balansi) ni tashkil qiluvchi
 * yozuvlar — Mongo `$match`/`find` sharti. Ishorali yig'indi olinadi:
 * to'lov musbat, qaytarim manfiy.
 *
 * `studentName` bo'sh yozuvlar tashlanadi (ismsiz kirim o'quvchi to'lovi
 * emas); bekor qilinganlar ham. KURSGA KIRMAYDIGAN to'lov (`nonTuition`:
 * yotoqxona, imtihon — lib/transactionEntries.ts izohi) ham tashlanadi: u
 * kurs qarzini kamaytirmaydi. Har chaqiruvda YANGI obyekt qaytadi —
 * chaqiruvchi ustiga o'z shartini qo'shishi mumkin (masalan oy).
 */
export function studentBalanceMatch(): Filter<TransactionEntry> {
  return { ...studentOwnedMatch(), ...TUITION_ONLY } as Filter<TransactionEntry>;
}

/**
 * Chiqim turi "O'quvchiga pul qaytarildi" ma'nosidami.
 *
 * Qoida Chiqim oynasidagi bilan AYNAN bir xil (CashboxAdjustDrawer →
 * `txTarget(selectedType) === "student"`): tur "Mijoz" bo'yicha O'QUVCHIGA
 * qaratilgan bo'lsa, chiqim — o'quvchining pulini qaytarish. Tur bazadan
 * NOM bo'yicha topiladi (jurnal ham nom bilan ishlaydi); nom takrorlansa
 * `mainType: "chiqim"` bo'lgani olinadi. Tur topilmasa (o'chirilgan yoki
 * qayta nomlangan) — nomdagi kalit so'zga qaytiladi, bu ham `txTarget`
 * ning o'z zaxira yo'li.
 */
export async function isStudentRefundCategory(db: Db, category: string): Promise<boolean> {
  const name = String(category ?? "").trim();
  if (!name) return false;
  const type = await db
    .collection<TransactionType>("transaction_types")
    .findOne({ name, mainType: "chiqim" }, { projection: { _id: 0, name: 1, customerType: 1 } });
  return txTarget(type ?? { name }) === "student";
}

/**
 * Qaytarim QAYSI USTOZNING tushumidan ayrilishi.
 *
 * Tartib:
 *   1. o'quvchining ENG OXIRGI bekor qilinmagan to'lovidagi `teacherName`
 *      — aynan o'sha ustozga foiz hisoblangan, demak qaytarim ham undan;
 *   2. topilmasa — o'quvchining guruhidagi ustoz (findTeacherOfPupil,
 *      Kirim oynasi bilan bir xil zaxira yo'l).
 * Ikkalasi ham bo'lmasa `null` — taxmin qilinmaydi, yozuv ustozsiz
 * qoladi va faqat o'quvchi balansiga ta'sir qiladi.
 */
export async function refundTeacherOf(db: Db, student: PupilRef | string): Promise<string | null> {
  const name = String(typeof student === "string" ? student : student.name ?? "").trim();
  if (!name) return null;
  // KIMNING to'lovi qidiriladi. O'quvchi id bilan berilgan bo'lsa
  // bog'lanish id bo'yicha (lib/pupilEntries.ts) — ismdoshning oxirgi
  // to'lovidagi ustoz olinib, qaytarim BEGONA ustozning tushumidan
  // ayrilib ketmasin. Faqat ism berilgan eski chaqiruvlarda esa avvalgi
  // anchor'li regex qoladi.
  const who: EntryFilter =
    typeof student === "string" ? { studentName: nameEq(name) } : pupilEntryMatch(student);
  const last = await db
    .collection("transaction_entries")
    .find(
      {
        $and: [
          who,
          {
            txType: "payIn",
            status: { $ne: "cancelled" },
            teacherName: { $nin: ["", null] },
          },
        ],
      },
      { projection: { _id: 0, teacherName: 1 }, sort: { id: -1 }, limit: 1 },
    )
    .toArray();
  const fromPayment = String(last[0]?.teacherName ?? "").trim();
  if (fromPayment) return fromPayment;
  // Guruh a'zoligi ID bo'yicha yuritiladi (`groups.studentIds`), shuning
  // uchun o'quvchi ma'lum bo'lsa ustoz ham aniq topiladi. Faqat ism
  // berilgan bo'lsa eskicha — u ism takrorlansa null qaytaradi.
  return typeof student === "string"
    ? findTeacherOfStudent(db, name)
    : findTeacherOfPupil(db, student.id);
}
