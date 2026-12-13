"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Wallet } from "lucide-react";
import V2Select from "@/components/v2/ui/V2Select";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import { api } from "@/components/staff-tasks/api";
import type { StaffFmt } from "@/components/staff-tasks/format";
import type { StaffFineSummaryRow, StaffTaskFine, StaffTaskViewerInfo } from "@/lib/staffTasks";
import { PriorityBadgeV2, TONE_V2, useTaskV2Fmt } from "./taskBitsV2";

// YANGI VERSIYA — Topshiriqlar → «Jarimalar» (12.12.2026, 79-qism). Eski
// components/staff-tasks/FinesView.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: /tasks?tab=fines
// Saqlandi: so'rov (/api/staff-tasks/fines), oy va holat filtri, jami / ushlanadigan summalar,
// «Oylik moduliga tushadigan qatorlar», direktorga «Bekor qilish» (amal oynasini sahifa ochadi).
// Yangi: V2 kartalar, jadval va chiplar; qator animatsiyasi yo'q.

interface FinesData {
  fines: StaffTaskFine[];
  summary: StaffFineSummaryRow[];
  months: string[];
  limitPercent: number;
  canCancel: boolean;
}

interface Props {
  viewer: StaffTaskViewerInfo;
  nowMs: number;
  fmt: StaffFmt;
  /** Oshirilsa ro'yxat qayta yuklanadi (jarima bekor qilingach). */
  reloadKey: number;
  onOpenTask: (taskId: number) => void;
  onCancelFine: (fine: StaffTaskFine) => void;
}

const th = "sticky top-0 z-10 whitespace-nowrap bg-v2-surface-2 px-3 py-2.5 text-left text-v2-small font-medium text-v2-text-2 shadow-[inset_0_-1px_0_var(--v2-border)]";
const td = "px-3 py-2.5 align-top";

/** Kichik holat belgisi (rangi — topshiriq holatlaridagidek). */
function Pill({ tone, children }: { tone: keyof typeof TONE_V2; children: ReactNode }) {
  return <span className={`inline-flex h-6 items-center whitespace-nowrap rounded-v2-full px-2 text-v2-caption font-medium ${TONE_V2[tone].chip}`}>{children}</span>;
}

