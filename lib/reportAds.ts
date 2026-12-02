import { holatOf, parseFirstLesson, type LeadHolat, type LeadHolatEvent } from "@/lib/leadHolat";
import { leadManbaOf, type LeadSourceRow } from "@/lib/sourceStats";

// SOTUV VA MARKETING → «REKLAMA NATIJASI» (18-qism, 02.12.2026) — HISOB QOIDALARI.
// Sof funksiyalar: `mongodb` ni import qilmaydi — mijoz (kassa chiqim oynasi, sahifa)
// ham, server (lib/reportAdsServer.ts) ham, node sinovi ham shu faylni o'qiydi.
//
// «Har manbadan nechta lid va o'quvchi keldi, qanchaga tushdi»:
//   • LID — davrda KELGAN lid (`orders.created`), manbasi «Sozlamalar → Manbalar»
//     sahifasidagi bilan AYNAN bir xil qoida (lib/sourceStats.ts → leadManbaOf:
//     «Qayerdan bildingiz?» javobi, bo'lmasa `source`);
//   • O'QUVCHI BO'LDI — lid holati «Guruhga qo'shildi» (holatOf, Manbalar sahifasi bilan bir xil);
//   • BIRINCHI DARS — lid birinchi darsga yozilgan (`firstLesson` sanasi bor, holati «Sinov
//     darsiga yozildi» yoki tarixida shu holat bo'lgan — «Birinchi darsga yozilganlar»
//     sahifasining manbasi);
//   • XARAJAT — kassadagi «Reklama» toifali chiqim (`transaction_entries.txName` da
//     «reklama» so'zi), bekor qilinmagan, `adSource` bo'yicha. Manbasiz chiqim —
//     alohida «Manba ko'rsatilmagan» qatorida (yashirilmaydi).

/** Toifa nomi «Reklama»mi — Moliya → Tranzaksiya turidagi nom («Reklama va marketing (SMM, …)»). */
export const AD_CATEGORY_RE = /reklama/i;

export function isAdCategoryName(name: unknown): boolean {
  return typeof name === "string" && AD_CATEGORY_RE.test(name);
}

