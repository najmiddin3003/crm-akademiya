"use client";

import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Archive, Banknote, CalendarCheck, GraduationCap, RefreshCw, Snowflake, UserMinus, UserPlus, UserRound, Users, UserX, Wallet } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import type { HomeKpi } from "@/lib/homeStats";
import { fmtNum } from "@/components/v2/students/lists/listKit";

// YANGI VERSIYA — BOSH SAHIFA (/home) KO'RSATKICHLARI (57-qism, rasmsiz, 12.12.2026).
//
// Eski versiyadagi 12 ta KPI kartasi (components/groups/GroupSchedulePage.tsx → `showStats`) bilan
// ma'lumot va qoidalar BITTA: GET /api/home-stats (lib/homeStats.ts) — kartalar ro'yxati va tartibi,
// har birining soni o'zi olib boradigan sahifa bilan bir xil hisoblanadi, ruxsat yo'q karta umuman
// kelmaydi, manbasi yo'q son `null` («—», bosilmaydi, sababi sichqoncha ostida).
// Farqi — ko'rinishda: bitta kartochka, kataklar orasida 1 px chiziq (DESIGN.md → Ko'rsatkichlar),
// ikonka rangli doira emas, `text-3` chiziqli ikonka.

/** `HomeKpi.key` → ikonka (eskisidagi sprite id'lari yangi qobiqda yo'q). */
const ICONS: Record<string, LucideIcon> = {
  orders: UserPlus,
  "first-lesson": CalendarCheck,
  new: UserRound,
  active: Users,
  "left-order": UserMinus,
  "left-new": UserX,
  "left-active": UserX,
  debtors: Wallet,
  groups: GraduationCap,
  "first-paid": Banknote,
  frozen: Snowflake,
  archive: Archive,
};

/** Ko'rsatkichlarni so'raydi: `null` — yuklanmoqda, `[]` — xodim hech bir kartani ko'ra olmaydi. */
export function useHomeKpis(): { kpis: HomeKpi[] | null; failed: boolean; retry: () => void } {
  const [kpis, setKpis] = useState<HomeKpi[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/home-stats")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d?.ok) {
          setKpis(d.cards as HomeKpi[]);
          setFailed(false);
        } else setFailed(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [version]);
  return { kpis, failed, retry: () => setVersion((v) => v + 1) };
}

/** Yuklanayotganda — eskisidagi 12 katak o'rnida bo'sh skelet (sahifa sakramasin). */
const SKELETON = 12;

export default function HomeKpisV2({ kpis, failed, retry }: { kpis: HomeKpi[] | null; failed: boolean; retry: () => void }) {
  const { t } = useT();

  if (failed && !kpis) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-v2-lg border border-v2-border bg-v2-surface px-4 py-3 text-v2-small text-v2-text-2 shadow-v2-sm">
        {t("Ko'rsatkichlarni yuklab bo'lmadi")}
        <button type="button" onClick={retry} className="inline-flex h-8 items-center gap-1.5 rounded-v2-md px-2 font-medium text-v2-brand-text hover:bg-v2-surface-2">
          <RefreshCw className="size-3.5" strokeWidth={2} aria-hidden />
          {t("Qayta urinish")}
        </button>
      </div>
    );
  }
  if (kpis && kpis.length === 0) return null;

  // `sm:grid-cols-3` EMAS — globals.css dagi eski `.sm\:grid-cols-3` qatlamli `min-[…]` dan kuchli
  // (PayrollV2.tsx dagi izoh). 12 ta karta: telefonda 2, planshetda 3, kompyuterda 6 ustun.
  return (
    <section
      aria-label={t("Ko'rsatkichlar")}
      className="grid shrink-0 grid-cols-2 gap-px overflow-hidden rounded-v2-lg border border-v2-border bg-v2-border shadow-v2-sm min-[40rem]:grid-cols-3 min-[80rem]:grid-cols-6"
    >
      {kpis === null
        ? Array.from({ length: SKELETON }, (_, i) => (
            <div key={i} className="flex min-w-0 flex-col justify-between gap-1 bg-v2-surface px-4 py-3" aria-hidden>
              <div className="h-4 w-24 rounded bg-v2-skeleton" />
              <div className="mt-2 h-6 w-14 rounded bg-v2-skeleton" />
            </div>
          ))
        : kpis.map((k) => {
            const Icon = ICONS[k.key] ?? Users;
            // Yorliq ikki qatorgacha («Aktiv o'quvchidan ketganlar» 6 ustunda bir qatorga sig'maydi), son —
            // katak pastida: bir qatordagi kataklar bo'yi teng, sonlar bir chiziqda turadi.
            const body = (
              <>
                <span className="flex items-start gap-1.5 text-v2-small leading-[18px] text-v2-text-2">
                  <Icon className="mt-px size-4 shrink-0 text-v2-text-3" strokeWidth={1.75} aria-hidden />
                  <span className="line-clamp-2">{t(k.label)}</span>
                </span>
                <span className={`block text-[20px] font-semibold leading-7 tabular-nums ${k.value === null ? "text-v2-text-3" : "text-v2-text"}`}>
                  {k.value === null ? "—" : fmtNum(k.value)}
                </span>
              </>
            );
            const cell = "flex min-w-0 flex-col justify-between gap-1 bg-v2-surface px-4 py-3";
            // Manbasi yo'q son bosilmaydi: bosilsa son bilan aloqasi yo'q sahifaga tushardi (eskisidagidek).
            return k.value === null ? (
              <div key={k.key} title={t(k.note)} className={`${cell} cursor-help`}>
                {body}
              </div>
            ) : (
              <Link
                key={k.key}
                href={k.href}
                className={`${cell} transition-colors hover:bg-v2-surface-2 focus-visible:relative focus-visible:outline-none focus-visible:shadow-v2-focus`}
              >
                {body}
              </Link>
            );
          })}
    </section>
  );
}
