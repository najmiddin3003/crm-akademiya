"use client";
import { CENTER_NAME, CENTER_SHORT, CENTER_INSTAGRAM_HANDLE } from "@/lib/center";

// Onest — dizayn shrifti (bu sahifa CRM qobig'isiz, shuning uchun o'zi yuklaydi).
import "@fontsource-variable/onest/wght.css";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, Loader2, Moon, Phone, Sun } from "lucide-react";
import { useLang, useT } from "@/components/shared/Language";
import { useTheme } from "@/components/shared/Theme";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { LANGS, type Lang } from "@/lib/i18n";
import { darajaInfo, hasDaraja, type LeadFan, type LeadYonalish } from "@/lib/leadSettings";
import { LANGS as LANG_LABELS } from "@/lib/navbar";
import { maskSurveyPhone, phone9, type SurveyConfig, type SurveySubmission } from "@/lib/survey";

// YANGI VERSIYA — OMMAVIY SO'ROVNOMA /sorovnoma («Bepul sinov darsiga yoziling»), 112-qism (13.12.2026).
// Eski components/leads/SurveyPage.tsx o'rniga. Dizayn manbasi — Sozlamalar → Lidlar dagi
// «Telefon ko'rinishi» (components/v2/settings/SurveySettingsV2.tsx → PhonePreview): belgi + markaz
// nomi, «Bepul sinov darsiga yoziling», yo'nalish plitkalari, chiplar, maydonlar, «Davom etish →».
// Qolgan qadamlar o'sha uslubda.
//
// MANTIQ eskisidan aynan: 3 qadam (yo'nalish → kurs/fan → daraja yoki sinf; filial + vaqt; ism,
// telefon, manba, izoh) + rahmat oynasi; POST /api/sorovnoma, bir xil tana (`ms`, `website` tuzoq
// maydoni, `ref`, `c`), bir xil validatsiya va xato matnlari; «sahifa yopiq» holati
// (yo'nalishlar bo'sh). Eski ko'rinish — /sorovnoma?classic=1 (app/sorovnoma/page.tsx).

type Step = 1 | 2 | 3 | 4;

/** "Ertalab (08:00–12:00)" → ["Ertalab", "08:00–12:00"]; "A — B" ham. */
function splitLabel(v: string): [string, string] {
  let m = /^(.*) — (.*)$/.exec(v);
  if (m) return [m[1], m[2]];
  m = /^(.*) \((.*)\)$/.exec(v);
  if (m) return [m[1], m[2]];
  return [v, ""];
}

/** Fanlar ro'yxati — ketma-ket bir xil `guruh`lilar bitta sarlavha ostida. */
function groupFans(fanlar: LeadFan[]): { nom: string; items: LeadFan[] }[] {
  const out: { nom: string; items: LeadFan[] }[] = [];
  for (const f of fanlar) {
    const g = f.guruh ?? "";
    const last = out[out.length - 1];
    if (last && last.nom === g) last.items.push(f);
    else out.push({ nom: g, items: [f] });
  }
  return out;
}

