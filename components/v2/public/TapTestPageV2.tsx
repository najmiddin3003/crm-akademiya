"use client";

import "@fontsource-variable/onest/wght.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { CircleHelp, Fingerprint, Gauge, Rabbit, RotateCcw, Turtle } from "lucide-react";
import { burstConfetti } from "@/lib/confetti";
import { useT } from "@/components/shared/Language";
import { AuthLogo } from "@/components/v2/auth/AuthBrandPanel";
import { secondaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — OMMAVIY «TEZLIK SINOVI» /tezlik (110-qismdan oldingi 108-qism).
// Eski components/tezlik/TapTestPage.tsx + TapTest.tsx + WhyFast.tsx o'rniga bitta fayl.
// O'lchash mantig'i TapTest.tsx dagidek (SpeedFab.tsx eskisini ishlatishda davom etadi,
// shu sabab u o'zgartirilmagan — mantiq bu yerga nusxalangan):
//   • isitish so'rovi (/api/health/db) — doira shungacha «tayyorlanmoqda»;
//   • 1-bosishda bitta so'rov, 2-bosish faqat vaqtni belgilaydi (bosishlar soni useRef'da);
//   • halollik qoidalari: juda tez (< 0,15 s) / sekin (> 1,2 s) bosish, xato — alohida holat,
//     timeout 10 s; vaqt har doim sekundda; server har doim prod VPS (localhost'dan ham).
// Sahifa kirishsiz ochiladi (proxy.ts PUBLIC_PATHS). Eski ko'rinish — `/tezlik?classic=1`.

const PROD_BASE = "https://www.tizimli24.uz";
const TAPS = 2;
const TOO_FAST_S = 0.15;
const TOO_SLOW_S = 1.2;

const QUICK_PRAISE = [
  "Voy, siz tezkorsiz!",
  "Barmog'ingiz chaqmoqdek!",
  "Chempion barmoq!",
  "Bu tezlikka server ham hayron!",
];

/** Vaqt har doim sekundda, vergul bilan: 1250 → "1,25 s", 3 → "0,003 s". */
function fmtTime(ms: number | null): string {
  if (ms === null) return "—";
  const sec = ms / 1000;
  return `${sec.toFixed(sec < 0.1 ? 3 : 2).replace(".", ",")} s`;
}

/** Serverning manzili — prod domenida o'sha origin, boshqa joyda prod. */
function serverBase(): string {
  const host = window.location.hostname;
  return host === "tizimli24.uz" || host.endsWith(".tizimli24.uz") ? window.location.origin : PROD_BASE;
}

/** Bitta so'rovning to'liq vaqti (ms). Keshsiz; xato/timeout — throw. */
async function timed(url: string, timeoutMs: number): Promise<number> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  const t0 = performance.now();
  try {
    const res = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store", signal: ctrl.signal });
    if (!res.ok) throw new Error(String(res.status));
    await res.text();
    return performance.now() - t0;
  } finally {
    clearTimeout(timer);
  }
}

/** Hisobga olinmaydigan isitish so'rovi. Xato bo'lsa ham davom etiladi. */
async function warmUp(base: string): Promise<void> {
  try { await timed(`${base}/api/health/db`, 8_000); } catch { /* sovuq qoladi — sinov baribir ketadi */ }
}

interface Probe {
  sec: number | null;
  error: boolean;
}
const NO_PROBE: Probe = { sec: null, error: false };

type Verdict = "fast" | "slow" | "error" | "wait";

