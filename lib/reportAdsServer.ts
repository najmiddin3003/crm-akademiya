import type { Db, Document } from "mongodb";
import { branchInCondition } from "@/lib/branchScope";
import { compareRange } from "@/lib/financeAnalytics";
import {
  AD_CATEGORY_RE,
  createdMonthsPattern,
  foldAds,
  isAdCategoryName,
  leadDayIso,
  sourceKey,
  type AdsExpense,
  type AdsLead,
  type AdsReport,
  type AdsSourceOption,
} from "@/lib/reportAds";
import { cleanSourceName, listSourceOptions } from "@/lib/studentSources";

// SOTUV VA MARKETING → «REKLAMA NATIJASI» (18-qism) — bazadan o'qish (hisob qoidasi lib/reportAds.ts da).
//
// FILIAL QAMROVI — BITTA (lib/reportScope.ts → `?branch=all|<id>`, hovuz ochilgan id'lar):
//   • lidlar — `orders.branchId` shu filiallarda (Hisobotlar → «Sotuv voronkasi» bilan bir xil,
//     filiali yo'q eski lid — 1-filialda, branchInCondition);
//   • chiqimlar — kassasi (`cashboxes.branchId`) shu filiallarda bo'lgan yozuvlar. Rahbar kassasi
//     ham o'z filialiga (1) tegishli: «Barchasi» da doim, bitta filialda — faqat o'sha filialda.
// Ro'yxat (jadval qatorlari) va raqamlar (kartalar) bitta javobdan — bitta qamrovdan.

const LEAD_PROJECTION = {
  _id: 0,
  created: 1,
  source: 1,
  heardFrom: 1,
  holat: 1,
  groupId: 1,
  status: 1,
  leadStatus: 1,
  firstLesson: 1,
  firstLessonStatus: 1,
  stage: 1,
  "holatTarix.kind": 1,
  "holatTarix.holat": 1,
  "holatTarix.from": 1,
} as const;

/** Faol manbalar (chiqim oynasidagi tanlov) — «Pullik»lari oldinda. */
export async function listAdSourceOptions(db: Db): Promise<AdsSourceOption[]> {
  const opts = await listSourceOptions(db);
  return opts
    .map((o, i) => ({ name: o.name, paid: Boolean(o.paid), i }))
    .sort((a, b) => Number(b.paid) - Number(a.paid) || a.i - b.i)
    .map(({ name, paid }) => ({ name, paid }));
}

/**
 * Kassa chiqimidagi `adSource` ni tekshiradi (lib/cashboxAdjust.ts chaqiradi, pul harakatidan OLDIN).
 * Bo'sh / yuborilmagan — manbasiz (ruxsat). Faqat chiqimda va «Reklama» toifasida; nom — Sozlamalar →
 * Manbalar ro'yxatidan (nofaoli ham — eski oynada ochiq qolgan tanlov rad etilmasin), yozuvga
 * ro'yxatdagi ko'rinishi bilan tushadi.
 */
export async function checkAdSource(
  db: Db,
  mode: string,
  category: string | undefined,
  raw: unknown,
): Promise<{ ok: true; name: string } | { ok: false; error: string }> {
  const name = cleanSourceName(raw);
  if (!name || mode !== "chiqim") return { ok: true, name: "" };
  if (!isAdCategoryName(category)) return { ok: false, error: "Manba faqat «Reklama» toifasidagi chiqimda tanlanadi" };
  const key = sourceKey(name);
  const hit = (await listSourceOptions(db, { all: true })).find((o) => sourceKey(o.name) === key);
  if (!hit) return { ok: false, error: "Bunday manba ro'yxatda yo'q — Sozlamalar → Manbalar" };
  return { ok: true, name: hit.name };
}

async function loadLeads(db: Db, branchIds: number[], from: string, to: string): Promise<AdsLead[]> {
  const pattern = createdMonthsPattern(from, to);
  if (!pattern) return [];
  const docs = await db
    .collection("orders")
    .find({ $and: [branchInCondition(branchIds), { created: { $regex: pattern } }] }, { projection: LEAD_PROJECTION })
    .toArray();
  return docs as unknown as AdsLead[];
}

async function loadExpenses(db: Db, branchIds: number[], from: string, to: string): Promise<AdsExpense[]> {
  const boxes = await db.collection("cashboxes").find(branchInCondition(branchIds), { projection: { _id: 0, id: 1, name: 1 } }).toArray();
  if (!boxes.length) return [];
  const nameOf = new Map(boxes.map((b) => [Number(b.id), String(b.name ?? "")]));
  const filter: Document = {
    txType: "payOut",
    status: { $ne: "cancelled" },
    cashboxId: { $in: [...nameOf.keys()] },
    date: { $gte: from, $lte: to },
    // Toifa nomida «reklama» — yoki manba yozilgan (toifa keyin qayta nomlangan bo'lsa ham yo'qolmasin).
    $or: [{ txName: { $regex: AD_CATEGORY_RE.source, $options: "i" } }, { adSource: { $exists: true, $nin: ["", null] } }],
  };
  const docs = await db
    .collection("transaction_entries")
    .find(filter, { projection: { _id: 0, id: 1, date: 1, time: 1, cashboxId: 1, txName: 1, adSource: 1, note: 1, amount: 1 } })
    .sort({ date: -1, time: -1, id: -1 })
    .toArray();
  return docs.map((d) => ({
    id: Number(d.id),
    date: String(d.date ?? ""),
    time: String(d.time ?? ""),
    cashboxId: Number(d.cashboxId),
    cashboxName: nameOf.get(Number(d.cashboxId)) ?? "",
    source: typeof d.adSource === "string" ? d.adSource.trim() : "",
    category: String(d.txName ?? ""),
    note: String(d.note ?? "").trim(),
    // Chiqim yozuvida summa manfiy — xarajat musbat bo'lib sanaladi.
    amount: Math.abs(Number(d.amount) || 0),
  }));
}

const inRange = (iso: string, from: string, to: string) => !!iso && iso >= from && iso <= to;

/** Hisobot: davr (`from`–`to`, "YYYY-MM-DD") va filiallar; `compare` — o'tgan oyning shu kunlari ham. */
export async function computeAdsReport(
  db: Db,
  branchIds: number[],
  branch: "all" | number,
  from: string,
  to: string,
  opts: { compare?: boolean } = {},
): Promise<AdsReport> {
  const prevRange = opts.compare ? compareRange({ from, to }, "prevMonth") : null;
  const loadFrom = prevRange && prevRange.from < from ? prevRange.from : from;
  const [options, leads, expenses] = await Promise.all([
    listSourceOptions(db, { all: true }),
    loadLeads(db, branchIds, loadFrom, to),
    loadExpenses(db, branchIds, loadFrom, to),
  ]);
  const optList: AdsSourceOption[] = options.map((o) => ({ name: o.name, paid: Boolean(o.paid) }));
  const curLeads = leads.filter((o) => inRange(leadDayIso(o.created), from, to));
  const curExp = expenses.filter((e) => inRange(e.date, from, to));
  const { rows, totals } = foldAds(curLeads, curExp, optList);
  let prev: AdsReport["prev"] = null;
  if (prevRange) {
    const p = foldAds(
      leads.filter((o) => inRange(leadDayIso(o.created), prevRange.from, prevRange.to)),
      expenses.filter((e) => inRange(e.date, prevRange.from, prevRange.to)),
      optList,
    );
    prev = { from: prevRange.from, to: prevRange.to, totals: p.totals };
  }
  return { from, to, branch, rows, totals, expenses: curExp, prev };
}
