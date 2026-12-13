"use client";

import { useEffect, useState } from "react";
import { printReceipt } from "@/components/finance/cashReceipt";
import CashReceiptDialogV2 from "./CashReceiptDialogV2";
import { useToast } from "@/components/ui/Toast";
import type { TransactionEntry } from "@/lib/transactionEntries";

// YANGI VERSIYA: CHEK OYNASI — istalgan sahifadan. Forma saqlangach toastdagi
// «Chekni ko'rish» (rasm «Saqlangandan keyin — burchakda xabar») shu yerga
// hodisa yuboradi: oyna allaqachon yopilgan bo'ladi, chek esa qobiqda
// (components/v2/shell/AppShellV2.tsx) ochiladi. Yozuv `?cashboxId=&id=` bilan
// so'raladi — kassa egaligi tekshiruvi odatdagidek (app/api/transaction-entries).

const EVENT = "v2:open-receipt";

export interface ReceiptRequest {
  entryId: number;
  cashboxId: number;
  cashboxName: string;
  /**
   * O'quvchi sahifasidan (23.10.2026): yozuv O'QUVCHI kesimida so'raladi
   * (`?pupilId=&id=`) — kassa egasi bo'lmagan xodim ham o'quvchining chekini
   * ko'radi (o'quvchi to'lovlari ro'yxati unga baribir ochiq).
   */
  pupilId?: number;
}

export function openReceipt(req: ReceiptRequest): void {
  window.dispatchEvent(new CustomEvent<ReceiptRequest>(EVENT, { detail: req }));
}

export default function ReceiptHost() {
  const { showError } = useToast();
  const [open, setOpen] = useState<{ entry: TransactionEntry; cashboxName: string } | null>(null);

  useEffect(() => {
    function onOpen(e: Event) {
      const req = (e as CustomEvent<ReceiptRequest>).detail;
      if (!req) return;
      const scope = req.pupilId ? `pupilId=${req.pupilId}` : `cashboxId=${req.cashboxId}`;
      fetch(`/api/transaction-entries?${scope}&id=${req.entryId}&limit=1`)
        .then((r) => r.json())
        .then((d) => {
          const entry = d?.ok ? ((d.entries as TransactionEntry[]) ?? [])[0] : undefined;
          if (!entry) {
            showError("Chekni ochib bo'lmadi");
            return;
          }
          setOpen({ entry, cashboxName: req.cashboxName });
        })
        .catch(() => showError("Serverga ulanib bo'lmadi"));
    }
    window.addEventListener(EVENT, onOpen);
    return () => window.removeEventListener(EVENT, onOpen);
  }, [showError]);

  if (!open) return null;
  return (
    <CashReceiptDialogV2
      entry={open.entry}
      cashboxName={open.cashboxName}
      onClose={() => setOpen(null)}
      onPrint={(legs) => {
        const { entry, cashboxName } = open;
        setOpen(null);
        // Modal yopilgach bosma oynasi ochilsin (CashboxesV2 bilan bir xil). `legs` — aralash to'lov bo'laklari.
        setTimeout(() => printReceipt(entry, cashboxName, undefined, legs), 0);
      }}
    />
  );
}
