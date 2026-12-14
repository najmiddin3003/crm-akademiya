import type { Db, Document } from "mongodb";
import { ENTRY_PAID_EXPR } from "@/lib/transactionEntries";
import { exceptionCredits } from "@/lib/priceExceptions";
import { withBranch, type BranchScope } from "@/lib/branchScope";
import { studentBalanceMatch } from "@/lib/studentRefund";
import { groupLabel, type Group } from "@/lib/groups";
import { pupilFullName, pupilStatusOf, type Pupil } from "@/lib/pupilsData";
import { lessonsPerMonthFor, unpaidMonths, type DebtIssue, type DebtorGroupPart, type DebtorRow, type DebtorsReport, type GroupIssue, type MonthlySummary } from "@/lib/debtorsTypes";
import { monthlyPriceFor, type PricedCourse } from "@/lib/coursePrice";
import { groupWeekdays } from "@/lib/attendance";
import {
  GROUP_MEMBERSHIPS,
  groupEndIso,
  groupStartIso,
  isoDateOrNull,
  lessonDaysBetween,
  type GroupMembership,
} from "@/lib/groupMembership";

// QARZDOR O'QUVCHILAR — hisobot mantig'i (server). Sahifa: /reports-unpaid,
// route: app/api/reports/debtors, bosh sahifadagi "Qarzdorlar" kartasi ham
// shu funksiyadan sanaydi.
//
// QOIDA (foydalanuvchi bilan kelishilgan, 20.09.2026):
//
//   qarz = (guruh jadvali bo'yicha o'tgan darslar × bitta dars narxi) − to'langan
//
//   • DARSLAR SONI — GURUH JADVALIDAN: `groups.day` ("Toq kunlar", "Juft
//     kunlar", "Hafta kunlari", "Du,Ju"… — lib/attendance.ts →
//     groupWeekdays) bo'yicha BOSHLANGAN KUNdan HISOB SANASIgacha (ikkalasi
//     ham kiradi) tushadigan har bir dars kuni. Davomat qo'yilgan-qo'yilmagani
//     AHAMIYATSIZ (foydalanuvchi: "guruhning darsi qaysi kuni bo'lsa avtomatik
//     hisoblashi kerak"). Bayram kunlari HAM sanaladi (foydalanuvchi qarori:
//     "bayram kunida ham hisoblanishi kerak").
//     20.09.2026 gacha darslar `attendance` belgilaridan sanalardi — davomat
//     hech qachon qo'yilmagani uchun hisobot doim bo'sh edi.
//
//   • BOSHLANGAN KUN — o'quvchining shu guruhdagi a'zoligi
//     (`group_memberships.joinedAt`, lib/groupMembership.ts); u noma'lum
//     bo'lsa (backfill) — guruhning boshlanish sanasi (`startDate`/`period`).
//     Ikkalasi ham yo'q → hisoblab bo'lmaydi (issue "start"). Guruh
//     boshlanishidan oldingi kun sanalmaydi (max(joinedAt, guruh boshi)).
//
//   • TUGASH KUNI — hisob sanasi, lekin undan oldin: a'zolik yopilgan kun
//     (`leftAt` — guruhdan chiqarilgan/arxivlangan), guruhning tugash sanasi,
//     arxivlangan guruhda arxivlangan kun (`archivedAt`), "Muzlatilgan"
//     o'quvchida muzlatilgan kun (`pupils.statusChangedAt`).
//     "Yig'ilayotgan" (gathering) guruh darslari boshlanmagan — sanalmaydi.
//
//   • NARX — Oflayn kurslar bo'limidagi OYLIK narx (`offline_courses`; rasmiy
//     2026–2027 ro'yxat, scripts/set-course-prices.mjs): guruhning bosqichi
//     (`level`) bo'lsa va shu filialda bosqich narxi (`levels[].branches[].summa`)
//     kiritilgan bo'lsa — o'sha; aks holda kursning filial narxi
//     (`branches[].price`). Ikkalasi ham yo'q — narx NOMA'LUM (issue "price").
//     BITTA DARS NARXI = oylik ÷ shu guruh jadvalidagi oylik darslar soni
//     (lib/debtorsTypes.ts → lessonsPerMonthFor: haftasiga 3 kun → 13,
//     5 kun → 22, 2 kun → 9) — foydalanuvchi qoidasi "1 oyda 13 ta dars"
//     3 kunlik jadval uchun; har kuni o'qiydigan guruh (topik) ham oyiga
//     aynan oylik narxni to'laydi.
//
//   • TO'LANGAN — /api/students/balances bilan AYNAN bir xil manba va shart
//     (lib/studentRefund.ts → studentBalanceMatch: bekor qilinmagan payIn
//     minus o'quvchiga qaytarim), ustiga `date <= asOf`. To'lov yozuvida
//     o'quvchi id'si YO'Q, faqat ismi — shu bois bog'lanish ism bo'yicha
//     (`trim().toLowerCase()`), balans sahifalaridagi qoida bilan bir xil.
//     To'lov guruhga bog'lanmaydi (yozuvda `group` bo'sh), shuning uchun
//     qarz O'QUVCHI bo'yicha: barcha guruhlaridagi hisob − barcha to'lovi.
//
// QAMROV: guruhlar JORIY FILIAL bo'yicha (`withBranch`, /groups bilan bir
// xil). O'quvchilar ATAYLAB hovuz bilan kesilmaydi: qarz darslar bo'lib
// o'tgan filialga tegishli — o'quvchi keyinchalik boshqa filialga
// o'tkazilgan bo'lsa ham, bu yerdagi darslari shu yerda ko'rinishi kerak.
// Guruhga qo'shishning o'zi (POST /api/groups/:id/students) o'quvchini
// hovuz bo'yicha tekshiradi, ya'ni oddiy holatda ikkalasi baribir mos.
//
// Tiplar va LESSONS_PER_MONTH — lib/debtorsTypes.ts (mijoz ham o'qiydi).

