"use client";

import { useEffect, useRef } from "react";
import { Delete } from "lucide-react";
import { useT } from "@/components/shared/Language";

// ILOVA QULFI (PIN) — raqam paneli va 4 nuqta (37-qism, rasm «Ilova qulfi (PIN) · Telefon»). Qulf ekrani
// (PinLockV2) va Mening hisobim → «PIN o'rnatish» oynasi (PinSetupDialog) shuni ishlatadi. Telefonda — ekrandagi
// tugmalar, kompyuterda klaviatura raqamlari ham ishlaydi (`usePinKeys`).

export const PIN_LEN = 4;

const KEYS: [string, string][] = [
  ["1", ""],
  ["2", "ABC"],
  ["3", "DEF"],
  ["4", "GHI"],
  ["5", "JKL"],
  ["6", "MNO"],
  ["7", "PQRS"],
  ["8", "TUV"],
  ["9", "WXYZ"],
];

/** Kiritilgan raqamlar soni — to'la nuqtalar; xato — qizil. */
export function PinDots({ count, error = false, className = "" }: { count: number; error?: boolean; className?: string }) {
  const { t } = useT();
  return (
    <span role="img" aria-label={t("{n} ta raqam kiritildi", { n: count })} className={`flex gap-[18px] ${className}`}>
      {Array.from({ length: PIN_LEN }, (_, i) => (
        <span
          key={i}
          className={`size-3.5 rounded-full transition-colors ${error ? "bg-v2-danger" : i < count ? "bg-v2-text" : "border-2 border-v2-border-strong"}`}
        />
      ))}
    </span>
  );
}

/** 3×4 panel: 1–9 (harflar bilan), bo'sh katak, 0, o'chirish. `compact` — oyna ichida (kichikroq tugmalar). */
export function PinPad({ onDigit, onBack, disabled = false, compact = false }: { onDigit: (d: string) => void; onBack: () => void; disabled?: boolean; compact?: boolean }) {
  const { t } = useT();
  const btn = `${compact ? "h-14" : "h-16"} flex flex-col items-center justify-center rounded-full select-none transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus disabled:opacity-60`;
  const digit = (k: string, sub: string) => (
    <button key={k} type="button" disabled={disabled} onClick={() => onDigit(k)} className={`${btn} ${compact ? "bg-v2-surface-2" : "bg-v2-surface"} text-v2-text hover:bg-v2-hover active:bg-v2-border`}>
      <span className={`${compact ? "text-[22px] leading-[26px]" : "text-[26px] leading-[30px]"} font-medium tabular-nums`}>{k}</span>
      {sub && <span className="text-[10px] leading-3 tracking-[.12em] text-v2-text-3">{sub}</span>}
    </button>
  );
  return (
    <div className={`grid w-full grid-cols-3 ${compact ? "gap-x-4 gap-y-2.5" : "gap-x-[22px] gap-y-3.5"}`}>
      {KEYS.map(([k, sub]) => digit(k, sub))}
      <span aria-hidden />
      {digit("0", "")}
      <button type="button" disabled={disabled} onClick={onBack} aria-label={t("O'chirish")} title={t("O'chirish")} className={`${btn} text-v2-text-2 hover:bg-v2-hover active:bg-v2-border`}>
        <Delete className="size-[26px]" strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}

/**
 * Kompyuter klaviaturasi: 0–9 (yuqori qator va Numpad), Backspace. `active` false — tinglamaydi (masalan parol
 * maydoni ochiq paytda). Maydonga yozilayotgan bo'lsa (input/textarea) — aralashmaydi.
 */
export function usePinKeys(active: boolean, onDigit: (d: string) => void, onBack: () => void) {
  const ref = useRef({ onDigit, onBack });
  useEffect(() => {
    ref.current = { onDigit, onBack };
  });
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        ref.current.onDigit(e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        ref.current.onBack();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active]);
}

/** Xato kiritilganda nuqtalarni silkitadi (harakat kamaytirilgan bo'lsa — yo'q) va telefonni qisqa titratadi. */
export function shake(el: HTMLElement | null) {
  try {
    navigator.vibrate?.(120);
  } catch {}
  if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
  el.animate?.(
    [{ transform: "translateX(0)" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }],
    { duration: 320, easing: "ease-out" },
  );
}
