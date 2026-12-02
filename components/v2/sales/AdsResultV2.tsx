"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowUpRight, ChevronRight, GitCompareArrows, Info } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import type { DateRange } from "@/components/ui/DateRangePicker";
import { PageShell } from "@/components/v2/students/lists/listKit";
import { useCanOpen } from "@/components/v2/shell/ShellContext";
import V2DateRange, { rangePresetKey } from "@/components/v2/ui/V2DateRange";
import V2Select from "@/components/v2/ui/V2Select";
import { pct } from "@/components/v2/reports/report35";
import { useBranchOptions, useReportData, useReportFmt, useToday } from "@/components/v2/reports/reportHooks";
import { fmtNum, fmtSigned, isoOf } from "@/components/v2/reports/reportFormat";
import { ErrorBanner } from "@/components/v2/reports/reportUi";
import { perUnit, type AdsExpense, type AdsReport, type AdsSourceRow, type AdsTotals } from "@/lib/reportAds";

// YANGI VERSIYA — SOTUV VA MARKETING → «REKLAMA NATIJASI» (18-qism, rasmlar «Reklama natijasi» va
// «Telefon — Reklama natijasi», 02.12.2026). Har manbadan nechta lid va o'quvchi keldi, qanchaga tushdi:
//   • davr (sukut — shu oy) va filial; «O'tgan oy bilan» — o'tgan oyning shu kunlari bilan solishtirish;
//   • to'rt ko'rsatkich (telefonda 2×2, qisqa summa: «2,38 mln», «85 ming»);
//   • «Manbalar bo'yicha» — chiziq (o'quvchi bo'ldi / hali emas), xarajat, bir lid / bir o'quvchi narxi,
//     Jami va xulosa qatori; telefonda — kartochka ro'yxati;
//   • «Reklama chiqimlari» — kassadagi «Reklama» toifali chiqimlar (manbasizi ham — yashirilmaydi).
// Server: GET /api/reports/ads (lib/reportAdsServer.ts), hisob qoidalari — lib/reportAds.ts.

type Resp = AdsReport & { ok: true };
type Tr = ReturnType<typeof useT>["t"];

/** Shu oyning boshidan oxirigacha — «Shu oy» tez tanlovi bilan bir xil (taqvimda belgilanib turadi). */
function thisMonthRange(): DateRange {
  const n = new Date();
  return { start: new Date(n.getFullYear(), n.getMonth(), 1), end: new Date(n.getFullYear(), n.getMonth() + 1, 0) };
}

/** Telefon kartalari uchun qisqa summa: «2,38 mln», «21 ming», «900». */
function shortSum(v: number, t: Tr, lang: string): string {
  const n = Math.round(Math.abs(v));
  if (n >= 1_000_000) {
    const s = String(Math.round((n / 1_000_000) * 100) / 100);
    return t("{n} mln", { n: lang === "en" ? s : s.replace(".", ",") });
  }
  if (n >= 1000) return t("{n} ming", { n: Math.round(n / 1000) });
  return fmtNum(n);
}

/** O'zgarish foizi (o'tgan davr 0 bo'lsa — yo'q). */
function changePct(cur: number | null, prev: number | null): number | null {
  if (cur === null || prev === null || prev <= 0) return null;
  return Math.round(((cur - prev) / prev) * 100);
}

/** «a, b va c». */
function joinNames(names: string[], t: Tr): string {
  if (names.length < 2) return names[0] ?? "";
  return t("{a} va {b}", { a: names.slice(0, -1).join(", "), b: names[names.length - 1] });
}

const TH = "sticky top-0 z-10 h-10 whitespace-nowrap bg-v2-surface-2 px-3 text-v2-caption font-medium text-v2-text-2 shadow-[inset_0_-1px_0_var(--v2-border)]";

