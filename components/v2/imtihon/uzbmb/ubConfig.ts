"use client";

import { useCallback, useEffect, useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { UbConfig } from "@/lib/uzbmb";

// YANGI VERSIYA — IMTIHON → UZBMB: ball tuzilishi sozlamasi va son formati (120-qism, ubCore.ts dan ajratildi).
// Ma'lumot: /api/imtihon/uzbmb/config. Alohida faylda turishi sababi — «Akademik sozlamalar» (ExamSubjectsV2)
// faqat shu ikkisini oladi; ubCore.ts ni import qilsa, ruxsatlar generatori unga testlar va guruh
// o'quvchilari route'larini ham bog'lab qo'yardi.

/** Maksimal ball / koeffitsiyent: butun bo'lsa kasrsiz («189», «93»), aks holda «3,1». */
export function fmtNum(v: number, lang: Lang): string {
  const s = Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100);
  return lang === "en" ? s : s.replace(".", ",");
}

export function useUbConfig() {
  const [state, setState] = useState<{ config: UbConfig; canEdit: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let alive = true;
    fetch("/api/imtihon/uzbmb/config")
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d.ok) {
          setState({ config: d.config as UbConfig, canEdit: Boolean(d.canEdit) });
          setError(null);
        } else setError(String(d.error || "Sozlama yuklanmadi"));
      })
      .catch(() => alive && setError("Serverga ulanib bo'lmadi"));
    return () => {
      alive = false;
    };
  }, [version]);
  const reload = useCallback(() => {
    setError(null);
    setVersion((v) => v + 1);
  }, []);
  const setConfig = useCallback((config: UbConfig) => setState((s) => (s ? { ...s, config } : { config, canEdit: false })), []);
  return { config: state?.config ?? null, canEdit: state?.canEdit ?? false, error, reload, setConfig };
}
