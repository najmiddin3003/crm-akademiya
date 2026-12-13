"use client";

import { useState, type ReactNode } from "react";
import { Undo2 } from "lucide-react";
import Link from "@/components/ui/Link";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Confirm from "@/components/v2/form/V2Confirm";
import StaffName from "@/components/v2/ui/StaffName";
import TransferReturnDialogV2 from "@/components/v2/finance/TransferReturnDialogV2";
import { invalidateBalances, invalidateTransactions } from "@/lib/cacheKeys";
import { isStudentRefundEntry, type TransactionEntry } from "@/lib/transactionEntries";
import { canReturnTransfer, isReturnedTransfer } from "@/lib/transferReturns";
import { uzStamp } from "@/lib/uzTime";

// YANGI VERSIYA — «Tranzaksiya ma'lumoti» oynasi (12.12.2026, 81-qism). Eski
// components/finance/TransactionDetailDrawer.tsx o'rniga (u o'zgarmadi — eski dizayn
// ishlatadi). Ochiladigan joy: Kassalar jadvalida qatorga bosilganda (o'ngdan).
// Saqlandi: hamma qator va ularning tartibi, /cancel so'rovi (POST, tanasiz), tasdiq
// bosqichi, ruxsat shartlari (canModify / canReturn), ko'chirmani bekor qilish.
// Yangi: faqat ko'rinish (V2Dialog right, V2Confirm, TransferReturnDialogV2).

const TX_TYPE_LABELS: Record<string, string> = { payIn: "Kirim", payOut: "Chiqim", transfer: "Ko'chirish" };
const STATUS_LABELS: Record<string, string> = { "": "Qabul qilingan", waiting: "Kutilmoqda", cancelled: "Bekor qilingan" };

function fmtSignedUZS(n: number): string {
  const sign = n < 0 ? "-" : "";
  return sign + Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " UZS";
}
function fmtEntryDate(e: TransactionEntry): string {
  const [y, m, d] = e.date.split("-");
  return `${d}.${m}.${y} | ${e.time}`;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-v2-border py-2.5 last:border-0">
      <span className="shrink-0 text-v2-small text-v2-text-2">{label}</span>
      <span className="min-w-0 break-words text-right text-v2-small font-medium text-v2-text">{children}</span>
    </div>
  );
}

const linkCls = "text-v2-brand-text hover:underline underline-offset-2";
const dangerBtn =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-v2-md bg-v2-danger px-4 text-v2-body font-semibold text-v2-on-danger transition-[filter] hover:brightness-95 focus-visible:shadow-v2-focus focus-visible:outline-none disabled:opacity-60";

