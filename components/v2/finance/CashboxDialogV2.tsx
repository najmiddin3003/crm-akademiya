"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useModalClose } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker from "@/components/v2/form/V2Picker";
import { Field, FieldHint, TextInput } from "@/components/v2/form/fields";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useModerators } from "@/hooks/useModerators";
import type { Cashbox } from "@/lib/cashboxes";

// YANGI VERSIYA — «Yangi kassa» / «Kassani o'zgartirish» oynasi (12.12.2026, 83-qism). Eski
// components/finance/CashboxDrawer.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy:
// Moliya → Kassalar («+ Kassa» va kartochka ⋯ → «Tahrirlash»).
// SO'ROVLAR AYNAN eskisidek: POST /api/cashboxes yoki PATCH /api/cashboxes/:id { name, moderator,
// onlinePayment, archived }; o'chirish — DELETE /api/cashboxes/:id (tasdiq oynasi bilan). Moderatorlar
// bazadan (useModerators); boshqa kassaga biriktirilgani tanlanmaydi («Boshqa kassada»).
// Yangi: nom xatosi maydon ostida; Enter — saqlaydi; saqlanmagan o'zgarishda yopishdan oldin so'raydi.

export default function CashboxDialogV2({
  cashbox,
  cashboxes = [],
  onClose,
  onSaved,
  onDeleted,
}: {
  cashbox?: Cashbox;
  /** Barcha kassalar — band moderatorlarni aniqlash uchun. */
  cashboxes?: Cashbox[];
  onClose: () => void;
  onSaved: (c: Cashbox) => void;
  onDeleted?: (id: number) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { showSuccess, showError } = useToast();
  const { names: moderatorNames, loading: loadingModerators } = useModerators();
  const [name, setName] = useState(cashbox?.name || "");
  const [moderator, setModerator] = useState(cashbox?.moderator || "");
  const [onlinePayment, setOnlinePayment] = useState(cashbox?.onlinePayment ?? false);
  const [archived, setArchived] = useState(cashbox?.archived ?? false);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Bitta moderator bitta kassaga (o'z kassasini tahrirlashda o'z moderatori hisobga olinmaydi).
  const takenModerators = new Set(cashboxes.filter((c) => c.id !== cashbox?.id && c.moderator).map((c) => c.moderator));
  const nameErr = !name.trim() ? t("Kassa nomini kiriting") : "";
  const dirty = cashbox
    ? name !== cashbox.name || moderator !== (cashbox.moderator || "") || onlinePayment !== (cashbox.onlinePayment ?? false) || archived !== (cashbox.archived ?? false)
    : !!name.trim() || !!moderator || onlinePayment || archived;

  async function save() {
    setTried(true);
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    const url = cashbox ? `/api/cashboxes/${cashbox.id}` : "/api/cashboxes";
    const method = cashbox ? "PATCH" : "POST";
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed, moderator, onlinePayment, archived }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      onSaved(data.cashbox as Cashbox);
      showSuccess(cashbox ? t("Kassa yangilandi") : t("Kassa qo'shildi"));
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  async function confirmDeleteCashbox() {
    if (!cashbox || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/cashboxes/${cashbox.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "O'chirilmadi"));
        setDeleting(false);
        // Tarixi bor kassa uchun xabar «Kassani arxiv qilish» belgisiga yuboradi — tasdiq yopiladi.
        setConfirmDelete(false);
        return;
      }
      onDeleted?.(cashbox.id);
      showSuccess(t("Kassa o'chirildi"));
      setConfirmDelete(false);
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setDeleting(false);
    }
  }

  const moderatorOptions = [
    { value: "", label: t("Biriktirilmagan") },
    ...moderatorNames.map((n) => ({
      value: n,
      label: n,
      disabled: takenModerators.has(n),
      hint: takenModerators.has(n) ? t("Boshqa kassada") : undefined,
    })),
  ];

  return (
    <>
      <V2Dialog
        controller={modal}
        title={cashbox ? t("Kassani o'zgartirish") : t("Yangi kassa qo'shish")}
        subtitle={cashbox?.name}
        width={520}
        onClose={onClose}
        dirty={dirty}
        saving={saving || deleting}
        onSubmit={() => void save()}
        footerStart={
          cashbox ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              disabled={saving}
              className="inline-flex h-9 items-center gap-1.5 rounded-v2-md px-3 text-v2-body font-semibold text-v2-danger hover:bg-v2-danger-bg focus-visible:shadow-v2-focus focus-visible:outline-none disabled:opacity-60"
            >
              <Trash2 className="size-4" strokeWidth={2} aria-hidden />
              {t("O'chirish")}
            </button>
          ) : undefined
        }
        footer={(api) => (
          <>
            <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
              {t("Bekor qilish")}
            </button>
            <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} justify-center`}>
              {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {saving ? t("Saqlanmoqda…") : t("Saqlash")}
            </button>
          </>
        )}
      >
        <div className="space-y-4">
          <Field label={t("Kassa nomi")} htmlFor="cbv2-name" error={tried && nameErr ? nameErr : undefined}>
            <TextInput id="cbv2-name" data-autofocus="" value={name} onChange={(e) => setName(e.target.value)} state={tried && nameErr ? "error" : "default"} placeholder={t("Masalan: Asosiy kassa")} />
          </Field>
          <Field label={t("Moderator")} optional>
            <V2Picker
              value={moderator}
              onChange={setModerator}
              options={moderatorOptions}
              label={t("Moderator")}
              placeholder={loadingModerators ? t("Yuklanmoqda…") : t("Moderatorni tanlang")}
              searchPlaceholder={t("Moderatorni qidirish")}
              disabled={loadingModerators}
            />
            {!loadingModerators && moderatorNames.length === 0 && (
              <FieldHint>{t("Moderator yo'q — Boshqaruv → Xodimlar'da turi \"moderator\" bo'lgan xodim qo'shing.")}</FieldHint>
            )}
          </Field>
          <div className="divide-y divide-v2-border rounded-v2-md border border-v2-border">
            {[
              { on: onlinePayment, set: setOnlinePayment, label: t("Onlayn to'lov qabul qiladi") },
              { on: archived, set: setArchived, label: t("Kassani arxiv qilish") },
            ].map((r) => (
              <label key={r.label} className="flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-v2-surface-2">
                <V2Checkbox checked={r.on} onChange={r.set} label={r.label} />
                <span className="text-v2-body text-v2-text">{r.label}</span>
              </label>
            ))}
          </div>
        </div>
      </V2Dialog>
      {confirmDelete && cashbox && (
        <V2Confirm
          title={t("Kassani o'chirasizmi?")}
          body={t("«{n}» kassasi o'chiriladi. Tarixi bor kassani o'chirib bo'lmaydi — uni arxivlang.", { n: cashbox.name })}
          confirmLabel={deleting ? t("O'chirilmoqda…") : t("O'chirish")}
          onConfirm={() => void confirmDeleteCashbox()}
          onCancel={() => setConfirmDelete(false)}
        />
      )}
    </>
  );
}
