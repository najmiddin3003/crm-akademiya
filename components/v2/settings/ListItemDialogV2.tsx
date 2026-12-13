"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, MoneyField, Segmented, TextInput } from "@/components/v2/form/fields";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";

// 40-qism — Sozlamalar ro'yxatlari (`/api/settings-lists?kind=…`) uchun umumiy qo'shish/tahrirlash oynasi:
// Sabablar, Lavozimlar, SMS qurilmalar, raqam belgilari, hashtag va o'quvchi turlari. Maydonlar sahifadan beriladi.
//
// 89–90-qism (13.12.2026) — hamkorlar, soliqlar va foiz darajalari uchun uchta tur qo'shildi:
//   • "percent" — foiz (0 < n ≤ 100, kasr mumkin; vergul nuqtaga aylanadi), satr bo'lib yuboriladi;
//   • "toggle"  — Faol/Nofaol; serverga BOOLEAN bo'lib boradi (lib/settingsLists.ts → pickListFields
//                 `active` ni faqat boolean qabul qiladi, satrni jimgina tashlab yuboradi);
//   • `when`    — maydon boshqa maydon qiymatiga qarab ko'rinadi (soliq: «Foiz» → foiz, «Aniq summa» → summa).
//                 Yashirin maydon tekshirilmaydi va YUBORILMAYDI — PATCH uni o'zgartirmaydi.

type When = { key: string; is: string };

export type ListField =
  | { key: string; label: string; kind: "text"; placeholder?: string; optional?: boolean; hint?: string; max?: number; when?: When }
  | { key: string; label: string; kind: "money"; optional?: boolean; hint?: string; when?: When }
  | { key: string; label: string; kind: "percent"; optional?: boolean; hint?: string; when?: When }
  | { key: string; label: string; kind: "toggle"; on?: string; off?: string }
  | { key: string; label: string; kind: "segment"; options: { value: string; label: string }[] }
  | { key: string; label: string; kind: "select"; options: string[]; optional?: boolean };

/** "toggle" maydonining `initial`/holat qiymati: "1" — yoqiq, boshqasi — o'chiq. */
export const TOGGLE_ON = "1";

function percentOk(raw: string): boolean {
  const n = Number(raw);
  return raw.trim() !== "" && Number.isFinite(n) && n > 0 && n <= 100;
}

