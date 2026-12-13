"use client";

import { useMemo, useState } from "react";
import { useT } from "@/components/shared/Language";
import { useBranch } from "@/components/shared/BranchContext";
import { formatPhoneDisplay } from "@/components/auth/PhoneField";
import V2Pagination from "@/components/v2/ui/V2Pagination";
import { CENTER_NAME, DOC_FOOTER, useReportData, useReportFmt, useToday } from "./reportHooks";
import { fileSafe, fmtNum } from "./reportFormat";
import type { ExportDoc } from "./reportExport";
import { ErrorBanner, KpiStrip, NoteLine } from "./reportUi";
import { ReportTableDash, ReportTableGrid, ReportTableShell, type ReportTableGridCol } from "./reportTableKit";

// YANGI VERSIYA — HISOBOTLAR → «BALANS» (xodimlar) (/reports-balance, 86-qism, 13.12.2026, rasmsiz —
// /reports/<slug> hisobotlari uslubida, 51-qism «O'quv markazga ishlab berilgan» qolipida). Eski sahifa
// (components/reports/BalanceReportPage.tsx — app/(app)/reports-balance/page.tsx dan aynan ko'chdi) o'zgarmagan;
// versiya serverda tanlanadi. Bu hisobot ikkala versiya menyusida ham yashirin (constants/sidebar.js) — faqat
// manzil orqali ochiladi; katalogga ham qo'shilmadi (ko'rinishi o'zgarmasin).
// Saqlangan (eskisidek): o'sha GET /api/reports/balance (filial qamrovi serverda; hamma hisob — serverda:
// Ish haqi = Bonus − Jarima − Avans), ustunlar To'liq ismi · Telefon · Ish haqi · Bonus · Avans · Jarima,
// manfiy ish haqi qizil, «Jami» — barcha qatorlar yig'indisi (faqat ko'rinayotgan sahifa emas), sahifalash.
// Yangi: v2 qobig'i, Excel / PDF, jami ko'rsatkichlar kataklarda (jadval ostidagi «Jami» qatori o'rniga).

interface BalanceRow {
  id: number;
  name: string;
  phone: string;
  salary: number;
  bonus: number;
  advance: number;
  penalty: number;
}