function SkeletonRows({ cols }: { cols: number }) {
  return (
    <>
      {Array.from({ length: 4 }, (_, i) => (
        <tr key={i} className="border-b border-v2-border" aria-hidden>
          {Array.from({ length: cols }, (_, j) => (
            <td key={j} className="px-3 py-3.5">
              <div className="h-3 w-20 rounded bg-v2-skeleton" />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

function EmptyRow({ cols, text }: { cols: number; text: string }) {
  return (
    <tr>
      <td colSpan={cols} className="p-6">
        <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-8 text-center">
          <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
            <Wallet className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <div className="text-v2-section text-v2-text">{text}</div>
        </div>
      </td>
    </tr>
  );
}

export default function TaskFinesV2({ viewer, nowMs, fmt, reloadKey, onOpenTask, onCancelFine }: Props) {
  const { t, money, monthLabel } = fmt;
  const vf = useTaskV2Fmt();
  const mgr = viewer.role !== "xodim";
  const [data, setData] = useState<FinesData | null>(null);
  const [error, setError] = useState("");
  const [month, setMonth] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    let off = false;
    api<FinesData>("/api/staff-tasks/fines").then((r) => {
      if (off) return;
      if (r.ok) {
        setData(r);
        setError("");
      } else setError(r.error);
    });
    return () => {
      off = true;
    };
  }, [reloadKey]);

  const rows = useMemo(
    () => (data?.fines ?? []).filter((f) => (!month || f.month === month) && (!status || f.status === status)),
    [data, month, status],
  );
  const summary = useMemo(() => (data?.summary ?? []).filter((s) => !month || s.month === month), [data, month]);
  const inForce = rows.filter((f) => f.status === "kuchda");
  const total = inForce.reduce((s, f) => s + f.amount, 0);
  const held = inForce.reduce((s, f) => s + f.held, 0);
  const scope = month ? monthLabel(month) : t("barcha oylar");

  const dir = !!data?.canCancel;
  const cols = 8 + (mgr ? 1 : 0) + (dir ? 1 : 0);
  const loading = !data && !error;

  const cards = [
    { dot: "bg-v2-text-3", label: t("Jarimalar"), num: t("{n} ta", { n: rows.length }), sub: scope },
    { dot: "bg-v2-danger", label: t("Kuchda, jami"), num: money(total), sub: t("{n} ta jarima", { n: inForce.length }) },
    {
      dot: "bg-v2-warning",
      label: t("Oylikdan ushlanadi"),
      num: money(held),
      sub: held < total ? t("{sum} limitdan oshdi", { sum: money(total - held) }) : t("limit ichida"),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Filtrlar */}
      <div className="flex flex-wrap items-center gap-2">
        <V2Select
          variant="chip"
          label={t("Oy")}
          value={month}
          onChange={setMonth}
          options={(data?.months ?? []).map((m) => ({ value: m, label: monthLabel(m) }))}
          searchable={false}
        />
        <V2Select
          variant="chip"
          label={t("Holat")}
          value={status}
          onChange={setStatus}
          options={[
            { value: "kuchda", label: t("Kuchda") },
            { value: "bekor", label: t("Bekor qilingan") },
          ]}
          searchable={false}
        />
      </div>

      {/* Kartalar */}
      <div className="grid grid-cols-1 gap-px overflow-hidden rounded-v2-lg border border-v2-border bg-v2-border shadow-v2-sm min-[40rem]:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="flex min-w-0 flex-col items-start bg-v2-surface px-4 py-3">
            <span className="flex min-w-0 items-center gap-1.5 text-v2-small font-medium text-v2-text">
              <span className={`size-2 shrink-0 rounded-full ${c.dot}`} aria-hidden />
              <span className="truncate">{c.label}</span>
            </span>
            <span className="mt-1 text-[1.375rem] font-semibold leading-7 tabular-nums text-v2-text">{loading ? "—" : c.num}</span>
            <span className="mt-0.5 w-full truncate text-v2-caption font-normal text-v2-text-2">{loading ? " " : c.sub}</span>
          </div>
        ))}
      </div>

      {/* Jarimalar ro'yxati */}
      <section className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
        <h2 className="px-4 py-3 text-v2-section text-v2-text">{t("Jarimalar ro'yxati")}</h2>
        <div className="overflow-x-auto border-t border-v2-border">
          <table className="w-full min-w-[960px] border-collapse text-v2-body">
            <thead>
              <tr>
                {mgr && <th className={th}>{t("Xodim")}</th>}
                <th className={th}>{t("Topshiriq")}</th>
                <th className={`${th} text-center`}>{t("Muhimlik")}</th>
                <th className={th}>{t("Deadline")}</th>
                <th className={th}>{t("Qayta muddat")}</th>
                <th className={th}>{t("Bajarilmadi")}</th>
                <th className={`${th} text-right`}>{t("Summa")}</th>
                <th className={th}>{t("Oy")}</th>
                <th className={th}>{t("Holat")}</th>
                {dir && (
                  <th className={th}>
                    <span className="sr-only">{t("Amallar")}</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {loading && <SkeletonRows cols={cols} />}
              {!data && error && <EmptyRow cols={cols} text={t(error)} />}
              {data &&
                rows.map((f) => (
                  <tr key={f.id} className="border-b border-v2-border last:border-b-0">
                    {mgr && <td className={`${td} text-v2-text`}>{f.employeeName}</td>}
                    <td className={`${td} max-w-[280px]`}>
                      <button
                        type="button"
                        onClick={() => onOpenTask(f.taskId)}
                        className="text-left font-semibold text-v2-text hover:underline hover:underline-offset-2 focus-visible:shadow-v2-focus focus-visible:outline-none"
                      >
                        {f.taskTitle}
                      </button>
                    </td>
                    <td className={`${td} text-center`}>
                      <PriorityBadgeV2 p={f.priority} />
                    </td>
                    <td className={`${td} whitespace-nowrap text-v2-small tabular-nums text-v2-text`}>{vf.stamp(f.deadline, nowMs)}</td>
                    <td className={`${td} whitespace-nowrap text-v2-small tabular-nums text-v2-text`}>{vf.stamp(f.redeadline, nowMs)}</td>
                    <td className={`${td} whitespace-nowrap text-v2-small tabular-nums text-v2-text`}>{vf.stamp(f.failedAt, nowMs)}</td>
                    <td className={`${td} whitespace-nowrap text-right font-semibold tabular-nums text-v2-text`}>{money(f.amount)}</td>
                    <td className={`${td} whitespace-nowrap text-v2-text`}>
                      {monthLabel(f.month)}
                      {f.closed && <span className="block text-v2-caption text-v2-text-3">{t("oylik chiqarilgan")}</span>}
                    </td>
                    <td className={td}>
                      {f.status === "kuchda" ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Pill tone="bad">{t("Kuchda")}</Pill>
                          {f.held < f.amount && <Pill tone="amber">{t("limitdan oshdi, ushlanadi {sum}", { sum: money(f.held) })}</Pill>}
                        </div>
                      ) : (
                        <>
                          <Pill tone="gray">{t("Bekor qilingan")}</Pill>
                          <span className="mt-1 block text-v2-caption text-v2-text-3">
                            {f.cancelReason} — {f.cancelledBy}, {vf.stamp(f.cancelledAt, nowMs)}
                          </span>
                        </>
                      )}
                    </td>
                    {dir && (
                      <td className={`${td} text-right`}>
                        {f.status === "kuchda" &&
                          (f.closed ? (
                            <span className="text-v2-caption text-v2-text-3">{t("oylik chiqarilgan")}</span>
                          ) : (
                            <button type="button" onClick={() => onCancelFine(f)} className={`${secondaryBtn} h-8 text-v2-danger`}>
                              {t("Bekor qilish")}
                            </button>
                          ))}
                      </td>
                    )}
                  </tr>
                ))}
              {data && rows.length === 0 && <EmptyRow cols={cols} text={t("Jarima yo'q.")} />}
            </tbody>
          </table>
        </div>
      </section>

      {/* Oylik moduliga tushadigan qatorlar */}
      <section className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
        <h2 className="px-4 py-3 text-v2-section text-v2-text">{t("Oylik moduliga tushadigan qatorlar — xodim va oy bo'yicha")}</h2>
        <div className="overflow-x-auto border-t border-v2-border">
          <table className="w-full min-w-[820px] border-collapse text-v2-body">
            <thead>
              <tr>
                <th className={th}>{t("Xodim")}</th>
                <th className={th}>{t("Oy")}</th>
                <th className={`${th} text-right`}>{t("Oklad")}</th>
                <th className={`${th} text-right`}>{t("Limit ({n}%)", { n: data?.limitPercent ?? 0 })}</th>
                <th className={`${th} text-right`}>{t("Jami jarima")}</th>
                <th className={`${th} text-right`}>{t("Ushlanadi")}</th>
                <th className={`${th} text-right`}>{t("Ushlanmaydi")}</th>
                <th className={th}>{t("Oylik")}</th>
              </tr>
            </thead>
            <tbody>
              {summary.length === 0 ? (
                data ? <EmptyRow cols={8} text={t("Kuchdagi jarima yo'q.")} /> : <SkeletonRows cols={8} />
              ) : (
                summary.map((s) => (
                  <tr key={`${s.employeeId}-${s.month}`} className="border-b border-v2-border last:border-b-0">
                    <td className={`${td} font-semibold text-v2-text`}>{s.employeeName}</td>
                    <td className={`${td} whitespace-nowrap text-v2-text`}>{monthLabel(s.month)}</td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums text-v2-text`}>
                      {s.oklad !== null ? money(s.oklad) : <span className="text-v2-text-3">{t("sozlanmagan")}</span>}
                    </td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums text-v2-text`}>
                      {s.limit !== null ? money(s.limit) : <span className="text-v2-text-3">{t("limit yo'q")}</span>}
                    </td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums text-v2-text`}>{money(s.total)}</td>
                    <td className={`${td} whitespace-nowrap text-right font-semibold tabular-nums text-v2-danger`}>{money(s.held)}</td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums`}>
                      {s.held < s.total ? <Pill tone="amber">{money(s.total - s.held)}</Pill> : <span className="text-v2-text-3">—</span>}
                    </td>
                    <td className={`${td} whitespace-nowrap text-v2-text`}>{t(s.closed ? "chiqarilgan" : "ochiq")}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <p className="border-t border-v2-border px-4 py-3 text-v2-caption font-normal text-v2-text-2">
          {t(
            "Ushlanadi — Moliya → Jarima ga yozilgan va Oylik modulida xodimning qolgan oyligidan ayiriladigan summa (limit doirasida, jarimalar vaqt tartibida hisoblanadi). Limitdan oshgan qismi tarixda qoladi, ushlanmaydi. Oklad sozlanmagan xodimda limit qo'llanmaydi.",
          )}
        </p>
      </section>
    </div>
  );
}