/** Manba nomini solishtirish kaliti: katta-kichik harf, apostrof shakllari va ortiqcha bo'sh joy farq qilmasin. */
export function sourceKey(name: unknown): string {
  return typeof name === "string" ? name.toLocaleLowerCase("uz").replace(/[‘’ʼ`´]/g, "'").replace(/\s+/g, " ").trim() : "";
}

/** Hisob o'qiydigan lid maydonlari. */
export interface AdsLead extends LeadSourceRow {
  created?: string;
  holatTarix?: Pick<LeadHolatEvent, "kind" | "holat" | "from">[];
}

/**
 * Lid birinchi darsga yozilganmi: sanasi bor, hozir «Sinov darsiga yozildi» yoki tarixida shu
 * holat bo'lgan (bekor qilingan o'zgarish sanalmaydi — lib/financeAnalytics.ts → reachedStep uslubi).
 */
export function bookedFirstLesson(o: AdsLead): boolean {
  if (parseFirstLesson(o.firstLesson)) return true;
  if (o.leadStatus === "first" || holatOf(o) === "sinov") return true;
  const applied: LeadHolat[] = [];
  for (const e of o.holatTarix ?? []) {
    if (e.kind === "undo") {
      applied.pop();
      continue;
    }
    if (e.kind !== "holat" && e.kind !== "telegram") continue;
    if (e.from === "sinov") return true;
    if (e.holat) applied.push(e.holat);
  }
  return applied.includes("sinov");
}

/** "19.10.2026 | 14:50" → "2026-10-19"; o'qilmasa "". */
export function leadDayIso(created: unknown): string {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(typeof created === "string" ? created.trim() : "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}

/** Reklama chiqimi (jurnal yozuvidan). `amount` — musbat (so'm). */
export interface AdsExpense {
  id: number;
  date: string;
  time: string;
  cashboxId: number;
  cashboxName: string;
  /** `adSource`; "" — manba ko'rsatilmagan. */
  source: string;
  category: string;
  note: string;
  amount: number;
}

export interface AdsSourceRow {
  /** Manba nomi; "" — «Manba ko'rsatilmagan». */
  name: string;
  leads: number;
  students: number;
  firstLesson: number;
  /** Davrdagi reklama chiqimi (so'm). */
  spend: number;
  /** Sozlamalar → Manbalar dagi «Pullik» belgisi. */
  paid: boolean;
}

export interface AdsTotals {
  leads: number;
  students: number;
  firstLesson: number;
  /** Barcha reklama chiqimlari (manbasizi ham). */
  spend: number;
  /** Chiqimi bor manbalar soni («3 ta pullik manba»), manbasiz chiqim sanalmaydi. */
  paidSources: number;
  /** Manba ko'rsatilmagan chiqimlar yig'indisi. */
  unassignedSpend: number;
}

export interface AdsPeriod {
  from: string;
  to: string;
  totals: AdsTotals;
}

/** GET /api/reports/ads javobi. */
export interface AdsReport {
  from: string;
  to: string;
  branch: "all" | number;
  rows: AdsSourceRow[];
  totals: AdsTotals;
  expenses: AdsExpense[];
  /** `?compare=1` — o'tgan oyning xuddi shu kunlari (lib/financeAnalytics.ts → compareRange). */
  prev: AdsPeriod | null;
}

/** Manba tanlovi (chiqim oynasi) — GET /api/reports/ads/sources. */
export interface AdsSourceOption {
  name: string;
  paid: boolean;
}

/**
 * Lidlar va chiqimlar → manba qatorlari. Qatorlar: o'quvchisi ko'pi tepada (teng bo'lsa — lid,
 * xarajat, nom); «Manba ko'rsatilmagan» (lid manbasi bo'sh yoki chiqim manbasiz) — doim oxirida.
 * `options` — Sozlamalardagi manbalar (nom ko'rinishi va «Pullik» belgisi shulardan).
 */
export function foldAds(leads: readonly AdsLead[], expenses: readonly Pick<AdsExpense, "source" | "amount">[], options: readonly AdsSourceOption[]): { rows: AdsSourceRow[]; totals: AdsTotals } {
  const optByKey = new Map(options.map((o) => [sourceKey(o.name), o]));
  const map = new Map<string, AdsSourceRow>();
  const rowOf = (raw: string): AdsSourceRow => {
    const key = sourceKey(raw);
    let r = map.get(key);
    if (!r) {
      const opt = key ? optByKey.get(key) : undefined;
      r = { name: key ? (opt?.name ?? raw.replace(/\s+/g, " ").trim()) : "", leads: 0, students: 0, firstLesson: 0, spend: 0, paid: Boolean(opt?.paid) };
      map.set(key, r);
    }
    return r;
  };
  const totals: AdsTotals = { leads: 0, students: 0, firstLesson: 0, spend: 0, paidSources: 0, unassignedSpend: 0 };
  for (const o of leads) {
    const r = rowOf(leadManbaOf(o));
    r.leads += 1;
    totals.leads += 1;
    if (holatOf(o) === "guruh") {
      r.students += 1;
      totals.students += 1;
    }
    if (bookedFirstLesson(o)) {
      r.firstLesson += 1;
      totals.firstLesson += 1;
    }
  }
  for (const e of expenses) {
    const a = Math.max(0, Math.round(Number(e.amount) || 0));
    if (!a) continue;
    const r = rowOf(e.source);
    r.spend += a;
    totals.spend += a;
    if (!r.name) totals.unassignedSpend += a;
  }
  const rows = [...map.values()].sort(
    (a, b) =>
      Number(a.name === "") - Number(b.name === "") ||
      b.students - a.students ||
      b.leads - a.leads ||
      b.spend - a.spend ||
      a.name.localeCompare(b.name),
  );
  totals.paidSources = rows.filter((r) => r.name && r.spend > 0).length;
  return { rows, totals };
}

/** Bir birlik narxi (so'm, butun): xarajat bo'lmasa yoki birlik 0 — null («—»). */
export function perUnit(spend: number, n: number): number | null {
  return spend > 0 && n > 0 ? Math.round(spend / n) : null;
}

/** Davr kunlari ichidagi oylar uchun `orders.created` ("DD.MM.YYYY | HH:MM") andozasi — Mongo'da oldindan saralash. */
export function createdMonthsPattern(from: string, to: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from > to) return null;
  const parts: string[] = [];
  let y = Number(from.slice(0, 4));
  let m = Number(from.slice(5, 7));
  const endY = Number(to.slice(0, 4));
  const endM = Number(to.slice(5, 7));
  while ((y < endY || (y === endY && m <= endM)) && parts.length < 240) {
    parts.push(`${String(m).padStart(2, "0")}\\.${y}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return `^\\d{2}\\.(?:${parts.join("|")})`;
}
