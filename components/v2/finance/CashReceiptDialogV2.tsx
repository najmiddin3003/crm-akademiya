"use client";

import { useEffect, useState } from "react";
import { Printer } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { fmtEntryDate, loadSplitLegs } from "@/components/finance/cashReceipt";
import { useReceiptContext } from "@/components/finance/receiptContext";
import { CENTER_LOGO } from "@/lib/center";
import type { TransactionEntry } from "@/lib/transactionEntries";

// YANGI VERSIYA — «Kassa cheki» ko'rib chiqish oynasi (12.12.2026, 81-qism). Eski
// components/finance/cashReceipt.tsx dagi ReceiptPreviewModal o'rniga (u o'zgarmadi — eski
// dizayn ishlatadi). Ochiladigan joy: Kassalar (CashboxesV2) va ReceiptHost.
// Saqlandi: qatorlar, bo'laklar (aralash to'lov), Jami, chegirma, logotip/manzil/shior,
// onPrint(legs) — bosma eski printReceipt orqali (chaqiruvchida). Yangi: faqat ko'rinish.

function fmtNum(n: number): string {
  return Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
function fmtSom(n: number): string {
  return fmtNum(n) + " so'm";
}

// Quyidagi ikki funksiya cashReceipt.tsx dan AYNAN ko'chirildi (u yerda eksport qilinmagan).
const UZ_MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];
function monthWord(pm: string | undefined): string {
  const m = /^(\d{4})-(\d{2})$/.exec(pm ?? "");
  return m ? `${UZ_MONTHS[Number(m[2]) - 1] ?? m[2]} ${m[1]}` : "";
}
function receiptParts(e: TransactionEntry, legs: TransactionEntry[]) {
  const parts = legs.length > 1 && legs.some((x) => x.id === e.id) ? legs : [e];
  const discountSom = parts.reduce((s, x) => s + (x.discountSom ?? 0), 0);
  const discountPercent = parts.find((x) => x.discountPercent)?.discountPercent;
  const types = [...new Set(parts.map((x) => x.paymentType))];
  const monthsDiffer = new Set(parts.map((x) => x.periodMonth ?? "")).size > 1;
  const legLabel = (x: TransactionEntry) =>
    types.length === 1
      ? monthWord(x.periodMonth) || x.paymentType
      : monthsDiffer && monthWord(x.periodMonth)
        ? `${x.paymentType} · ${monthWord(x.periodMonth)}`
        : x.paymentType;
  return {
    number: parts.map((x) => x.id).join(", "),
    methodRows: (parts.length > 1
      ? [["To'lov turi", types.join(" + ")], ...parts.map((x) => [`— ${legLabel(x)}`, fmtSom(Math.abs(x.amount))])]
      : [["To'lov turi", e.paymentType]]) as [string, string][],
    discountSom,
    discountPercent,
    total: parts.reduce((s, x) => s + Math.abs(x.amount), 0),
  };
}

export default function CashReceiptDialogV2({
  entry,
  cashboxName,
  onClose,
  onPrint,
}: {
  entry: TransactionEntry;
  cashboxName: string;
  onClose: () => void;
  /** «Chop etish» — aralash to'lovda bo'laklar bilan (bosma chek ham ularni ko'rsatsin). */
  onPrint: (legs: TransactionEntry[]) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const ctx = useReceiptContext();
  const logo = ctx.receipt.showLogo && CENTER_LOGO ? CENTER_LOGO : null;
  // Aralash to'lov — bo'laklar so'raladi (kelguncha yozuvning o'zi ko'rinadi).
  const [legs, setLegs] = useState<TransactionEntry[]>([entry]);
  useEffect(() => {
    if (!entry.splitId) return;
    let alive = true;
    loadSplitLegs(entry).then((l) => {
      if (alive) setLegs(l);
    });
    return () => {
      alive = false;
    };
  }, [entry]);
  const p = receiptParts(entry, legs);
  const title =
    entry.txType === "payIn" ? t("KIRIM CHEKI") : entry.txType === "payOut" ? t("CHIQIM CHEKI") : t("KO'CHIRISH CHEKI");
  const rows: [string, string][] = [
    ["Sana", fmtEntryDate(entry)],
    ["O'quvchi", entry.studentName || entry.moderator || "—"],
    ["Kassa", cashboxName || "—"],
    ["Tranzaksiya", entry.txName || "—"],
    ...p.methodRows,
  ];
  if (entry.teacherName) rows.push(["Ustoz", entry.teacherName]);
  if (entry.note) rows.push(["Izoh", entry.note]);
  // Tanga evaziga chegirma — bosma chek bilan bir xil qator.
  if (p.discountSom) rows.push([t("Chegirma (tanga)"), `${t(fmtSom(p.discountSom))}${p.discountPercent ? ` · ${p.discountPercent}%` : ""}`]);
  const addressLines = [ctx.branch?.address, ctx.branch?.phone].filter(Boolean);

  return (
    <V2Dialog
      title={t("Chek — ko'rib chiqish")}
      onClose={onClose}
      controller={modal}
      width={400}
      zIndex={130}
      footerStart={<span />}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} h-10 justify-center`}>
            {t("Yopish")}
          </button>
          <button type="button" onClick={() => onPrint(legs)} className={`${primaryBtn} h-10 justify-center`}>
            <Printer className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Chop etish")}
          </button>
        </>
      )}
    >
      <div className="rounded-v2-lg border border-v2-border bg-v2-surface-2 p-4">
        <div className="rounded-v2-md bg-v2-surface px-4 py-3 shadow-v2-sm">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element -- chek: oddiy rasm, optimizatsiya kerak emas
            <img src={logo} alt="" className="mx-auto mb-1.5 h-9 w-auto max-w-[70%] object-contain brightness-0 [.dark_&]:brightness-100" />
          )}
          <div className="text-center text-v2-small font-bold tracking-wide text-v2-text">{ctx.receipt.title}</div>
          {addressLines.map((l) => (
            <div key={l} className="mt-0.5 text-center text-v2-caption text-v2-text-2">
              {l}
            </div>
          ))}
          <div className="mt-3 text-center text-v2-body font-bold tracking-wide text-v2-text">{title}</div>
          <div className="my-3 border-t border-dashed border-v2-border-strong" />
          <div className="max-h-72 space-y-1 overflow-y-auto text-v2-small">
            <div className="flex justify-between gap-3">
              <span className="text-v2-text-2">{t("Chek №")}</span>
              <span className="font-medium tabular-nums text-v2-text">{p.number}</span>
            </div>
            {rows.map(([k, v], i) => (
              <div key={i} className="flex justify-between gap-3">
                <span className="text-v2-text-2">{k}</span>
                <span className="break-words text-right font-medium text-v2-text">{v}</span>
              </div>
            ))}
          </div>
          <div className="my-3 border-t border-dashed border-v2-border-strong" />
          <div className="flex items-baseline justify-between">
            <span className="text-v2-small italic text-v2-text-2">{t("Jami")}</span>
            <span className="text-v2-section font-bold tabular-nums text-v2-text">{t(fmtSom(p.total))}</span>
          </div>
          {ctx.receipt.footer && (
            <>
              <div className="my-3 border-t border-dashed border-v2-border-strong" />
              <div className="text-center text-v2-caption italic text-v2-text-2">{ctx.receipt.footer}</div>
            </>
          )}
        </div>
      </div>
    </V2Dialog>
  );
}
