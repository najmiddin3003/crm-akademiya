"use client";

import { useState } from "react";
import { AlertTriangle, Archive, ArchiveRestore, Loader2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useModalClose } from "@/components/ui/Modal";
import type { ArchiveMode } from "@/components/employees/EmployeeArchiveModal";
import { employeeRoleLabel, useRoleNames } from "@/components/employees/useRoleNames";
import V2DateField from "@/components/v2/form/V2DateField";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, Segmented } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { EMP_LEAVE_REASONS, ROLE_LABELS } from "@/constants/employees";
import type { HrEmployee } from "@/lib/hrEmployees";

// YANGI VERSIYA — XODIMNI ARXIVLASH / ARXIVDAN CHIQARISH (67-qism, rasmsiz;
// forma qoidalari bo'yicha). Xodim profilidagi ⋯ → «Arxivlash» / «Arxivdan
// chiqarish» ochadi. Eski versiya — components/employees/EmployeeArchiveModal.tsx
// (o'zgarmadi). Mantiq o'sha: xodim O'CHIRILMAYDI — `archReason` + `archDate`
// (DD.MM.YYYY) yoziladi; arxivdan chiqarishda ikkalasi tozalanadi. Aktiv
// o'quvchi yoki guruhi bor xodim BLOKLANMAYDI — ogohlantiriladi.
// PATCH /api/hr-employees/:id (yangi endpoint yo'q).

/** Date → "DD.MM.YYYY" (loyihada saqlanadigan format, mahalliy kun). */
function toStoredDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

export default function EmployeeArchiveDialogV2({
  employee,
  mode,
  onClose,
  onDone,
}: {
  employee: HrEmployee;
  mode: ArchiveMode;
  onClose: () => void;
  onDone: (updated: HrEmployee) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const roleNames = useRoleNames();
  const [reason, setReason] = useState<string>(EMP_LEAVE_REASONS[0]);
  const [date, setDate] = useState<Date>(() => new Date());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isArchive = mode === "archive";
  const role = employeeRoleLabel(employee, roleNames, ROLE_LABELS);

  // Aktiv o'quvchi va guruhlar — bloklamaymiz, kimga o'tkazish kerakligini aytamiz.
  const busy: string[] = [];
  if (isArchive && employee.aktivOq > 0) busy.push(t("{aktivOq} ta aktiv o'quvchi", { aktivOq: employee.aktivOq }));
  if (isArchive && employee.groups > 0) busy.push(t("{n} ta guruh", { n: employee.groups }));

  async function submit() {
    if (saving) return;
    setError("");
    const body = isArchive ? { archReason: reason, archDate: toStoredDate(date) } : { archReason: "", archDate: "" };
    setSaving(true);
    try {
      const res = await fetch(`/api/hr-employees/${employee.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      onDone(data.employee as HrEmployee);
    } catch {
      setError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  const Icon = isArchive ? Archive : ArchiveRestore;
  return (
    <V2Dialog
      controller={modal}
      title={isArchive ? t("Xodimni arxivlash") : t("Xodimni arxivdan chiqarish")}
      subtitle={[employee.name, role ? t(role) : ""].filter(Boolean).join(" · ")}
      width={480}
      onClose={onClose}
      saving={saving}
      onSubmit={() => void submit()}
      footerStart={<span aria-hidden />}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving}
            className={
              isArchive
                ? "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-v2-md bg-v2-danger px-4 text-v2-body font-semibold text-v2-on-danger transition-[filter] hover:brightness-95 focus-visible:shadow-v2-focus focus-visible:outline-none disabled:opacity-60"
                : `${primaryBtn} justify-center disabled:opacity-60`
            }
          >
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Icon className="size-4" strokeWidth={2} aria-hidden />}
            {isArchive ? t("Arxivlash") : t("Arxivdan chiqarish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <p className="text-v2-small text-v2-text-2">
          {isArchive
            ? t("Xodim arxivga o'tkaziladi. U ro'yxatdan yo'qolmaydi — «Arxiv» filtri orqali topiladi va istalgan vaqtda qaytariladi.")
            : t("Xodim yana aktiv xodimlar qatoriga qaytadi, ketish sababi va sanasi o'chiriladi.")}
        </p>

        {busy.length > 0 && (
          <div className="flex gap-2.5 rounded-v2-md border border-v2-warning/30 bg-v2-warning-bg px-3 py-2.5 text-v2-small text-v2-text">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-v2-warning" strokeWidth={1.75} aria-hidden />
            <span>{t("Bu xodimda {list} bor. Arxivlashdan oldin ularni boshqa xodimga o'tkazish tavsiya etiladi.", { list: busy.join(` ${t("va")} `) })}</span>
          </div>
        )}

        {isArchive && (
          <>
            <Field label={t("Ketish sababi")}>
              <Segmented value={reason} onChange={setReason} label={t("Ketish sababi")} options={EMP_LEAVE_REASONS.map((r) => ({ value: r, label: t(r) }))} />
            </Field>
            <Field label={t("Ketish sanasi")}>
              <V2DateField value={date} onChange={setDate} />
            </Field>
          </>
        )}

        {error && (
          <p role="alert" className="rounded-v2-md bg-v2-danger-bg px-3 py-2 text-v2-small text-v2-danger">
            {error}
          </p>
        )}
      </div>
    </V2Dialog>
  );
}
