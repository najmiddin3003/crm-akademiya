"use client";

import "@/components/gamification/gamification.css";
import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useT } from "@/components/shared/Language";
import SpaceBackdrop from "@/components/gamification/ranking/SpaceBackdrop";

// YANGI VERSIYA — «PROYEKTOR» (12.12.2026, 76-qism). Eski components/gamification/ranking/RankingPage.tsx
// ichidagi Projector o'rniga (u o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joylar: Reyting
// (RankingV2 — filial bo'yicha) va Reyting · guruh ichida (RankingGroupV2) → «Ekranga chiqarish».
// Saqlandi: to'liq ekran, top-5 (teng tangalilar bir xil o'rinda), Esc yopadi, ochilganda fokus oynada
// (strelka/PageDown bilan aylanadi), jonli kosmos foni, faqat dastlabki uch qatorda 🥇🥈🥉.
// Yangi: v2 shrift va «Yopish» tugmasi (× belgisi + fokus halqasi); kosmos foni doim qorong'i, shuning uchun
// matn rangi oq/amber qoladi (yorug'/qorong'i temaga bog'liq emas).

interface Row {
  pupilId: number;
  name: string;
  points: number;
  rank: number;
}

const MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };

/**
 * Proyektor uchun top-5 — to'liq ekran, Esc yopadi.
 * Ichki o'ram `min-h-full` + `justify-center`: kalta ro'yxat o'rtada, uzuni tepadan
 * boshlanib aylanadi. «Yopish» va yulduzli fon `fixed` — aylantirganda joyida turadi.
 */
export default function ProjectorV2({ title, sub, rows, onClose }: { title: string; sub: string; rows: Row[]; onClose: () => void }) {
  const { t } = useT();
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Ochilganda fokus oynada — klaviatura bilan aylantirish ishlaydi.
  useEffect(() => {
    boxRef.current?.focus();
  }, []);

  const top = rows.filter((r) => r.rank <= 5);

  return createPortal(
    <div
      ref={boxRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={t("Reyting — top-5")}
      data-ui="v2"
      className="fixed inset-0 z-[250] isolate overflow-y-auto overscroll-contain bg-[#050816] font-v2 text-white outline-none"
    >
      {/* -z-10 SHART: `fixed` o'zi qatlam hosil qiladi va z-index'siz matndan KEYIN chiziladi. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <SpaceBackdrop />
      </div>
      <button
        type="button"
        onClick={onClose}
        className="fixed right-3 top-3 z-10 inline-flex h-10 items-center gap-2 rounded-v2-md border border-white/30 bg-[#050816]/60 px-4 text-[15px] font-semibold backdrop-blur transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:right-5 sm:top-5"
      >
        <X className="size-4" strokeWidth={2} aria-hidden />
        {t("Yopish")} <span className="hidden text-white/70 sm:inline">· Esc</span>
      </button>
      <div className="flex min-h-full flex-col items-center justify-center px-4 py-20 sm:px-6 sm:py-16">
        <div className="text-center">
          <div className="text-[clamp(26px,4vw,56px)] font-extrabold tracking-tight">🏆 {title}</div>
          <div className="mt-1 text-[clamp(14px,1.6vw,22px)] text-white/70">{sub}</div>
        </div>
        <ol className="mt-8 w-full max-w-4xl space-y-3">
          {top.map((r, i) => (
            <li key={r.pupilId} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 backdrop-blur sm:gap-5 sm:px-6 sm:py-4">
              <span className="w-10 text-center text-[clamp(26px,3.4vw,48px)] font-extrabold sm:w-14">{MEDAL[i + 1]}</span>
              <span className="min-w-0 flex-1 truncate text-[clamp(20px,3vw,42px)] font-bold">{r.name}</span>
              <span className="text-[clamp(20px,3vw,42px)] font-extrabold tabular-nums text-amber-300">{r.points}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>,
    document.body,
  );
}