const norm = (s: string | undefined | null) => String(s ?? "").trim().toLowerCase();

type GroupDoc = Group & { branchId?: number | null; archivedAt?: string | null };

// Oylik narx (monthlyPriceFor) — lib/coursePrice.ts (mijoz ham o'qiydi); bu yerdan ham eksport.
export { monthlyPriceFor };

/** Guruh jadvali uchun oydagi darslar soni (lib/debtorsTypes.ts → lessonsPerMonthFor). */
export function lessonsPerMonthOf(day: string | undefined | null): number {
  return lessonsPerMonthFor(groupWeekdays(day).length);
}

/** Bitta dars narxi = oylik ÷ shu jadvaldagi oylik darslar soni. */
export function lessonPriceOf(monthly: number | null, day: string | undefined | null): number | null {
  return monthly === null ? null : Math.round(monthly / lessonsPerMonthOf(day));
}

/** Guruh darslari hali boshlanmagan holat (lib/groupRules.ts → "gathering"). */
export const NOT_STARTED_STATUS = "gathering";

const minIso = (a: string, b: string | null) => (b !== null && b < a ? b : a);
const maxIso = (a: string, b: string | null) => (b !== null && b > a ? b : a);

/** "2026-09" → oyning birinchi va oxirgi kuni ("YYYY-MM-DD"). */
export function monthBounds(month: string): { from: string; to: string } {
  const [y, m] = month.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return { from: `${month}-01`, to: `${month}-${String(last).padStart(2, "0")}` };
}

// ── BITTA QOIDA, IKKI O'QUVCHI ──────────────────────────────────────────
// Quyidagi uch bo'lak computeDebtors ichida ham, o'quvchi kabinetida ham
// (lib/studentCabinet.ts, 28-qism) ishlatiladi: kabinetdagi «Qarz» xodim
// «Qarzdorlar» hisobotida ko'rgan raqam bilan AYNAN bir xil bo'lishi shart
// (ota-ona markazga qo'ng'iroq qilganda). Nusxa ko'chirilmasin — shu yerda.

