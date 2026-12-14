"use client";

import { useMemo, useState } from "react";
import { Loader2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import Link from "@/components/ui/Link";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { useShell } from "@/components/v2/shell/ShellContext";
import { Field, MoneyField } from "@/components/v2/form/fields";
import { NoticeBar, fmtNum } from "@/components/v2/students/lists/listKit";
import { useReportData } from "@/components/v2/reports/reportHooks";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import type { SettingsListItem } from "@/lib/settingsLists";
import { parseMoney } from "@/lib/taxes";

// YANGI VERSIYA — XODIMNING SOLIQ TURLARI VA PLASTIK OYLIGI (66-qism, rasmsiz;
// forma qoidalari bo'yicha: V2Dialog, maydonlar fields.tsx). Xodimlar ro'yxati
// va xodim profilidagi «Soliq» / «Plastik» amallari ochadi. Eski versiyalar —
// components/employees/EmployeeTaxModal.tsx va EmployeePlastikModal.tsx
// (o'zgarmadi, v1 sahifalari ishlatadi); proplar ular bilan BIR XIL.
//
//   • Soliq: ro'yxat Sozlamalar → Moliya → Soliq dan; faqat FAOL turlar, lekin
//     xodimga allaqachon biriktirilgan nofaol tur ham ko'rinadi (yechish uchun).
//     Saqlashda ro'yxatda YO'Q (o'chirilgan) id'lar tashlab yuboriladi — ro'yxat
//     yuklangan bo'lsagina (aks holda so'rov yiqilsa tanlov o'chib ketardi).
//   • Plastik: summa qo'lda; bo'sh — biriktirilmagan, 0 va manfiy — xato.

/** "12% (hisoblangan oylikdan)" yoki "500 000 so'm (qat'iy)" — matn→son lib/taxes.ts dan. */
function useDescribe() {
  const { t } = useT();
  return (x: SettingsListItem): string =>
    /aniq|summa/i.test(String(x.taxType ?? ""))
      ? t("{sum} so'm (qat'iy)", { sum: fmtNum(parseMoney(x.amount)) })
      : t("{pct}% (hisoblangan oylikdan)", { pct: parseMoney(x.percent) });
}

export function EmployeeTaxDialogV2({
  employeeName,
  selected,
  onClose,
  onSave,
}: {
  employeeName: string;
  /** Hozir biriktirilgan soliq id'lari. */
  selected: number[];
  onClose: () => void;
  onSave: (ids: number[]) => Promise<void> | void;
}) {
  const { t } = useT();
  const { isAdmin } = useShell();
  const describe = useDescribe();
  // Boshlang'ich tanlov MUZLATILADI: ota har renderda yangi massiv beradi
  // (`taxIds ?? []`) — u o'zgarishi bilan ro'yxat qayta hisoblanmasin.
  const [initial] = useState<number[]>(selected);
  const [ids, setIds] = useState<Set<number>>(() => new Set(selected));
  const [saving, setSaving] = useState(false);
  const { data, loading, error, reload } = useReportData<{ ok: boolean; items: SettingsListItem[] }>("/api/settings-lists?kind=taxes");

  const items = useMemo(
    () => (data?.ok ? data.items.filter((x) => x.active !== false || initial.includes(x.id)) : []),
    [data, initial],
  );
  const failed = !loading && (!!error || (data != null && !data.ok));
  const dirty = ids.size !== initial.length || initial.some((id) => !ids.has(id));

  function toggle(id: number, on: boolean) {
    setIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  async function save() {
    if (saving || loading || failed) return;
    setSaving(true);
    try {
      const known = new Set(items.map((x) => x.id));
      const next = items.length > 0 ? [...ids].filter((id) => known.has(id)) : [...ids];
      await onSave(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <V2Dialog
      title={t("Soliq turlari")}
      subtitle={employeeName}
      width={480}
      onClose={onClose}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void save()}
      footerStart={<span aria-hidden />}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving || loading || failed} className={`${primaryBtn} justify-center disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("Saqlash")}
          </button>
        </>
      )}
    >
      {loading ? (
        <div className="flex items-center gap-2 py-8 text-v2-small text-v2-text-2">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {t("Yuklanmoqda…")}
        </div>
      ) : failed ? (
        <NoticeBar
          action={
            <button type="button" onClick={reload} className={secondaryBtn}>
              {t("Qayta urinish")}
            </button>
          }
        >
          {t("Soliq turlari ro'yxatini olib bo'lmadi.")}
        </NoticeBar>
      ) : items.length === 0 ? (
        // Soliq turlarini faqat direktor qo'shadi (825, 130-qism) — havola faqat unga, «Oylik va soliq» sahifasiga.
        <NoticeBar
          action={
            isAdmin ? (
              <Link href="/settings-payroll" className="text-v2-small font-semibold text-v2-brand">
                {t("Sozlamalarga o'tish")}
              </Link>
            ) : undefined
          }
        >
          {isAdmin
            ? t("Soliq turlari ro'yxati bo'sh. Avval Sozlamalar → Oylik va soliq sahifasida soliq turini qo'shing.")
            : t("Soliq turlari ro'yxati bo'sh. Soliq turlarini direktor qo'shadi.")}
        </NoticeBar>
      ) : (
        <div className="space-y-3">
          <p className="text-v2-small text-v2-text-2">
            {t("Bu xodimning oyligidan qaysi soliqlar ushlab qolinsin? Bir nechtasini tanlash mumkin — faqat belgilanganlari hisoblanadi.")}
          </p>
          <ul className="space-y-2">
            {items.map((x) => {
              const on = ids.has(x.id);
              return (
                <li key={x.id}>
                  <label
                    className={`flex cursor-pointer items-start gap-3 rounded-v2-md border px-3 py-2.5 transition-colors ${
                      on ? "border-v2-brand/40 bg-v2-brand-bg" : "border-v2-border hover:bg-v2-surface-2"
                    }`}
                  >
                    <V2Checkbox checked={on} onChange={(c) => toggle(x.id, c)} label={x.name} className="mt-0.5" />
                    <span className="min-w-0">
                      <span className="block truncate text-v2-body font-medium text-v2-text">
                        {x.name}
                        {x.active === false && <span className="ml-1.5 text-v2-caption font-normal text-v2-warning">{t("nofaol")}</span>}
                      </span>
                      <span className="block text-v2-small tabular-nums text-v2-text-2">{describe(x)}</span>
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {ids.size === 0 && (
            <p className="text-v2-small text-v2-text-3">{t("Hech biri tanlanmagan — saqlansa bu xodimga soliq solinmaydi.")}</p>
          )}
        </div>
      )}
    </V2Dialog>
  );
}

export function EmployeePlastikDialogV2({
  employeeName,
  current,
  onClose,
  onSave,
}: {
  employeeName: string;
  /** Hozirgi summa; `null` — biriktirilmagan. */
  current: number | null;
  onClose: () => void;
  onSave: (next: number | null) => Promise<void> | void;
}) {
  const { t } = useT();
  // `current ? … : ""` EMAS — 0 bilan null farqi yo'qolmasin (eski oyna izohi).
  const [digits, setDigits] = useState<string>(current == null ? "" : String(current));
  const [saving, setSaving] = useState(false);

  const amount = digits === "" ? null : Number(digits);
  const invalid = amount !== null && !(amount > 0);
  const dirty = amount !== current;

  async function save(next: number | null) {
    if (saving) return;
    setSaving(true);
    try {
      await onSave(next);
    } finally {
      setSaving(false);
    }
  }

  return (
    <V2Dialog
      title={t("Plastik oylik")}
      subtitle={employeeName}
      width={460}
      onClose={onClose}
      dirty={dirty}
      saving={saving}
      onSubmit={() => {
        if (!invalid) void save(amount);
      }}
      footerStart={
        // Biriktirishni butunlay olib tashlash — bo'sh maydonni saqlash bilan bir
        // xil natija, lekin niyat ochiq ko'rinib turadi.
        current != null ? (
          <button
            type="button"
            onClick={() => void save(null)}
            disabled={saving}
            className="inline-flex h-9 items-center rounded-v2-md px-2 text-v2-small font-semibold text-v2-text-2 hover:bg-v2-surface hover:text-v2-text disabled:opacity-50"
          >
            {t("Biriktirilmagan qilish")}
          </button>
        ) : undefined
      }
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save(amount)} disabled={saving || invalid} className={`${primaryBtn} justify-center disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-3">
        <p className="text-v2-small text-v2-text-2">
          {t("Bu xodimga oyiga plastik karta orqali qancha o'tkaziladi? Qolgan qismi naqd beriladi.")}
        </p>
        <Field
          label={t("Oyiga")}
          htmlFor="plastik-v2-amount"
          error={invalid ? t("Summa 0 dan katta bo'lsin") : undefined}
          hint={t("Bo'sh qoldirilsa — plastik oylik biriktirilmaydi.")}
        >
          <MoneyField id="plastik-v2-amount" value={digits} onChange={setDigits} placeholder="2 000 000" autoFocus state={invalid ? "error" : "default"} />
        </Field>
        <p className="rounded-v2-md bg-v2-surface-2 px-3 py-2 text-v2-small text-v2-text-2">
          {t("Soliq shu summadan hisoblanadi (Sozlamalar → Moliya → Soliq da «Plastik qismidan» asosi tanlangan qoidalar bo'yicha) va jami oylikdan ushlanadi — kartaga aynan yozilgan summa tushadi.")}
        </p>
      </div>
    </V2Dialog>
  );
}
