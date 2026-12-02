import { ObjectId, type Db } from "mongodb";
import type { CurrentUser } from "@/lib/auth";
import { MISSED_ALERT_AFTER_MIN, TEACHER_ABSENT_AFTER_MIN } from "@/lib/attendanceAlert";
import { employeeNameById, nameEq } from "@/lib/currentEmployee";
import { isPathAllowed } from "@/lib/permissions";
import { shellRoleLabel } from "@/lib/uiVersionServer";
import {
  columnOfRole,
  loadNotifyRules,
  NOTIFY_COLUMN_LABEL,
  NOTIFY_EVENTS,
  notifyEvent,
  type NotifyColumn,
  type NotifyEvent,
  type NotifyEventKey,
} from "@/lib/notificationRules";

// MENING BILDIRISHNOMALARIM (23-qism, rasm «Telefon — Bildirishnoma sozlamalari (o'qituvchi)»; 02.12.2026).
//
// Qaysi hodisa kimga borishini RAHBAR belgilaydi (Sozlamalar → Bildirishnomalar, lib/notificationRules.ts). Bu yerda
// xodim faqat O'ZIGA keladiganlarini ko'radi:
//   • «Doim keladi» — qulfli hodisalar (topshiriq, bonus/jarima) va rahbar «Muhim» belgilaganlari: o'chirilmaydi;
//   • «O'zingiz tanlaysiz» — qolganlari: switch darhol saqlanadi;
//   • «Qo'ng'iroqqa hali kelmaydi» — rol ustuniga tushadi, lekin tizimda hali qo'ng'iroqqa ulanmagan (`now`):
//     switch CHIZILMAYDI, hozir qayerga borishi yoziladi (yolg'on tanlov bo'lmasin).
//
// HALOL HOLAT: qo'ng'iroq (app/api/notifications) hozir uch manbani o'qiydi — to'lov, yangi ariza (lid), topshiriq;
// e'lonlar — mijozda (lib/announcementsV2.ts). Tanlov shulardan faqat ikkitasiga ta'sir qiladi:
//   leadNew       — o'chirilsa qo'ng'iroq lid manbasini umuman so'ramaydi (route'da);
//   announcements — o'chirilsa «E'lonlar» varag'idagi «yangi» nuqtasi chiqmaydi, ro'yxat baribir ko'rinadi.
// Rahbar keyin hodisani «Muhim» qilsa, xodimning eski tanlovi saqlanadi, lekin kuchda bo'lmaydi (o'chirib bo'lmaydi).
//
// Saqlanadi: `users.notifyOff: string[]` — o'chirilgan hodisa kalitlari. `users.prefs` da EMAS: u yerni «Mening
// hisobim» to'liq qayta yozadi (lib/myAccount.ts → prefsOf notanish maydonni tashlaydi).

const USERS = "users";

export type MyNotifSection = "always" | "choice" | "later";

export interface MyNotifRow {
  key: NotifyEventKey;
  /** O'zbekcha matn — mijozda t() orqali. */
  label: string;
  sub: string;
  /** `sub` dagi `{n}`. */
  subN?: number;
  /** Ikkinchi izoh: hozir qayerga boradi / qisman ulangan. */
  note?: string;
  /** Rahbar «Muhim» belgilagan. */
  important: boolean;
  section: MyNotifSection;
  /** «O'zingiz tanlaysiz» — joriy holat; boshqalarda true. */
  on: boolean;
}

export interface MyNotifView {
  ok: true;
  name: string;
  roleLabel: string;
  /** Rahbar jadvalidagi ustun(lar) (Rahbar, Menejer, …); bo'sh — faqat «Doim» qatorlari. */
  columns: NotifyColumn[];
  /** Ustunlar nomi (o'zbekcha, mijozda t()). */
  columnLabels: string[];
  /** Kassa egalarida qo'ng'iroq vaqtincha o'chiq (app/api/notifications → markaz qarori). */
  bellOff: boolean;
  isAdmin: boolean;
  rows: MyNotifRow[];
}

