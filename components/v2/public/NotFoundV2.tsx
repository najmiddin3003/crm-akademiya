"use client";

import { SearchX } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { primaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — 404 «Sahifa topilmadi» (118-qism, 14.12.2026). app/not-found.tsx foydalanuvchi yangi
// versiyada bo'lsa (cookie, lib/uiVersionServer.ts → currentUiVersion) shuni, aks holda eskisini
// (components/shared/NotFoundView.tsx) chizadi. Matn va havola eskisi bilan bir xil.
export default function NotFoundV2() {
  const { t } = useT();
  return (
    <div data-ui="v2" className="flex min-h-dvh items-center justify-center bg-v2-bg p-4 font-v2 text-v2-body text-v2-text">
      <section className="w-full max-w-md rounded-v2-lg border border-v2-border bg-v2-surface p-8 text-center shadow-v2-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-v2-surface-2 text-v2-text-2">
          <SearchX className="size-6" strokeWidth={1.75} aria-hidden />
        </span>
        <div className="mt-4 text-v2-number font-semibold tabular-nums text-v2-brand-text">404</div>
        <h1 className="mt-1 text-v2-h3 font-semibold">{t("Sahifa topilmadi")}</h1>
        <p className="mt-1.5 text-v2-body text-v2-text-2">
          {t("Bu manzilda sahifa yo'q yoki u boshqa joyga ko'chirilgan. Havolani tekshiring yoki bosh sahifaga qayting.")}
        </p>
        <Link href="/home" className={`${primaryBtn} mt-6`}>
          {t("Bosh sahifaga")}
        </Link>
      </section>
    </div>
  );
}
