"use client";

import type { ComponentType, ReactNode } from "react";
import { ChevronRight, RefreshCw } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import { FAN_BG, FAN_BORDER, FAN_DOT, FAN_TEXT, fanOf } from "@/components/v2/ui/fan";

// O'QUV BO'LIMI (17-qism: yuklama, kurs dasturi, dars jurnali) — sahifalar bo'lishadigan bo'laklar.

type IconType = ComponentType<{ className?: string; strokeWidth?: number }>;

/** Sarlavha: «O'quv bo'limi › Sahifa», nom, izoh, o'ngda amallar. */
export function AcademicHead({ page, title, subtitle, actions }: { page: string; title: string; subtitle: ReactNode; actions?: ReactNode }) {
  const { t } = useT();
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <nav aria-label={t("Yo'l")} className="flex items-center gap-1.5 text-v2-small text-v2-text-3">
          <span className="text-v2-text-2">{t("O'quv bo'limi")}</span>
          <ChevronRight className="size-3.5" strokeWidth={1.75} aria-hidden />
          <span className="text-v2-text">{page}</span>
        </nav>
        <h1 className="mt-1 text-v2-page text-v2-text">{title}</h1>
        <p className="mt-0.5 text-v2-small text-v2-text-2">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export interface KpiItem {
  key: string;
  label: string;
  value: ReactNode;
  unit?: string;
  sub?: ReactNode;
  icon?: IconType;
  tone?: "warning";
}

/** Ko'rsatkichlar qatori — bitta karta, kataklar 1 px chiziq bilan (rasm: 4 katak). */
export function KpiRow({ items, loading }: { items: KpiItem[]; loading?: boolean }) {
  return (
    <section className="grid grid-cols-2 gap-px overflow-hidden rounded-v2-lg border border-v2-border bg-v2-border lg:grid-cols-4">
      {items.map((k) => (
        <div key={k.key} className="flex min-w-0 flex-col gap-1 bg-v2-surface px-4 py-3.5">
          <span className="flex items-center gap-1.5 text-v2-small text-v2-text-2">
            {k.icon && <k.icon className={`size-4 shrink-0 ${k.tone === "warning" ? "text-v2-warning" : "text-v2-text-3"}`} strokeWidth={1.75} />}
            <span className="truncate">{k.label}</span>
          </span>
          {loading ? (
            <span className="my-1 h-6 w-16 rounded bg-v2-skeleton" aria-hidden />
          ) : (
            <span className="whitespace-nowrap text-[24px] font-semibold leading-[30px] tracking-[-0.01em] tabular-nums text-v2-text">
              {k.value}
              {k.unit && <span className="ml-1 text-v2-body font-semibold text-v2-text-2">{k.unit}</span>}
            </span>
          )}
          {k.sub && <span className="truncate text-v2-caption text-v2-text-3">{loading ? " " : k.sub}</span>}
        </div>
      ))}
    </section>
  );
}

export type PillTone = "success" | "warning" | "danger" | "info" | "neutral";
const PILL: Record<PillTone, string> = {
  success: "bg-v2-success-bg text-v2-success",
  warning: "bg-v2-warning-bg text-v2-warning",
  danger: "bg-v2-danger-bg text-v2-danger",
  info: "bg-v2-info-bg text-v2-info",
  neutral: "bg-v2-surface-2 text-v2-text-2",
};

/** Holat belgisi: «✓ O'tildi · 9-okt», «Ustma-ust», «Rejada». */
export function Pill({ tone, icon: Icon, children, title }: { tone: PillTone; icon?: IconType; children: ReactNode; title?: string }) {
  return (
    <span title={title} className={`inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-v2-full pl-[7px] pr-[9px] text-v2-caption font-semibold ${PILL[tone]}`}>
      {Icon && <Icon className="size-3.5 shrink-0" strokeWidth={2} />}
      {children}
    </span>
  );
}

/** Pastki matnli holat (ikonka + rangli yozuv, fonsiz): «✓ rejaga mos», «1 mavzu orqada». */
export function StatusText({ tone, icon: Icon, children }: { tone: PillTone; icon?: IconType; children: ReactNode }) {
  const color = tone === "success" ? "text-v2-success" : tone === "warning" ? "text-v2-warning" : tone === "danger" ? "text-v2-danger" : tone === "info" ? "text-v2-info" : "text-v2-text-3";
  return (
    <span className={`inline-flex items-center gap-1 text-v2-caption font-semibold ${color}`}>
      {Icon && <Icon className="size-3.5 shrink-0" strokeWidth={2} />}
      {children}
    </span>
  );
}

/** Kurs nuqtasi (fan rangi). */
export function FanDot({ course, size = 8 }: { course: string; size?: 8 | 9 }) {
  return <span aria-hidden className={`shrink-0 rounded-[3px] ${FAN_DOT[fanOf(course)]} ${size === 9 ? "size-[9px]" : "size-2"}`} />;
}

/** Fan rangli kichik chip («Ingliz tili · 205»). */
export function CourseChip({ course, children, title }: { course: string; children: ReactNode; title?: string }) {
  const f = fanOf(course);
  return (
    <span title={title} className={`inline-flex h-6 items-center whitespace-nowrap rounded-[6px] border px-2 text-v2-caption font-semibold ${FAN_BG[f]} ${FAN_BORDER[f]} ${FAN_TEXT[f]}`}>
      {children}
    </span>
  );
}

/** Dastur raqami — fan rangli kvadrat («2»). */
export function TopicNo({ course, no, size = 22 }: { course: string; no: number | null; size?: 22 | 26 }) {
  const f = fanOf(course);
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-[6px] border font-bold tabular-nums ${FAN_BG[f]} ${FAN_BORDER[f]} ${FAN_TEXT[f]} ${size === 26 ? "size-[26px] text-[13px]" : "size-[22px] text-[12px]"}`}
    >
      {no ?? "·"}
    </span>
  );
}

/** Progress chizig'i (rasm: «2 / 36 mavzu»). */
export function Meter({ value, max, label, thin }: { value: number; max: number; label: string; thin?: boolean }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 1000) / 10) : 0;
  return (
    <span role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={label} className={`block overflow-hidden rounded-[3px] bg-v2-brand-bg ${thin ? "h-[5px]" : "h-1.5"}`}>
      <span className="block h-full rounded-[3px] bg-v2-brand" style={{ width: `${pct}%` }} />
    </span>
  );
}

export function Initials({ name, size = 32 }: { name: string; size?: 28 | 32 }) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const ini = parts.slice(0, 2).map((p) => p.charAt(0).toUpperCase()).join("") || "?";
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-v2-full border border-v2-border bg-v2-surface-2 font-bold text-v2-text-2 ${size === 28 ? "size-7 text-[10px]" : "size-8 text-[11px]"}`}
    >
      {ini}
    </span>
  );
}

