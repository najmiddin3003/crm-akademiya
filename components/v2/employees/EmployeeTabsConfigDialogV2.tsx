"use client";

import { useState } from "react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { EMPLOYEE_PROFILE_TABS_KEY } from "@/components/employees/employeeExtras";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import { secondaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — XODIM PROFILI → «TABLARNI SOZLASH» (106-qism, 13.12.2026, rasmsiz; V2Dialog).
// Eski: components/employees/EmployeeProfilePage.tsx dagi tugma + ochiladigan ro'yxat.
//
// Qoidalar eskisi bilan BIR XIL:
//   • yashirilganlar `settings` kolleksiyasida (/api/settings, kalit EMPLOYEE_PROFILE_TABS_KEY),
//     qiymat { hidden: string[] } — hamma foydalanuvchida va eski profilda ham bir xil;
//   • belgi bosilishi DARHOL saqlanadi (alohida «Saqlash» yo'q) va ekranda ko'rinadi;
//   • kamida bitta tab ochiq qolishi shart;
//   • saqlanmasa — o'zgarish qaytariladi va xato ko'rsatiladi.
// YANGI: ro'yxat — yangi profil (EmployeeDetailsV2) ko'rsatadigan tablar. Eski profilda bor, yangisida
// yo'q tablarning id'lari `hidden` da QOLADI (saqlashda tashlab yuborilmaydi) — eski profil ham shu
// sozlamani o'qiydi.

export default function EmployeeTabsConfigDialogV2({
  tabs,
  hidden,
  onChange,
  onClose,
}: {
  /** Yangi profilda ko'rinadigan tablar. */
  tabs: readonly { id: string; label: string }[];
  /** Hozirgi yashirilganlar — sozlamadagi HAMMA id (yangi profilda yo'qlari ham). */
  hidden: ReadonlySet<string>;
  /** Yashirilganlar to'plami o'zgardi (darhol yoki saqlanmay qaytganda). */
  onChange: (next: Set<string>) => void;
  onClose: () => void;
}) {
  const { t } = useT();
  const { showError } = useToast();
  const [saving, setSaving] = useState(false);

  async function toggle(tabId: string) {
    if (saving) return;
    const next = new Set(hidden);
    if (next.has(tabId)) next.delete(tabId);
    else next.add(tabId);
    if (tabs.every((x) => next.has(x.id))) {
      showError(t("Kamida bitta tab ochiq qolishi kerak"));
      return;
    }
    const before = new Set(hidden);
    setSaving(true);
    onChange(next); // darhol ko'rinsin
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: EMPLOYEE_PROFILE_TABS_KEY, values: { hidden: [...next] } }),
    })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      // Saqlanmagan o'zgarishni ekranda qoldirib bo'lmaydi — qaytaramiz.
      onChange(before);
      showError(t(res?.error || "Tab sozlamasi saqlanmadi"));
    }
  }

  return (
    <V2Dialog
      title={t("Tablarni sozlash")}
      subtitle={t("Ko'rinadigan tablar")}
      width={440}
      onClose={onClose}
      footerStart={<span aria-hidden />}
      footer={(api) => (
        <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
          {t("Yopish")}
        </button>
      )}
    >
      <div className="space-y-3">
        <p className="text-v2-small text-v2-text-2">
          {t("Belgilangan tablar xodim profilida ko'rinadi. O'zgarish darhol saqlanadi va hamma foydalanuvchida bir xil bo'ladi.")}
        </p>
        <ul className="space-y-2">
          {tabs.map((x) => {
            const on = !hidden.has(x.id);
            return (
              <li key={x.id}>
                <label
                  className={`flex cursor-pointer items-center gap-3 rounded-v2-md border px-3 py-2.5 transition-colors ${
                    on ? "border-v2-brand/40 bg-v2-brand-bg" : "border-v2-border hover:bg-v2-surface-2"
                  } ${saving ? "opacity-70" : ""}`}
                >
                  <V2Checkbox checked={on} onChange={() => void toggle(x.id)} disabled={saving} label={t(x.label)} />
                  <span className="min-w-0 truncate text-v2-body font-medium text-v2-text">{t(x.label)}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    </V2Dialog>
  );
}
