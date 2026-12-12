"use client";

import { useState } from "react";
import { AlertTriangle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import type { HrEmployeeFull } from "@/components/employees/employeeExtras";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, TextInput } from "@/components/v2/form/fields";
import { useReportData } from "@/components/v2/reports/reportHooks";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — XODIM PAROLI (67-qism, rasmsiz; forma qoidalari bo'yicha).
// Xodim profilidagi ⋯ → «Parol» (faqat administrator) ochadi. Eski versiya —
// components/employees/EmployeePasswordModal.tsx (o'zgarmadi). Manba ham, qoidalar
// ham o'sha: GET/PUT /api/hr-employees/:id/password; joriy parol YOPIQ ochiladi
// (ochiq ofis, proyektor, skrinshot); yangi parol kamida 8 belgi; tizim hisobi
// yo'q xodimda o'zgartirib bo'lmaydi. `onSaved` yo'q — parol `users` da,
// profil sahifasida yangilanadigan holat yo'q.

interface PasswordInfo {
  ok: boolean;
  hasAccount: boolean;
  status: string | null;
  hasPassword: boolean;
  password: string | null;
}

const MIN = 8;

export default function EmployeePasswordDialogV2({ employee, onClose }: { employee: HrEmployeeFull; onClose: () => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const { data, loading, error } = useReportData<PasswordInfo>(`/api/hr-employees/${employee.id}/password`);
  const [shown, setShown] = useState(false);
  const [next, setNext] = useState("");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);

  const failed = !loading && (error || !data?.ok);
  const info = data?.ok ? data : null;
  const noAccount = info?.hasAccount === false;
  const short = next.length < MIN;

  // Joriy parol o'rnida nima yoziladi — har holatga o'z javobi.
  const current: { text: string; muted: boolean } = loading
    ? { text: t("Yuklanmoqda…"), muted: true }
    : failed || !info
      ? { text: t("O'qib bo'lmadi"), muted: true }
      : !info.hasAccount
        ? { text: t("Tizim hisobi yo'q"), muted: true }
        : !info.hasPassword
          ? { text: t("Parol hali o'rnatilmagan"), muted: true }
          : info.password === null
            ? { text: t("Parolni o'qib bo'lmadi (shifrlash kaliti mos emas)"), muted: true }
            : { text: info.password, muted: false };

  async function save() {
    if (saving || noAccount) return;
    setTried(true);
    if (short) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/hr-employees/${employee.id}/password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: next }),
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.ok) {
        showError(t(d.error || "Parol o'zgartirilmadi"));
        setSaving(false);
        return;
      }
      showSuccess(t("Parol o'zgartirildi"));
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  return (
    <V2Dialog
      controller={modal}
      title={t("Parol")}
      subtitle={employee.name}
      width={460}
      onClose={onClose}
      dirty={next.length > 0}
      saving={saving}
      onSubmit={() => void save()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving || loading || noAccount} className={`${primaryBtn} justify-center disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("Parolni saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        {noAccount && (
          <div className="flex gap-2.5 rounded-v2-md border border-v2-warning/30 bg-v2-warning-bg px-3 py-2.5 text-v2-small text-v2-text">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-v2-warning" strokeWidth={1.75} aria-hidden />
            <span>{t("Bu xodimda tizim hisobi yo'q — avval unga faollashtirish taklifi yuborilishi kerak.")}</span>
          </div>
        )}

        <Field label={t("Joriy parol")} htmlFor="emp-pw-current">
          <div className="relative">
            {/* Faqat o'qish uchun: brauzer uni saqlab qo'ymasin, avtoto'ldirmasin. */}
            <TextInput
              id="emp-pw-current"
              type={shown && !current.muted ? "text" : "password"}
              value={current.muted ? "" : current.text}
              placeholder={current.muted ? current.text : undefined}
              readOnly
              tabIndex={current.muted ? -1 : 0}
              autoComplete="off"
              className={`bg-v2-surface-2! ${current.muted ? "" : "pr-11 font-mono"}`}
            />
            {!current.muted && (
              <button
                type="button"
                onClick={() => setShown((v) => !v)}
                aria-label={shown ? t("Parolni yashirish") : t("Parolni ko'rsatish")}
                title={shown ? t("Parolni yashirish") : t("Parolni ko'rsatish")}
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-v2-md text-v2-text-2 hover:bg-v2-surface hover:text-v2-text focus-visible:shadow-v2-focus focus-visible:outline-none"
              >
                {shown ? <EyeOff className="size-4" strokeWidth={1.75} /> : <Eye className="size-4" strokeWidth={1.75} />}
              </button>
            )}
          </div>
        </Field>

        <Field
          label={t("Yangi parol")}
          htmlFor="emp-pw-next"
          error={tried && short ? t("Parol kamida 8 ta belgidan iborat bo'lsin") : undefined}
          hint={info?.status === "invited" ? t("Xodim hali faollashtirilmagan. Parol qo'yilsa hisob darhol ishlaydi va yuborilgan taklif kuchini yo'qotadi.") : t("Kamida 8 ta belgi")}
        >
          {/* Admin yozayotgan parolni ko'rib turishi kerak (xodimga aytib beradi) —
              eski oynadagidek ochiq matn. */}
          <TextInput
            id="emp-pw-next"
            data-autofocus=""
            type="text"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            disabled={noAccount || saving}
            autoComplete="new-password"
            spellCheck={false}
            placeholder={t("Kamida 8 ta belgi")}
            state={tried && short ? "error" : "default"}
          />
        </Field>
      </div>
    </V2Dialog>
  );
}