const smooth = () => (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth") as ScrollBehavior;

/** Sahifa ochilgandan beri o'tgan vaqt (ms) — faqat hodisa ichida chaqiriladi. */
const clockMs = () => performance.now();

/** `?ref=KOD` — referal havolasidan kelgan bo'lsa (29-qism). */
function refCode(): string {
  try {
    return (new URLSearchParams(window.location.search).get("ref") ?? "").trim().slice(0, 20);
  } catch {
    return "";
  }
}

const fieldCls =
  "h-10 w-full rounded-v2-md border border-v2-border-field bg-v2-surface px-3 text-v2-body text-v2-text placeholder:text-v2-text-3 focus-visible:outline-none focus-visible:border-v2-brand focus-visible:shadow-v2-focus";

/** Tanlanadigan variant — PhonePreview'dagi chip/plitka uslubida (tanlangani brend chegara + fon). */
function Opt({ on, title, sub, tel, onClick, className = "" }: { on: boolean; title: string; sub?: string; tel?: string; onClick: () => void; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex min-h-11 items-center gap-2 rounded-v2-md border px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
        on ? "border-v2-brand bg-v2-brand-bg text-v2-brand-text" : "border-v2-border bg-v2-surface text-v2-text hover:bg-v2-surface-2"
      } ${className}`}
    >
      <span className="min-w-0 flex-1">
        <span className="block text-v2-body font-medium">{title}</span>
        {sub && <span className="block text-v2-caption font-normal text-v2-text-2">{sub}</span>}
        {tel && (
          <span className="mt-0.5 flex items-center gap-1 text-v2-caption font-normal text-v2-text-2">
            <Phone className="size-3" aria-hidden />
            {tel}
          </span>
        )}
      </span>
      {on && <Check className="size-4 shrink-0" strokeWidth={2.5} aria-hidden />}
    </button>
  );
}

function QHead({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="mb-2.5">
      <div className="text-v2-caption font-normal text-v2-text-2">{eyebrow}</div>
      <h2 className="text-[15px] font-bold leading-5 text-v2-text">{title}</h2>
    </div>
  );
}

function Q({ children }: { children: ReactNode }) {
  return <div className="mt-5 first:mt-0">{children}</div>;
}

export default function SurveyPageV2({ config, campaign = null }: { config: SurveyConfig; campaign?: { code: string; source: string } | null }) {
  const { t } = useT();
  const [lang, setLang] = useLang();
  const [isDark, toggleTheme] = useTheme();
  const cfg = config;
  const [yonId, setYonId] = useState<string | null>(null);
  const [fan, setFan] = useState<string | null>(null);
  const [lvl, setLvl] = useState(0);
  const [test, setTest] = useState(false);
  const [sinf, setSinf] = useState("");
  const [filial, setFilial] = useState<number | null>(null);
  const [vaqt, setVaqt] = useState<string | null>(null);
  const [ism, setIsm] = useState("");
  const [tel, setTel] = useState("+998 ");
  const [manba, setManba] = useState<string | null>(campaign?.source || null);
  const [izoh, setIzoh] = useState("");
  const [website, setWebsite] = useState("");
  const [step, setStep] = useState<Step>(1);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const startedAt = useRef(0);

  const yon: LeadYonalish | null = cfg.yonalishlar.find((y) => y.id === yonId) ?? null;
  const daraja = yon ? hasDaraja(yon.id) : false;
  const branch = cfg.filiallar.find((b) => b.id === filial) ?? null;
  const steps = cfg.bosqichlar;
  const stepPct = 100 / Math.max(1, steps.length - 1);
  const info = darajaInfo({ lvl, test }, steps);
  const nearIdx = Math.round(lvl / stepPct);
  const cities = useMemo(() => [...new Set(cfg.filiallar.map((b) => b.shahar).filter(Boolean))].join(" · "), [cfg.filiallar]);
  const telDigits = phone9(tel);

  // To'ldirish vaqti sanog'i — sahifa ochilgan lahzadan (spamdan himoya).
  useEffect(() => {
    startedAt.current = clockMs();
  }, []);

  const scrollCard = () => requestAnimationFrame(() => cardRef.current?.scrollIntoView({ behavior: smooth(), block: "start" }));

  const pickYon = (id: string) => {
    const first = yonId === null;
    setYonId(id);
    setFan(null);
    setSinf("");
    setErr("");
    setStep(1);
    if (first) window.setTimeout(scrollCard, 60);
  };

  const pickFan = (nom: string) => {
    setFan(nom);
    setErr("");
  };

  const go = (n: Step) => {
    if (n === 2 && step === 1) {
      if (!yon) return setErr(t("Yo'nalishni tanlang."));
      if (!fan) return setErr(t("Kurs yoki fanni tanlang."));
      if (!daraja && !sinf) return setErr(t("Sinfni tanlang."));
    }
    if (n === 3 && step === 2) {
      if (!branch) return setErr(t("Filialni tanlang."));
      if (!vaqt) return setErr(t("Qulay vaqtni tanlang."));
    }
    setErr("");
    setStep(n);
    scrollCard();
  };

  const submit = async () => {
    if (ism.trim().length < 3) return setErr(t("Ism familiyani to'liq yozing."));
    if (phone9(tel).length !== 9) return setErr(t("Telefon raqamni to'liq kiriting."));
    if (!manba) return setErr(t("Bizni qayerdan eshitganingizni belgilang."));
    if (!yon || !fan || !branch || !vaqt) return setErr(t("Barcha savollarga javob bering."));
    setErr("");
    setSending(true);
    const body: SurveySubmission = {
      yonalish: yon.id,
      fan,
      ...(daraja ? { lvl, test } : { sinf }),
      filialId: branch.id,
      vaqt,
      ism: ism.trim(),
      tel,
      manba,
      izoh: izoh.trim(),
      ms: Math.round(clockMs() - startedAt.current),
      website,
      // Referal havolasi (29-qism): `/sorovnoma?ref=KOD` — lid taklif qiluvchiga yoziladi.
      ...(refCode() ? { ref: refCode() } : {}),
      // Kampaniya havolasi (36-qism): `/s/KOD` → `?c=KOD` — manba havoladan, lidga kampaniya kodi yoziladi.
      ...(campaign ? { c: campaign.code } : {}),
    };
    try {
      const res = await fetch("/api/sorovnoma", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => null);
      if (!data?.ok) {
        setErr(t(String(data?.error || "Yuborib bo'lmadi — birozdan keyin qayta urinib ko'ring.")));
        return;
      }
      setStep(4);
      scrollCard();
    } catch {
      setErr(t("Internet aloqasini tekshirib, qayta yuboring."));
    } finally {
      setSending(false);
    }
  };

  const reset = () => {
    setYonId(null);
    setFan(null);
    setLvl(0);
    setTest(false);
    setSinf("");
    setFilial(null);
    setVaqt(null);
    setIsm("");
    setTel("+998 ");
    setManba(null);
    setIzoh("");
    setErr("");
    setStep(1);
    startedAt.current = clockMs();
    window.scrollTo({ top: 0, behavior: smooth() });
  };

  const darajaText = info.test ? t("Daraja testi kerak") : info.aniq ? t(info.near) : t("{lo} — {hi} orasida", { lo: t(info.lo), hi: t(info.hi) });
  const errBox = err ? (
    <p role="alert" className="mt-4 rounded-v2-md bg-v2-danger-bg px-3 py-2 text-v2-small text-v2-danger">
      {err}
    </p>
  ) : null;

  return (
    <div data-ui="v2" className="min-h-dvh bg-v2-bg font-v2 text-v2-body text-v2-text">
      <header className="border-b border-v2-border bg-v2-surface">
        <div className="mx-auto flex h-16 max-w-[640px] items-center gap-3 px-4">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-v2-md bg-v2-brand text-[17px] font-bold text-v2-on-brand" aria-hidden>
            {(CENTER_SHORT || CENTER_NAME).trim().charAt(0).toUpperCase() || "T"}
          </span>
          <div className="min-w-0">
            <div className="truncate text-v2-body font-semibold text-v2-text">{t(CENTER_NAME)}</div>
            {CENTER_INSTAGRAM_HANDLE && <div className="truncate text-v2-caption font-normal text-v2-text-3">{CENTER_INSTAGRAM_HANDLE}</div>}
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <div role="group" aria-label={t("Til")} className="flex rounded-v2-md border border-v2-border bg-v2-surface-2 p-0.5">
              {LANGS.map((code: Lang) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`h-7 rounded-[6px] px-2 text-v2-caption font-medium transition-colors ${lang === code ? "bg-v2-surface text-v2-text shadow-v2-sm" : "text-v2-text-2 hover:text-v2-text"}`}
                >
                  {LANG_LABELS[code].short}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t("Kunduzgi rejim") : t("Tungi rejim")}
              title={isDark ? t("Kunduzgi rejim") : t("Tungi rejim")}
              className="inline-flex size-8 items-center justify-center rounded-v2-md text-v2-text-2 hover:bg-v2-surface-2 hover:text-v2-text focus-visible:outline-none focus-visible:shadow-v2-focus"
            >
              {isDark ? <Sun className="size-4" strokeWidth={1.75} /> : <Moon className="size-4" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pb-14 pt-8">
        <h1 className="text-[24px] font-bold leading-8 text-v2-text">
          <span className="text-v2-brand-text">{t("Bepul")}</span> {t("sinov darsiga yoziling")}
        </h1>

        {cfg.yonalishlar.length === 0 ? (
          <p className="mt-5 rounded-v2-md bg-v2-surface-2 p-4 text-v2-body text-v2-text-2">{t("So'rovnoma vaqtincha yopiq — filialga qo'ng'iroq qiling.")}</p>
        ) : (
          <>
            <p className="mt-5 text-v2-body font-semibold text-v2-text">{t("Nimani o'rganmoqchisiz?")}</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {cfg.yonalishlar.map((y) => (
                <button
                  key={y.id}
                  type="button"
                  aria-pressed={yonId === y.id}
                  onClick={() => pickYon(y.id)}
                  className={`flex min-h-14 items-center justify-center rounded-v2-md border px-2 text-center text-v2-body font-semibold transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
                    yonId === y.id ? "border-v2-brand bg-v2-brand-bg text-v2-brand-text" : "border-v2-border bg-v2-surface text-v2-text hover:bg-v2-surface-2"
                  }`}
                >
                  {t(y.nom)}
                </button>
              ))}
            </div>
          </>
        )}

        {yon && (
          <div ref={cardRef} className="mt-6 scroll-mt-4 rounded-v2-lg border border-v2-border bg-v2-surface p-4 shadow-v2-sm sm:p-5">
            {step < 4 && (
              <div className="mb-4 flex gap-1.5" aria-hidden="true">
                {[1, 2, 3].map((k) => (
                  <div key={k} className={`h-1 flex-1 rounded-full ${k <= step ? "bg-v2-brand" : "bg-v2-border-strong"}`} />
                ))}
              </div>
            )}

            {step === 1 && (
              <div key={`q1-${yon.id}`}>
                <Q>
                  <QHead eyebrow={t("1-qadam · {nom}", { nom: t(yon.nom) })} title={t(yon.savol)} />
                  {groupFans(yon.fanlar).map((g, gi) => (
                    <div key={gi} className={gi > 0 ? "mt-3" : ""}>
                      {g.nom && <p className="mb-1.5 text-v2-caption font-semibold uppercase tracking-wide text-v2-text-2">{t(g.nom)}</p>}
                      <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                        {g.items.map((f) => (
                          <Opt key={f.nom} on={fan === f.nom} title={t(f.nom)} onClick={() => pickFan(f.nom)} />
                        ))}
                      </div>
                    </div>
                  ))}
                </Q>

                {fan && daraja && (
                  <Q>
                    <QHead eyebrow={t(yon.nom)} title={t("Darajangiz")} />
                    <p className="mb-2 text-v2-small text-v2-text-2">{t("Tugmani o'zingizga yaqin joyga suring")}</p>
                    <div className={test ? "opacity-50" : ""}>
                      <p className="flex flex-wrap items-center justify-between gap-2 text-v2-body font-semibold text-v2-text">
                        <span>{darajaText}</span>
                        <span className="rounded-v2-full border border-v2-border px-2 py-0.5 text-v2-caption font-normal text-v2-text-2">
                          {info.test ? t("test") : info.aniq ? t("aniq bosqich") : t("{near} ga yaqin", { near: t(info.near) })}
                        </span>
                      </p>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={lvl}
                        disabled={test}
                        aria-label={t("Daraja bosqichi")}
                        style={{ "--p": `${lvl}%`, accentColor: "var(--color-v2-brand)" } as CSSProperties}
                        onChange={(e) => setLvl(Number(e.target.value))}
                        className="mt-3 h-6 w-full cursor-pointer"
                      />
                      <div className="mt-1 flex justify-between gap-1">
                        {steps.map((s, i) => (
                          <span key={s} className={`min-w-0 flex-1 text-center text-v2-caption leading-4 first:text-left last:text-right ${!test && i === nearIdx ? "font-semibold text-v2-brand-text" : "text-v2-text-3"}`}>
                            <span className="max-sm:hidden">{t(s)}</span>
                            <span className="sm:hidden">{i}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                    <label className="mt-3 flex cursor-pointer items-start gap-2 text-v2-small text-v2-text">
                      <input type="checkbox" checked={test} onChange={(e) => setTest(e.target.checked)} className="mt-0.5 size-4 shrink-0" style={{ accentColor: "var(--color-v2-brand)" }} />
                      <span>
                        {t("Bilmayman —")} <b>{t("daraja testi")}</b> {t("topshiraman")}
                      </span>
                    </label>
                  </Q>
                )}

                {fan && !daraja && (
                  <Q>
                    <QHead eyebrow={t("O'quvchi")} title={t("Nechanchi sinf?")} />
                    <div className="flex flex-wrap gap-2" role="group" aria-label={t("Nechanchi sinf?")}>
                      {cfg.sinflar.map((v) => {
                        const n = parseInt(v, 10);
                        const on = sinf === v;
                        return (
                          <button
                            key={v}
                            type="button"
                            aria-pressed={on}
                            title={t(v)}
                            onClick={() => {
                              setSinf(v);
                              setErr("");
                            }}
                            className={`inline-flex h-10 min-w-14 items-center justify-center rounded-v2-md border px-3 text-v2-body font-medium transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
                              on ? "border-v2-brand bg-v2-brand-bg text-v2-brand-text" : "border-v2-border bg-v2-surface text-v2-text hover:bg-v2-surface-2"
                            }`}
                          >
                            {Number.isNaN(n) ? t(v) : `${n} ${t("sinf")}`}
                          </button>
                        );
                      })}
                    </div>
                  </Q>
                )}

                {errBox}
                <button type="button" className={`${primaryBtn} mt-5 h-10 w-full justify-center`} onClick={() => go(2)}>
                  {t("Davom etish →")}
                </button>
              </div>
            )}

            {step === 2 && (
              <div key="q2">
                <Q>
                  <QHead eyebrow={t("2-qadam")} title={t("Qaysi filial?")} />
                  <div className="grid gap-2">
                    {cfg.filiallar.map((b) => (
                      <Opt
                        key={b.id}
                        on={filial === b.id}
                        title={b.nom}
                        sub={b.manzil}
                        tel={b.telefon}
                        onClick={() => {
                          setFilial(b.id);
                          setErr("");
                        }}
                      />
                    ))}
                  </div>
                </Q>
                <Q>
                  <QHead eyebrow={t("2-qadam")} title={t("Qaysi vaqt qulay?")} />
                  <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                    {cfg.vaqtlar.map((v) => {
                      const [title, sub] = splitLabel(v);
                      return (
                        <Opt
                          key={v}
                          on={vaqt === v}
                          title={t(title)}
                          sub={sub}
                          onClick={() => {
                            setVaqt(v);
                            setErr("");
                          }}
                        />
                      );
                    })}
                  </div>
                </Q>
                {errBox}
                <div className="mt-5 flex gap-2">
                  <button type="button" className={`${secondaryBtn} h-10 flex-1 justify-center`} onClick={() => go(1)}>
                    {t("← Orqaga")}
                  </button>
                  <button type="button" className={`${primaryBtn} h-10 flex-1 justify-center`} onClick={() => go(3)}>
                    {t("Davom etish →")}
                  </button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div key="q3">
                <QHead eyebrow={t("3-qadam")} title={t("Siz bilan qanday bog'lanamiz?")} />
                <div className="grid gap-3 min-[420px]:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-v2-small font-semibold text-v2-text">{t("Ism familiya")}</span>
                    <input className={fieldCls} value={ism} maxLength={80} placeholder={t("Ismingiz")} autoComplete="name" onChange={(e) => setIsm(e.target.value)} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-v2-small font-semibold text-v2-text">{t("Telefon")}</span>
                    <input
                      className={fieldCls}
                      value={tel}
                      inputMode="tel"
                      autoComplete="tel-national"
                      placeholder="+998 __ ___ __ __"
                      onChange={(e) => setTel(maskSurveyPhone(e.target.value))}
                    />
                  </label>
                </div>
                {/* Yashirin maydon — odam ko'rmaydi va to'ldirmaydi; bot to'ldiradi. */}
                <label className="absolute -left-[9999px] size-px overflow-hidden" aria-hidden="true">
                  Website
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>
                {!campaign?.source && (
                  <Q>
                    <QHead eyebrow={t("3-qadam")} title={t("Bizni qayerdan bildingiz?")} />
                    <div className="grid grid-cols-1 gap-2 min-[420px]:grid-cols-2">
                      {cfg.manbalar.map((m) => (
                        <Opt
                          key={m}
                          on={manba === m}
                          title={t(m)}
                          onClick={() => {
                            setManba(m);
                            setErr("");
                          }}
                        />
                      ))}
                    </div>
                  </Q>
                )}
                <label className="mt-5 block">
                  <span className="mb-1 block text-v2-small font-semibold text-v2-text">{t("Izoh (ixtiyoriy)")}</span>
                  <textarea className={`${fieldCls} h-auto py-2`} rows={2} maxLength={500} value={izoh} onChange={(e) => setIzoh(e.target.value)} />
                </label>
                {errBox}
                <div className="mt-5 flex gap-2">
                  <button type="button" className={`${secondaryBtn} h-10 flex-1 justify-center`} onClick={() => go(2)} disabled={sending}>
                    {t("← Orqaga")}
                  </button>
                  <button type="button" className={`${primaryBtn} h-10 flex-1 justify-center`} onClick={() => void submit()} disabled={sending}>
                    {sending && <Loader2 className="size-4 animate-spin" />}
                    {t("Yuborish")}
                  </button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div key="q4" className="py-2 text-center">
                <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-v2-success-bg text-v2-success" aria-hidden>
                  <Check className="size-7" strokeWidth={2.5} />
                </span>
                <h2 className="mt-3 text-[20px] font-semibold text-v2-text">{t("Qabul qilindi!")}</h2>
                <p className="mt-1 text-v2-body text-v2-text-2">{t("24 soat ichida {tel} raqamiga qo'ng'iroq qilamiz.", { tel: telDigits ? maskSurveyPhone(telDigits) : tel })}</p>
                <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 rounded-v2-md bg-v2-surface-2 p-3 text-left text-v2-small">
                  <dt className="text-v2-text-2">{t("Kurs")}</dt>
                  <dd className="font-medium text-v2-text">{fan ? t(fan) : "—"}</dd>
                  {daraja ? (
                    <>
                      <dt className="text-v2-text-2">{t("Daraja")}</dt>
                      <dd className="font-medium text-v2-text">{darajaText}</dd>
                    </>
                  ) : (
                    <>
                      <dt className="text-v2-text-2">{t("Sinf")}</dt>
                      <dd className="font-medium text-v2-text">{sinf ? t(sinf) : "—"}</dd>
                    </>
                  )}
                  <dt className="text-v2-text-2">{t("Filial")}</dt>
                  <dd className="font-medium text-v2-text">{branch?.nom ?? "—"}</dd>
                  <dt className="text-v2-text-2">{t("Vaqt")}</dt>
                  <dd className="font-medium text-v2-text">{vaqt ? t(vaqt) : "—"}</dd>
                </dl>
                {branch?.telefon && (
                  <p className="mt-4 text-v2-small text-v2-text-2">
                    {t("Savol bo'lsa:")}{" "}
                    <a href={`tel:+998${phone9(branch.telefon)}`} className="inline-flex items-center gap-1 font-medium text-v2-brand-text hover:underline">
                      <Phone className="size-3.5" aria-hidden />
                      {branch.telefon}
                    </a>
                  </p>
                )}
                <button type="button" className={`${secondaryBtn} mt-5 h-10`} onClick={reset}>
                  {t("Yana ariza qoldirish")}
                </button>
              </div>
            )}
          </div>
        )}

        {cities && <p className="mt-6 text-center text-v2-caption text-v2-text-3">{cities}</p>}
      </main>
    </div>
  );
}
