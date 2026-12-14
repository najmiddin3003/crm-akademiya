"use client";

import { useEffect, useRef, useState } from "react";
import { Info, Loader2 } from "lucide-react";
import V2Switch from "@/components/v2/ui/V2Switch";
import V2Select from "@/components/v2/ui/V2Select";
import { Field, TextInput, fieldCls } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import { useBranches } from "@/hooks/useBranches";
import {
  AUTO_SMS_ABSENT_STATUSES,
  AUTO_SMS_ABSENT_SUBS,
  AUTO_SMS_DEFAULTS,
  AUTO_SMS_SCENARIOS,
} from "@/constants/settingsAutoSms";

// YANGI VERSIYA — SOZLAMALAR → SOTUV VA MARKETING → «AVTO SMS» (104-qism, 13.12.2026).
// Eski components/settings/AutoSmsTab.tsx o'rniga (u o'zgarmadi). `SettingsFrameV2` ichida chiziladi.
//
//   • Yuqorida — halol izoh (avtomatik yuborish hali ishlamaydi, matnlar «SMS yuborish» oynasida
//     shablon bo'ladi) va filial tanlovi.
//   • Har hodisa uchun alohida karta: almashtirgich, qo'shimcha maydonlar («Darsga kelmasa» —
//     davomat holati va necha minutdan keyin; «Ketma-ket davomat» — necha kun), xabar matni va
//     o'zgaruvchilar jadvali (kalit bosilsa matnning KURSOR joyiga qo'shiladi).
//   • «Darsga kelmasa» da — «Bolaga» va «Ota-onaga» ost-bloklari (har birida o'z toggli va matni).
//   • Saqlash qatori — o'zgarish bo'lganda chiqadi (Bekor qilish / Saqlash).
//
// Saqlash AYNAN eskisidek: PUT /api/settings, kalit «sale-marketing.auto-sms», hujjat shakli
// { enabled, branch, scenarios: { <kalit>: { on, text, ...qo'shimcha } } } — uni
// components/v2/students/SmsDialogV2.tsx va components/orders/SmsModal.tsx o'qiydi.
// `enabled` eskidek UI'da ko'rsatilmaydi, lekin hujjatda saqlanib qoladi.

const STORAGE_KEY = "sale-marketing.auto-sms";

interface VarDef {
  key: string;
  desc: string;
}

interface ScenarioDef {
  key: string;
  title: string;
  default: boolean;
  extra?: string;
  vars: VarDef[];
}

interface SubDef {
  key: string;
  title: string;
  default: boolean;
  vars: VarDef[];
}

interface SubBlock {
  on: boolean;
  text: string;
}

interface Scenario {
  on: boolean;
  text?: string;
  // "Darsga kelmasa" uchun
  status?: string;
  delayMinutes?: number | "";
  // "Ketma-ket davomat" uchun
  days?: number | "";
  [key: string]: unknown;
}

interface AutoSmsData {
  enabled: boolean;
  branch: string;
  scenarios: Record<string, Scenario>;
}

const SCENARIOS = AUTO_SMS_SCENARIOS as unknown as ScenarioDef[];
const SUBS = AUTO_SMS_ABSENT_SUBS as unknown as SubDef[];

// Boshlang'ich `branch` — "Tanlang" o'rinbosari (constants/settingsAutoSms.js); filiallar bazadan
// kelgani uchun u hech qachon haqiqiy nomga mos kelmaydi — bo'sh satr «tanlanmagan» degani.
const DEFAULTS: AutoSmsData = {
  ...(AUTO_SMS_DEFAULTS as unknown as AutoSmsData),
  branch: "",
};

// `scenarios` ichma-ich obyekt: har ssenariy va ost-bloklar alohida birlashtiriladi — yangi maydon
// qo'shilganda eski hujjat buzilmasin.
function withDefaults(saved?: Partial<AutoSmsData>): AutoSmsData {
  const savedScenarios = (saved?.scenarios ?? {}) as Record<string, Partial<Scenario>>;
  return {
    ...DEFAULTS,
    ...(saved ?? {}),
    scenarios: Object.fromEntries(
      SCENARIOS.map((s) => {
        const base = DEFAULTS.scenarios[s.key];
        const cur = savedScenarios[s.key] ?? {};
        const merged: Scenario = { ...base, ...cur };
        for (const sub of SUBS) {
          if (!base[sub.key]) continue;
          merged[sub.key] = {
            ...(base[sub.key] as SubBlock),
            ...((cur[sub.key] as Partial<SubBlock>) ?? {}),
          };
        }
        return [s.key, merged];
      }),
    ),
  };
}

const card = "rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm";