export default function BalansReportV2({ author }: { author: string }) {
  const { t } = useT();
  const f = useReportFmt();
  const today = useToday();
  const { branchId, branches } = useBranch();
  const { data, loading, stale, error, reload } = useReportData<{ ok: boolean; rows: BalanceRow[] }>("/api/reports/balance");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const rows = useMemo(() => data?.rows ?? [], [data]);
  const totals = useMemo(
    () =>
      rows.reduce(
        (acc, r) => ({ salary: acc.salary + r.salary, bonus: acc.bonus + r.bonus, advance: acc.advance + r.advance, penalty: acc.penalty + r.penalty }),
        { salary: 0, bonus: 0, advance: 0, penalty: 0 },
      ),
    [rows],
  );
  const negative = rows.filter((r) => r.salary < 0).length;

  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const cur = Math.min(page, pages);
  const start = (cur - 1) * pageSize;
  const slice = rows.slice(start, start + pageSize);

  const branchName = branches.find((b) => b.id === branchId)?.name ?? t("Barcha filiallar");
  const money = (n: number, strong = false) => <span className={n < 0 ? "font-semibold text-v2-danger" : strong ? "font-semibold text-v2-text" : ""}>{fmtNum(n)}</span>;

  const cols: ReportTableGridCol<BalanceRow>[] = [
    { key: "n", label: t("To'liq ismi"), render: (r) => <span className="font-semibold text-v2-text">{r.name}</span> },
    { key: "p", label: t("Telefon raqam"), render: (r) => (r.phone ? <span className="tabular-nums text-v2-text-2">{formatPhoneDisplay(r.phone) || r.phone}</span> : <ReportTableDash />) },
    { key: "s", label: t("Ish haqi"), align: "right", render: (r) => money(r.salary, true) },
    { key: "b", label: t("Bonus"), align: "right", render: (r) => money(r.bonus) },
    { key: "a", label: t("Avans"), align: "right", render: (r) => money(r.advance) },
    { key: "j", label: t("Jarima"), align: "right", render: (r) => money(r.penalty) },
  ];

  function getDoc(): ExportDoc | null {
    if (!data) return null;
    const title = t("Balans");
    return {
      title: t("{name} hisoboti", { name: title }),
      fileBase: `${fileSafe(title)}-${today}`,
      center: t(CENTER_NAME),
      branchLabel: branchName,
      dateLabel: f.fullDate(today),
      author,
      filters: [t("{d} holatiga", { d: f.fullDate(today) }), branchName].join(" · "),
      kpis: [
        { label: t("Ish haqi"), value: `${fmtNum(totals.salary)} ${t("so'm")}` },
        { label: t("Bonus"), value: `${fmtNum(totals.bonus)} ${t("so'm")}` },
        { label: t("Avans"), value: `${fmtNum(totals.advance)} ${t("so'm")}` },
        { label: t("Jarima"), value: `${fmtNum(totals.penalty)} ${t("so'm")}` },
      ],
      sections: [
        {
          columns: [
            { label: t("To'liq ismi") },
            { label: t("Telefon raqam") },
            { label: t("Ish haqi"), numeric: true },
            { label: t("Bonus"), numeric: true },
            { label: t("Avans"), numeric: true },
            { label: t("Jarima"), numeric: true },
          ],
          rows: rows.map((r) => [r.name, r.phone ? formatPhoneDisplay(r.phone) || r.phone : null, r.salary, r.bonus, r.advance, r.penalty]),
          total: [t("Jami"), null, totals.salary, totals.bonus, totals.advance, totals.penalty],
        },
      ],
      notes: [t("Ish haqi — bonus, jarima va avansdan kelib chiqadigan qoldiq: bonus − jarima − avans.")],
      footer: DOC_FOOTER,
    };
  }

  return (
    <ReportTableShell
      group="staff"
      title={t("Balans")}
      subtitle={`${t("xodimlarning bonus, avans va jarima qoldig'i")} · ${branchName.toLowerCase()}`}
      getDoc={getDoc}
      exportReady={!!data && !stale}
      filters={<span className="text-v2-small text-v2-text-2">{t("{d} holatiga", { d: f.fullDate(today) })}</span>}
    >
      {error && <ErrorBanner message="Hisobot yuklanmadi" onRetry={reload} />}

      <div className={stale ? "opacity-60" : ""}>
        <KpiStrip
          loading={loading}
          cells={[
            {
              key: "s",
              label: t("Ish haqi"),
              value: data ? fmtNum(totals.salary) : null,
              unit: t("so'm"),
              sub: negative > 0 ? t("{n} ta xodimda manfiy", { n: negative }) : t("{n} ta xodim", { n: rows.length }),
              tone: totals.salary < 0 ? "danger" : undefined,
            },
            { key: "b", label: t("Bonus"), value: data ? fmtNum(totals.bonus) : null, unit: t("so'm") },
            { key: "a", label: t("Avans"), value: data ? fmtNum(totals.advance) : null, unit: t("so'm") },
            { key: "j", label: t("Jarima"), value: data ? fmtNum(totals.penalty) : null, unit: t("so'm") },
          ]}
        />
      </div>

      <div className={stale ? "opacity-60" : ""}>
        <ReportTableGrid
          cols={cols}
          rows={slice}
          rowKey={(r) => r.id}
          startIndex={start}
          loading={loading}
          empty={error ? t("Hisobot yuklanmadi") : t("Ma'lumot topilmadi")}
          minWidth={860}
          caption={t("Balans")}
          footer={
            !loading && rows.length > 0 ? (
              <V2Pagination
                totalItems={rows.length}
                page={cur}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={(s) => {
                  setPageSize(s);
                  setPage(1);
                }}
              />
            ) : undefined
          }
        />
      </div>

      <div className="flex flex-col gap-1">
        <NoteLine>{t("Ish haqi — bonus, jarima va avansdan kelib chiqadigan qoldiq: bonus − jarima − avans.")}</NoteLine>
        <NoteLine>{t("Bekor qilingan bonus, jarima va avans hisobga olinmaydi.")}</NoteLine>
      </div>
    </ReportTableShell>
  );
}
