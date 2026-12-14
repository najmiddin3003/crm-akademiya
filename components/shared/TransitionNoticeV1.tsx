"use client";

import { useState } from "react";
import { CalendarClock, Sparkles, X } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useProfileFmt } from "@/components/v2/students/profile/profileBits";
import { hideDevNoticeForToday, switchUiVersion } from "@/lib/uiVersion";

// ESKI VERSIYADAGI E'LON (138-qism, egasi qarori — SAVOLLAR 881). Yangi versiyaga o'tish sanasi
// (lib/uiDefault.ts) qo'yilgach eski qobiqda navbar ostida chiqadi — aynan eski versiyada ishlayotganlar
// bilishi kerak:
//   • sanagacha — «{kun}dan boshlab hamma yangi versiyada ishlaydi» va «Yangi versiyani ochish»;
//   • sanadan keyin (xodim eskisiga o'zi qaytgan) — «Eski versiya vaqtincha ishlayapti».
// × — kun oxirigacha yopiladi, yangi versiyadagi qator bilan bitta cookie (components/v2/shell/DevNotice.tsx).

export default function TransitionNoticeV1({ from, active }: { from: string; active: boolean }) {
  const { t, lang } = useT();
  const fmt = useProfileFmt();
  const [open, setOpen] = useState(true);
  const [busy, setBusy] = useState(false);
  if (!open) return null;

  const day = lang === "en" ? fmt.dayMonth(from) : `${fmt.dayMonth(from)}dan`;
  const Icon = active ? Sparkles : CalendarClock;

  return (
    <div role="status" className="flex shrink-0 items-center gap-3 border-b border-primary/20 bg-primary/5 px-3 py-1.5 sm:px-4">
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-card text-primary" aria-hidden>
        <Icon className="h-4 w-4" strokeWidth={1.75} />
      </span>
      <p className="min-w-0 flex-1 text-[13px] text-muted-foreground">
        <span className="font-semibold text-foreground">
          {active ? t("Eski versiya vaqtincha ishlayapti") : t("{day} boshlab hamma yangi versiyada ishlaydi", { day })}.
        </span>{" "}
        <span className="hidden xl:inline">
          {active
            ? t("Hamma yangi versiyaga o'tdi, eski versiya tez orada yopiladi.")
            : t("Ma'lumotlar ikkala versiyada bir xil — hozirdan sinab ko'rishingiz mumkin.")}
        </span>
      </p>
      <button
        type="button"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          switchUiVersion("v2");
        }}
        className="inline-flex h-8 shrink-0 items-center rounded-lg px-2.5 text-[13px] font-medium text-primary transition-colors hover:bg-card disabled:opacity-60"
      >
        {active ? t("Yangi versiyaga o'tish") : t("Yangi versiyani ochish")}
      </button>
      <button
        type="button"
        onClick={() => {
          hideDevNoticeForToday();
          setOpen(false);
        }}
        title={t("Bugun boshqa ko'rsatilmasin")}
        aria-label={t("Bugun boshqa ko'rsatilmasin")}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-card hover:text-foreground"
      >
        <X className="h-4 w-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}
