"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, Info, Loader2, Lock, RefreshCw, Send } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { useNotifications } from "@/components/shared/NotificationsProvider";
import { useToast } from "@/components/ui/Toast";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import { ApiError, fetchJson } from "@/lib/fetchJson";
import type { MyNotifRow, MyNotifView } from "@/lib/myNotifications";
import { emitNotifyPrefs } from "./MyNotificationsPrefs";

// YANGI VERSIYA — «BILDIRISHNOMA SOZLAMALARI» (23-qism, rasm «Telefon — Bildirishnoma sozlamalari (o'qituvchi)»,
// 02.12.2026). Telefon birinchi: kompyuterda ham shu tor ustun markazda.
//
// Bo'limlar: Kanal (Tizim ichida — yoqilgan; Telegram — keyingi bosqichda), «Doim keladi» (qulf, o'chirilmaydigan
// switch, rahbar belgilagan «Muhim»), «O'zingiz tanlaysiz» (switch darhol saqlanadi), «Qo'ng'iroqqa hali kelmaydi»
// (rolingizga tegishli, lekin tizimda hali ulanmagan — switch yo'q, hozir qayerga borishi yoziladi).
// Qaysi hodisa kimga borishi va halol holat — lib/myNotifications.ts; server — /api/my-notifications.

const URL = "/api/my-notifications";

function Switch({ checked, onChange, label, disabled, locked }: { checked: boolean; onChange?: (on: boolean) => void; label: string; disabled?: boolean; locked?: boolean }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      aria-disabled={locked || disabled ? true : undefined}
      disabled={locked || disabled}
      onClick={() => onChange?.(!checked)}
      className={`relative h-[26px] w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
        checked ? "bg-v2-brand" : "bg-v2-border-strong"
      } ${locked ? "cursor-not-allowed opacity-45" : disabled ? "cursor-wait opacity-70" : "cursor-pointer"}`}
    >
      {/* Inline transform — klass generatsiyasiga bog'liq emas (NotificationRulesV2 izohi). */}
      <span
        aria-hidden
        className="absolute left-0 top-[2px] size-[22px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-transform"
        style={{ transform: `translateX(${checked ? 20 : 2}px)` }}
      />
    </button>
  );
}

function SectionHead({ title, note }: { title: string; note?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 px-5 pb-2 pt-[18px]">
      <h2 className="text-[13px] font-semibold leading-[18px] text-v2-text-2">{title}</h2>
      {note ? <span className="text-[12.5px] leading-4 text-v2-text-3">{note}</span> : null}
    </div>
  );
}

function Card({ label, children }: { label?: string; children: ReactNode }) {
  return (
    <section aria-label={label} className="mx-3 overflow-hidden rounded-[12px] border border-v2-border bg-v2-surface">
      {children}
    </section>
  );
}

function ImportantBadge({ text }: { text: string }) {
  return (
    <span className="mr-1 inline-flex h-[18px] items-center whitespace-nowrap rounded-[6px] bg-v2-danger-bg px-1.5 align-[1px] text-[11px] font-bold text-v2-danger">
      {text}
    </span>
  );
}

