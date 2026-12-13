"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { Field, FieldLabel, MoneyField, TextInput } from "@/components/v2/form/fields";
import { primaryBtn } from "@/components/v2/ui/buttons";
import { TONE_V2 } from "./taskBitsV2";
import { api } from "@/components/staff-tasks/api";
import type { StaffFmt } from "@/components/staff-tasks/format";
import { PRIORITIES, type StaffTaskSettings } from "@/lib/staffTasks";

// YANGI VERSIYA — Topshiriqlar → «Sozlamalar» (12.12.2026, 79-qism). Eski
// components/staff-tasks/SettingsView.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: /tasks?tab=settings (faqat direktor)
// Saqlandi: so'rovlar (GET/PUT /api/staff-tasks/settings), summalarni raqamga aylantirish va
// PUT tanasi aynan eskisidek, limit 0–100 ga qisqartiriladi, «Oylik holati» Moliya → Oylik
// chiqarishdan olinadi (qo'lda belgilanmaydi). Yangi: V2 maydonlar (MoneyField) va kartalar.

interface MonthState {
  month: string;
  closed: boolean;
  runs: number;
}

interface Props {
  fmt: StaffFmt;
  onSaved: (s: StaffTaskSettings) => void;
}

const card = "rounded-v2-lg border border-v2-border bg-v2-surface p-4 shadow-v2-sm sm:p-5";

export default function TaskSettingsV2({ fmt, onSaved }: Props) {
  const { t, money, monthLabel } = fmt;
  const { showSuccess, showError } = useToast();
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [fines, setFines] = useState<Record<string, string>>({});
  const [grace, setGrace] = useState("24");
  const [limit, setLimit] = useState("30");
  const [months, setMonths] = useState<MonthState[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let off = false;
    api<{ settings: StaffTaskSettings; months: MonthState[] }>("/api/staff-tasks/settings").then((r) => {
      if (off) return;
      if (!r.ok) {
        setError(r.error);
        return;
      }
      const f: Record<string, string> = {};
      for (const p of PRIORITIES) f[String(p)] = String(r.settings.fines[String(p)] ?? 0);
      setFines(f);
      setGrace(String(r.settings.graceHours));
      setLimit(String(r.settings.limitPercent));
      setMonths(r.months);
      setLoaded(true);
    });
    return () => {
      off = true;
    };
  }, []);

  const pct = Math.min(100, Math.max(0, Number(limit) || 0));

  const save = async () => {
    setSaving(true);
    const body = {
      fines: Object.fromEntries(PRIORITIES.map((p) => [String(p), Number(fines[String(p)] || 0)])),
      graceHours: Number(grace) || 24,
      limitPercent: pct,
    };
    const r = await api<{ settings: StaffTaskSettings }>("/api/staff-tasks/settings", { method: "PUT", body });
    setSaving(false);
    if (!r.ok) return showError(r.error);
    onSaved(r.settings);
    setGrace(String(r.settings.graceHours));
    setLimit(String(r.settings.limitPercent));
    showSuccess(t("Sozlamalar saqlandi"));
  };

  if (!loaded) {
    return (
      <div className={`${card} text-v2-small ${error ? "text-v2-danger" : "text-v2-text-2"}`} role={error ? "alert" : undefined}>
        {error ? t(error) : t("Yuklanmoqda…")}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <section className={card}>
        <h2 className="text-v2-section text-v2-text">{t("Sozlamalar → Topshiriqlar")}</h2>

        <div className="mt-4">
          <div className="mb-2 text-v2-small font-medium text-v2-text">{t("Muhimlik darajasi bo'yicha jarima summasi")}</div>
          <div className="grid grid-cols-1 gap-3 min-[30rem]:grid-cols-2 min-[64rem]:grid-cols-5">
            {PRIORITIES.map((p) => (
              <div key={p} className="min-w-0">
                <FieldLabel htmlFor={`stk-fine-${p}`} className="font-normal">
                  {t("Muhimlik {n}", { n: p })}
                </FieldLabel>
                <MoneyField id={`stk-fine-${p}`} compact value={fines[String(p)] ?? ""} onChange={(v) => setFines((f) => ({ ...f, [String(p)]: v }))} />
              </div>
            ))}
          </div>
          <p className="mt-2 text-v2-caption font-normal text-v2-text-3">
            {t("Summa topshiriq yaratilgan paytda unga yozib olinadi — keyin o'zgartirilsa mavjud topshiriqlarga ta'sir qilmaydi.")}
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 min-[48rem]:grid-cols-2">
          <Field
            label={
              <>
                {t("Qayta muddat, soat")} <span className="font-normal text-v2-text-3">{t("(deadline o'tgach beriladigan bir martalik muddat)")}</span>
              </>
            }
            htmlFor="stk-grace"
          >
            <TextInput id="stk-grace" type="number" min={1} max={336} value={grace} onChange={(e) => setGrace(e.target.value)} />
          </Field>
          <Field
            label={
              <>
                {t("Oylik jarima limiti, oklad foizi")} <span className="font-normal text-v2-text-3">{t("(MK 312-modda: 30%, ichki tartib bilan 50% gacha)")}</span>
              </>
            }
            htmlFor="stk-limit"
            hint={t("Masalan, oklad 3 000 000 so'm bo'lsa, bir oyda ko'pi bilan {sum} ushlanadi.", { sum: money((3_000_000 * pct) / 100) })}
          >
            <TextInput id="stk-limit" type="number" min={0} max={100} value={limit} onChange={(e) => setLimit(e.target.value)} />
          </Field>
        </div>

        <div className="mt-5">
          <button type="button" onClick={save} disabled={saving} className={`${primaryBtn} disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("Sozlamalarni saqlash")}
          </button>
        </div>
      </section>

      <section className={card}>
        <h2 className="text-v2-section text-v2-text">{t("Oylik holati (Oylik moduli bilan bog'lanadi)")}</h2>
        <ul className="mt-3 grid grid-cols-1 gap-2 min-[30rem]:grid-cols-2 min-[64rem]:grid-cols-3">
          {months.map((m) => (
            <li key={m.month} className="flex items-center justify-between gap-2 rounded-v2-md border border-v2-border px-3 py-2 text-v2-body text-v2-text">
              <span>{monthLabel(m.month)}</span>
              <span className={`inline-flex h-6 items-center whitespace-nowrap rounded-v2-full px-2 text-v2-caption font-medium ${TONE_V2[m.closed ? "ok" : "gray"].chip}`}>
                {m.closed ? t("Oylik chiqarilgan") : t("Ochiq")}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-v2-caption font-normal text-v2-text-3">
          {t("Holat Moliya → Oylik chiqarishdan olinadi. Oylik chiqarilgan oydagi jarimani bekor qilib bo'lmaydi — tuzatish keyingi oyga alohida qator bilan yoziladi.")}
        </p>
      </section>
    </div>
  );
}