export default function AdsResultV2() {
  const { t, lang } = useT();
  const f = useReportFmt();
  const today = useToday();
  const branchOptions = useBranchOptions();
  const canOpenCash = useCanOpen("/finance-cash");

  const [range, setRange] = useState<DateRange>(thisMonthRange);
  const [branch, setBranch] = useState("");
  const [compare, setCompare] = useState(false);

  const from = isoOf(range.start ?? new Date());
  const rawTo = isoOf(range.end ?? range.start ?? new Date());
  // Kelajak kunlari so'ralmaydi: «Shu oy» — oy boshidan bugungacha.
  const to = rawTo > today && from <= today ? today : rawTo;
  const preset = rangePresetKey(range);
  const periodLabel = preset === "month" ? `${t("Bu oy")} · ${f.dayRange(from, to)}` : preset === "lastmonth" ? `${t("O'tgan oy")} · ${f.dayRange(from, to)}` : f.dayRange(from, to);

  const url = `/api/reports/ads?${new URLSearchParams({ from, to, ...(branch ? { branch } : {}), ...(compare ? { compare: "1" } : {}) })}`;
  const { data, loading, stale, error, reload } = useReportData<Resp>(url);
  const branchLabel = branch ? (branchOptions.find((b) => b.value === branch)?.label ?? "") : t("barcha filiallar");

  const rows = data?.rows ?? [];
  const totals = data?.totals ?? null;
  const prev = compare ? (data?.prev ?? null) : null;

  return (
    <PageShell flow>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <nav aria-label={t("Yo'l")} className="mb-1 hidden flex-wrap items-center gap-1 text-v2-small text-v2-text-3 md:flex">
            <span className="text-v2-text-2">{t("Sotuv va marketing")}</span>
            <ChevronRight className="size-3.5" strokeWidth={1.75} aria-hidden />
            <span className="text-v2-text" aria-current="page">
              {t("Reklama natijasi")}
            </span>
          </nav>
          <h1 className="text-v2-page text-v2-text">{t("Reklama natijasi")}</h1>
          <p className="mt-0.5 text-v2-small text-v2-text-2">
            {t("Har manbadan nechta lid va o'quvchi keldi, qanchaga tushdi")} · {branchLabel}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <V2DateRange value={range} onChange={setRange} allowAll={false} align="start" label={periodLabel} />
        <V2Select variant="value" label={t("Filial")} emptyLabel="Barchasi" value={branch} onChange={setBranch} options={branchOptions} searchable={false} />
        <button
          type="button"
          aria-pressed={compare}
          onClick={() => setCompare((v) => !v)}
          className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-v2-md border px-3 text-v2-body font-medium transition-[background-color,border-color] focus-visible:outline-none focus-visible:shadow-v2-focus ${
            compare ? "border-v2-brand bg-v2-brand-bg text-v2-brand-text" : "border-v2-border-strong bg-v2-surface text-v2-text hover:bg-v2-surface-2"
          }`}
        >
          <GitCompareArrows className="size-4" strokeWidth={1.75} aria-hidden />
          {t("O'tgan oy bilan")}
        </button>
      </div>

      {error && <ErrorBanner message="Hisobot yuklanmadi" onRetry={reload} />}

      <div className={`flex flex-col gap-4 transition-opacity ${stale ? "opacity-60" : ""}`}>
        <p className="text-v2-small text-v2-text-2 md:hidden">{t("Xarajat — kassadagi «Reklama» chiqimlari")}</p>

        <KpiGrid totals={totals} prev={prev} loading={loading} t={t} lang={lang} />
        {prev && (
          <p className="-mt-2 text-v2-caption text-v2-text-3">
            {t("Solishtirish: o'tgan oyning shu kunlari — {range}", { range: f.dayRange(prev.from, prev.to) })}
          </p>
        )}

        <SourcesSection rows={rows} totals={totals} loading={loading} dayRange={f.dayRange(from, to)} t={t} lang={lang} />

        <ExpensesSection expenses={data?.expenses ?? []} loading={loading} canOpenCash={canOpenCash} stamp={f.stamp} t={t} />
      </div>
    </PageShell>
  );
}

/* ───────────────────────── Ko'rsatkichlar ───────────────────────── */

interface KpiDef {
  key: string;
  label: string;
  /** [kompyuter, telefon]; null — «—». */
  value: [string | null, string | null];
  unit?: [string, string];
  sub: [string, string];
  /** O'tgan davr qiymati (matn) va o'zgarish foizi. */
  cmp?: { text: string; change: number | null; good: "up" | "down" | "none" };
}

function KpiGrid({ totals, prev, loading, t, lang }: { totals: AdsTotals | null; prev: AdsReport["prev"]; loading: boolean; t: Tr; lang: string }) {
  const cells = useMemo<KpiDef[]>(() => {
    const z: AdsTotals = totals ?? { leads: 0, students: 0, firstLesson: 0, spend: 0, paidSources: 0, unassignedSpend: 0 };
    const p = prev?.totals ?? null;
    const perLead = perUnit(z.spend, z.leads);
    const perStudent = perUnit(z.spend, z.students);
    const spendSub =
      z.spend === 0
        ? [t("kassada reklama chiqimi yo'q"), t("chiqim yo'q")]
        : z.paidSources === 0
          ? [t("manbasi ko'rsatilmagan · kassadan"), t("manbasi ko'rsatilmagan")]
          : [t("{n} ta pullik manba · kassadan", { n: z.paidSources }), t("{n} ta pullik manba", { n: z.paidSources })];
    const leadSub = perLead === null ? [t("bir lid narxi — xarajat yo'q"), t("xarajat yo'q")] : [t("bir lid ≈ {n} so'm", { n: fmtNum(perLead) }), t("bir lid ≈ {n}", { n: shortSum(perLead, t, lang) })];
    const pStudent = p ? perUnit(p.spend, p.students) : null;
    return [
      {
        key: "spend",
        label: t("Reklama xarajati"),
        value: [fmtNum(z.spend), shortSum(z.spend, t, lang)],
        unit: [t("so'm"), t("so'm")],
        sub: spendSub as [string, string],
        cmp: p ? { text: shortSum(p.spend, t, lang), change: changePct(z.spend, p.spend), good: "none" } : undefined,
      },
      {
        key: "leads",
        label: t("Lidlar"),
        value: [fmtNum(z.leads), fmtNum(z.leads)],
        sub: leadSub as [string, string],
        cmp: p ? { text: fmtNum(p.leads), change: changePct(z.leads, p.leads), good: "up" } : undefined,
      },
      {
        key: "students",
        label: t("O'quvchi bo'ldi"),
        value: [fmtNum(z.students), fmtNum(z.students)],
        unit: [`· ${pct(z.students, z.leads)}%`, `· ${pct(z.students, z.leads)}%`],
        sub: [t("birinchi darsga {n} kishi yozilgan", { n: fmtNum(z.firstLesson) }), t("birinchi darsga {n}", { n: fmtNum(z.firstLesson) })],
        cmp: p ? { text: `${fmtNum(p.students)} · ${pct(p.students, p.leads)}%`, change: changePct(z.students, p.students), good: "up" } : undefined,
      },
      {
        key: "perStudent",
        label: t("Bir o'quvchi narxi"),
        value: [perStudent === null ? null : fmtNum(perStudent), perStudent === null ? null : shortSum(perStudent, t, lang)],
        unit: [t("so'm"), ""],
        sub: [t("barcha manbalar bo'yicha o'rtacha"), t("o'rtacha, so'm")],
        cmp: p ? { text: pStudent === null ? "—" : shortSum(pStudent, t, lang), change: changePct(perStudent, pStudent), good: "down" } : undefined,
      },
    ];
  }, [totals, prev, t, lang]);

  return (
    <section aria-label={t("Asosiy ko'rsatkichlar")} className="grid grid-cols-2 gap-px overflow-hidden rounded-v2-lg border border-v2-border bg-v2-border shadow-v2-sm lg:grid-cols-4">
      {cells.map((c) => (
        <div key={c.key} className="flex min-w-0 flex-col gap-0.5 bg-v2-surface px-3.5 py-3 md:gap-1 md:px-4 md:py-3.5">
          <span className="truncate text-v2-caption text-v2-text-2 md:text-v2-small">{c.label}</span>
          {loading ? (
            <span className="my-1 block h-6 w-24 rounded bg-v2-skeleton" aria-hidden />
          ) : (
            <>
              <span className="hidden whitespace-nowrap text-[24px] font-semibold leading-[30px] tracking-[-0.01em] tabular-nums text-v2-text md:block">
                {c.value[0] ?? "—"}
                {c.unit?.[0] && c.value[0] !== null && <span className="ml-1.5 text-[14px] font-semibold text-v2-text-2">{c.unit[0]}</span>}
              </span>
              <span className="block truncate whitespace-nowrap text-[20px] font-semibold leading-[26px] tracking-[-0.01em] tabular-nums text-v2-text md:hidden">
                {c.value[1] ?? "—"}
                {c.unit?.[1] && c.value[1] !== null && <span className="ml-1 text-[13px] font-medium text-v2-text-3">{c.unit[1]}</span>}
              </span>
            </>
          )}
          <span className="truncate text-v2-caption text-v2-text-3">
            <span className="hidden md:inline">{loading ? " " : c.sub[0]}</span>
            <span className="md:hidden">{loading ? " " : c.sub[1]}</span>
          </span>
          {c.cmp && !loading && (
            <span className="flex min-w-0 flex-wrap items-baseline gap-x-1.5 text-v2-caption text-v2-text-3">
              <span className="truncate">
                {t("o'tgan oy")}: <span className="tabular-nums text-v2-text-2">{c.cmp.text}</span>
              </span>
              {c.cmp.change !== null && <ChangeTag value={c.cmp.change} good={c.cmp.good} />}
            </span>
          )}
        </div>
      ))}
    </section>
  );
}

function ChangeTag({ value, good }: { value: number; good: "up" | "down" | "none" }) {
  const better = good === "up" ? value > 0 : good === "down" ? value < 0 : false;
  const worse = good === "up" ? value < 0 : good === "down" ? value > 0 : false;
  const tone = better ? "text-v2-success" : worse ? "text-v2-danger" : "text-v2-text-2";
  return <span className={`font-semibold tabular-nums ${tone}`}>{fmtSigned(value)}%</span>;
}

/* ───────────────────────── Manbalar ───────────────────────── */

function Legend() {
  const { t } = useT();
  return (
    <span className="flex flex-wrap items-center gap-3.5 text-v2-caption text-v2-text-2">
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="size-2.5 rounded-[3px] bg-v2-series-1" aria-hidden />
        {t("O'quvchi bo'ldi")}
      </span>
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
        <span className="size-2.5 rounded-[3px] bg-v2-track" aria-hidden />
        {t("Hali emas")}
      </span>
    </span>
  );
}

/** Lid chizig'i: kulrang — barcha lidlar, ustida rangli — o'quvchi bo'lganlar (eng ko'p lidli manbaga nisbatan). */
function LeadBar({ row, max, label, h = "h-3.5" }: { row: AdsSourceRow; max: number; label: string; h?: string }) {
  const w = (n: number) => `${max > 0 ? Math.min(100, (n / max) * 100) : 0}%`;
  return (
    <span role="img" aria-label={label} className={`relative block min-w-0 flex-1 ${h}`}>
      <span className="absolute inset-y-0 left-0 rounded-r bg-v2-track" style={{ width: w(row.leads) }} />
      <span className="absolute inset-y-0 left-0 rounded-r bg-v2-series-1" style={{ width: w(row.students) }} />
    </span>
  );
}

function SourcesSection({ rows, totals, loading, dayRange, t, lang }: { rows: AdsSourceRow[]; totals: AdsTotals | null; loading: boolean; dayRange: string; t: Tr; lang: string }) {
  const max = Math.max(1, ...rows.map((r) => r.leads));
  const nameOf = (r: AdsSourceRow) => (r.name ? t(r.name) : t("Manba ko'rsatilmagan"));
  const barLabel = (r: AdsSourceRow) => t("{name}: {leads} lid, {students} o'quvchi", { name: nameOf(r), leads: r.leads, students: r.students });
  const summary = useMemo(() => summaryLines(rows, totals, t, lang), [rows, totals, t, lang]);

  /** Xarajat katagi: summa, «bepul» yoki «chiqim yo'q» (Pullik belgili, lekin davrda chiqim yozilmagan). */
  const spendCell = (r: AdsSourceRow) => {
    if (r.spend > 0) return <b className="font-semibold">{fmtNum(r.spend)}</b>;
    if (!r.name) return <span className="text-v2-text-3">—</span>;
    return <span className="text-v2-text-3">{r.paid ? t("chiqim yo'q") : t("bepul")}</span>;
  };
  const unit = (r: AdsSourceRow, n: number) => (r.name ? perUnit(r.spend, n) : null);

  return (
    <section aria-label={t("Manbalar")} className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-v2-border px-3.5 py-3 md:px-4 md:py-3.5">
        <span className="flex items-baseline gap-2">
          <h2 className="text-v2-section text-v2-text">
            <span className="hidden md:inline">{t("Manbalar bo'yicha")}</span>
            <span className="md:hidden">{t("Manbalar")}</span>
          </h2>
          <span className="hidden text-v2-small text-v2-text-3 md:inline">{dayRange}</span>
        </span>
        <Legend />
      </div>

      {/* Kompyuter: jadval */}
      <div className="relative hidden max-h-[min(70vh,760px)] overflow-auto md:block">
        <table className="w-full min-w-[860px] border-collapse text-v2-body">
          <thead>
            <tr>
              <th scope="col" className={`${TH} pl-4 text-left`}>
                {t("Manba")}
              </th>
              <th scope="col" className={`${TH} text-left`}>
                {t("O'quvchi / lid")}
              </th>
              <th scope="col" className={`${TH} text-right`}>
                {t("Birinchi dars")}
              </th>
              <th scope="col" className={`${TH} text-right`}>
                {t("Lid → o'quvchi")}
              </th>
              <th scope="col" className={`${TH} text-right`}>
                {t("Xarajat, so'm")}
              </th>
              <th scope="col" className={`${TH} text-right`}>
                {t("Bir lid")}
              </th>
              <th scope="col" className={`${TH} pr-4 text-right font-semibold text-v2-text`}>
                {t("Bir o'quvchi")}
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }, (_, i) => (
                <tr key={i} className="border-b border-v2-border" aria-hidden>
                  {Array.from({ length: 7 }, (__, j) => (
                    <td key={j} className="h-[58px] px-3 first:pl-4 last:pr-4">
                      <span className={`inline-block h-3 rounded bg-v2-skeleton ${j === 1 ? "w-40" : j === 0 ? "w-24" : "w-12"}`} />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-v2-small text-v2-text-2">
                  {t("Bu davrda lid ham, reklama chiqimi ham yo'q")}
                </td>
              </tr>
            ) : (
              rows.map((r) => {
                const pl = unit(r, r.leads);
                const ps = unit(r, r.students);
                return (
                  <tr key={r.name || "-"} className="border-b border-v2-border">
                    <td className={`h-[58px] whitespace-nowrap px-3 pl-4 font-semibold ${r.name ? "text-v2-text" : "text-v2-text-2"}`}>{nameOf(r)}</td>
                    <td className="w-[34%] px-3">
                      <span className="flex items-center gap-2.5">
                        <LeadBar row={r} max={max} label={barLabel(r)} />
                        <span className="w-[72px] shrink-0 whitespace-nowrap text-[13px] tabular-nums text-v2-text-2">
                          <b className="font-semibold text-v2-text">{fmtNum(r.students)}</b> / {fmtNum(r.leads)}
                        </span>
                      </span>
                    </td>
                    <td className="px-3 text-right tabular-nums">{fmtNum(r.firstLesson)}</td>
                    <td className="px-3 text-right tabular-nums">{r.leads > 0 ? `${pct(r.students, r.leads)}%` : <span className="text-v2-text-3">—</span>}</td>
                    <td className="whitespace-nowrap px-3 text-right tabular-nums">{spendCell(r)}</td>
                    <td className="whitespace-nowrap px-3 text-right tabular-nums text-v2-text-2">{pl === null ? "—" : fmtNum(pl)}</td>
                    <td className="whitespace-nowrap px-3 pr-4 text-right font-bold tabular-nums">{ps === null ? <span className="font-normal text-v2-text-3">—</span> : fmtNum(ps)}</td>
                  </tr>
                );
              })
            )}
          </tbody>
          {totals && !loading && rows.length > 0 && (
            <tfoot>
              <tr className="bg-v2-surface-2">
                <td className="h-[46px] px-3 pl-4 font-semibold">{t("Jami")}</td>
                <td className="px-3 text-[13px] tabular-nums text-v2-text-2">
                  <b className="text-v2-text">{fmtNum(totals.students)}</b> / {fmtNum(totals.leads)}
                </td>
                <td className="px-3 text-right font-semibold tabular-nums">{fmtNum(totals.firstLesson)}</td>
                <td className="px-3 text-right font-semibold tabular-nums">{totals.leads > 0 ? `${pct(totals.students, totals.leads)}%` : "—"}</td>
                <td className="whitespace-nowrap px-3 text-right font-bold tabular-nums">{fmtNum(totals.spend)}</td>
                <td className="whitespace-nowrap px-3 text-right tabular-nums">{fmtOrDash(perUnit(totals.spend, totals.leads))}</td>
                <td className="whitespace-nowrap px-3 pr-4 text-right font-bold tabular-nums">{fmtOrDash(perUnit(totals.spend, totals.students))}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Telefon: kartochkalar */}
      <ul className="divide-y divide-v2-border md:hidden">
        {loading ? (
          Array.from({ length: 3 }, (_, i) => (
            <li key={i} className="flex flex-col gap-2 px-3.5 py-3" aria-hidden>
              <span className="h-4 w-28 rounded bg-v2-skeleton" />
              <span className="h-3 w-full rounded bg-v2-skeleton" />
            </li>
          ))
        ) : rows.length === 0 ? (
          <li className="px-3.5 py-8 text-center text-v2-small text-v2-text-2">{t("Bu davrda lid ham, reklama chiqimi ham yo'q")}</li>
        ) : (
          rows.map((r) => {
            const ps = unit(r, r.students);
            return (
              <li key={r.name || "-"} className="flex flex-col gap-2 px-3.5 py-3">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={`min-w-0 truncate text-[15px] font-semibold leading-[21px] ${r.name ? "text-v2-text" : "text-v2-text-2"}`}>{nameOf(r)}</span>
                  <span className="shrink-0 whitespace-nowrap text-[13px] tabular-nums text-v2-text-2">
                    <b className="font-semibold text-v2-text">{fmtNum(r.students)}</b> / {fmtNum(r.leads)}
                    {r.leads > 0 && ` · ${pct(r.students, r.leads)}%`}
                  </span>
                </span>
                <LeadBar row={r} max={max} label={barLabel(r)} h="h-3" />
                <span className="text-v2-caption tabular-nums text-v2-text-3">
                  {r.spend > 0 ? (
                    <>
                      <b className="font-semibold text-v2-text">{fmtNum(r.spend)}</b> {t("so'm")}
                      {r.name && (
                        <>
                          {" · "}
                          {t("bir o'quvchi")} <b className="font-semibold text-v2-text">{ps === null ? "—" : fmtNum(ps)}</b>
                        </>
                      )}
                    </>
                  ) : !r.name ? (
                    t("lid manbasi yozilmagan")
                  ) : r.paid ? (
                    t("bu davrda chiqim yo'q")
                  ) : (
                    t("bepul manba")
                  )}
                </span>
              </li>
            );
          })
        )}
      </ul>

      {!loading && summary.length > 0 && (
        <div className="border-t border-v2-border px-3.5 py-3 md:px-4">
          <p className="flex items-start gap-2 text-v2-caption text-v2-text-3">
            <Info className="mt-px size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
            <span>{summary.join(" ")}</span>
          </p>
        </div>
      )}
    </section>
  );
}

function fmtOrDash(v: number | null): string {
  return v === null ? "—" : fmtNum(v);
}

/** Xulosa: pullik manbalarda bir o'quvchi narxi oralig'i, bepul kelganlar, o'quvchisiz xarajat, manbasiz chiqim. */
function summaryLines(rows: AdsSourceRow[], totals: AdsTotals | null, t: Tr, lang: string): string[] {
  const out: string[] = [];
  const named = rows.filter((r) => r.name);
  const costs = named.map((r) => perUnit(r.spend, r.students)).filter((v): v is number => v !== null);
  if (costs.length) {
    const lo = Math.min(...costs);
    const hi = Math.max(...costs);
    const span =
      lo === hi
        ? shortSum(lo, t, lang)
        : lo >= 1000 && hi < 1_000_000
          ? t("{a}–{b} ming", { a: Math.round(lo / 1000), b: Math.round(hi / 1000) })
          : `${shortSum(lo, t, lang)} – ${shortSum(hi, t, lang)}`;
    out.push(t("Pullik manbalarda bir o'quvchi {range} so'mga tushgan.", { range: span }));
  }
  // «Bepul» — faqat manbasiz chiqim bo'lmasa: aks holda o'sha pul shu manbalarniki bo'lishi mumkin.
  const free = named.filter((r) => r.spend === 0 && !r.paid && r.students > 0).map((r) => t(r.name));
  if (free.length && !(totals && totals.unassignedSpend > 0)) out.push(t("{names} orqali kelganlar bepul.", { names: joinNames(free, t) }));
  const wasted = named.filter((r) => r.spend > 0 && r.students === 0).map((r) => t(r.name));
  if (wasted.length) out.push(t("{names}: xarajat bor, lekin hali o'quvchi bo'lmagan.", { names: joinNames(wasted, t) }));
  if (totals && totals.unassignedSpend > 0) {
    out.push(t("{n} so'm chiqimning manbasi ko'rsatilmagan — u «Manba ko'rsatilmagan» qatorida, narxlarga kirmaydi.", { n: fmtNum(totals.unassignedSpend) }));
  }
  return out;
}

/* ───────────────────────── Reklama chiqimlari ───────────────────────── */

function ExpensesSection({
  expenses,
  loading,
  canOpenCash,
  stamp,
  t,
}: {
  expenses: AdsExpense[];
  loading: boolean;
  canOpenCash: boolean;
  stamp: (iso: string, hm?: string) => string;
  t: Tr;
}) {
  const sourceCell = (e: AdsExpense): ReactNode => (e.source ? <span className="font-semibold text-v2-text">{t(e.source)}</span> : <span className="text-v2-text-3">{t("Ko'rsatilmagan")}</span>);
  const noteOf = (e: AdsExpense) => e.note || e.category;
  const empty = t("Bu davrda kassada «Reklama» chiqimi yo'q");

  return (
    <section aria-label={t("Reklama chiqimlari")} className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-v2-border px-3.5 py-3 md:px-4 md:py-3.5">
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <h2 className="text-v2-section text-v2-text">{t("Reklama chiqimlari")}</h2>
          <span className="text-v2-small text-v2-text-3">{t("kassadan · «Reklama» toifasi")}</span>
        </span>
        {canOpenCash && (
          <Link href="/finance-cash" className="inline-flex items-center gap-1 whitespace-nowrap rounded-v2-sm text-v2-small font-semibold text-v2-brand-text hover:underline focus-visible:outline-none focus-visible:shadow-v2-focus">
            {t("Kassalarda ochish")}
            <ArrowUpRight className="size-3.5" strokeWidth={1.75} aria-hidden />
          </Link>
        )}
      </div>

      {/* Kompyuter: jadval */}
      <div className="relative hidden max-h-[min(70vh,720px)] overflow-auto md:block">
        <table className="w-full min-w-[760px] border-collapse text-v2-body">
          <thead>
            <tr>
              <th scope="col" className={`${TH} pl-4 text-left`}>
                {t("Sana")}
              </th>
              <th scope="col" className={`${TH} text-left`}>
                {t("Kassa")}
              </th>
              <th scope="col" className={`${TH} text-left`}>
                {t("Manba")}
              </th>
              <th scope="col" className={`${TH} text-left`}>
                {t("Izoh")}
              </th>
              <th scope="col" className={`${TH} pr-4 text-right`}>
                {t("Summa, so'm")}
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }, (_, i) => (
                <tr key={i} className="border-b border-v2-border" aria-hidden>
                  {Array.from({ length: 5 }, (__, j) => (
                    <td key={j} className={`h-12 px-3 first:pl-4 last:pr-4 ${j === 4 ? "text-right" : ""}`}>
                      <span className={`inline-block h-3 rounded bg-v2-skeleton ${j === 3 ? "w-40" : "w-20"}`} />
                    </td>
                  ))}
                </tr>
              ))
            ) : expenses.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-v2-small text-v2-text-2">
                  {empty}
                </td>
              </tr>
            ) : (
              expenses.map((e) => (
                <tr key={e.id} className="border-b border-v2-border last:border-b-0">
                  <td className="h-12 whitespace-nowrap px-3 pl-4 text-v2-text-2 tabular-nums">{stamp(e.date, e.time || undefined)}</td>
                  <td className="whitespace-nowrap px-3">{e.cashboxName || "—"}</td>
                  <td className="whitespace-nowrap px-3">{sourceCell(e)}</td>
                  <td className={`px-3 ${e.note ? "text-v2-text-2" : "text-v2-text-3"}`}>{noteOf(e)}</td>
                  <td className="whitespace-nowrap px-3 pr-4 text-right font-bold tabular-nums">−{fmtNum(e.amount)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Telefon: kartochkalar */}
      <ul className="divide-y divide-v2-border md:hidden">
        {loading ? (
          Array.from({ length: 3 }, (_, i) => (
            <li key={i} className="flex flex-col gap-2 px-3.5 py-3" aria-hidden>
              <span className="h-4 w-32 rounded bg-v2-skeleton" />
              <span className="h-3 w-48 rounded bg-v2-skeleton" />
            </li>
          ))
        ) : expenses.length === 0 ? (
          <li className="px-3.5 py-8 text-center text-v2-small text-v2-text-2">{empty}</li>
        ) : (
          expenses.map((e) => (
            <li key={e.id} className="flex flex-col gap-0.5 px-3.5 py-3">
              <span className="flex items-baseline justify-between gap-2">
                <span className="min-w-0 truncate">{sourceCell(e)}</span>
                <span className="shrink-0 whitespace-nowrap font-bold tabular-nums text-v2-text">−{fmtNum(e.amount)}</span>
              </span>
              <span className="truncate text-v2-caption tabular-nums text-v2-text-2">
                {stamp(e.date, e.time || undefined)} · {e.cashboxName || "—"}
              </span>
              {noteOf(e) && <span className="text-v2-caption text-v2-text-3">{noteOf(e)}</span>}
            </li>
          ))
        )}
      </ul>

      <div className="border-t border-v2-border bg-v2-surface-2 px-3.5 py-3 md:px-4">
        <p className="flex items-start gap-2 text-v2-caption text-v2-text-3">
          <Info className="mt-px size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
          <span>{t("Kassada chiqim yozishda toifa «Reklama» bo'lsa, manba ham tanlanadi — natija shu sahifaga o'zi tushadi.")}</span>
        </p>
      </div>
    </section>
  );
}
