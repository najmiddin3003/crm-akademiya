"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Clock, Loader2, MapPin, ScanFace, Settings, UserCheck } from "lucide-react";
import { useT } from "@/components/shared/Language";
import FaceCapture, { type FaceCaptureResult } from "@/components/employees/FaceCapture";
import FaceGuide from "@/components/employees/FaceGuide";
import { faceVoiceNeedsTap, sayFaceCue, unlockFaceVoice } from "@/components/employees/faceVoice";
import {
  locationReadings,
  useTelegramWebApp,
  type LocationFailure,
  type LocationFix,
  type LocationResult,
} from "@/components/employees/useTelegramWebApp";

// YANGI VERSIYA (13.12.2026, 114-qism): XODIMLAR BOTI «Ishga keldim» / «Ishdan ketdim»
// Mini App'i — components/employees/StaffCheckinTg.tsx o'rnida (DESIGN.md → «Xodim ilovasi»,
// Telegram ichidagi v2 uslubi — components/student-web/v2/CabinetV2.tsx kabi).
// Mantiq AYNAN eskisidek: yuz (Face ID) → joylashuv (bir necha o'qish) → /api/xodim/davomat;
// so'rovlar `x-telegram-init-data` bilan, o'sha tanalar, ruxsat so'rash, xatolar va qayta urinish,
// o'sha matnli xato xabarlari. Faqat ko'rinish yangilandi. Route — app/xodim/keldim/page.tsx
// (`?classic=1` — eskisi).

interface CheckinResult {
  kind: "in" | "out";
  fresh: boolean;
  branchName: string;
  enterTime: string | null;
  exitTime: string | null;
  lateMinutes: number;
  expected: string | null;
  expectedWhy: string | null;
  locationText: string | null;
}

type LocationError = "location_required" | "location_inaccurate" | "too_far" | "no_branch_geo";

/** Yuborish natijasi: `rejected` — joylashuv rad etildi, boshqa o'qish yuborsa bo'ladi. */
type SendOutcome = { s: "done" } | { s: "rejected"; message: string; code: LocationError | null };

/** Keyingi o'qish yordam beradigan rad kodlari (filialda koordinata yo'qligiga yordam bermaydi). */
const RETRY_CODES: readonly (LocationError | null)[] = ["too_far", "location_inaccurate"];

/** Yuz ruxsati serverda 5 daqiqa amal qiladi — biroz oldinroq yangilanadi. */
const FACE_PASS_FRESH_MS = 4 * 60_000;

/** Yuz qadami holati. */
type FaceGate =
  | { s: "checking" }
  | { s: "off" }
  | { s: "intro" }
  /** Har kungi tekshiruv: telefon ovozni faqat bosish ichida ochadi (faceVoice). */
  | { s: "ready" }
  | { s: "capture"; enroll: boolean; attempt: number }
  | { s: "sending"; enroll: boolean }
  | { s: "failed"; enroll: boolean; message: string; attempt: number }
  | { s: "passed"; enrolled: boolean }
  | { s: "error"; message: string };

const mainBtn =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-v2-md bg-v2-brand px-4 text-v2-body font-semibold text-v2-on-brand transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:shadow-v2-focus disabled:opacity-60";
const warnBtn =
  "inline-flex h-12 w-full items-center justify-center gap-2 rounded-v2-md bg-v2-warning px-4 text-v2-body font-semibold text-v2-on-color transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:shadow-v2-focus";
const ghostBtn =
  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-v2-md border border-v2-border-strong bg-v2-surface px-4 text-v2-body font-medium text-v2-text transition-colors hover:bg-v2-surface-2 focus-visible:outline-none focus-visible:shadow-v2-focus";
const cardCls = "rounded-v2-lg border border-v2-border bg-v2-surface p-5 shadow-v2-sm";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div data-ui="v2" className="min-h-dvh bg-v2-bg font-v2 text-v2-body text-v2-text">
      <div className="mx-auto w-full max-w-md space-y-4 p-4 sm:p-5">{children}</div>
    </div>
  );
}

function Spin({ label }: { label?: string }) {
  return (
    <div className="space-y-2 text-center">
      <Loader2 className="mx-auto size-7 animate-spin text-v2-brand" aria-hidden />
      {label && <p className="text-v2-body text-v2-text-3">{label}</p>}
    </div>
  );
}

