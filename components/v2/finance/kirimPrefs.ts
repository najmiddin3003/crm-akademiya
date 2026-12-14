import type { TransactionType } from "@/lib/transactionTypes";
import { mainStudentKirimType } from "@/lib/txTarget";

/**
 * O'QUVCHI TO'LOVI TURI («To'lov qabul qilish» va o'quvchi oldindan tanlangan
 * «Kassa amali → Kirim»): «Mijoz» da O'quvchi + O'qituvchi belgilangani (kurs
 * to'lovi — ustoz foiziga tushadi), bo'lmasa O'quvchi belgilangan birinchisi.
 * Topilmasa — `undefined` (useKirimForm ro'yxat boshini oladi, eski oynadek).
 *
 * Qoida bitta joyda — lib/txTarget.ts → mainStudentKirimType: yadro shu turni
 * har doim kurs to'lovi deb biladi (ustozga tushadi, kurs balansiga qo'shiladi).
 */
export function preferStudentType(types: TransactionType[]): TransactionType | undefined {
  return mainStudentKirimType(types);
}