/** Xodimning o'z so'zlari (rasm) — jadvaldagi umumiy nom o'rniga. */
const PERSONAL: Partial<Record<NotifyEventKey, { label: string; sub: string; note?: string }>> = {
  tasks: { label: "Topshiriqlar", sub: "Siz bergan yoki sizga berilgan" },
  bonusPenalty: { label: "Bonus yoki jarima", sub: "Oyligingizga ta'sir qiladi", note: "Hozircha qo'ng'iroqda faqat topshiriq jarimasi" },
  announcements: { label: "Tizimli yangiliklari", sub: "E'lonlar bo'limida" },
};

const HINT_N: Record<string, number> = { missedAfterMin: MISSED_ALERT_AFTER_MIN, absentAfterMin: TEACHER_ABSENT_AFTER_MIN };

/**
 * Rahbar jadvalidagi ustun(lar). Tartib:
 *   1) admin → Rahbar;
 *   2) qo'lda biriktirilgan rol (`centerRoleId`) — bo'lim ruxsatlari ham shundan (lib/rolePermissions.ts);
 *   3) filial biriktiruvidagi NOMLI rollar — «Filial menejeri», «Qabul administratori», «Rahbar / Bosh admin»
 *      (lib/staffDesk.ts, lib/frontDesk.ts ham shundan o'qiydi); bir necha filialda turlicha bo'lsa — hammasi;
 *   4) lavozim turi — o'qituvchi / moderator. Biriktiruvdagi o'rnatilgan rol («O'qituvchi», «Moderator») turidan
 *      ustun emas: moderator turidagi xodimda 1-filial roli sukut bo'yicha «O'qituvchi» bo'lib qolgan hollar bor.
 * Ustunga tushmagan rol (IT, xizmat xodimi) — bo'sh: faqat «Doim» qatorlari.
 */
export async function myColumns(db: Db, me: CurrentUser): Promise<NotifyColumn[]> {
  if (me.role === "admin") return ["rahbar"];
  if (me.hrEmployeeId === null) return [];
  const emp = await db
    .collection("hr_employees")
    .findOne({ id: me.hrEmployeeId }, { projection: { _id: 0, turi: 1, centerRoleId: 1, branchAssignments: 1 } });
  if (!emp) return [];
  const roles = await db.collection("roles").find({}, { projection: { _id: 0, id: 1, key: 1, name: 1 } }).toArray();
  const colOf = (id: unknown) => {
    const r = roles.find((x) => Number(x.id) === Number(id));
    return r ? columnOfRole({ key: typeof r.key === "string" ? r.key : null, name: String(r.name ?? "") }) : null;
  };
  if (emp.centerRoleId !== null && emp.centerRoleId !== undefined) {
    const c = colOf(emp.centerRoleId);
    return c ? [c] : [];
  }
  const assigned = ((emp.branchAssignments as { roleId?: number | null }[] | undefined) ?? []).map((a) => (a?.roleId ? colOf(a.roleId) : null));
  const named = [...new Set(assigned.filter((c): c is NotifyColumn => c === "rahbar" || c === "menejer" || c === "qabul"))];
  if (named.length) return named;
  if (emp.turi === "teacher" || emp.turi === "moderator") return [emp.turi];
  const keyed = assigned.find((c): c is NotifyColumn => !!c);
  return keyed ? [keyed] : [];
}

/** Saqlangan tanlov (xom) — faqat ma'lum hodisa kalitlari. */
export async function myNotifyOff(db: Db, userId: string): Promise<string[]> {
  if (!ObjectId.isValid(userId)) return [];
  const u = await db.collection(USERS).findOne({ _id: new ObjectId(userId) }, { projection: { _id: 0, notifyOff: 1 } });
  const raw = Array.isArray(u?.notifyOff) ? (u.notifyOff as unknown[]) : [];
  return [...new Set(raw.map(String).filter((k) => !!notifyEvent(k)))];
}

/**
 * Qo'ng'iroq (app/api/notifications) uchun: «Yangi ariza» manbasi shu xodimda o'chirilganmi. Rahbar uni «Muhim»
 * qilgan bo'lsa — o'chirib bo'lmaydi (tanlov kuchsiz). Ko'p xodimda tanlov bo'sh — jadval umuman o'qilmaydi.
 */
export async function leadNewMuted(db: Db, userId: string): Promise<boolean> {
  const off = await myNotifyOff(db, userId);
  if (!off.includes("leadNew")) return false;
  const { rules } = await loadNotifyRules(db);
  return !rules.leadNew?.important;
}

