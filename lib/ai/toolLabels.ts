// VOSITA YORLIQLARI — panelda vosita ishlayotganda chiqadigan matn
// ("Qarzdorlar hisoblanmoqda"). Mijoz ularni `t()` dan o'tkazadi.
//
// NEGA VOSITA TA'RIFIDAN ALOHIDA: lib/ai/tools i18n skaneridan chiqarilgan
// (u yerdagi matnlar modelga yoziladi — scripts/i18n-scan.mjs →
// SERVER_SKIP), bu yorliqlar esa XODIMGA ko'rinadi va tarjima talab
// qiladi. Shu faylda `label:` bo'lib turgani uchun skaner ularni ko'radi.
//
// Yangi vosita qo'shilsa — shu ro'yxatga ham yozing (bo'lmasa umumiy
// "Ma'lumot olinmoqda" chiqadi).

import type { AiSource } from "./protocol";

export const TOOL_LABELS: readonly { name: string; label: string }[] = [
  { name: "overview", label: "Asosiy ko'rsatkichlar olinmoqda" },
  { name: "search_pupils", label: "O'quvchilar qidirilmoqda" },
  { name: "pupil_details", label: "O'quvchi ma'lumotlari olinmoqda" },
  { name: "debtors_report", label: "Qarzdorlar hisoblanmoqda" },
  { name: "list_groups", label: "Guruhlar olinmoqda" },
  { name: "attendance_report", label: "O'quvchilar davomati olinmoqda" },
  { name: "staff_attendance", label: "Xodimlar davomati olinmoqda" },
  { name: "staff_tasks", label: "Topshiriqlar olinmoqda" },
  { name: "leads_summary", label: "Lidlar hisoblanmoqda" },
  { name: "sales_funnel", label: "Sotuv voronkasi hisoblanmoqda" },
  { name: "finance_summary", label: "Moliya hisoboti tayyorlanmoqda" },
  { name: "cashbox_balances", label: "Kassa qoldiqlari olinmoqda" },
  { name: "payroll_summary", label: "Oylik hisobi olinmoqda" },
  { name: "crm_help", label: "Qo'llanma ko'rilmoqda" },
  { name: "action_options", label: "Tanlovlar olinmoqda" },
  { name: "propose_lead", label: "Lid qoralamasi tayyorlanmoqda" },
  { name: "propose_kirim", label: "Kirim qoralamasi tayyorlanmoqda" },
  { name: "propose_chiqim", label: "Chiqim qoralamasi tayyorlanmoqda" },
  { name: "propose_transfer", label: "Ko'chirish qoralamasi tayyorlanmoqda" },
  { name: "propose_pupil_comment", label: "Izoh qoralamasi tayyorlanmoqda" },
  { name: "propose_task", label: "Topshiriq qoralamasi tayyorlanmoqda" },
  { name: "update_plan", label: "Reja tuzilmoqda" },
  { name: "ask_user", label: "Savol berilmoqda" },
  { name: "payments_list", label: "To'lovlar ro'yxati olinmoqda" },
  { name: "query_data", label: "Ma'lumotlar bazasidan qidirilmoqda" },
  { name: "propose_new_pupil", label: "O'quvchi qoralamasi tayyorlanmoqda" },
  { name: "propose_group_membership", label: "Guruh qoralamasi tayyorlanmoqda" },
  { name: "propose_attendance", label: "Davomat qoralamasi tayyorlanmoqda" },
  { name: "propose_pupil_status", label: "Holat qoralamasi tayyorlanmoqda" },
  { name: "propose_lead_stage", label: "Lid bosqichi qoralamasi tayyorlanmoqda" },
  { name: "*", label: "Ma'lumot olinmoqda" },
];

const BY_NAME = new Map(TOOL_LABELS.map((x) => [x.name, x.label]));

// MANBA NOMLARI (129-qism, 14.12.2026, SAVOLLAR 822 javobi — «Manba» qatori): javob ostida
// «Manba: Qarzdorlar ↗ · Kassa qoldiqlari ↗». Faqat MA'LUMOT o'qiydigan vositalar — qoralama
// (propose_*), tanlovlar, reja va savol manba emas. Yangi ma'lumot vositasi qo'shilsa — shu ro'yxatga ham.
export const TOOL_SOURCES: readonly { name: string; label: string }[] = [
  { name: "overview", label: "Asosiy ko'rsatkichlar" },
  { name: "search_pupils", label: "O'quvchilar" },
  { name: "pupil_details", label: "O'quvchi profili" },
  { name: "debtors_report", label: "Qarzdorlar" },
  { name: "list_groups", label: "Guruhlar" },
  { name: "attendance_report", label: "O'quvchilar davomati" },
  { name: "staff_attendance", label: "Xodimlar davomati" },
  { name: "staff_tasks", label: "Topshiriqlar" },
  { name: "leads_summary", label: "Lidlar" },
  { name: "sales_funnel", label: "Sotuv voronkasi" },
  { name: "finance_summary", label: "Moliya hisoboti" },
  { name: "cashbox_balances", label: "Kassa qoldiqlari" },
  { name: "payroll_summary", label: "Oylik hisobi" },
  { name: "payments_list", label: "To'lovlar" },
  { name: "query_data", label: "Ma'lumotlar bazasi" },
  { name: "crm_help", label: "Qo'llanma" },
];

const SOURCE_BY_NAME = new Map(TOOL_SOURCES.map((x) => [x.name, x.label]));

/** Vosita ma'lumot manbasi bo'lsa — uning nomi, aks holda `undefined`. */
export function toolSource(name: string): string | undefined {
  return SOURCE_BY_NAME.get(name);
}

/** «Manba» qatorida ko'pi bilan shuncha band. */
export const MAX_SOURCES = 8;

/**
 * Manbani ro'yxatga qo'shadi: bir nom bir marta (birinchi uchragan sahifasi bilan — masalan ikki
 * o'quvchi profili ko'rilsa, bitta «O'quvchi profili»). Server (saqlash) va panel (jonli javob) bir xil.
 */
export function addSource(list: AiSource[], s: AiSource): void {
  if (list.length >= MAX_SOURCES || list.some((x) => x.label === s.label)) return;
  list.push(s.href ? { label: s.label, href: s.href } : { label: s.label });
}

export function toolLabel(name: string): string {
  return BY_NAME.get(name) ?? BY_NAME.get("*")!;
}