export default function ListItemDialogV2({
  kind,
  id,
  title,
  subtitle,
  fields,
  initial,
  onClose,
  onDone,
}: {
  kind: string;
  /** Tahrirlashda — yozuv id; yo'q — yangi. */
  id?: number;
  title: string;
  subtitle?: string;
  fields: ListField[];
  initial: Record<string, string>;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useT();
  const { showSuccess } = useToast();
  const modal = useModalClose(onClose, "center");
  const [v, setV] = useState<Record<string, string>>(initial);
  const [err, setErr] = useState("");
  /** Xato qaysi maydon ostida chiqadi (yo'q bo'lsa — birinchi ko'ringan maydon). */
  const [errKey, setErrKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const shown = fields.filter((f) => !("when" in f && f.when) || (v[f.when.key] ?? "") === f.when.is);
  const dirty = shown.some((f) => (v[f.key] ?? "") !== (initial[f.key] ?? ""));
  const fail = (msg: string, key: string | null = null) => (setErr(msg), setErrKey(key));
  const errTarget = shown.find((f) => f.key === errKey) ?? shown[0];
  const errOn = (key: string) => (err && errTarget?.key === key ? err : undefined);
  async function submit() {
    for (const f of shown) {
      if (f.kind === "segment" || f.kind === "toggle") continue;
      const raw = String(v[f.key] ?? "").trim();
      if (!raw) {
        if ("optional" in f && f.optional) continue;
        return fail(t("«{f}» maydonini to'ldiring", { f: t(f.label) }), f.key);
      }
      if (f.kind === "percent" && !percentOk(raw)) return fail(t("«{f}» — 0 dan katta va 100 dan oshmaydigan son", { f: t(f.label) }), f.key);
    }
    setSaving(true);
    const body = Object.fromEntries(shown.map((f) => [f.key, f.kind === "toggle" ? v[f.key] === TOGGLE_ON : String(v[f.key] ?? "").trim()]));
    const url = id ? `/api/settings-lists/${id}?kind=${kind}` : `/api/settings-lists?kind=${kind}`;
    const r = await fetch(url, { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then((x) => x.json())
      .catch(() => null);
    setSaving(false);
    if (!r?.ok) return fail(t(r?.error || "Saqlab bo'lmadi"));
    showSuccess(id ? t("Saqlandi") : t("Qo'shildi"));
    onDone();
    modal.close();
  }
  return (
    <V2Dialog
      title={title}
      subtitle={subtitle}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void submit()}
      width={460}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={secondaryBtn}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={saving} className={`${primaryBtn} disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {id ? t("Saqlash") : t("Qo'shish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        {fields.map((f) => {
          if (!shown.includes(f)) return null;
          const fid = `li-${f.key}`;
          const set = (x: string) => {
            setV((p) => ({ ...p, [f.key]: x }));
            fail("");
          };
          if (f.kind === "toggle")
            return (
              <Field key={f.key} label={t(f.label)} htmlFor={fid}>
                <Segmented
                  label={t(f.label)}
                  value={v[f.key] === TOGGLE_ON ? TOGGLE_ON : "0"}
                  onChange={set}
                  options={[
                    { value: TOGGLE_ON, label: t(f.on ?? "Faol") },
                    { value: "0", label: t(f.off ?? "Nofaol") },
                  ]}
                />
              </Field>
            );
          if (f.kind === "percent")
            return (
              <Field key={f.key} label={t(f.label)} optional={f.optional} htmlFor={fid} hint={f.hint ? t(f.hint) : undefined} error={errOn(f.key)}>
                <TextInput
                  id={fid}
                  value={v[f.key] ?? ""}
                  onChange={(e) => set(e.target.value.replace(",", ".").replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1").slice(0, 6))}
                  inputMode="decimal"
                  placeholder="0"
                  autoComplete="off"
                />
              </Field>
            );
          if (f.kind === "segment")
            return (
              <Field key={f.key} label={t(f.label)} htmlFor={fid}>
                <Segmented label={t(f.label)} value={v[f.key] ?? ""} onChange={set} options={f.options.map((o) => ({ value: o.value, label: t(o.label) }))} />
              </Field>
            );
          if (f.kind === "select")
            return (
              <Field key={f.key} label={t(f.label)} optional={f.optional} htmlFor={fid} error={errOn(f.key)}>
                <V2Select id={fid} label={t(f.label)} placeholder={t("Tanlang")} clearable={false} value={v[f.key] ?? ""} onChange={set} options={f.options.map((o) => ({ value: o, label: o }))} />
              </Field>
            );
          if (f.kind === "money")
            return (
              <Field key={f.key} label={t(f.label)} optional={f.optional} htmlFor={fid} hint={f.hint ? t(f.hint) : undefined} error={errOn(f.key)}>
                <MoneyField id={fid} compact value={(v[f.key] ?? "").replace(/\D/g, "")} onChange={set} />
              </Field>
            );
          return (
            <Field key={f.key} label={t(f.label)} optional={f.optional} htmlFor={fid} hint={f.hint ? t(f.hint) : undefined} error={errOn(f.key)}>
              <TextInput id={fid} value={v[f.key] ?? ""} onChange={(e) => set(e.target.value)} maxLength={f.max ?? 80} placeholder={f.placeholder ? t(f.placeholder) : undefined} autoComplete="off" />
            </Field>
          );
        })}
        {err && (errTarget?.kind === "segment" || errTarget?.kind === "toggle") && <p className="text-v2-small text-v2-danger">{err}</p>}
      </div>
    </V2Dialog>
  );
}