/** Bitta a'zolik oralig'ining hisob chegaralari (membershipSpan). */
export interface MembershipSpan {
  /** Hisoblab bo'lmaslik sabablari (bo'sh — hammasi joyida). */
  issues: DebtIssue[];
  monthlyPrice: number | null;
  lessonPrice: number | null;
  /** Hisob boshlanadigan kun: max(joinedAt, guruh boshi), joinedAt yo'q — guruh boshi; noma'lum — null. */
  start: string | null;
  /** Hisob sanasidan MUSTAQIL tugash chegarasi (chiqarilgan, guruh oxiri, arxiv, muzlatilgan); yo'q — null. */
  bound: string | null;
  /** Hisob tugaydigan kun = min(asOf, bound). */
  end: string;
  /** Darslar sanaladimi (start ma'lum va `issues` bo'sh). */
  ok: boolean;
}

/**
 * A'zolik oralig'i (`group_memberships` yozuvi) bo'yicha: qaysi kundan qaysi kungacha
 * darslar sanaladi va bitta dars narxi. Darslari hali boshlanmagan (gathering) guruh — null.
 * Qoida — fayl boshidagi izoh (BOSHLANGAN KUN, TUGASH KUNI, NARX).
 */
export function membershipSpan(
  g: Pick<GroupDoc, "day" | "status" | "startDate" | "endDate" | "period" | "archivedAt">,
  m: Pick<GroupMembership, "joinedAt" | "leftAt">,
  p: Pick<Pupil, "status" | "statusChangedAt">,
  asOf: string,
  monthlyPrice: number | null,
): MembershipSpan | null {
  if ((g.status || "") === NOT_STARTED_STATUS) return null;

  const issues: DebtIssue[] = [];
  const lessonPrice = lessonPriceOf(monthlyPrice, g.day);
  if (monthlyPrice === null) issues.push("price");
  if (groupWeekdays(g.day).length === 0) issues.push("schedule");

  // Boshlangan kun: a'zolik sanasi, bo'lmasa guruh boshi; guruh boshidan
  // oldin sanalmaydi.
  const groupStart = groupStartIso(g);
  const joined = isoDateOrNull(m.joinedAt);
  const start = joined !== null ? maxIso(joined, groupStart) : groupStart;
  if (start === null) issues.push("start");

  // Tugash chegarasi (hisob sanasidan MUSTAQIL qismi): chiqarilgan kun,
  // guruh tugashi, arxivlangan kun, muzlatilgan kun. Muzlatilgan o'quvchi
  // guruhda qoladi, lekin dars olmaydi; arxivlangan esa a'zolikdan
  // chiqariladi (leftAt).
  const bounds: (string | null)[] = [isoDateOrNull(m.leftAt), groupEndIso(g)];
  if ((g.status || "") === "archive") bounds.push(isoDateOrNull(g.archivedAt));
  if (pupilStatusOf(p) === "Muzlatilgan") bounds.push(isoDateOrNull(p.statusChangedAt));
  let bound: string | null = null;
  for (const b of bounds) if (b !== null) bound = bound === null ? b : minIso(bound, b);
  const end = minIso(asOf, bound);

  return { issues, monthlyPrice, lessonPrice, start, bound, end, ok: start !== null && issues.length === 0 };
}

/** To'langan pul yozuvlari sharti: balans qoidasi (studentBalanceMatch) + sana oralig'i. */
export function paidMatch(from: string | null, to: string): Document {
  return { $and: [studentBalanceMatch(), { date: from ? { $gte: from, $lte: to } : { $lte: to } }] };
}

/**
 * To'lov yozuvi KIMGA hisoblanadi: `pupilId` bor — o'sha o'quvchiga; yo'q (eski yozuv) —
 * ism bo'yicha (`trim().toLowerCase()`); ismi ham bo'sh — hech kimga (null).
 */
export type PaidOwner = { pupilId: number } | { name: string } | null;

export function paidOwnerOf(pupilId: unknown, studentName: unknown): PaidOwner {
  const pid = Number(pupilId);
  if (Number.isFinite(pid)) return { pupilId: pid };
  const key = norm(String(studentName ?? ""));
  return key ? { name: key } : null;
}