function TapTestCard() {
  const { t } = useT();
  const [ready, setReady] = useState(false);
  const [taps, setTaps] = useState<number[]>([]);
  const [probe, setProbe] = useState<Probe>(NO_PROBE);
  const [showNumbers, setShowNumbers] = useState(false);
  const [praise, setPraise] = useState(QUICK_PRAISE[0]);
  const celebrated = useRef(false);
  const round = useRef(0);
  const base = useRef<string | null>(null);
  const tapCount = useRef(0);

  useEffect(() => {
    let alive = true;
    const b = serverBase();
    base.current = b;
    warmUp(b).then(() => { if (alive) setReady(true); });
    return () => { alive = false; };
  }, []);

  const tap = useCallback(() => {
    if (!ready || tapCount.current >= TAPS || !base.current) return;
    const index = tapCount.current++;
    const now = performance.now();
    setTaps((tv) => [...tv, now]);
    if (index > 0) return; // oxirgi bosish — faqat vaqt
    const myRound = round.current;
    timed(`${base.current}/api/health/db`, 10_000).then(
      (ms) => { if (myRound === round.current) setProbe({ sec: ms / 1000, error: false }); },
      () => { if (myRound === round.current) setProbe({ sec: null, error: true }); },
    );
  }, [ready]);

  const reset = () => {
    round.current += 1;
    tapCount.current = 0;
    celebrated.current = false;
    setPraise(QUICK_PRAISE[Math.floor(Math.random() * QUICK_PRAISE.length)]);
    setTaps([]);
    setProbe(NO_PROBE);
  };

  const finished = taps.length >= TAPS;
  const gapSec = finished ? (taps[1] - taps[0]) / 1000 : null;
  const tooSlow = gapSec !== null && gapSec > TOO_SLOW_S;

  const verdict: Verdict = (() => {
    if (gapSec === null) return "wait";
    if (probe.error) return "error";
    if (probe.sec === null) return "wait";
    return probe.sec <= gapSec ? "fast" : "slow";
  })();
  const beat = verdict === "slow" && !tooSlow;
  const tooFastHint = gapSec !== null && gapSec < TOO_FAST_S && verdict === "fast";

  const headline = (() => {
    if (!finished) return null;
    if (verdict === "wait") return t("Javob kelmoqda…");
    if (verdict === "error") return t("Server javob bermadi — internet uzilgan bo'lishi mumkin, yana urinib ko'ring.");
    if (beat) return t("{praise} Siz serverdan tez bosdingiz ({gapSec}). Biroz sekinroq bosib ko'ring — server ulguradimi?", { praise: t(praise), gapSec: fmtTime(gapSec! * 1000) });
    if (tooSlow) {
      return verdict === "fast"
        ? t("Sekin bosdingiz ({gapSec}) — bunday oraliqda deyarli har qanday server ulguradi. Tezroq bosib ko'ring.", { gapSec: fmtTime(gapSec! * 1000) })
        : t("Sekin bosdingiz, server baribir ulgurmadi — tarmoq tebrangan bo'lishi mumkin, yana urinib ko'ring.");
    }
    if (tooFastHint) return t("Juda tez bosdingiz, lekin server baribir ulgurdi — internetingiz juda tez!");
    return t("Server barmog'ingizdan tez!");
  })();

  // Bayram FAQAT serverdan tez bosganda — bir turda bir marta.
  useEffect(() => {
    if (!beat || celebrated.current) return;
    celebrated.current = true;
    burstConfetti();
  }, [beat]);

  const cardText = (() => {
    switch (verdict) {
      case "fast": return t("ulgurdi — javob {sec} da keldi, siz {gapSec} da bosdingiz", { sec: fmtTime(probe.sec! * 1000), gapSec: fmtTime(gapSec! * 1000) });
      case "slow": return t("ulgurmadi — javob {sec} da keldi, siz {gapSec} da bosdingiz", { sec: fmtTime(probe.sec! * 1000), gapSec: fmtTime(gapSec! * 1000) });
      case "error": return t("javob kelmadi (xato yoki 10 s vaqt tugadi) — server haqida xulosa yo'q");
      default: return t("javob kutilmoqda…");
    }
  })();
  const CardIcon = verdict === "fast" ? Rabbit : verdict === "slow" ? Turtle : CircleHelp;
  const cardTone = verdict === "fast"
    ? "border-v2-success/30 bg-v2-success-bg text-v2-success"
    : verdict === "slow"
      ? "border-v2-danger/30 bg-v2-danger-bg text-v2-danger"
      : "border-v2-border bg-v2-surface-2 text-v2-text-2";
  const showCard = finished && !(tooSlow && verdict === "fast");

  return (
    <section className="space-y-5 rounded-v2-lg border border-v2-border bg-v2-surface p-5">
      <div className="text-center">
        <h2 className="text-[16px] font-semibold text-v2-text">{t("Barmoq sinovi")}</h2>
        <p className="mx-auto mt-1 max-w-[340px] text-v2-small text-v2-text-2">
          {t("Doirani ketma-ket {n} marta bosing. Server sizning barmog'ingizdan tezmi — ko'ramiz.", { n: String(TAPS) })}
        </p>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={tap}
          disabled={!ready || finished}
          aria-label={t("Bu yerga bosing")}
          className={`relative flex size-36 select-none flex-col items-center justify-center rounded-full border-4 transition-transform focus-visible:outline-none focus-visible:shadow-v2-focus active:scale-95 ${
            !ready || finished
              ? "border-v2-border bg-v2-surface-2 text-v2-text-3"
              : "cursor-pointer border-v2-brand bg-v2-brand-bg text-v2-brand-text hover:brightness-95"
          }`}
          style={{ touchAction: "manipulation" }}
        >
          {ready && !finished && (
            <span className="absolute inset-0 animate-ping rounded-full border-2 border-v2-brand/40" style={{ animationDuration: "1.8s" }} aria-hidden />
          )}
          <Fingerprint className="size-8" strokeWidth={1.75} aria-hidden />
          <span className="mt-1 text-[24px] font-bold leading-none tabular-nums">
            {Math.min(taps.length, TAPS)}<span className="text-[16px] font-medium opacity-60">/{TAPS}</span>
          </span>
          <span className="mt-1 text-v2-caption">
            {!ready ? t("tayyorlanmoqda…") : finished ? t("tugadi") : taps.length === 0 ? t("bosing") : t("yana bosing")}
          </span>
        </button>
      </div>

      {finished && (
        <div className="space-y-3">
          <div role="status" className="text-center text-[15px] font-semibold text-v2-text">{headline}</div>
          {showCard && (
            <div className={`flex items-center gap-3 rounded-v2-lg border px-3 py-2.5 ${cardTone}`}>
              <CardIcon className="size-6 shrink-0" strokeWidth={1.75} aria-hidden />
              <div className="min-w-0">
                <div className="text-v2-body font-semibold">{t("Server")} <span className="font-normal opacity-80">{t("· Eskiz VPS, Toshkent")}</span></div>
                <div className="text-v2-small">{cardText}</div>
              </div>
            </div>
          )}
          {showNumbers && gapSec !== null && (
            <div className="text-center text-v2-caption tabular-nums text-v2-text-2">
              {t("Ikki bosish orasi {gap} · server javobi {resp}", {
                gap: fmtTime(gapSec * 1000),
                resp: probe.error ? t("xato") : fmtTime(probe.sec === null ? null : probe.sec * 1000),
              })}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button type="button" onClick={reset} className={secondaryBtn}>
              <RotateCcw className="size-3.5" strokeWidth={2} aria-hidden />
              {t("Qayta sinash")}
            </button>
            <button
              type="button"
              onClick={() => setShowNumbers((v) => !v)}
              className="rounded-v2-sm text-v2-small text-v2-text-2 underline underline-offset-2 hover:text-v2-text focus-visible:outline-none focus-visible:shadow-v2-focus"
            >
              {showNumbers ? t("Raqamlarni yashirish") : t("Raqamlar")}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

function WhyFastCard() {
  const { t } = useT();
  return (
    <section className="rounded-v2-lg border border-v2-border bg-v2-surface p-5">
      <h2 className="mb-2 text-[16px] font-semibold text-v2-text">{t("Nega tez?")}</h2>
      <ul className="list-disc space-y-1.5 pl-5 text-v2-small text-v2-text-2">
        <li>{t("Server endi Toshkentda (TAS-IX) — so'rov Singapurga borib kelmaydi.")}</li>
        <li>{t("Ma'lumotlar bazasi ham server yonida, Toshkentda. (Ilgari ham baza server yonida edi — lekin ikkalasi Singapurda.)")}</li>
        <li>{t("Natija internet tezligingizga ham bog'liq — yana urinib ko'ring.")}</li>
      </ul>
    </section>
  );
}

export default function TapTestPageV2() {
  const { t } = useT();
  return (
    <div data-ui="v2" className="min-h-dvh bg-v2-bg font-v2 text-v2-body text-v2-text">
      <main className="px-4 py-8 sm:py-12">
        <div className="mx-auto max-w-xl space-y-6">
          <header className="space-y-3 text-center">
            <div className="flex justify-center"><AuthLogo /></div>
            <div className="inline-flex items-center gap-2 rounded-full border border-v2-border bg-v2-surface px-3 py-1 text-v2-caption text-v2-text-2">
              <Gauge className="size-3.5" strokeWidth={1.75} aria-hidden /> {t("Tizimli · jonli o'lchov")}
            </div>
            <h1 className="text-[24px] font-semibold leading-8 text-v2-text">{t("Tezlik sinovi")}</h1>
            <p className="mx-auto max-w-md text-v2-body text-v2-text-2">
              {t("So'rov sizning qurilmangizdan serverga hozir yuboriladi. Raqamlar shu yerda o'lchanmoqda — taxmin emas.")}
            </p>
          </header>
          <TapTestCard />
          <WhyFastCard />
        </div>
      </main>
    </div>
  );
}
