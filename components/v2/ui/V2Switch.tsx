"use client";

import { useReducedMotion } from "@/hooks/useReducedMotion";

// YANGI VERSIYA — umumiy TUGMACHA (switch), 12.12.2026, 73-qism. Eski
// components/employees/EmployeeToggle.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi);
// propslari AYNAN o'sha (checked, onChange, label, disabled, title) — almashtirish bir qatorli.
//
// Tugmacha holati INLINE transform bilan (EmployeeToggle izohi: `translate-x-*` klasslari
// har doim generatsiya bo'lmasligi mumkin). Ranglar — v2 tokenlari (qorong'i rejimda ham).
// `label` berilsa — yonida ko'rinadigan matn; berilmasa — `title` yoki `label` aria-label bo'ladi.

/** Trek 44×24, tugmacha 20×20 — chetlardan 2px. */
const OFF_X = 2;
const ON_X = 22;

export interface V2SwitchProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  /** Yonida ko'rinadigan matn. */
  label?: string;
  /** O'chirilgan tugmacha bosilmaydi va xiralashadi. */
  disabled?: boolean;
  /** Sichqoncha ostidagi izoh; `label` yo'q bo'lsa — ekran o'quvchi uchun nom ham shu. */
  title?: string;
  className?: string;
}

export default function V2Switch({ checked, onChange, label, disabled, title, className = "" }: V2SwitchProps) {
  const reduceMotion = useReducedMotion();
  const dur = reduceMotion ? "0s" : ".2s";
  const btn = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ? undefined : title}
      title={title}
      disabled={disabled}
      onClick={() => !disabled && onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full focus-visible:shadow-v2-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-v2-brand" : "bg-v2-border-strong"
      } ${label ? "" : className}`}
      style={{ transition: `background-color ${dur} ease` }}
    >
      <span
        aria-hidden
        className="absolute left-0 top-0.5 size-5 rounded-full bg-v2-surface shadow-v2-sm"
        style={{ transform: `translateX(${checked ? ON_X : OFF_X}px)`, transition: `transform ${dur} cubic-bezier(.4,0,.2,1)` }}
      />
    </button>
  );
  if (!label) return btn;
  return (
    <label className={`inline-flex items-center gap-2 ${disabled ? "cursor-not-allowed" : "cursor-pointer"} ${className}`}>
      {btn}
      <span className="text-v2-small font-medium text-v2-text">{label}</span>
    </label>
  );
}