/** `paidOwnerOf` natijasi shu o'quvchimi. */
export function isPaidBy(owner: PaidOwner, p: Pick<Pupil, "id" | "firstName" | "lastName">): boolean {
  if (owner === null) return false;
  return "pupilId" in owner ? owner.pupilId === p.id : owner.name === norm(pupilFullName(p));
}

/**
 * @param month — ixtiyoriy "YYYY-MM": berilsa javobda shu oy jamlanmasi
 *   (`month`) ham qaytadi — oy bo'yicha KUTILAYOTGAN pul (oyning hamma dars
 *   kunlari, hisob sanasidan keyingilari ham) va shu oyda TUSHGAN pul.
 */
export async function computeDebtors(db: Db, scope: BranchScope, asOf: string, month?: string): Promise<DebtorsReport> {
  const mb = month ? monthBounds(month) : null;
  const emptyMonth: MonthlySummary | undefined = month
    ? { month, expected: 0, received: 0, remaining: 0, students: 0, lessons: 0 }
    : undefined;

  // 1) Joriy filial guruhlari — arxivlanganlari ham (a'zolik davridagi
  //    darslar qarz bo'lib qoladi). `arxivTugaganGuruhlarimiz` ga qaralmaydi:
  //    o'tgan mavsum, a'zolik yozuvlari ham u guruhlarga yo'q.
  const groups = await db
    .collection<GroupDoc>("groups")
    .find(withBranch({}, scope), {
      projection: {
        _id: 0, id: 1, name: 1, course: 1, level: 1, teacher: 1, branchId: 1,
        day: 1, startDate: 1, endDate: 1, period: 1, status: 1, archivedAt: 1,
      },
    })
    .toArray();
  if (groups.length === 0) return { asOf, rows: [], issues: [], month: emptyMonth };
  const groupById = new Map(groups.map((g) => [g.id, g]));

  // 2) A'zolik oraliqlari — shu guruhlar bo'yicha hammasi (yopilganlari ham).
  const memberships = await db
    .collection<GroupMembership>(GROUP_MEMBERSHIPS)
    .find(
      { groupId: { $in: groups.map((g) => g.id) } },
      { projection: { _id: 0, groupId: 1, pupilId: 1, joinedAt: 1, leftAt: 1 } },
    )
    .toArray();
  if (memberships.length === 0) return { asOf, rows: [], issues: [], month: emptyMonth };

  // 3) O'quvchilar, kurs narxlari, to'lovlar — parallel.
  const pupilIds = [...new Set(memberships.map((m) => m.pupilId))];
  // To'langan — balans qoidasi + sana chegarasi. Yig'indi Mongo'da,
  // kalit JS'da (app/api/students/balances/route.ts izohiga qarang:
  // o'zbek harflarida `$toLower` ishonchsiz).
  //
  // GURUHLASH ID BO'YICHA. Ilgari faqat `studentName` edi va ismdosh
  // o'quvchilar bir-birining to'lovini "to'lagan" deb ko'rsatardi —
  // qarzi bor bola hisobotdan tushib qolardi (lib/pupilEntries.ts).
  // `pupilId` siz ESKI yozuvlar pastda ism bo'yicha qo'shiladi.
  const paidBetween = (from: string | null, to: string) =>
    db
      .collection("transaction_entries")
      .aggregate<{ _id: { pupilId?: unknown; name?: unknown }; total: number; last?: string | null }>([
        { $match: paidMatch(from, to) },
        // Tanga evaziga chegirma ham TO'LANGAN hisoblanadi (lib/transactionEntries.ts →
        // discountSom): markaz kechgan qism qarz bo'lib qolmasin.
        //
        // `last` — oxirgi TO'LOV ("YYYY-MM-DD HH:mm"; yangi Hisobotlar → Qarzdorlar,
        // 25.10.2026): faqat musbat yozuvlar — qaytarim «to'lov» bo'lib ko'rinmasin.
        {
          $group: {
            _id: { pupilId: "$pupilId", name: "$studentName" },
            total: { $sum: ENTRY_PAID_EXPR },
            last: {
              $max: {
                $cond: [
                  { $gt: [ENTRY_PAID_EXPR, 0] },
                  { $concat: [{ $ifNull: ["$date", ""] }, " ", { $ifNull: ["$time", ""] }] },
                  null,
                ],
              },
            },
          },
        },
      ])
      .toArray();
  const [pupils, courses, payments, monthPayments] = await Promise.all([
    db
      .collection<Pupil>("pupils")
      .find(
        { id: { $in: pupilIds } },
        { projection: { _id: 0, id: 1, firstName: 1, lastName: 1, phone: 1, status: 1, statusChangedAt: 1, fatherPhone: 1, motherPhone: 1, debtLimit: 1 } },
      )
      .toArray(),
    db
      .collection<PricedCourse>("offline_courses")
      .find({}, { projection: { _id: 0, name: 1, branches: 1, levels: 1 } })
      .toArray(),
    paidBetween(null, asOf),
    mb ? paidBetween(mb.from, mb.to) : Promise.resolve([]),
  ]);
  const pupilById = new Map(pupils.map((p) => [p.id, p]));

  // `pupils.id` -> to'langan summa. `pupilId` bor yozuv TO'G'RIDAN-TO'G'RI
  // egasiga; belgilanmagan eskilari esa ism bo'yicha — o'sha ismli
  // o'quvchi(lar)ga. Ikkinchisi bugungi xatti-harakat: backfill
  // (scripts/backfill-entry-pupil-id.mjs) uni asta-sekin yo'qotadi.
  const sumByPupil = (rows: { _id: { pupilId?: unknown; name?: unknown }; total: number }[]) => {
    const byId = new Map<number, number>();
    const legacy = new Map<string, number>();
    for (const r of rows) {
      const total = Number(r.total) || 0;
      const owner = paidOwnerOf(r._id?.pupilId, r._id?.name);
      if (owner === null) continue;
      if ("pupilId" in owner) byId.set(owner.pupilId, (byId.get(owner.pupilId) ?? 0) + total);
      else legacy.set(owner.name, (legacy.get(owner.name) ?? 0) + total);
    }
    if (legacy.size > 0) {
      for (const p of pupils) {
        const extra = legacy.get(norm(pupilFullName(p))) ?? 0;
        if (extra) byId.set(p.id, (byId.get(p.id) ?? 0) + extra);
      }
    }
    return byId;
  };
  const paidByPupil = sumByPupil(payments);
  const monthPaidByPupil = sumByPupil(monthPayments);

  // Tasdiqlangan imtiyozlar (35-qism, lib/priceExceptions.ts — chegirma, alohida narx, kechirilgan qarz,
  // dars haqi) — tanga chegirmasi kabi TO'LANGAN hisoblanadi: markaz kechgan qism qarz bo'lib qolmasin.
  {
    const [credit, monthCredit] = await Promise.all([exceptionCredits(db, pupilIds, null, asOf), mb ? exceptionCredits(db, pupilIds, mb.from, mb.to) : Promise.resolve(new Map<number, number>())]);
    for (const [id, v] of credit) paidByPupil.set(id, (paidByPupil.get(id) ?? 0) + v);
    for (const [id, v] of monthCredit) monthPaidByPupil.set(id, (monthPaidByPupil.get(id) ?? 0) + v);
  }

  // Oxirgi to'lov (o'quvchi → "YYYY-MM-DD HH:mm") — xuddi shu bog'lash qoidasi bilan.
  const lastByPupil = new Map<number, string>();
  {
    const keepMax = (id: number, v: string) => {
      const prev = lastByPupil.get(id);
      if (!prev || v > prev) lastByPupil.set(id, v);
    };
    const legacyLast = new Map<string, string>();
    for (const r of payments) {
      const last = typeof r.last === "string" && r.last.trim() ? r.last : null;
      if (!last) continue;
      const pid = Number(r._id?.pupilId);
      if (Number.isFinite(pid)) keepMax(pid, last);
      else {
        const key = norm(String(r._id?.name ?? ""));
        if (key && (!legacyLast.get(key) || last > (legacyLast.get(key) ?? ""))) legacyLast.set(key, last);
      }
    }
    if (legacyLast.size > 0) {
      for (const p of pupils) {
        const v = legacyLast.get(norm(pupilFullName(p)));
        if (v) keepMax(p.id, v);
      }
    }
  }

  // Guruh bo'yicha bir marta hisoblanadigan narsalar.
  const priceByGroup = new Map<number, number | null>();
  const monthlyOf = (g: GroupDoc): number | null => {
    if (!priceByGroup.has(g.id)) priceByGroup.set(g.id, monthlyPriceFor(g, courses));
    return priceByGroup.get(g.id) ?? null;
  };

  // (o'quvchi → guruh → qism). Bitta o'quvchining bitta guruhda bir nechta
  // a'zolik oralig'i bo'lishi mumkin (chiqarilib, qayta qo'shilgan) —
  // darslari qo'shiladi, boshlangan kun — eng erta.
  const parts = new Map<number, Map<number, DebtorGroupPart>>();
  const issueByGroup = new Map<string, GroupIssue>();
  const addIssue = (g: GroupDoc, issue: DebtIssue) => {
    const key = `${g.id}:${issue}`;
    if (!issueByGroup.has(key)) {
      issueByGroup.set(key, { groupId: g.id, group: groupLabel(g), course: g.course || "", level: g.level || "", issue });
    }
  };
  // Oy jamlanmasi: o'quvchi → shu oydagi hisob (kutilayotgan).
  const monthExpectedByPupil = new Map<number, number>();
  let monthLessons = 0;
  // Oylar bo'yicha hisob (o'quvchi → "YYYY-MM" → summa) — qarz qaysi oylarga
  // tushishini ko'rsatish uchun (`unpaid`). Jami `charged` bilan aynan bir xil
  // darslardan: o'sha oraliq oylarga bo'lingan.
  const chargesByPupil = new Map<number, Map<string, number>>();
  const addMonthCharges = (pupilId: number, day: string | undefined, start: string, end: string, price: number) => {
    if (start > end) return;
    let per = chargesByPupil.get(pupilId);
    if (!per) chargesByPupil.set(pupilId, (per = new Map()));
    for (let mk = start.slice(0, 7); mk <= end.slice(0, 7); ) {
      const b = monthBounds(mk);
      const n = lessonDaysBetween(day, maxIso(b.from, start), minIso(b.to, end)).count;
      if (n > 0) per.set(mk, (per.get(mk) ?? 0) + n * price);
      const [y, m] = mk.split("-").map(Number);
      mk = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}`;
    }
  };

  for (const m of memberships) {
    const g = groupById.get(m.groupId);
    const p = pupilById.get(m.pupilId);
    if (!g || !p) continue;
    // Darslari boshlanmagan (gathering) guruh — null, sanalmaydi.
    const span = membershipSpan(g, m, p, asOf, monthlyOf(g));
    if (span === null) continue;
    const { issues, monthlyPrice, lessonPrice, start, bound, end, ok } = span;
    const counted = ok && start !== null ? lessonDaysBetween(g.day, start, end) : { count: 0, last: null };
    for (const issue of issues) addIssue(g, issue);
    if (ok && start !== null && lessonPrice !== null && counted.count > 0) addMonthCharges(m.pupilId, g.day, start, end, lessonPrice);

    // Oy jamlanmasi — oyning HAMMA dars kunlari (bugundan keyingilari ham),
    // a'zolik/guruh chegaralari ichida.
    if (mb && ok && lessonPrice !== null) {
      const inMonth = lessonDaysBetween(g.day, maxIso(mb.from, start), minIso(mb.to, bound)).count;
      if (inMonth > 0) {
        monthLessons += inMonth;
        monthExpectedByPupil.set(m.pupilId, (monthExpectedByPupil.get(m.pupilId) ?? 0) + inMonth * lessonPrice);
      }
    }

    let perGroup = parts.get(m.pupilId);
    if (!perGroup) parts.set(m.pupilId, (perGroup = new Map()));
    const prev = perGroup.get(g.id);
    if (!prev) {
      perGroup.set(g.id, {
        groupId: g.id,
        group: groupLabel(g),
        course: g.course || "",
        level: g.level || "",
        teacher: g.teacher || "",
        lessons: counted.count,
        startDate: start,
        lastDate: counted.last,
        monthlyPrice,
        lessonsPerMonth: lessonsPerMonthOf(g.day),
        lessonPrice,
        charged: lessonPrice === null ? 0 : counted.count * lessonPrice,
        issues,
      });
    } else {
      prev.lessons += counted.count;
      prev.charged = prev.lessonPrice === null ? 0 : prev.lessons * prev.lessonPrice;
      if (start !== null && (prev.startDate === null || start < prev.startDate)) prev.startDate = start;
      if (counted.last !== null && (prev.lastDate === null || counted.last > prev.lastDate)) prev.lastDate = counted.last;
      for (const issue of issues) if (!prev.issues.includes(issue)) prev.issues.push(issue);
    }
  }

  const rows: DebtorRow[] = [];
  for (const [pupilId, perGroup] of parts) {
    const p = pupilById.get(pupilId);
    if (!p) continue;
    // Darsi ham, muammosi ham yo'q qism (hisob sanasidan keyin qo'shilgan)
    // ko'rsatilmaydi — "0 × narx = 0" qatori ma'lumot bermaydi.
    const groupParts = [...perGroup.values()]
      .filter((x) => x.lessons > 0 || x.issues.length > 0)
      .sort((a, b) => a.group.localeCompare(b.group));
    if (groupParts.length === 0) continue;
    const lessons = groupParts.reduce((s, x) => s + x.lessons, 0);
    const incomplete = groupParts.some((x) => x.issues.length > 0);

    const name = pupilFullName(p);
    const charged = groupParts.reduce((s, x) => s + x.charged, 0);
    const paid = paidByPupil.get(p.id) ?? 0;
    const starts = groupParts.map((x) => x.startDate).filter((d): d is string => d !== null);
    const last = lastByPupil.get(p.id) ?? null;
    const parent = String(p.fatherPhone ?? "").trim() || String(p.motherPhone ?? "").trim();
    rows.push({
      id: p.id,
      name,
      phone: p.phone ?? "",
      status: pupilStatusOf(p),
      groups: groupParts,
      lessons,
      startDate: starts.length ? starts.reduce((min, d) => (d < min ? d : min)) : null,
      charged,
      paid,
      debt: charged - paid,
      incomplete,
      unpaid: unpaidMonths(chargesByPupil.get(p.id) ?? new Map(), charged - paid),
      lastPayment: last ? { date: last.slice(0, 10), time: last.slice(11, 16) } : null,
      parentPhone: parent,
      debtLimit: Number(p.debtLimit) > 0 ? Number(p.debtLimit) : 0,
    });
  }

  // Eng katta qarz yuqorida; teng bo'lsa ism bo'yicha.
  rows.sort((a, b) => b.debt - a.debt || a.name.localeCompare(b.name));

  const issues = [...issueByGroup.values()].sort((a, b) => a.group.localeCompare(b.group) || a.issue.localeCompare(b.issue));

  // Oy jamlanmasi: kutilayotgan — shu oyda darsi bo'lgan o'quvchilar bo'yicha;
  // tushgan — a'zoligi bor HAMMA o'quvchining shu oydagi to'lovi (darsi hali
  // boshlanmagan bo'lsa ham to'lagan bo'lishi mumkin).
  let monthSummary = emptyMonth;
  if (month && mb) {
    let expected = 0;
    for (const v of monthExpectedByPupil.values()) expected += v;
    let received = 0;
    for (const p of pupils) received += monthPaidByPupil.get(p.id) ?? 0;
    monthSummary = { month, expected, received, remaining: expected - received, students: monthExpectedByPupil.size, lessons: monthLessons };
  }

  return { asOf, rows, issues, month: monthSummary };
}
