"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { CUSTOM_FIELD_TYPES } from "@/constants/employees";
import type { CustomFieldDraft } from "@/components/employees/CustomFieldDrawer";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker from "@/components/v2/form/V2Picker";
import { Field, TextInput, fieldCls } from "@/components/v2/form/fields";
import V2Switch from "@/components/v2/ui/V2Switch";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — «Yangi maydon qo'shish» oynasi (12.12.2026, 74-qism). Eski
// components/employees/CustomFieldDrawer.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: EmployeeFormDialogV2 («Maxsus maydon qo'shish» tugmasi).
//
// Saqlangani: maydon nomi, turi, «Tanlov (select)» uchun vergul bilan variantlar,
// «Majburiy» va «So'rovnomada ko'rinishi»; qoidalar va `onSave` shakli (CustomFieldDraft)
// eski bilan bir xil. Yangisi: xatolar maydon ostida ham ko'rinadi, o'zgarish bo'lsa
// yopishda so'raladi. Sozlamalarga yozishni chaqiruvchi (forma) qiladi.

const SELECT_TYPE = "Tanlov (select)";

export default function EmployeeCustomFieldDialogV2({
  onClose,
  onSave,
  saving = false,
}: {
  onClose: () => void;
  onSave: (draft: CustomFieldDraft) => void;
  /** Sozlamalarga yozilayotgan payt — tugma bloklanadi. */
  saving?: boolean;
}) {
  const { t } = useT();
  const { showError } = useToast();
  const [name, setName] = useState("");
  const [type, setType] = useState("");
  const [required, setRequired] = useState(false);
  const [inSurvey, setInSurvey] = useState(false);
  const [optionsText, setOptionsText] = useState("");
  const [tried, setTried] = useState(false);

  const trimmed = name.trim();
  const options = type === SELECT_TYPE ? optionsText.split(",").map((o) => o.trim()).filter(Boolean) : [];
  // Birinchi topilgan xato — eski tartib: nom → tur → variantlar.
  const nameErr = !trimmed ? t("Maydon nomini kiriting") : "";
  const typeErr = !type ? t("Maydon turini tanlang") : "";
  const optErr = type === SELECT_TYPE && options.length === 0 ? t("Tanlov variantlarini vergul bilan ajratib kiriting") : "";
  const dirty = Boolean(trimmed || type || required || inSurvey || optionsText.trim());

  function submit() {
    if (saving) return;
    setTried(true);
    const first = nameErr || typeErr || optErr;
    if (first) {
      showError(first);
      return;
    }
    onSave({ name: trimmed, type, required, inSurvey, options });
  }

  return (
    <V2Dialog
      title={t("Yangi maydon qo'shish")}
      width={460}
      zIndex={120}
      onClose={onClose}
      dirty={dirty}
      saving={saving}
      onSubmit={submit}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={submit} disabled={saving} className={`${primaryBtn} justify-center disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Maydon nomi")} htmlFor="emp-cf-name" error={tried ? nameErr || undefined : undefined}>
          <TextInput id="emp-cf-name" value={name} onChange={(e) => setName(e.target.value)} state={tried && nameErr ? "error" : "default"} />
        </Field>
        <Field label={t("Maydon turi")} error={tried && !nameErr ? typeErr || undefined : undefined}>
          <V2Picker
            value={type}
            onChange={setType}
            options={CUSTOM_FIELD_TYPES.map((tv) => ({ value: tv, label: t(tv) }))}
            label={t("Maydon turi")}
            placeholder={t("Maydon turi")}
            clearable
            state={tried && !nameErr && typeErr ? "error" : "default"}
          />
        </Field>
        {type === SELECT_TYPE && (
          <Field
            label={t("Variantlar (vergul bilan)")}
            htmlFor="emp-cf-options"
            error={tried && !nameErr && !typeErr ? optErr || undefined : undefined}
          >
            <textarea
              id="emp-cf-options"
              rows={2}
              value={optionsText}
              onChange={(e) => setOptionsText(e.target.value)}
              placeholder={t("Birinchi, Ikkinchi, Uchinchi")}
              className={fieldCls(tried && !nameErr && !typeErr && optErr ? "error" : "default", "h-auto! py-2 leading-5")}
            />
          </Field>
        )}
        <div className="flex items-center justify-between gap-3">
          <span className="text-v2-small font-medium text-v2-text">{t("Majburiy maydon")}</span>
          <V2Switch checked={required} onChange={setRequired} title={t("Majburiy maydon")} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-v2-small font-medium text-v2-text">{t("So'rovnomada ko'rinishi")}</span>
          <V2Switch checked={inSurvey} onChange={setInSurvey} title={t("So'rovnomada ko'rinishi")} />
        </div>
      </div>
    </V2Dialog>
  );
}
