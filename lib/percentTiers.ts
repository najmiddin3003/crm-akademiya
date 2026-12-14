import type { Db } from "mongodb";
import type { HrEmployee } from "@/lib/hrEmployees";
import { isInPayrollPeriod } from "@/lib/payrollSources";
import { payrollPeriod } from "@/lib/salary";
import { SETTINGS_LIST_KINDS } from "@/lib/settingsLists";

// FOIZ DARAJALARI (Sozlamalar → Moliya → «Oylik va soliq» → Foiz darajalari, `settings_monthly_percents`)
// va xodim kartasidagi «Oladigan foizi» orasidagi bog'lanish (124-qism, SAVOLLAR 827 javobi).
//
// Xodim kartasida (`hr_employees.percent`) foizning raqami emas, DARAJA NOMI saqlanadi; oylik hisobi uni
// ro'yxatdan nomi bo'yicha qidiradi (lib/payrollSources.ts → loadPercentByTier / resolvePercent). Shuning uchun:
//   • daraja nomi o'zgarsa — shu nomdagi xodim kartalari ham yangi nomga o'tkaziladi (relinkTierName);
//   • shu oy oylik ro'yxatidagi xodimi bor darajani o'chirib bo'lmaydi (tierStaff → API 409);
//   • ikki darajaning nomi bir xil bo'lishi mumkin emas (isTierNameTaken) — aks holda xodim qaysi biriga
//     bog'langani noaniq bo'lib qoladi.
// Nomlar katta-kichik harf va chetdagi bo'shliqsiz solishtiriladi — resolvePercent bilan bir xil.

export const tierKey = (v: unknown): string => String(v ?? "").trim().toLowerCase();

type StaffRow = Pick<HrEmployee, "id" | "percent" | "archReason" | "salaryEndDate">;

async function linkedRows(db: Db): Promise<StaffRow[]> {
  const rows = await db
    .collection("hr_employees")
    .find({ percent: { $nin: [null, ""] } }, { projection: { _id: 0, id: 1, percent: 1, archReason: 1, salaryEndDate: 1 } })
    .toArray();
  return rows as unknown as StaffRow[];
}

/**
 * Daraja kaliti → shu darajaga bog'langan va SHU OY oylik ro'yxatida turgan xodimlar soni (faollar va ketgan
 * sanasi shu oy yoki keyin bo'lgan arxivdagilar — isInPayrollPeriod). Sahifadagi «N xodim» va o'chirish taqig'i
 * bitta sanoqdan.
 */
export async function tierStaffCounts(db: Db): Promise<Map<string, number>> {
  const p = payrollPeriod();
  const counts = new Map<string, number>();
  for (const e of await linkedRows(db)) {
    if (!isInPayrollPeriod(e, p)) continue;
    const k = tierKey(e.percent);
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  return counts;
}

/** Shu nomdagi darajaga bog'langan, shu oy oylik ro'yxatidagi xodimlar soni. */
export async function tierStaff(db: Db, name: unknown): Promise<number> {
  return (await tierStaffCounts(db)).get(tierKey(name)) ?? 0;
}

/** Boshqa darajada (`exceptId` dan tashqari) shu nom bormi. */
export async function isTierNameTaken(db: Db, name: unknown, exceptId?: number): Promise<boolean> {
  const key = tierKey(name);
  const rows = await db
    .collection(SETTINGS_LIST_KINDS["monthly-percents"])
    .find({}, { projection: { _id: 0, id: 1, name: 1 } })
    .toArray();
  return rows.some((r) => Number(r.id) !== exceptId && tierKey(r.name) === key);
}

/**
 * Daraja nomi o'zgarganda eski nomdagi BARCHA xodim kartalarini (arxivdagilar ham — ularning eski oylari ham shu
 * nom bilan o'qiladi) yangi nomga o'tkazadi. Qaytaradi — yangilangan kartalar soni.
 * O'tgan oyning stavkalari bundan oldin muzlatiladi (freezePayrollRates, API'da) — nom almashishi ularga tegmaydi.
 */
export async function relinkTierName(db: Db, oldName: unknown, newName: string): Promise<number> {
  if (String(oldName ?? "") === newName) return 0;
  const key = tierKey(oldName);
  if (!key) return 0;
  const ids = (await linkedRows(db)).filter((e) => tierKey(e.percent) === key).map((e) => e.id);
  if (!ids.length) return 0;
  const r = await db.collection("hr_employees").updateMany({ id: { $in: ids } }, { $set: { percent: newName } });
  return r.modifiedCount;
}