/** Xodim ismi — id bo'lsa profiliga havola. */
export function StaffLink({ id, name, className = "" }: { id: number | null; name: string; className?: string }) {
  if (id === null) return <span className={className}>{name}</span>;
  return (
    <Link href={`/management-xodimlar/${id}`} className={`underline-offset-2 hover:text-v2-brand-text hover:underline ${className}`}>
      {name}
    </Link>
  );
}

/** Bo'lim kartasi (sarlavha qatori bilan). */
export function Panel({ title, sub, right, children, className = "", label }: { title?: ReactNode; sub?: ReactNode; right?: ReactNode; children: ReactNode; className?: string; label?: string }) {
  return (
    <section aria-label={label} className={`min-w-0 overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface ${className}`}>
      {title !== undefined && (
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-v2-border px-4 py-3.5">
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <h2 className="text-[15px] font-semibold leading-[22px] text-v2-text">{title}</h2>
            {sub && <span className="text-v2-small text-v2-text-3">{sub}</span>}
          </span>
          {right}
        </div>
      )}
      {children}
    </section>
  );
}

export function LoadError({ onRetry, text }: { onRetry: () => void; text?: string }) {
  const { t } = useT();
  return (
    <div className="flex flex-col items-center gap-2 rounded-v2-lg border border-v2-border bg-v2-surface px-6 py-10 text-center">
      <div className="text-v2-section text-v2-text">{text ?? t("Ma'lumotni yuklab bo'lmadi")}</div>
      <button type="button" onClick={onRetry} className={`${secondaryBtn} mt-1`}>
        <RefreshCw className="size-4" strokeWidth={1.75} aria-hidden />
        {t("Qayta urinish")}
      </button>
    </div>
  );
}

export function EmptyNote({ icon: Icon, title, hint, children }: { icon: IconType; title: string; hint?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-10 text-center">
      <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
        <Icon className="size-5" strokeWidth={1.75} />
      </span>
      <div className="text-v2-section text-v2-text">{title}</div>
      {hint && <p className="max-w-md text-v2-small text-v2-text-2">{hint}</p>}
      {children}
    </div>
  );
}

/** Kichik izoh qatori (ikonka + matn), kartalar ostida. */
export function FootNote({ icon: Icon, children }: { icon: IconType; children: ReactNode }) {
  return (
    <span className="flex items-start gap-2 text-v2-caption text-v2-text-3">
      <Icon className="mt-px size-4 shrink-0" strokeWidth={1.75} />
      <span>{children}</span>
    </span>
  );
}

/** Sana qisqa: «9-okt» (inglizchada «Oct 9»). */
export function useShortDate() {
  const { lang, monthsShort } = useT();
  return (iso: string | null | undefined) => {
    if (!iso || iso.length < 10) return "";
    const d = Number(iso.slice(8, 10));
    const m = monthsShort[Number(iso.slice(5, 7)) - 1] ?? "";
    return lang === "en" ? `${m} ${d}` : `${d}-${m.toLowerCase()}`;
  };
}

/** JSON so'rovi: xato bo'lsa `{ ok: false, error }`. */
export async function eduFetch<T>(url: string, init?: { method?: string; body?: unknown }): Promise<(T & { ok: true }) | { ok: false; error: string; status?: number }> {
  try {
    const r = await fetch(url, {
      method: init?.method ?? "GET",
      cache: "no-store",
      headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
    const d = await r.json().catch(() => null);
    if (!d) return { ok: false, error: "Serverdan javob kelmadi", status: r.status };
    if (!r.ok || d.ok === false) return { ok: false, error: String(d.error ?? "Xatolik"), status: r.status };
    return d as T & { ok: true };
  } catch {
    return { ok: false, error: "Serverga ulanib bo'lmadi" };
  }
}
