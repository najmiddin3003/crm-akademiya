"use client";

import { useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useModalClose } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import V2DateField from "@/components/v2/form/V2DateField";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, FieldHint, MethodPicker, MoneyField, TextInput, methodDot } from "@/components/v2/form/fields";
import { fmtNum } from "@/components/v2/reports/reportFormat";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { usePaymentMethods } from "@/hooks/usePaymentMethods";
import { invalidateTransactions } from "@/lib/cacheKeys";
import type { Cashbox, CashboxMethodTotals } from "@/lib/cashboxes";
import { useHiddenBalances } from "./hiddenBalances";

// YANGI VERSIYA — kassa kartochkasidagi uchta pul oynasi (12.12.2026, 83-qism):
//   • MethodTransferDialogV2 — to'lov turi qatoridagi «Ko'chirish» (bitta kassa ichida
//     Naqd → Plastik …). Eski components/finance/CashboxTransferDrawer.tsx o'rniga.
//   • CashboxAdjustDialogV2 kind="dividend" | "investment" — ⋯ menyusidagi «Divident» va
//     «Sarmoya». Eski CashboxDividendDrawer.tsx / CashboxInvestmentDrawer.tsx o'rniga.
// Eski fayllar o'zgarmadi (eski dizayn ishlatadi). SO'ROV VA TEKSHIRUVLAR — AYNAN eskisidek:
//   ko'chirish → POST /api/cashboxes/:id/transfer { from, to, amount }
//   divident   → POST /api/cashboxes/:id/adjust { mode:"chiqim", method, amount, category:"Divident", date, note }
//   sarmoya    → POST /api/cashboxes/:id/adjust { mode:"kirim",  method, amount, category:"Sarmoya",  date, note }
// Xatolar toast o'rniga maydon ostida chiqadi (server xatosi — toast, eskisidek); yashirilgan
// kassada (Kassalar → ko'z) qoldiq «••••••» bo'lib turadi.

