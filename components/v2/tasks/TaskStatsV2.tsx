"use client";

import { useEffect, useState } from "react";
import { BarChart3 } from "lucide-react";
import { api } from "@/components/staff-tasks/api";
import type { StaffFmt } from "@/components/staff-tasks/format";
import type { StaffTaskBranch, StaffTaskStatRow, StaffTaskViewerInfo } from "@/lib/staffTasks";

// YANGI VERSIYA — Topshiriqlar → «Statistika» (12.12.2026, 79-qism). Eski
// components/staff-tasks/StatsView.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: /tasks?tab=stats
// Saqlandi: so'rov (/api/staff-tasks/stats), ustunlar, «o'z vaqtida %» chizig'i (80 / 50 chegara),
// kuchdagi jarima summasi, izoh matni. Yangi: V2 jadval kartasi, yuklanish skeleti.

interface Props {
  viewer: StaffTaskViewerInfo;
  branches: StaffTaskBranch[];
  fmt: StaffFmt;
  reloadKey: number;
}

const th = "sticky top-0 z-10 whitespace-nowrap bg-v2-surface-2 px-3 py-2.5 text-left text-v2-small font-medium text-v2-text-2 shadow-[inset_0_-1px_0_var(--v2-border)]";
const num = "px-3 py-2.5 text-right tabular-nums text-v2-text";

export default function TaskStatsV2({ viewer, branches, fmt, reloadKey }: Props) {
  const { t, money } = fmt;
  const [rows, setRows] = useState<StaffTaskStatRow[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let off = false;
    api<{ rows: StaffTaskStatRow[] }>("/api/staff-tasks/stats").then((r) => {
      if (off) return;
      if (r.ok) {
        setRows(r.rows);
        setError("");
      } else setError(r.error);
    });
    return () => {
      off = true;
    };
  }, [reloadKey]);

  const branchName = (id: number) => branches.find((b) => b.id === id)?.name ?? "";
  // Chiziq rangi: >=80 yashil, >=50 sariq, qolgani qizil (eski sahifadagidek)
  const barColor = (pct: number) => (pct >= 80 ? "bg-v2-success" : pct >= 50 ? "bg-v2-warning" : "bg-v2-danger");

  return (
    <section className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
      <h2 className="px-4 py-3 text-v2-section text-v2-text">{t(viewer.role === "xodim" ? "Mening statistikam" : "Xodimlar bo'yicha statistika")}</h2>
      <div className="overflow-x-auto border-t border-v2-border">
        <table className="w-full min-w-[820px] border-collapse text-v2-body">
          <thead>
            <tr>
              <th className={th}>{t("Xodim")}</th>
              <th className={`${th} text-right`}>{t("Jami")}</th>
              <th className={`${th} text-right`}>{t("Faol")}</th>
              <th className={`${th} text-right`}>{t("O'z vaqtida")}</th>
              <th className={`${th} text-right`}>{t("Kechikib")}</th>
              <th className={`${th} text-right`}>{t("Bajarilmadi")}</th>
              <th className={th}>{t("O'z vaqtida %")}</th>
              <th className={`${th} text-right`}>{t("Jarima (kuchda)")}</th>
            </tr>
          </thead>
          <tbody>
            {rows === null && !error &&
              Array.from({ length: 4 }, (_, i) => (
                <tr key={i} className="border-b border-v2-border" aria-hidden>
                  {Array.from({ length: 8 }, (_, j) => (
                    <td key={j} className="px-3 py-3.5">
                      <div className="h-3 w-16 rounded bg-v2-skeleton" />
                    </td>
                  ))}
                </tr>
              ))}
            {(rows === null ? !!error : rows.length === 0) && (
              <tr>
                <td colSpan={8} className="p-6">
                  <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-8 text-center">
                    <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
                      <BarChart3 className="size-5" strokeWidth={1.75} aria-hidden />
                    </span>
                    <div className="text-v2-section text-v2-text">{rows === null ? t(error) : t("Hali ma'lumot yo'q.")}</div>
                  </div>
                </td>
              </tr>
            )}
            {rows?.map((r) => (
              <tr key={r.employeeId} className="border-b border-v2-border last:border-b-0">
                <td className="px-3 py-2.5">
                  <div className="font-semibold text-v2-text">{r.employeeName}</div>
                  {r.branchId > 0 && <div className="text-v2-caption text-v2-text-3">{branchName(r.branchId)}</div>}
                </td>
                <td className={num}>{r.total}</td>
                <td className={num}>{r.active}</td>
                <td className={num}>{r.onTime}</td>
                <td className={num}>{r.late}</td>
                <td className={num}>{r.failed}</td>
                <td className="px-3 py-2.5">
                  {r.pct === null ? (
                    <span className="text-v2-text-3">—</span>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className="h-1.5 w-24 overflow-hidden rounded-full bg-v2-skeleton" aria-hidden>
                        <span className={`block h-full rounded-full ${barColor(r.pct)}`} style={{ width: `${r.pct}%` }} />
                      </span>
                      <span className="font-semibold tabular-nums text-v2-text">{r.pct}%</span>
                    </div>
                  )}
                </td>
                <td className={`${num} whitespace-nowrap`}>{r.fineTotal ? money(r.fineTotal) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="border-t border-v2-border px-4 py-3 text-v2-caption font-normal text-v2-text-2">
        {t("O'z vaqtida % = o'z vaqtida yakunlangan ÷ (yakunlangan + bajarilmagan). Bekor qilingan topshiriqlar hisobga olinmaydi.")}
      </p>
    </section>
  );
}