export default function TransactionDetailDialogV2({
  entry,
  cashboxName,
  studentId,
  employeeId,
  onClose,
  onChanged,
}: {
  entry: TransactionEntry;
  cashboxName: string;
  studentId?: number;
  employeeId?: number;
  onClose: () => void;
  /** Bekor qilinganda — yangilangan yozuv qaytariladi. */
  onChanged: (entry: TransactionEntry) => void;
}) {
  const { t, months } = useT();
  const modal = useModalClose(onClose, "drawer");
  const { showSuccess, showError } = useToast();
  const [cancelling, setCancelling] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  // Kassalararo ko'chirmaning pul KELGAN qatori — rahbar uni bekor qilishi mumkin.
  const [returnOpen, setReturnOpen] = useState(false);
  const canReturn = canReturnTransfer(entry);
  const returned = isReturnedTransfer(entry);

  const canModify = (entry.txType === "payIn" || entry.txType === "payOut") && entry.status !== "cancelled";

  async function confirmCancel() {
    if (cancelling) return; // ikki marta bosilsa — ikkinchi so'rov ketmasin
    setCancelling(true);
    try {
      const res = await fetch(`/api/transaction-entries/${entry.id}/cancel`, { method: "POST" });
      const data = await res.json();
      invalidateTransactions(); // yangi tranzaksiya yozildi -> kesh bekor
      invalidateBalances(); // ...va o'quvchi balansi ham o'zgardi
      if (!data.ok) {
        showError(t(data.error || "Bekor qilinmadi"));
        return;
      }
      onChanged(data.entry as TransactionEntry);
      showSuccess(t("Tranzaksiya bekor qilindi"));
      setConfirmOpen(false);
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setCancelling(false);
    }
  }

  const hasFooter = canModify || canReturn;

  return (
    <>
      <V2Dialog
        variant="right"
        title={t("Ma'lumot")}
        onClose={onClose}
        controller={modal}
        width={440}
        zIndex={110}
        saving={cancelling}
        footerStart={canReturn ? (
          <span className="text-v2-caption text-v2-text-2">
            {entry.status === "" ? t("Pul shu kassadan jo'natuvchi kassaga qaytariladi") : t("Pul jo'natuvchi kassada qoladi")}
          </span>
        ) : (
          <span />
        )}
        footer={hasFooter ? () => (
          <>
            {canModify && (
              <button type="button" onClick={() => setConfirmOpen(true)} className={dangerBtn}>
                {t("Tranzaksiyani bekor qilish")}
              </button>
            )}
            {canReturn && (
              <button type="button" onClick={() => setReturnOpen(true)} className={dangerBtn}>
                <Undo2 className="size-4" strokeWidth={2} aria-hidden />
                {t("Ko'chirmani bekor qilish")}
              </button>
            )}
          </>
        ) : undefined}
      >
        <div>
          <Row label={t("Sana")}>{fmtEntryDate(entry)}</Row>
          {/* QAYSI OY UCHUN — to'lov qaysi oyning hisobiga yozilgan (`periodMonth`); maydon
              bo'lmagan eski yozuvda — sananing oyi. Sanadan boshqa oy bo'lsa sariq.
              Faqat kimningdir oyligiga tegadigan yozuvda (kirim, ustozi bor chiqim). */}
          {(entry.txType === "payIn" || (entry.txType === "payOut" && !!entry.teacherName)) && (() => {
            const dateMonth = entry.date.slice(0, 7);
            const pm = /^\d{4}-(0[1-9]|1[0-2])$/.test(entry.periodMonth ?? "") ? entry.periodMonth! : "";
            const key = pm || dateMonth;
            const label = `${months[Number(key.slice(5, 7)) - 1] ?? key} ${key.slice(0, 4)}`;
            return (
              <Row label={t("Qaysi oy uchun")}>
                <span className={pm && pm !== dateMonth ? "text-v2-warning" : ""}>{label}</span>
                {!pm && <span className="block text-v2-caption font-normal text-v2-text-2">{t("to'lov sanasi bo'yicha")}</span>}
              </Row>
            );
          })()}
          <Row label={t("Kim")}>
            {entry.studentName && studentId ? (
              <Link href={`/student-edit/${studentId}?src=list`} className={linkCls}>
                {entry.studentName}
              </Link>
            ) : entry.studentName && employeeId ? (
              <Link href={`/management-xodimlar/${employeeId}`} className={linkCls}>
                {entry.studentName}
              </Link>
            ) : entry.moderator && employeeId ? (
              <Link href={`/management-xodimlar/${employeeId}`} className={linkCls}>
                {entry.moderator}
              </Link>
            ) : (
              entry.studentName || entry.moderator || "—"
            )}
          </Row>
          <Row label={t("Kassa")}>{cashboxName || "—"}</Row>
          {/* Yozuv qaysi o'qituvchining oyligiga qo'shilishi yoki undan ayrilishi; o'quvchiga
              pul qaytarishda — ustozning shu oydagi TUSHUMIDAN ayriladi. */}
          <Row label={isStudentRefundEntry(entry) ? "Ustozi tushumidan ayriladi" : entry.txType === "payIn" ? t("Ustoziga qo'shiladi") : t("Oyligidan ayriladi")}>
            {entry.teacherName ? (
              <span className={entry.txType === "payIn" ? "text-v2-success" : "text-v2-danger"}>
                {entry.txType === "payIn" ? "+" : "−"} <StaffName name={entry.teacherName} />
              </span>
            ) : (
              "—"
            )}
          </Row>
          <Row label={t("Izoh")}>{entry.note || "—"}</Row>
          <Row label={t("Tranzaksiya nomi")}>{entry.txName || "—"}</Row>
          <Row label={t("To'lov turi")}>{entry.paymentType || "—"}</Row>
          <Row label={t("Tranzaksiya turi")}>{TX_TYPE_LABELS[entry.txType] || entry.txType}</Row>
          <Row label={t("Holati")}>{STATUS_LABELS[entry.status] || entry.status}</Row>
          {/* Rahbar bekor qilgan ko'chirma — kim, qachon, nega. */}
          {returned && (
            <>
              <Row label={t("Bekor qildi")}>
                {entry.returnedBy || "—"}
                {entry.returnedAt && <span className="block text-v2-caption font-normal text-v2-text-2">{uzStamp(new Date(entry.returnedAt))}</span>}
                {entry.returnedAfterConfirm && <span className="block text-v2-caption font-normal text-v2-warning">{t("Qabul qilingandan keyin bekor qilindi")}</span>}
              </Row>
              <Row label={t("Bekor qilish sababi")}>
                <span className="whitespace-pre-wrap break-words">{entry.returnComment || t("Sabab yozilmagan")}</span>
              </Row>
            </>
          )}
          <Row label={t("Miqdori")}>
            <span className={`tabular-nums ${entry.amount >= 0 ? "text-v2-success" : "text-v2-danger"}`}>{fmtSignedUZS(entry.amount)}</span>
          </Row>
        </div>
      </V2Dialog>
      {returnOpen && (
        <TransferReturnDialogV2
          entry={entry}
          onClose={() => setReturnOpen(false)}
          onDone={(updated) => {
            invalidateTransactions();
            invalidateBalances();
            // Eski server javobida yangilangan qator bo'lmasligi mumkin — holatni o'zimiz qo'yamiz.
            onChanged(updated ?? { ...entry, status: "cancelled" });
          }}
        />
      )}
      {confirmOpen && (
        <V2Confirm
          title={t("Tranzaksiyani bekor qilmoqchimisiz?")}
          body={t("Kassa balansi ham teskari o'zgaradi.")}
          confirmLabel={cancelling ? t("Bekor qilinmoqda…") : t("Ha")}
          cancelLabel={t("Yo'q")}
          zIndex={120}
          // Yopish har doim ishlaydi (to'sib qo'yilsa oyna yopilish holatida qotib qoladi); so'rov baribir tugaydi.
          onCancel={() => setConfirmOpen(false)}
          onConfirm={() => void confirmCancel()}
        />
      )}
    </>
  );
}