export default function StaffCheckinV2({ kind }: { kind: "in" | "out" }) {
  const { t, lang } = useT();
  const { app, initData, error: sdkError } = useTelegramWebApp();
  const [busy, setBusy] = useState(false);
  const [locating, setLocating] = useState(false);
  /** Birinchi o'qish rad etildi — aniqroq joylashuv kutilmoqda. */
  const [refining, setRefining] = useState(false);
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [result, setResult] = useState<CheckinResult | null>(null);
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState<LocationError | null>(null);
  const [gate, setGate] = useState<FaceGate>({ s: "checking" });
  const passRef = useRef<{ pass: string; at: number } | null>(null);
  const autoStarted = useRef(false);

  /** Yuz kerakmi va xodim ro'yxatdan o'tganmi — ochilganda va ruxsat eskirganda. */
  const checkFace = useCallback(async () => {
    setGate({ s: "checking" });
    try {
      const r = await fetch("/api/xodim/yuz", { headers: { "x-telegram-init-data": initData ?? "" }, cache: "no-store" });
      const d = await r.json();
      if (!d?.ok) {
        setGate({ s: "error", message: t(d?.error || "Ma'lumot olinmadi — qayta urinib ko'ring") });
        return;
      }
      if (!d.required) {
        passRef.current = null;
        setGate({ s: "off" });
      } else if (!d.enrolled) setGate({ s: "intro" });
      else if (faceVoiceNeedsTap(lang)) setGate({ s: "ready" });
      else setGate({ s: "capture", enroll: false, attempt: 0 });
    } catch {
      setGate({ s: "error", message: t("Tarmoq xatosi — qayta urinib ko'ring") });
    }
  }, [initData, lang, t]);

  /** Bitta o'qishni yuboradi. Rad etilsa xatoni ko'rsatmaydi — hal qilish `start` da. */
  const submit = useCallback(
    async (loc: LocationFix, tryNo: number): Promise<SendOutcome> => {
      setBusy(true);
      try {
        const r = await fetch("/api/xodim/davomat", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-telegram-init-data": initData ?? "" },
          body: JSON.stringify({
            kind,
            loc: { lat: loc.lat, lng: loc.lng, acc: loc.acc },
            facePass: passRef.current?.pass ?? null,
            source: loc.source,
            ageMs: loc.ageMs,
            tryNo,
            platform: app?.platform ?? null,
          }),
        });
        const d = await r.json();
        if (d?.ok) {
          setResult(d as CheckinResult);
          app?.HapticFeedback?.notificationOccurred?.(d.lateMinutes > 0 ? "warning" : "success");
          return { s: "done" };
        }
        if (d?.code === "face_required") {
          // Ruxsat eskirgan yoki admin hozirgina yoqqan — yuz qadamiga qaytiladi.
          passRef.current = null;
          app?.HapticFeedback?.notificationOccurred?.("error");
          void checkFace();
          return { s: "done" };
        }
        return { s: "rejected", message: t(d?.error || "Belgilanmadi — qayta urinib ko'ring"), code: (d?.code as LocationError | null) ?? null };
      } catch {
        return { s: "rejected", message: t("Tarmoq xatosi — qayta urinib ko'ring"), code: null };
      } finally {
        setBusy(false);
      }
    },
    [app, initData, kind, t, checkFace],
  );

  /** Telefonda joylashuv olinmadi: serverga hech narsa bormasdi — sababi jurnalga yoziladi. */
  const reportNoLocation = useCallback(
    (reason: LocationFailure["reason"]) => {
      void fetch("/api/xodim/davomat", {
        method: "POST",
        // Xodim oynani darhol yopsa ham yetib borsin.
        keepalive: true,
        headers: { "Content-Type": "application/json", "x-telegram-init-data": initData ?? "" },
        body: JSON.stringify({ kind, loc: null, facePass: passRef.current?.pass ?? null, locError: reason, platform: app?.platform ?? null }),
      }).catch(() => {});
    },
    [app, initData, kind],
  );

  /** Joylashuv → belgilash: o'qishlar navbat bilan, server qabul qilguncha. */
  const start = useCallback(async () => {
    setError("");
    setErrorCode(null);
    setResult(null);
    setLocating(true);
    let rejected: Extract<SendOutcome, { s: "rejected" }> | null = null;
    let failure: LocationFailure | null = null;
    let last: LocationFix | null = null;
    let tryNo = 0;
    try {
      for await (const loc of locationReadings(app)) {
        if (!loc.ok) {
          failure = loc;
          if (loc.reason === "denied") break;
          continue;
        }
        // Telefon o'sha nuqtani qaytargan — yuborishdan foyda yo'q.
        if (last && last.lat === loc.lat && last.lng === loc.lng && last.acc === loc.acc) continue;
        last = loc;
        setLocation(loc);
        tryNo += 1;
        const out = await submit(loc, tryNo);
        if (out.s === "done") return;
        rejected = out;
        if (!RETRY_CODES.includes(out.code)) break;
        setRefining(true);
      }
    } finally {
      setLocating(false);
      setRefining(false);
    }
    app?.HapticFeedback?.notificationOccurred?.("error");
    if (rejected) {
      setError(rejected.message);
      setErrorCode(rejected.code);
      return;
    }
    const reason = failure?.reason ?? "unavailable";
    reportNoLocation(reason);
    setError(
      reason === "denied"
        ? t("Joylashuvga ruxsat berilmagan")
        : t("Joylashuv aniqlanmadi — telefonda joylashuv (GPS) yoqilganini tekshiring"),
    );
    setErrorCode("location_required");
  }, [app, reportNoLocation, submit, t]);

  /** Qayta urinish: yuz ruxsati eskirgan bo'lsa — avval yuz. */
  const restart = useCallback(() => {
    if (gate.s === "passed" && (!passRef.current || Date.now() - passRef.current.at > FACE_PASS_FRESH_MS)) {
      passRef.current = null;
      void checkFace();
      return;
    }
    void start();
  }, [gate.s, checkFace, start]);

  const sendFace = useCallback(
    async (r: FaceCaptureResult, enroll: boolean, attempt: number) => {
      setGate({ s: "sending", enroll });
      try {
        const res = await fetch("/api/xodim/yuz", {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-telegram-init-data": initData ?? "" },
          body: JSON.stringify({ descriptors: r.descriptors, photo: r.photo, stats: r.stats }),
        });
        const d = await res.json();
        if (d?.ok && d.skipped) {
          passRef.current = null;
          setGate({ s: "off" });
          void start();
          return;
        }
        if (d?.ok && typeof d.pass === "string") {
          passRef.current = { pass: d.pass, at: Date.now() };
          setGate({ s: "passed", enrolled: d.enrolled === true });
          app?.HapticFeedback?.notificationOccurred?.("success");
          sayFaceCue("done");
          void start();
          return;
        }
        app?.HapticFeedback?.notificationOccurred?.("error");
        setGate({ s: "failed", enroll, attempt, message: t(d?.error || "Yuz tasdiqlanmadi — qayta urinib ko'ring") });
      } catch {
        setGate({ s: "failed", enroll, attempt, message: t("Tarmoq xatosi — qayta urinib ko'ring") });
      }
    },
    [app, initData, start, t],
  );

  // Ochilishi bilan — yuz kerakmi, so'raladi.
  useEffect(() => {
    if (!initData) return;
    const id = window.setTimeout(() => void checkFace(), 0);
    return () => window.clearTimeout(id);
  }, [initData, checkFace]);

  // Yuz kerak bo'lmasa — darhol joylashuv va belgilash (bitta bosish kamroq).
  // Bayroq taymer ICHIDA qo'yiladi: dev'dagi StrictMode effektni ikki marta
  // yurgizadi, birinchi taymer tozalanadi.
  useEffect(() => {
    if (!initData || autoStarted.current || gate.s !== "off") return;
    const id = window.setTimeout(() => {
      autoStarted.current = true;
      void start();
    }, 300);
    return () => window.clearTimeout(id);
  }, [initData, gate.s, start]);

  if (sdkError) {
    return (
      <Shell>
        <div className={`${cardCls} space-y-2 text-center`}>
          <AlertCircle className="mx-auto size-8 text-v2-danger" aria-hidden />
          <p className="text-v2-body font-semibold">{sdkError}</p>
          <p className="text-v2-text-3">{t("Botga qayting va «📷 Ishga keldim» tugmasini bosing.")}</p>
        </div>
      </Shell>
    );
  }
  if (!initData) {
    return (
      <div data-ui="v2" className="flex min-h-dvh items-center justify-center bg-v2-bg">
        <Loader2 className="size-6 animate-spin text-v2-text-3" aria-hidden />
      </div>
    );
  }

  const title = kind === "out" ? t("Ishdan ketdim") : t("Ishga keldim");
  const closeButton = app?.close && (
    <button type="button" onClick={() => app.close?.()} className={ghostBtn}>
      {t("Yopish")}
    </button>
  );
  const header = (
    <div className="flex items-center justify-center gap-2 pt-1">
      <span className="grid size-8 place-items-center rounded-v2-md bg-v2-brand-bg text-v2-brand-text">
        {kind === "out" ? <Clock className="size-4" aria-hidden /> : <UserCheck className="size-4" aria-hidden />}
      </span>
      <h1 className="text-[18px] font-bold leading-tight text-v2-text">{title}</h1>
    </div>
  );
  const retryLabel = t("Qayta urinish");

  // ── Yuz qadami ──
  if (gate.s === "checking" || gate.s === "sending") {
    return (
      <Shell>
        {header}
        <div className={cardCls}>
          <Spin label={gate.s === "sending" ? t("Yuz tekshirilmoqda…") : t("Yuklanmoqda…")} />
        </div>
      </Shell>
    );
  }
  if (gate.s === "error") {
    return (
      <Shell>
        {header}
        <div className="space-y-2 rounded-v2-lg border border-v2-danger/30 bg-v2-danger-bg p-5 text-center">
          <AlertCircle className="mx-auto size-7 text-v2-danger" aria-hidden />
          <p className="text-v2-body font-semibold text-v2-text">{gate.message}</p>
        </div>
        <button type="button" onClick={() => void checkFace()} className={mainBtn}>
          {retryLabel}
        </button>
        {closeButton}
      </Shell>
    );
  }
  if (gate.s === "intro") {
    return (
      <Shell>
        {header}
        <div className={`${cardCls} space-y-2 text-center`}>
          <ScanFace className="mx-auto size-10 text-v2-brand" aria-hidden />
          <p className="text-[16px] font-bold">{t("Yuzingizni ro'yxatdan o'tkazing")}</p>
          <p className="text-v2-text-2">
            {t("Bu bir martalik: hozir yuzingiz saqlanadi, keyingi kunlari «Ishga keldim» da shu bilan tekshiriladi.")}
          </p>
          <p className="text-[12px] text-v2-text-3">
            {t("Yuz rasmi va raqamli izi faqat ishga kelish-ketishni tasdiqlash uchun markaz serverida saqlanadi.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            unlockFaceVoice(lang);
            setGate({ s: "capture", enroll: true, attempt: 0 });
          }}
          className={mainBtn}
        >
          {t("Roziman, boshlash")}
        </button>
        {closeButton}
      </Shell>
    );
  }
  if (gate.s === "ready") {
    return (
      <Shell>
        {header}
        <div className={`${cardCls} space-y-3 text-center`}>
          <FaceGuide demo={null} className="relative mx-auto w-28" />
          <p className="text-[16px] font-bold">{t("Yuzingizni tasdiqlang")}</p>
          <p className="text-v2-text-2">{t("Ovozni tinglang, rasmga qarab takrorlang.")}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            unlockFaceVoice(lang);
            setGate({ s: "capture", enroll: false, attempt: 0 });
          }}
          className={mainBtn}
        >
          {t("Boshlash")}
        </button>
        {closeButton}
      </Shell>
    );
  }
  if (gate.s === "capture" || gate.s === "failed") {
    const retry = () => {
      unlockFaceVoice(lang);
      setGate({ s: "capture", enroll: gate.enroll, attempt: gate.attempt + 1 });
    };
    return (
      <Shell>
        {header}
        <div className={`${cardCls} space-y-3`}>
          <p className="text-center text-[15px] font-bold">
            {gate.enroll ? t("Yuzingizni ro'yxatdan o'tkazing") : t("Yuzingizni tasdiqlang")}
          </p>
          {gate.s === "capture" ? (
            <FaceCapture
              ui="v2"
              key={gate.attempt}
              purpose={gate.enroll ? "enroll" : "verify"}
              onCaptured={(r) => void sendFace(r, gate.enroll, gate.attempt)}
            />
          ) : (
            <p className="flex items-start justify-center gap-2 text-center text-v2-body font-semibold text-v2-danger">
              <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>{gate.message}</span>
            </p>
          )}
        </div>
        <button type="button" onClick={retry} className={gate.s === "failed" ? mainBtn : ghostBtn}>
          {retryLabel}
        </button>
        {closeButton}
      </Shell>
    );
  }

  // ── Joylashuv va belgilash (yuz o'tgan yoki kerak emas) ──
  const late = result && result.kind === "in" && result.lateMinutes > 0;
  const locationProblem = errorCode === "location_required";
  const tone = error
    ? locationProblem
      ? "border-v2-warning/30 bg-v2-warning-bg"
      : "border-v2-danger/30 bg-v2-danger-bg"
    : !result
      ? "border-v2-border bg-v2-surface"
      : late
        ? "border-v2-warning/30 bg-v2-warning-bg"
        : result.fresh
          ? "border-v2-success/30 bg-v2-success-bg"
          : "border-v2-info/30 bg-v2-info-bg";
  const canOpenSettings = Boolean(app?.LocationManager?.openSettings);
  const facePassed = gate.s === "passed";

  return (
    <Shell>
      {header}

      <div className={`rounded-v2-lg border p-5 text-center shadow-v2-sm ${tone}`}>
        {busy || locating ? (
          <Spin
            label={
              refining ? t("Joylashuv aniqlashtirilmoqda — bir necha soniya kuting") : locating ? t("Joylashuv aniqlanmoqda…") : t("Tekshirilmoqda…")
            }
          />
        ) : error ? (
          <div className="space-y-2">
            {locationProblem ? (
              <MapPin className="mx-auto size-8 text-v2-warning" aria-hidden />
            ) : (
              <AlertCircle className="mx-auto size-8 text-v2-danger" aria-hidden />
            )}
            <p className="text-v2-body font-semibold text-v2-text">{error}</p>
            {locationProblem && (
              <p className="text-v2-text-2">
                {/* Android'da ruxsatni WebView sahifa yopilguncha eslab turadi: rad etilsa «Qayta urinish» ham rad bo'ladi. */}
                {app?.platform === "android"
                  ? t("Telegram joylashuvni so'raganda ruxsat bering. So'ramasa, bu oynani yopib, botdan qayta oching.")
                  : t("Ishga kelganingizni tasdiqlash uchun Telegram'ga joylashuvingizni ko'rishga ruxsat bering — faqat belgilash paytida olinadi.")}
              </p>
            )}
            {errorCode === "too_far" && (
              <p className="text-v2-text-2">{t("Filial ichida bo'lsangiz: deraza yoniga yoki ochiq joyga o'ting, keyin qayta urining.")}</p>
            )}
          </div>
        ) : result ? (
          <div className="space-y-1.5">
            <CheckCircle2 className={`mx-auto size-8 ${late ? "text-v2-warning" : result.fresh ? "text-v2-success" : "text-v2-info"}`} aria-hidden />
            <p className="text-[16px] font-bold">
              {result.kind === "out"
                ? t("Ishdan ketdingiz")
                : !result.fresh
                  ? t("Bugun allaqachon belgilangansiz")
                  : late
                    ? t("{n} daqiqa kechikdingiz", { n: result.lateMinutes })
                    : t("Ishga keldingiz")}
            </p>
            <p className="text-[28px] font-extrabold tabular-nums">{result.kind === "out" ? result.exitTime : result.enterTime}</p>
            {result.branchName && <p className="font-medium">{result.branchName}</p>}
            {result.locationText && (
              <p className="mx-auto flex max-w-[300px] items-start justify-center gap-1 text-[12px] text-v2-text-3">
                <MapPin className="mt-0.5 size-3 shrink-0" aria-hidden />
                <span>{result.locationText}</span>
              </p>
            )}
            {result.kind === "in" && result.expected && (
              <p className="text-v2-text-2">
                {t("Kerak edi: {time}", { time: result.expected })}
                {result.expectedWhy ? ` · ${t(result.expectedWhy)}` : ""}
              </p>
            )}
            {result.kind === "out" && result.enterTime && <p className="text-v2-text-2">{t("Kelgan: {time}", { time: result.enterTime })}</p>}
          </div>
        ) : (
          <div className="space-y-1.5">
            <MapPin className="mx-auto size-8 text-v2-text-3" aria-hidden />
            <p className="text-v2-text-2">{t("Joylashuvingiz tekshiriladi va belgilanadi")}</p>
            {location?.ok && (
              <p className="text-[12px] font-medium text-v2-success">{t("Joylashuv aniqlandi (±{m} m)", { m: Math.round(location.acc ?? 0) })}</p>
            )}
          </div>
        )}
        {facePassed && !busy && !locating && (
          <p className="mt-2 flex items-center justify-center gap-1 text-[12px] font-medium text-v2-success">
            <ScanFace className="size-3.5" aria-hidden />
            {gate.enrolled ? t("Yuzingiz ro'yxatga olindi") : t("Yuz tasdiqlandi")}
          </p>
        )}
      </div>

      {locationProblem && canOpenSettings && (
        <button type="button" onClick={() => app?.LocationManager?.openSettings?.()} className={warnBtn}>
          <Settings className="size-4" aria-hidden />
          {t("Joylashuvga ruxsat berish")}
        </button>
      )}
      {/* Belgilangandan keyin qayta bosish kerak emas — faqat «Yopish». */}
      {!result && (
        <button type="button" onClick={restart} disabled={busy || locating} className={mainBtn}>
          {error ? retryLabel : <><MapPin className="size-4" aria-hidden />{t("Belgilash")}</>}
        </button>
      )}
      {closeButton}
    </Shell>
  );
}
