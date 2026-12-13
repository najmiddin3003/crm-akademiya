"use client";

import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import type { TransactionEntry } from "@/lib/transactionEntries";
import { toUz } from "@/lib/uzTime";

// YANGI VERSIYA — «Tahrirlar tarixi» oynasi (12.12.2026, 81-qism). Eski
// components/finance/EditHistoryModal.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: Kassalar jadvalidagi «Tahrirlangan» belgisi.
// Saqlandi: sana (Toshkent vaqti), eski → yangi summa, sabab. Yangi: faqat ko'rinish.

function fmtNum(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

export default function EditHistoryDialogV2({ entry, onClose }: { entry: TransactionEntry; onClose: () => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const items = Array.isArray(entry.editHistory) ? entry.editHistory : [];
  function fmtAt(iso: string): string {
    const raw = new Date(iso);
    if (Number.isNaN(raw.getTime())) return iso;
    // Har doim O'zbekiston vaqti — brauzer boshqa zonada bo'lsa ham.
    const d = toUz(raw);
    const p = (n: number) => String(n).padStart(2, "0");
    return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }
  return (
    <V2Dialog
      title={t("Tahrirlar tarixi")}
      onClose={onClose}
      controller={modal}
      width={460}
      zIndex={140}
      footerStart={<span />}
      footer={(api) => (
        <button type="button" onClick={api.requestClose} className={`${secondaryBtn} h-10 justify-center`}>
          {t("Yopish")}
        </button>
      )}
    >
      <div className="max-h-[60vh] space-y-3 overflow-y-auto">
        {items.length === 0 && <div className="py-6 text-center text-v2-small text-v2-text-2">{t("Hozircha tahrir kiritilmagan.")}</div>}
        {items.map((h, i) => (
          <div key={i} className="rounded-v2-md border border-v2-border bg-v2-surface-2 px-3 py-2.5">
            <div className="flex items-center justify-between gap-3 text-v2-caption text-v2-text-2">
              <span>{fmtAt(h.at)}</span>
              <span className="tabular-nums">
                {fmtNum(Math.abs(h.from))} → <span className="font-medium text-v2-text">{fmtNum(Math.abs(h.to))}</span> {t("so'm")}
              </span>
            </div>
            <div className="mt-1 whitespace-pre-wrap break-words text-v2-small text-v2-text">{h.reason || "—"}</div>
          </div>
        ))}
      </div>
    </V2Dialog>
  );
}
