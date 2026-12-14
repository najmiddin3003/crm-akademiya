"use client";

import type { ComponentType, ReactNode } from "react";
import { Archive, RefreshCw } from "lucide-react";
import Link from "@/components/ui/Link";
import { useLang, useT } from "@/components/shared/Language";
import { usePersonHref } from "@/components/shared/PersonDirectory";
import { Badge } from "@/components/v2/students/lists/listKit";
import { dayMonthLabel } from "@/components/v2/ui/V2DateRange";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import { ROW_TINT } from "@/components/v2/ui/table";

// YANGI VERSIYA — XODIM PROFILI «BATAFSIL» TABLARINING UMUMIY BO'LAKLARI (92-qism):
// jadval qolipi (Tranzaksiyalar sahifasidagi TH/TD bilan bir xil), bo'sh/xato holati, ism havolasi,
// yozuv holati belgisi va sana. Tablarning o'zi — ./EmployeeTxTableV2.tsx, ./EmployeeHistoryTabsV2.tsx.

/**
 * Profil so'rov funksiyasi: manzil → JSON (xato bo'lsa null; hech qachon reject qilmaydi).
 * Saytda — oddiy fetch (`siteGetJson`); Telegram «Profilim»da (107-qism) — /api/xodim/data orqali.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ProfileGetJson = (url: string) => Promise<any>;

export const siteGetJson: ProfileGetJson = (url) =>
  fetch(url)
    .then((r) => r.json())
    .catch(() => null);

export const TH = "sticky top-0 z-10 whitespace-nowrap bg-v2-surface-2 px-2.5 py-2.5 text-left text-v2-small font-medium text-v2-text-2 shadow-[inset_0_-1px_0_var(--v2-border)]";
export const TD = "px-2.5 py-2.5 align-middle";
export const ROW = `border-b border-v2-border last:border-b-0 ${ROW_TINT.hover}`;

export interface HeadCell {
  label: string;
  right?: boolean;
  title?: string;
}

/** Ustunlar sarlavhasi + qatorlar; keng jadval o'z qutisida gorizontal suriladi. */
export function DetailTable({ head, minWidth, children }: { head: HeadCell[]; minWidth: number; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-v2-lg border border-v2-border">
      <div className="max-h-[560px] overflow-auto">
        <table className="w-full border-collapse text-v2-body" style={{ minWidth }}>
          <thead>
            <tr>
              {head.map((h, i) => (
                <th
                  key={h.label || i}
                  title={h.title}
                  className={`${TH} ${i === 0 ? "w-12 pl-4" : ""} ${i === head.length - 1 ? "pr-4" : ""} ${h.right ? "text-right" : ""} ${h.title ? "cursor-help" : ""}`}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}

/** Jadval tepasidagi qator: chapda izoh, o'ngda «Umumiy soni: N». */
export function DetailHead({ caption, count }: { caption?: ReactNode; count?: number | null }) {
  const { t } = useT();
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
      <p className="min-w-0 flex-1 text-v2-small text-v2-text-2">{caption}</p>
      {count !== undefined && (
        <span className="shrink-0 text-v2-small text-v2-text-2">
          {t("Umumiy soni:")} <b className="font-semibold tabular-nums text-v2-text">{count === null ? "—" : count}</b>
        </span>
      )}
    </div>
  );
}

/** Bo'sh holat (yoki xato — `onRetry` bilan). */
export function EmptyBox({
  title,
  hint,
  icon: Icon = Archive,
  onRetry,
}: {
  title: string;
  hint?: ReactNode;
  icon?: ComponentType<{ className?: string; strokeWidth?: number }>;
  onRetry?: () => void;
}) {
  const { t } = useT();
  return (
    <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-10 text-center">
      <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="text-v2-section text-v2-text">{title}</div>
      {hint && <p className="max-w-md text-v2-small text-v2-text-2">{hint}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className={`${secondaryBtn} mt-2`}>
          <RefreshCw className="size-4" strokeWidth={1.75} aria-hidden />
          {t("Qayta urinish")}
        </button>
      )}
    </div>
  );
}

/** Yuklanayotgan jadval o'rni. */
export function DetailSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="flex flex-col gap-2" aria-busy>
      <div className="h-3 w-64 rounded bg-v2-skeleton" />
      <div className="overflow-hidden rounded-v2-lg border border-v2-border">
        <div className="h-10 bg-v2-surface-2" />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex h-12 items-center gap-4 border-t border-v2-border px-4">
            <div className="h-3 w-6 rounded bg-v2-skeleton" />
            <div className="h-3 w-28 rounded bg-v2-skeleton" />
            <div className="h-3 w-40 rounded bg-v2-skeleton" />
            <div className="ml-auto h-3 w-20 rounded bg-v2-skeleton" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Ism — profilga havola (katalogda topilsa), aks holda oddiy matn; bo'sh — «—». */
export function PersonCell({ name, kind, strong = false }: { name: string | null | undefined; kind?: "staff" | "student"; strong?: boolean }) {
  const text = (name || "").trim();
  const href = usePersonHref(text, kind);
  if (!text) return <span className="text-v2-text-3">—</span>;
  const cls = `block truncate ${strong ? "font-semibold text-v2-text" : "text-v2-text"}`;
  if (!href) return <span className={cls} title={text}>{text}</span>;
  return (
    <Link href={href} title={text} className={`${cls} underline-offset-2 hover:text-v2-brand-text hover:underline`}>
      {text}
    </Link>
  );
}

/** Kassa yozuvining holati: bo'sh — tasdiqlangan, `waiting`, `cancelled` (eski profil bilan bir xil). */
export function TxStatusBadge({ status }: { status: string | null | undefined }) {
  const { t } = useT();
  if (!status) return <Badge tone="success">{t("Tasdiqlangan")}</Badge>;
  if (status === "waiting") return <Badge tone="warning">{t("Kutilmoqda")}</Badge>;
  if (status === "cancelled") return <Badge tone="danger">{t("Bekor qilingan")}</Badge>;
  return <span className="text-v2-text-2">{status}</span>;
}

/** "2026-10-12" (+ "14:05") → «12-oktyabr | 14:05» (boshqa yil bo'lsa yili ham); o'qib bo'lmasa o'zi. */
export function EntryDate({ date, time }: { date: string | null | undefined; time?: string | null }) {
  const [lang] = useLang();
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date || "");
  const label = m ? dayMonthLabel(new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])), lang) : date || "—";
  return (
    <>
      {label}
      {time ? (
        <>
          {" "}
          <span className="text-v2-text-3">|</span> {time}
        </>
      ) : null}
    </>
  );
}