export default function MyNotificationsV2() {
  const { t } = useT();
  const router = useRouter();
  const { showError } = useToast();
  const { reload: reloadBell } = useNotifications();
  const [view, setView] = useState<MyNotifView | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetchJson<MyNotifView>(URL)
      .then((d) => {
        if (!alive) return;
        setView(d);
        setFailed(false);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [attempt]);

  const offOf = (v: MyNotifView) => v.rows.filter((r) => r.section === "choice" && !r.on).map((r) => r.key);

  async function toggle(row: MyNotifRow, on: boolean) {
    if (!view || busy) return;
    const prev = view;
    // Darhol ko'rinadi; server rad etsa — orqaga qaytadi.
    setView({ ...view, rows: view.rows.map((r) => (r.key === row.key ? { ...r, on } : r)) });
    setBusy(row.key);
    try {
      const d = await fetchJson<MyNotifView>(URL, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: row.key, on }),
      });
      setView(d);
      emitNotifyPrefs(offOf(d));
      // Qo'ng'iroq ro'yxati darhol yangi tanlov bo'yicha (lid manbasi server tomonda kesiladi).
      reloadBell();
    } catch (e) {
      setView(prev);
      showError(t(e instanceof ApiError && e.status === 400 ? "Bu bildirishnomani o'zgartirib bo'lmaydi" : "Saqlanmadi"));
    } finally {
      setBusy(null);
    }
  }

  const goBack = () => {
    if (window.history.length > 1) router.back();
    else router.push("/home");
  };

  const subOf = (r: MyNotifRow) => (r.subN !== undefined ? t(r.sub, { n: r.subN }) : t(r.sub));

  const rowShell = (r: MyNotifRow, i: number, right: ReactNode, sub: ReactNode) => (
    <div key={r.key} className={`flex min-h-16 items-center gap-3 py-2.5 pl-4 pr-3.5 ${i > 0 ? "border-t border-v2-border" : ""}`}>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="text-[15px] font-semibold leading-[21px] text-v2-text">{t(r.label)}</span>
        <span className="text-[13px] leading-[18px] text-v2-text-3">{sub}</span>
        {r.note && r.section !== "later" ? <span className="text-[12px] leading-4 text-v2-text-3">{t(r.note)}</span> : null}
      </span>
      {right}
    </div>
  );

  const header = (
    <header className="flex h-[60px] items-center gap-0.5 border-b border-v2-border bg-v2-surface pl-1.5 pr-2.5">
      <button
        type="button"
        onClick={goBack}
        aria-label={t("Orqaga")}
        title={t("Orqaga")}
        className="flex size-11 shrink-0 items-center justify-center rounded-[10px] text-v2-text transition-colors hover:bg-v2-hover focus-visible:outline-none focus-visible:shadow-v2-focus"
      >
        <ArrowLeft className="size-[22px]" strokeWidth={1.75} aria-hidden />
      </button>
      <span className="flex min-w-0 flex-1 flex-col px-1">
        <h1 className="truncate text-[16px] font-semibold leading-[21px] text-v2-text">{t("Bildirishnoma sozlamalari")}</h1>
        {view ? (
          <span className="truncate text-[12.5px] leading-4 text-v2-text-3">{[view.name, view.roleLabel ? t(view.roleLabel) : ""].filter(Boolean).join(" · ")}</span>
        ) : null}
      </span>
    </header>
  );

  if (failed && !view) {
    return (
      <div data-ui="v2" className="min-h-full bg-v2-bg font-v2 text-v2-text">
        <div className="mx-auto max-w-[560px]">
          {header}
          <div className="m-3 rounded-[12px] border border-v2-border bg-v2-surface p-5">
            <p className="text-v2-body text-v2-text-2">{t("Yuklanmadi")}</p>
            <button type="button" onClick={() => setAttempt((n) => n + 1)} className={`${secondaryBtn} mt-3`}>
              <RefreshCw className="size-4" strokeWidth={1.75} aria-hidden />
              {t("Qayta urinish")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const always = view?.rows.filter((r) => r.section === "always") ?? [];
  const choice = view?.rows.filter((r) => r.section === "choice") ?? [];
  const later = view?.rows.filter((r) => r.section === "later") ?? [];

  return (
    <div data-ui="v2" className="min-h-full bg-v2-bg font-v2 text-[14px] leading-5 text-v2-text">
      <div className="mx-auto max-w-[560px] pb-7 md:pt-4">
        {header}

        {!view ? (
          <div className="flex items-center gap-2 p-6 text-v2-small text-v2-text-3">
            <Loader2 className="size-4 animate-spin" aria-hidden />
            {t("Yuklanmoqda…")}
          </div>
        ) : (
          <>
            {/* Kassa egalarida qo'ng'iroq vaqtincha o'chiq — tanlovlar shuning uchun «hali kelmaydi» bo'limida. */}
            {view.bellOff && (
              <p className="mx-3 mt-3 flex items-start gap-2 rounded-[12px] bg-v2-warning-bg px-3.5 py-2.5 text-[13px] leading-[19px] text-v2-text">
                <Info className="mt-px size-4 shrink-0 text-v2-warning" strokeWidth={1.75} aria-hidden />
                <span>{t("Kassa egalarida qo'ng'iroq vaqtincha o'chiq (markaz qarori). E'lonlar ko'rinaveradi.")}</span>
              </p>
            )}

            {/* 1. Kanal */}
            <SectionHead title={t("Kanal")} />
            <Card label={t("Kanal")}>
              <div className="flex min-h-16 items-center gap-3 py-2.5 pl-4 pr-3.5">
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[15px] font-semibold leading-[21px]">{t("Tizim ichida")}</span>
                  <span className="text-[13px] leading-[18px] text-v2-text-3">{t("Qo'ng'iroq belgisida va bildirishnomalar ro'yxatida")}</span>
                </span>
                <span className="inline-flex items-center gap-[5px] text-[13px] font-semibold text-v2-success">
                  <Check className="size-4" strokeWidth={2.25} aria-hidden />
                  {t("Yoqilgan")}
                </span>
              </div>
              <div className="flex min-h-[52px] items-center gap-3 border-t border-dashed border-v2-border-strong px-4 py-2 text-v2-text-3">
                <Send className="size-[17px] shrink-0" strokeWidth={1.75} aria-hidden />
                <span className="flex-1 text-[14px] leading-5">{t("Telegram — keyingi bosqichda")}</span>
              </div>
            </Card>

            {/* 2. Doim keladi — qulfli va «Muhim» */}
            {always.length > 0 && (
              <>
                <SectionHead title={t("Doim keladi")} note={t("o'chirib bo'lmaydi")} />
                <Card label={t("Doim keladi")}>
                  {always.map((r, i) =>
                    rowShell(
                      r,
                      i,
                      <span className="inline-flex shrink-0 items-center gap-2.5">
                        <Lock className="size-4 shrink-0 text-v2-text-3" strokeWidth={1.75} aria-hidden />
                        <Switch checked locked label={`${t(r.label)}: ${t("o'chirib bo'lmaydi")}`} />
                      </span>,
                      r.important ? (
                        <>
                          <ImportantBadge text={t("Muhim")} />
                          {t("rahbar belgilagan")} · {subOf(r)}
                        </>
                      ) : (
                        subOf(r)
                      ),
                    ),
                  )}
                </Card>
              </>
            )}

            {/* 3. O'zingiz tanlaysiz — darhol saqlanadi */}
            {choice.length > 0 && (
              <>
                <SectionHead title={t("O'zingiz tanlaysiz")} note={t("darhol saqlanadi")} />
                <Card label={t("O'zingiz tanlaysiz")}>
                  {choice.map((r, i) =>
                    rowShell(
                      r,
                      i,
                      <Switch checked={r.on} disabled={busy !== null} label={t(r.label)} onChange={(on) => void toggle(r, on)} />,
                      // E'lonlar o'chirilsa ham ro'yxatda turadi — faqat «yangi» belgisi chiqmaydi.
                      r.key === "announcements" && !r.on ? t("O'chiq · E'lonlar bo'limida baribir ko'rinadi") : subOf(r),
                    ),
                  )}
                </Card>
              </>
            )}

            {/* 4. Rolingizga tegishli, lekin qo'ng'iroqqa hali ulanmagan — yolg'on switch chizilmaydi. */}
            {later.length > 0 && (
              <>
                <SectionHead title={t("Qo'ng'iroqqa hali kelmaydi")} note={t("tez orada")} />
                <Card label={t("Qo'ng'iroqqa hali kelmaydi")}>
                  {later.map((r, i) => (
                    <div key={r.key} className={`flex min-h-16 items-center gap-3 py-2.5 pl-4 pr-3.5 ${i > 0 ? "border-t border-v2-border" : ""}`}>
                      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                        <span className="text-[15px] font-semibold leading-[21px] text-v2-text-2">{t(r.label)}</span>
                        <span className="text-[13px] leading-[18px] text-v2-text-3">
                          {r.important ? <ImportantBadge text={t("Muhim")} /> : null}
                          {subOf(r)}
                        </span>
                        {r.note ? <span className="text-[12px] leading-4 text-v2-text-3">{t(r.note)}</span> : null}
                      </span>
                      <span className="shrink-0 rounded-[6px] border border-dashed border-v2-border-strong px-1.5 py-0.5 text-[11.5px] font-semibold text-v2-text-3">
                        {t("Tez orada")}
                      </span>
                    </div>
                  ))}
                </Card>
              </>
            )}

            {/* 5. Izoh */}
            <p className="mx-5 mt-4 flex items-start gap-2 text-[13px] leading-[19px] text-v2-text-3">
              <Info className="mt-px size-4 shrink-0" strokeWidth={1.75} aria-hidden />
              <span>
                {view.isAdmin ? (
                  <>
                    {t("Qaysi hodisa kimga borishini siz belgilaysiz:")}{" "}
                    <Link href="/settings-notifications" className="font-medium text-v2-brand-text underline-offset-2 hover:underline">
                      {t("Sozlamalar → Bildirishnomalar")}
                    </Link>
                    . {t("Bu yerda faqat sizga keladiganlari.")}
                  </>
                ) : (
                  t("Qaysi hodisa kimga borishini rahbar belgilaydi: Sozlamalar → Bildirishnomalar. Bu yerda faqat sizga keladiganlari.")
                )}
              </span>
            </p>
          </>
        )}
      </div>
    </div>
  );
}
