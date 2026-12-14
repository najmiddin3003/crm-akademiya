"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Rocket, Send } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2DateField from "@/components/v2/form/V2DateField";
import { NoticeBar } from "@/components/v2/students/lists/listKit";
import { useReportData } from "@/components/v2/reports/reportHooks";
import { useProfileFmt } from "@/components/v2/students/profile/profileBits";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";

// SOZLAMALAR → FUNKSIYALAR → «YANGI VERSIYAGA O'TISH» (138-qism; reja — design/v2/ESKI-VERSIYA-OLIB-TASHLASH.md,
// 1-bosqich; egasi qarori — SAVOLLAR 881). Ikki ish bitta kartada, chunki ikkalasi bitta sanaga bog'liq:
//   1) O'tish sanasi (lib/uiDefault.ts) — shu kundan hamma yangi versiyada, eskisiga vaqtincha qaytish mumkin.
//      Sanani olib tashlash — to'liq orqaga qaytish.
//   2) Xodimlar botidan hammaga xabar (lib/staffBot/broadcast.ts) — avval «O'zimga sinov», keyin tasdiqlash oynasi.
// Server: /api/features/ui-transition — faqat direktor.

type Row = {
  id: string;
  mode: "test" | "all";
  text: string;
  by: string;
  at: string;
  status: "running" | "done";
  total: number;
  sent: number;
  blocked: number;
  failed: number;
  error?: string;
};
type Data = {
  ok: true;
  from: string | null;
  active: boolean;
  switchOn: boolean;
  botReady: boolean;
  audience: number;
  ownLinked: boolean;
  history: Row[];
};

// Bot xabari doim o'zbekcha (xodimlar boti o'zbekcha) — sahifa tili inglizcha bo'lsa ham.
const UZ_MONTHS = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
const uzDayMonth = (iso: string) => `${Number(iso.slice(8, 10))}-${UZ_MONTHS[Number(iso.slice(5, 7)) - 1] ?? ""}`;

export function transitionMessage(from: string): string {
  return [
    "Hurmatli hamkasblar!",
    "",
    `${uzDayMonth(from)}dan boshlab CRM tizimi hammada yangi ko'rinishda ochiladi. Ma'lumotlar o'zgarmaydi — faqat ko'rinish yangilanadi.`,
    "",
    "Biror narsa topilmasa, profil menyusidagi «Eski versiyaga qaytish» tugmasi bilan vaqtincha eski ko'rinishga qaytish mumkin. Nima yetishmaganini rahbaringizga ayting.",
  ].join("\n");
}

