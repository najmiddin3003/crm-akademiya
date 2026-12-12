"use client";

import { Printer } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { printLeadReceipt, type LeadReceipt } from "@/components/leads/LeadReceipt";
import { CENTER_SHORT, CENTER_SLOGAN } from "@/lib/center";

// YANGI VERSIYA — «LID CHEKI» ko'rib chiqish oynasi: components/leads/LeadReceipt.tsx
// dagi LeadReceiptModal o'rniga (eski fayl o'zgarmagan — v1 ishlatadi), 12.12.2026,
// 71-qism. Bosma kodi (`printLeadReceipt`) va `LeadReceipt` turi o'sha fayldan olinadi.

export default function LeadReceiptDialogV2({ receipt, onClose }: { receipt: LeadReceipt; onClose: () => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const print = () => {
    printLeadReceipt(receipt);
    modal.close();
  };

  return (
    <V2Dialog
      title={t("Chek — ko'rib chiqish")}
      onClose={onClose}
      controller={modal}
      width={400}
      onSubmit={print}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} h-10 justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={print} className={`${primaryBtn} h-10 justify-center`}>
            <Printer className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Chop etish")}
          </button>
        </>
      )}
    >
      <div className="rounded-v2-lg border border-v2-border bg-v2-surface-2 p-4">
        <div className="rounded-v2-md bg-v2-surface px-4 py-3 shadow-v2-sm">
          <div className="text-center text-v2-small font-bold tracking-[0.15em] text-v2-text">{`${CENTER_SHORT} CRM`}</div>
          <div className="mt-1 text-center text-v2-body font-bold text-v2-text">{t(receipt.heading)}</div>
          <div className="my-3 border-t border-dashed border-v2-border-strong" />
          <div className="max-h-72 overflow-y-auto">
            {receipt.rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-1 text-v2-small">
                <span className="text-v2-text-2">{k}</span>
                <span className="break-words text-right font-medium tabular-nums text-v2-text">{v}</span>
              </div>
            ))}
          </div>
          <div className="my-3 border-t border-dashed border-v2-border-strong" />
          <div className="text-center text-v2-caption italic text-v2-text-2">{t(CENTER_SLOGAN)}</div>
        </div>
      </div>
    </V2Dialog>
  );
}