export default function AutoSmsV2() {
  const { t } = useT();
  const { branches, loading: branchesLoading } = useBranches();
  // Takror nom bir marta: 1+2 «Akademiya Chortoq» ikkala bino hujjatida bir xil.
  const branchNames = [...new Set(branches.map((b) => b.name).filter(Boolean))];
  const { showSuccess, showError } = useToast();
  const [data, setData] = useState<AutoSmsData>(withDefaults);
  const [saved, setSaved] = useState<AutoSmsData>(data);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let off = false;
    fetch(`/api/settings?key=${encodeURIComponent(STORAGE_KEY)}`)
      .then((r) => r.json())
      .then((d) => {
        if (off) return;
        if (!d?.ok) return setFailed(true);
        const merged = withDefaults(d.values as Partial<AutoSmsData>);
        setSaved(merged);
        setData(merged);
      })
      .catch(() => !off && setFailed(true))
      .finally(() => {
        if (!off) setLoading(false);
      });
    return () => {
      off = true;
    };
  }, []);

  const dirty = JSON.stringify(data) !== JSON.stringify(saved);

  function setScenario(key: string, patch: Partial<Scenario>) {
    setData((prev) => ({
      ...prev,
      scenarios: { ...prev.scenarios, [key]: { ...prev.scenarios[key], ...patch } },
    }));
  }

  function setSub(key: string, subKey: string, patch: Partial<SubBlock>) {
    setData((prev) => {
      const sc = prev.scenarios[key];
      const sub = { ...(sc[subKey] as SubBlock), ...patch };
      return { ...prev, scenarios: { ...prev.scenarios, [key]: { ...sc, [subKey]: sub } } };
    });
  }

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: STORAGE_KEY, values: data }),
      });
      const resData = await res.json();
      if (!resData.ok) {
        showError(t(resData.error || "Saqlanmadi"));
        return;
      }
      setSaved(data);
      showSuccess(t("Sozlamalar saqlandi"));
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center gap-2 p-6 text-v2-small text-v2-text-3">
        <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
      </div>
    );
  }

  const numberChange = (v: string): number | "" => (v === "" ? "" : Number(v));

  return (
    <div className="flex min-h-full shrink-0 flex-col gap-4 p-4 sm:p-6 lg:px-8">
      <div className="min-w-0 max-w-[44rem]">
        <div className="text-v2-caption text-v2-text-2">{t("Sotuv va marketing")}</div>
        <h1 className="mt-0.5 text-[20px] font-semibold leading-7 text-v2-text">{t("Avto sms")}</h1>
      </div>

      {failed && (
        <p className="flex items-start gap-2 rounded-v2-md border border-v2-warning/40 bg-v2-warning-bg px-3 py-2 text-v2-small text-v2-text">
          <Info className="mt-0.5 size-4 shrink-0 text-v2-warning" strokeWidth={1.75} aria-hidden />
          {t("Saqlangan sozlamalarni yuklab bo'lmadi — boshlang'ich qiymatlar ko'rsatilmoqda")}
        </p>
      )}

      <section className={`${card} max-w-[44rem] space-y-3 p-4`}>
        <h2 className="text-v2-section text-v2-text">{t("Avto sms yoqish")}</h2>
        {/* NEGA BU IZOH BOR: tizimda hodisani kutib turadigan rejalashtiruvchi yo'q — qiymatlar
            saqlanadi, SMS'ni avtomatik yuboradigan kod yo'q. Matnlarni faqat qo'lda yuborish
            oynalari (SmsDialogV2, SmsModal) shablon sifatida oladi. */}
        <p className="flex items-start gap-2 rounded-v2-md bg-v2-surface-2 px-3 py-2 text-v2-small text-v2-text-2">
          <Info className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {t("Xabar matnlari «SMS yuborish» oynasida tayyor shablon bo'lib chiqadi va shu yerdan qo'lda yuboriladi. Avtomatik yuborish esa hali ishlamaydi: belgilar, filial va vaqt qiymatlari saqlanadi, lekin ularni kutib turadigan xizmat yo'q.")}
        </p>
        <Field label={t("Filiallar")}>
          <V2Select
            label={t("Filiallar")}
            value={branchNames.includes(data.branch) ? data.branch : ""}
            onChange={(v) => setData((p) => ({ ...p, branch: v }))}
            options={branchNames.map((b) => ({ value: b, label: b }))}
            placeholder={branchesLoading ? t("Yuklanmoqda…") : branchNames.length === 0 ? t("Filial qo'shilmagan") : t("Tanlang")}
            clearable
          />
        </Field>
      </section>

      {SCENARIOS.map((s) => {
        const sc = data.scenarios[s.key];
        return (
          <section key={s.key} className={`${card} max-w-[44rem] p-4`}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-v2-section text-v2-text">{t(s.title)}</h2>
              <V2Switch checked={sc.on} onChange={(v) => setScenario(s.key, { on: v })} title={t(s.title)} />
            </div>

            {s.extra === "absent" && (
              <div className="mt-3 space-y-3">
                <Field label={t("Davomat holati")}>
                  <V2Select
                    label={t("Davomat holati")}
                    value={String(sc.status ?? "")}
                    onChange={(v) => setScenario(s.key, { status: v })}
                    options={(AUTO_SMS_ABSENT_STATUSES as string[]).map((st) => ({ value: st, label: t(st) }))}
                  />
                </Field>
                <div className="flex flex-wrap items-center gap-2 text-v2-small text-v2-text">
                  <span>{t("Yo'qlama qilgandan")}</span>
                  <TextInput
                    type="number"
                    // Bo'sh maydonni 0 ga aylantirmaymiz — tozalab qayta yozish imkoni qolsin.
                    value={String(sc.delayMinutes ?? "")}
                    onChange={(e) => setScenario(s.key, { delayMinutes: numberChange(e.target.value) })}
                    aria-label={t("minut")}
                    className="w-24"
                  />
                  <span>{t("minut keyin sms yuborsin")}</span>
                </div>
              </div>
            )}

            {s.extra === "consecutive" && (
              <div className="mt-3 flex flex-wrap items-center gap-2 text-v2-small text-v2-text">
                <span>{t("Ketma-ket")}</span>
                <TextInput
                  type="number"
                  value={String(sc.days ?? "")}
                  onChange={(e) => setScenario(s.key, { days: numberChange(e.target.value) })}
                  aria-label={t("kun")}
                  className="w-24"
                />
                <span>{t("kun")}</span>
              </div>
            )}

            {s.vars.length > 0 && (
              <MessageBlock value={String(sc.text ?? "")} vars={s.vars} onChange={(v) => setScenario(s.key, { text: v })} />
            )}

            {/* "Darsga kelmasa" da xabar ikki manzilga ketadi — har birining o'z toggli, matni va jadvali bor. */}
            {s.extra === "absent" &&
              SUBS.map((sub) => {
                const sb = sc[sub.key] as SubBlock;
                return (
                  <div key={sub.key} className="mt-3 rounded-v2-md border border-v2-border p-3">
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-v2-small font-semibold text-v2-text">{t(sub.title)}</span>
                      <V2Switch checked={sb.on} onChange={(v) => setSub(s.key, sub.key, { on: v })} title={t(sub.title)} />
                    </div>
                    <MessageBlock value={sb.text} vars={sub.vars} onChange={(v) => setSub(s.key, sub.key, { text: v })} />
                  </div>
                );
              })}
          </section>
        );
      })}

      {dirty && (
        <div className="sticky bottom-0 z-20 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-v2-border bg-v2-surface px-5 py-3 shadow-v2-md sm:-mx-6 lg:-mx-8">
          <span className="size-2 rounded-full bg-v2-warning" aria-hidden />
          <span className="min-w-0 flex-1 text-v2-small font-semibold text-v2-text">{t("O'zgarishlar saqlanmagan")}</span>
          <button type="button" onClick={() => setData(saved)} disabled={saving} className={secondaryBtn}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} disabled:opacity-60`}>
            {saving ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </div>
      )}
    </div>
  );
}

/** Xabar matni + o'zgaruvchilar jadvali. Kalit bosilsa — matnning kursor joyiga qo'shiladi. */
function MessageBlock({ value, vars, onChange }: { value: string; vars: VarDef[]; onChange: (v: string) => void }) {
  const { t } = useT();
  const ref = useRef<HTMLTextAreaElement>(null);

  function insert(v: string) {
    const el = ref.current;
    // Kursor ma'lum bo'lmasa (maydon bosilmagan) — oxiriga, ortiqcha bo'shliqsiz (eskisidek).
    if (!el || document.activeElement !== el) {
      const base = value.replace(/\s+$/, "");
      onChange(base ? `${base} ${v}` : v);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? start;
    onChange(value.slice(0, start) + v + value.slice(end));
    const pos = start + v.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  }

  const rowCls = "grid grid-cols-[minmax(0,11rem)_minmax(0,1fr)] items-center";
  return (
    <>
      <Field label={t("Xabar matni")} className="mt-3">
        <textarea ref={ref} rows={3} value={value} onChange={(e) => onChange(e.target.value)} className={fieldCls("default", "h-auto py-2")} />
      </Field>
      <div className="mt-3">
        <div className="mb-1 text-v2-caption font-semibold text-v2-text-3">{t("Mavjud o'zgaruvchilar")}</div>
        <div className="overflow-x-auto rounded-v2-md border border-v2-border">
          <div className="min-w-[20rem]">
            <div className={`${rowCls} bg-v2-surface-2 text-v2-caption font-medium text-v2-text-2`}>
              <div className="px-3 py-2">{t("Key")}</div>
              <div className="px-3 py-2">{t("Tavsif")}</div>
            </div>
            <div className="divide-y divide-v2-border border-t border-v2-border">
              {vars.map((v) => (
                <div key={v.key} className={rowCls}>
                  <div className="px-3 py-1.5">
                    <button
                      type="button"
                      // mousedown'da fokus textarea'dan ketmasin — kursor joyi saqlansin.
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => insert(v.key)}
                      className="rounded-v2-sm text-v2-caption font-semibold text-v2-brand-text hover:underline focus-visible:outline-none focus-visible:shadow-v2-focus"
                    >
                      {v.key}
                    </button>
                  </div>
                  <div className="px-3 py-1.5 text-v2-caption font-normal text-v2-text-2">{t(v.desc)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