const localIso = (dt: Date) =>
  `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
const uzStamp = (at: string, dm: (iso: string) => string) => {
  const u = new Date(Date.parse(at) + 5 * 3600_000).toISOString();
  return `${dm(u.slice(0, 10))} | ${u.slice(11, 16)}`;
};

/** `onSaved` — sana o'zgargach sahifadagi «So'nggi o'zgarishlar» ham yangilansin (FeaturesV2). */
export default function UiTransitionCard({ onSaved }: { onSaved?: () => void }) {
  const { t, lang } = useT();
  const fmt = useProfileFmt();
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const { data: d, error, reload } = useReportData<Data>("/api/features/ui-transition");
  const [day, setDay] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<null | "date" | "clear" | "test" | "all">(null);
  const [ask, setAsk] = useState<null | "clear" | "all">(null);
  // Shu sahifada o'ziga sinab ko'rilgan matn — tasdiqlash oynasi bunisini eslatadi.
  const [tested, setTested] = useState<string | null>(null);

  // Ma'lumot kelganda va sana o'zgarganda maydonlar to'ladi (React: «render paytida holatni moslash»);
  // matnni direktor o'zi o'zgartirgan bo'lsa — unga tegilmaydi.
  const [seeded, setSeeded] = useState<string | null>(null);
  const [autoText, setAutoText] = useState(true);
  const key = d ? d.from ?? "-" : null;
  if (key !== null && key !== seeded) {
    setSeeded(key);
    setDay(d?.from ?? "");
    if (autoText) setText(d?.from ? transitionMessage(d.from) : "");
  }

  const running = d?.history.some((h) => h.status === "running") ?? false;
  // Yuborilayotgan paytda holat har 2 soniyada yangilanadi (har javobdan keyin keyingisi).
  useEffect(() => {
    if (!running) return;
    const id = setTimeout(reload, 2000);
    return () => clearTimeout(id);
  }, [running, d, reload]);

  async function post(body: Record<string, unknown>) {
    return fetch("/api/features/ui-transition", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then((x) => x.json())
      .catch(() => null) as Promise<{ ok: boolean; error?: string; sent?: number; total?: number } | null>;
  }

  async function saveDate(from: string | null) {
    setBusy(from ? "date" : "clear");
    const r = await post({ action: "date", from });
    setBusy(null);
    setAsk(null);
    if (!r?.ok) return showError(t(r?.error || "Saqlab bo'lmadi"));
    showSuccess(from ? t("Sana saqlandi") : t("Sana olib tashlandi"));
    reload();
    onSaved?.();
    router.refresh();
  }

  async function send(mode: "test" | "all") {
    setBusy(mode);
    const r = await post({ action: mode, text, confirm: mode === "all" });
    setBusy(null);
    setAsk(null);
    reload(); // muvaffaqiyatsiz sinov ham tarixga yoziladi
    if (!r?.ok) return showError(t(r?.error || "Yuborib bo'lmadi"));
    if (mode === "test") {
      setTested(text);
      showSuccess(t("Xabar sizning Telegram'ingizga yuborildi"));
    } else {
      showSuccess(t("Yuborish boshlandi: {n} kishi", { n: r.total ?? 0 }));
      onSaved?.();
    }
  }

  // «5-yanvardan» / «January 5» — kun nomi tarjima kalitidan tashqarida (DevNotice bilan bir xil).
  const from = d?.from ? (lang === "en" ? fmt.dayMonth(d.from) : `${fmt.dayMonth(d.from)}dan`) : "";
  const status = !d?.from
    ? t("Sana qo'yilmagan — har kim o'zi tanlagan versiyada, sukut eski versiya.")
    : d.active
      ? t("{d} beri hamma yangi versiyada. Eskisiga qaytish hali mumkin.", { d: from })
      : t("{d} boshlab hamma yangi versiyada ochiladi.", { d: from });
  const canTest = !!d?.botReady && d.ownLinked && !!text.trim() && !busy;
  const canAll = !!d?.botReady && d.audience > 0 && !!text.trim() && !busy && !running;

  return (
    <section className="rounded-v2-lg border border-v2-border bg-v2-surface p-4 shadow-v2-sm">
      <div className="mb-3 flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-v2-md bg-v2-brand-bg text-v2-brand">
          <Rocket className="size-4" aria-hidden />
        </span>
        <div className="min-w-0">
          <h2 className="font-semibold text-v2-text">{t("Yangi versiyaga o'tish")}</h2>
          <p className="text-v2-small text-v2-text-2">
            {t("Tanlangan kundan boshlab hamma xodim yangi versiyada ishlaydi. Xohlagan odam eskisiga vaqtincha qaytishi mumkin.")}
          </p>
        </div>
      </div>

      {error && <NoticeBar>{t("Ma'lumot olinmadi")}</NoticeBar>}
      {!d && !error && (
        <div className="flex items-center gap-2 text-v2-small text-v2-text-3">
          <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
        </div>
      )}
      {d && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
          {/* 1. Sana */}
          <div className="space-y-3">
            {!d.switchOn && <NoticeBar>{t("Bu serverda yangi versiya o'chiq — sana hech narsani o'zgartirmaydi.")}</NoticeBar>}
            <p className="text-v2-small text-v2-text">{status}</p>
            <div>
              <span className="mb-1 block text-v2-caption font-medium text-v2-text-2">{t("O'tish kuni")}</span>
              <V2DateField value={day ? new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8, 10))) : null} onChange={(dt) => setDay(localIso(dt))} />
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={primaryBtn} disabled={!day || day === d.from || !!busy} onClick={() => void saveDate(day)}>
                {busy === "date" && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {t("Saqlash")}
              </button>
              {d.from && (
                <button type="button" className={secondaryBtn} disabled={!!busy} onClick={() => (d.active ? setAsk("clear") : void saveDate(null))}>
                  {busy === "clear" && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  {t("Sanani olib tashlash")}
                </button>
              )}
            </div>
            <p className="text-v2-caption text-v2-text-3">
              {t("Har markazning bazasi alohida — ikkinchi markazda ham shu kunni qo'ying.")}
            </p>
          </div>

          {/* 2. Bot xabari */}
          <div className="space-y-2 lg:border-l lg:border-v2-border lg:pl-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-semibold text-v2-text">{t("Xodimlarga Telegram xabari")}</h3>
              <span className="text-v2-caption text-v2-text-2">{t("Botga kirgan xodimlar: {n}", { n: d.audience })}</span>
            </div>
            {!d.botReady && <NoticeBar>{t("Xodimlar boti sozlanmagan — xabar yuborib bo'lmaydi.")}</NoticeBar>}
            <textarea
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setAutoText(false);
              }}
              rows={7}
              maxLength={2000}
              placeholder={t("Avval o'tish kunini saqlang — matn shu kun bilan tayyorlanadi.")}
              className="w-full resize-y rounded-v2-md border border-v2-border-strong bg-v2-surface px-3 py-2 text-v2-body text-v2-text outline-none focus:shadow-v2-focus"
            />
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={secondaryBtn} disabled={!canTest} onClick={() => void send("test")}>
                {busy === "test" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
                {t("O'zimga sinov")}
              </button>
              <button type="button" className={primaryBtn} disabled={!canAll} onClick={() => setAsk("all")}>
                {busy === "all" && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {t("Hammaga yuborish ({n})", { n: d.audience })}
              </button>
              {d.botReady && !d.ownLinked && (
                <span className="text-v2-caption text-v2-text-3">{t("Sinov uchun avval xodimlar botiga kiring.")}</span>
              )}
            </div>
            {d.history.length > 0 && (
              <ul className="divide-y divide-v2-border pt-1">
                {d.history.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-baseline gap-x-2 py-2 text-v2-small">
                    <span className="font-semibold text-v2-text">{h.mode === "all" ? t("Hammaga") : t("Sinov")}</span>
                    <span className="text-v2-text-2">{[h.by, uzStamp(h.at, fmt.dayMonth)].filter(Boolean).join(" · ")}</span>
                    <span className={`ml-auto ${h.status === "running" ? "text-v2-info" : h.failed ? "text-v2-warning" : "text-v2-success"}`}>
                      {h.status === "running"
                        ? t("Yuborilmoqda… {s}/{n}", { s: h.sent, n: h.total })
                        : t("Yetib bordi {s}/{n}", { s: h.sent, n: h.total })}
                      {h.blocked > 0 && ` · ${t("botni o'chirgan: {n}", { n: h.blocked })}`}
                      {h.failed > 0 && ` · ${t("xato: {n}", { n: h.failed })}`}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {ask === "clear" && (
        <V2Confirm
          title={t("Sanani olib tashlaysizmi?")}
          body={t("O'zi tanlamagan xodimlar yana eski versiyada ochadi. Yangi versiyani tanlaganlar yangisida qoladi.")}
          confirmLabel={t("Olib tashlash")}
          onConfirm={() => void saveDate(null)}
          onCancel={() => setAsk(null)}
        />
      )}
      {ask === "all" && d && (
        <V2Confirm
          tone="brand"
          icon={Send}
          title={t("Xabar {n} xodimga yuboriladi", { n: d.audience })}
          body={
            <>
              <span className="block max-h-48 overflow-y-auto whitespace-pre-wrap rounded-v2-md bg-v2-surface-2 p-2 text-v2-small text-v2-text">{text.trim()}</span>
              <span className="mt-2 block">
                {tested === text ? t("Yuborilgan xabarni qaytarib bo'lmaydi.") : t("Bu matn hali o'zingizga sinab ko'rilmagan. Yuborilgan xabarni qaytarib bo'lmaydi.")}
              </span>
            </>
          }
          confirmLabel={t("Yuborish")}
          onConfirm={() => void send("all")}
          onCancel={() => setAsk(null)}
        />
      )}
    </section>
  );
}
