"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import "@fontsource-variable/onest/wght.css";
import { useT } from "@/components/shared/Language";
import { applyStudentTheme, storedStudentTheme } from "@/components/student-web/v2/studentPrefs";
import StudentGameV2 from "./StudentGameV2";

// TELEGRAM MINI APP QOBIG'I — YANGI KO'RINISH (v2, 113-qism, 13.12.2026). Eski
// components/gamification/student/StudentGameTg.tsx o'rniga: Telegram SDK'ni
// yuklaydi, `initData` ni oladi va sahifani (StudentGameV2) shu sarlavhada
// chizadi. Mantiq eskisi bilan bir xil; qorong'i mavzu — kabinetdagidek
// (qo'lda tanlangan mavzu bo'lsa o'sha, bo'lmasa Telegram colorScheme).

const TG_SDK = "https://telegram.org/js/telegram-web-app.js";

interface TelegramWebApp {
  initData: string;
  colorScheme?: string;
  ready: () => void;
  expand: () => void;
}

function tgApp(): TelegramWebApp | null {
  const w = window as unknown as { Telegram?: { WebApp?: TelegramWebApp } };
  return w.Telegram?.WebApp ?? null;
}

export default function StudentGameTgV2() {
  const { t } = useT();
  const [initData, setInitData] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const start = () => {
      const app = tgApp();
      if (!app || !app.initData) {
        setError(t("Bu sahifa Telegram boti orqali ochiladi"));
        return;
      }
      app.ready();
      app.expand();
      const saved = storedStudentTheme();
      applyStudentTheme(saved ? saved === "dark" : app.colorScheme === "dark");
      setInitData(app.initData);
    };
    if (tgApp()) {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
    const s = document.createElement("script");
    s.src = TG_SDK;
    s.onload = start;
    s.onerror = () => setError(t("Telegram bilan aloqa o'rnatilmadi"));
    document.head.appendChild(s);
  }, [t]);

  if (error) {
    return (
      <div data-ui="v2" className="min-h-dvh bg-v2-bg font-v2 text-v2-body text-v2-text">
        <div className="mx-auto max-w-md p-5">
          <div className="rounded-v2-lg border border-v2-border bg-v2-surface p-5 text-center shadow-v2-sm">
            <p className="text-v2-body font-semibold text-v2-text">{error}</p>
            <p className="mt-2 text-v2-small text-v2-text-3">{t("Botga qayting va «Mening sahifam» tugmasini bosing.")}</p>
          </div>
        </div>
      </div>
    );
  }
  if (!initData) {
    return (
      <div data-ui="v2" className="flex min-h-dvh items-center justify-center bg-v2-bg">
        <Loader2 className="size-6 animate-spin text-v2-text-3" aria-hidden />
      </div>
    );
  }
  return <StudentGameV2 source={{ kind: "tg", initData }} />;
}