/** Xodimga kassa biriktirilganmi — kassa egalarida qo'ng'iroq vaqtincha o'chiq (app/api/notifications bilan bir qoida). */
async function ownsAnyCashbox(db: Db, me: CurrentUser): Promise<boolean> {
  if (me.role === "admin") return false;
  const name = await employeeNameById(db, me.hrEmployeeId);
  if (!name) return false;
  return !!(await db.collection("cashboxes").findOne({ moderator: nameEq(name) }, { projection: { _id: 1 } }));
}

export async function myNotifyView(db: Db, me: CurrentUser): Promise<MyNotifView> {
  const [columns, stored, off, bellOff, roleLabel] = await Promise.all([
    myColumns(db, me),
    loadNotifyRules(db),
    myNotifyOff(db, me.id),
    ownsAnyCashbox(db, me),
    shellRoleLabel(db, me),
  ]);
  const offSet = new Set(off);
  const canOrder = isPathAllowed("/orders-list", me.permissions);

  /** Hodisa shu xodimning qo'ng'irog'iga HOZIR keladimi (route'dagi manbalar bo'yicha). */
  const delivered = (e: NotifyEvent): boolean => {
    if (e.key === "announcements") return true; // e'lonlar mijozda — kassa egasida ham ko'rinadi
    if (e.now !== "bell" || bellOff) return false;
    if (e.key === "leadNew") return canOrder;
    return true; // tasks, bonusPenalty — topshiriq manbasi hammada yoqiq
  };

  const rows: MyNotifRow[] = [];
  for (const e of NOTIFY_EVENTS) {
    const rule = stored.rules[e.key];
    const inColumn = columns.some((c) => !!rule?.roles.includes(c));
    // Qulfli hodisa hammaga tegishli; qolgani — ustun bo'yicha, yoki qo'ng'iroq uni baribir keltirsa (yangi ariza
    // bo'lim ruxsati bo'yicha keladi — jadvalni hali o'qimaydi), aks holda «sizga keladiganlari» yolg'on bo'lardi.
    const visible = !!e.locked || inColumn || (e.key === "leadNew" && delivered(e));
    if (!visible) continue;
    const important = !e.locked && !!rule?.important;
    const now = delivered(e);
    const section: MyNotifSection = !now ? "later" : e.key === "announcements" ? "choice" : e.locked || important ? "always" : "choice";
    const own = PERSONAL[e.key];
    const note = !now
      ? bellOff && e.now === "bell"
        ? "Kassa egalarida qo'ng'iroq vaqtincha o'chiq (markaz qarori)"
        : e.key === "leadNew"
          ? "Lidlar bo'limiga ruxsatingiz yo'q"
          : e.nowNote
      : own?.note;
    rows.push({
      key: e.key,
      label: own?.label ?? e.label,
      sub: own?.sub ?? e.hint,
      ...(e.hintParam && !own ? { subN: HINT_N[e.hintParam] } : {}),
      ...(note ? { note } : {}),
      important,
      section,
      on: section === "choice" ? !offSet.has(e.key) : true,
    });
  }

  return {
    ok: true,
    name: me.fullName,
    roleLabel,
    columns,
    columnLabels: columns.map((c) => NOTIFY_COLUMN_LABEL[c]),
    bellOff,
    isAdmin: me.role === "admin",
    rows,
  };
}

/** Bitta hodisani yoqish/o'chirish — faqat «O'zingiz tanlaysiz» qatoridagisi. Boshqa saqlangan kalitlarga tegmaydi. */
export async function setMyNotify(db: Db, me: CurrentUser, key: string, on: boolean): Promise<{ ok: true; view: MyNotifView } | { ok: false; error: string }> {
  const view = await myNotifyView(db, me);
  const row = view.rows.find((r) => r.key === key);
  if (!row || row.section !== "choice") return { ok: false, error: "Bu bildirishnomani o'zgartirib bo'lmaydi" };
  const users = db.collection<{ _id: ObjectId; notifyOff?: string[] }>(USERS);
  const _id = new ObjectId(me.id);
  if (on) await users.updateOne({ _id }, { $pull: { notifyOff: key } });
  else await users.updateOne({ _id }, { $addToSet: { notifyOff: key } });
  return { ok: true, view: { ...view, rows: view.rows.map((r) => (r.key === key ? { ...r, on } : r)) } };
}