/** Eski oynalardagi sana — mahalliy kun (toIso). */
function toIso(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function SaveButton({ saving, label, onClick }: { saving: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} disabled={saving} className={`${primaryBtn} justify-center`}>
      {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {label}
    </button>
  );
}

/* ───────────────────────── To'lov turlari orasida ko'chirish ───────────────────────── */

export function MethodTransferDialogV2({
  cashbox,
  initialFrom,
  onClose,
  onSaved,
}: {
  cashbox: Cashbox;
  initialFrom: string;
  onClose: () => void;
  onSaved: (c: Cashbox) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { showSuccess, showError } = useToast();
  const { active: paymentMethods } = usePaymentMethods();
  const hidden = useHiddenBalances().isHidden(cashbox.id);
  const from = initialFrom || "";
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const available = from ? (cashbox.methodTotals[from as keyof CashboxMethodTotals] ?? 0) : null;
  const fromName = paymentMethods.find((m) => m.key === from)?.name ?? from;
  const amountNum = Number(amount);
  const errTo = !to ? t("To'lov turlarini tanlang") : to === from ? t("Bir xil to'lov turini tanlab bo'lmaydi") : "";
  const errAmount = !amountNum || amountNum <= 0 ? t("Qiymatni to'g'ri kiriting") : available != null && amountNum > available ? t("Mablag' yetarli emas") : "";

  async function save() {
    setTried(true);
    if (!from || errTo || errAmount) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/cashboxes/${cashbox.id}/transfer`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, to, amount: amountNum }),
      });
      const data = await res.json();
      invalidateTransactions(); // yangi tranzaksiya yozildi -> kesh bekor
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      onSaved(data.cashbox as Cashbox);
      showSuccess(t("Pul ko'chirildi"));
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  const options = paymentMethods.filter((m) => m.key !== from).map((m) => ({ value: m.key, label: t(m.name), dot: methodDot(m.key) }));

  return (
    <V2Dialog
      controller={modal}
      title={t("Ko'chirish")}
      subtitle={`${cashbox.name} · ${t(fromName)}`}
      width={480}
      onClose={onClose}
      dirty={!!amount || !!to}
      saving={saving}
      onSubmit={() => void save()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <SaveButton saving={saving} label={saving ? t("Saqlanmoqda…") : t("Ko'chirish")} onClick={() => void save()} />
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("To'lov turi")}>
          <div className="flex h-10 items-center gap-2 rounded-v2-md border border-v2-border bg-v2-surface-2 px-3 text-v2-body text-v2-text">
            <span className={`size-2 shrink-0 rounded-full ${methodDot(from)}`} aria-hidden />
            {t(fromName)}
          </div>
          {available != null && <FieldHint>{t("Mavjud: {sum} so'm", { sum: hidden ? "••••••" : fmtNum(available) })}</FieldHint>}
        </Field>
        <Field label={t("To'lov turiga")} error={tried && errTo ? errTo : undefined}>
          {options.length === 0 ? (
            <p className="text-v2-small text-v2-text-3">{t("Boshqa faol to'lov turi yo'q — Sozlamalar → Moliya → To'lov turlari")}</p>
          ) : (
            <MethodPicker value={to} onChange={setTo} options={options} label={t("To'lov turiga")} />
          )}
        </Field>
        <Field label={t("Qiymat")} htmlFor="mtv2-amount" error={tried && errAmount ? errAmount : undefined}>
          <MoneyField id="mtv2-amount" value={amount} onChange={setAmount} state={tried && errAmount ? "error" : "default"} autoFocus />
        </Field>
      </div>
    </V2Dialog>
  );
}

/* ───────────────────────── Divident / Sarmoya ───────────────────────── */

interface Row {
  id: number;
  amount: string;
}

export function CashboxAdjustDialogV2({
  kind,
  cashbox,
  onClose,
  onSaved,
}: {
  kind: "dividend" | "investment";
  cashbox: Cashbox;
  onClose: () => void;
  onSaved: (c: Cashbox) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { showSuccess, showError } = useToast();
  const { active: paymentMethods } = usePaymentMethods();
  const hidden = useHiddenBalances().isHidden(cashbox.id);
  const dividend = kind === "dividend";
  // «Sarmoya va dividentda ko'rsatish» (showInInvestment) — faqat aniq `false` yashiradi (eski oynalardagidek).
  const methods = paymentMethods.filter((m) => (m as { showInInvestment?: boolean }).showInInvestment !== false);
  const [rows, setRows] = useState<Row[]>([{ id: 1, amount: "" }]);
  const [nextRowId, setNextRowId] = useState(2);
  const [method, setMethod] = useState("");
  const [date, setDate] = useState<Date>(() => new Date());
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const total = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);
  // Qoldiq tekshiruvi faqat Dividentda (kassadan pul chiqadi) — eskisidek.
  const available = dividend && method ? (cashbox.methodTotals[method as keyof CashboxMethodTotals] ?? 0) : null;
  const errAmount = !total || total <= 0 ? t("Qiymatni to'g'ri kiriting") : "";
  const errMethod = !method ? t("To'lov turini tanlang") : available != null && total > available ? t("Mablag' yetarli emas") : "";

  function addRow() {
    setRows((prev) => [...prev, { id: nextRowId, amount: "" }]);
    setNextRowId((n) => n + 1);
  }

  async function save() {
    setTried(true);
    if (errAmount || errMethod) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/cashboxes/${cashbox.id}/adjust`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: dividend ? "chiqim" : "kirim",
          method,
          amount: total,
          category: dividend ? "Divident" : "Sarmoya",
          date: toIso(date),
          note,
        }),
      });
      const data = await res.json();
      invalidateTransactions(); // yangi tranzaksiya yozildi -> kesh bekor
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      onSaved(data.cashbox as Cashbox);
      showSuccess(t(dividend ? "Divident to'landi" : "Sarmoya qo'shildi"));
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  const options = methods.map((m) => ({ value: m.key, label: t(m.name), dot: methodDot(m.key) }));

  return (
    <V2Dialog
      controller={modal}
      title={t(dividend ? "Divident" : "Sarmoya")}
      subtitle={dividend ? t("{name} kassasidan chiqim", { name: cashbox.name }) : t("{name} kassasiga kirim", { name: cashbox.name })}
      width={520}
      onClose={onClose}
      dirty={total > 0 || !!method || !!note.trim()}
      saving={saving}
      onSubmit={() => void save()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <SaveButton saving={saving} label={saving ? t("Saqlanmoqda…") : t("Saqlash")} onClick={() => void save()} />
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Qiymat")} error={tried && errAmount ? errAmount : undefined}>
          <div className="space-y-2">
            {rows.map((row, i) => (
              <div key={row.id} className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <MoneyField
                    value={row.amount}
                    onChange={(v) => setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, amount: v } : r)))}
                    state={tried && errAmount ? "error" : "default"}
                    autoFocus={i === 0}
                    ariaLabel={rows.length > 1 ? t("{n}-qiymat", { n: i + 1 }) : t("Qiymat")}
                  />
                </div>
                {i > 0 && (
                  <button
                    type="button"
                    onClick={() => setRows((prev) => prev.filter((r) => r.id !== row.id))}
                    aria-label={t("O'chirish")}
                    title={t("O'chirish")}
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-v2-md border border-v2-border text-v2-danger hover:bg-v2-danger-bg focus-visible:shadow-v2-focus focus-visible:outline-none"
                  >
                    <Trash2 className="size-4" strokeWidth={2} aria-hidden />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addRow} className="inline-flex h-8 items-center gap-1.5 rounded-v2-md px-2 text-v2-small font-semibold text-v2-brand-text hover:bg-v2-hover focus-visible:shadow-v2-focus focus-visible:outline-none">
              <Plus className="size-4" strokeWidth={2} aria-hidden />
              {t("Qator qo'shish")}
            </button>
          </div>
        </Field>
        <div className="flex items-baseline justify-between rounded-v2-md bg-v2-surface-2 px-3 py-2.5">
          <span className="text-v2-small text-v2-text-2">{t("Umumiy summa")}</span>
          <span className="text-v2-body font-semibold tabular-nums text-v2-text">
            {fmtNum(total)} {t("so'm")}
          </span>
        </div>
        <Field label={t("To'lov turi")} error={tried && errMethod ? errMethod : undefined}>
          {options.length === 0 ? (
            <p className="text-v2-small text-v2-text-3">{t("Faol to'lov turi yo'q — Sozlamalar → Moliya → To'lov turlari")}</p>
          ) : (
            <MethodPicker value={method} onChange={setMethod} options={options} label={t("To'lov turi")} />
          )}
          {available != null && !(tried && errMethod) && <FieldHint>{t("Mavjud: {sum} so'm", { sum: hidden ? "••••••" : fmtNum(available) })}</FieldHint>}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={t("Sana")} htmlFor="cadj-date">
            <V2DateField id="cadj-date" value={date} onChange={setDate} />
          </Field>
          <Field label={t("Izoh")} htmlFor="cadj-note" optional>
            <TextInput id="cadj-note" value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        </div>
      </div>
    </V2Dialog>
  );
}
