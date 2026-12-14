"use client";

import "@fontsource-variable/onest/wght.css";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2, UserCheck } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { Field, PhoneField, TextInput, formatLocalPhone } from "@/components/v2/form/fields";
import PasswordInput from "@/components/v2/form/PasswordInput";
import { primaryBtn } from "@/components/v2/ui/buttons";
import AuthBrandPanel, { AuthLogo } from "./AuthBrandPanel";

// YANGI VERSIYA — «HISOBNI FAOLLASHTIRISH» /activate (110-qism). Eski components/auth/ActivatePage.tsx
// o'rniga; ko'rinish kirish sahifasidagidek (LoginV2: chapda brend paneli, o'ngda 368 px ustun).
// Mantiq, so'rovlar (verify-token, resend-invite, activate), validatsiya va xato matnlari AYNAN eskisidek:
//  - havola bilan (?t=token): token tekshiriladi → to'g'ridan parol o'rnatish;
//  - qo'lda: telefon → SMS kod → parol; parol o'rnatilgach 1,6 s dan keyin kirish sahifasiga.
// Eski faylda qolib ketgan «Kassalar» rasmi bloki (faollashtirishga aloqasi yo'q) ko'chirilmadi.
// Eski ko'rinish — `/activate?classic=1`.

type Step = "loading" | "phone" | "otp" | "password" | "done";

function Alert({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="flex items-start gap-2 rounded-v2-md bg-v2-danger-bg px-3 py-2 text-v2-small text-v2-danger">
      <AlertCircle className="mt-0.5 size-4 shrink-0" strokeWidth={2} aria-hidden />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

export default function ActivatePageV2() {
  const { t } = useT();
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("t") || "";

  const [step, setStep] = useState<Step>(token ? "loading" : "phone");
  const [maskedPhone, setMaskedPhone] = useState("");
  const [tokenValid, setTokenValid] = useState(false);

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Havoladagi tokenni tekshiramiz.
  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/auth/verify-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }),
        });
        const data = await res.json();
        if (cancelled) return;
        if (data.ok) {
          setTokenValid(true);
          setMaskedPhone(data.phone || "");
          setStep("password");
        } else {
          setError(t(data.error || "Havola yaroqsiz. Telefon raqamingiz orqali davom eting."));
          setStep("phone");
        }
      } catch {
        if (!cancelled) {
          setError(t("Serverga ulanib bo'lmadi."));
          setStep("phone");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [token, t]);

  // OTP bosqichida qayta yuborish taymeri.
  useEffect(() => {
    if (step !== "otp" || secondsLeft <= 0) return;
    const tv = setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(tv);
  }, [step, secondsLeft]);

  useEffect(() => {
    if (step !== "done") return;
    const tv = setTimeout(() => router.push("/"), 1600);
    return () => clearTimeout(tv);
  }, [step, router]);

  const timerLabel = `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;

  // Telefonni kiritib, SMS kod so'raymiz (mavjud kodni qayta yuboradi).
  const requestCode = async (e: FormEvent) => {
    e.preventDefault();
    if (phone.length < 9) {
      setError(t("To'liq telefon raqamni kiriting"));
      return;
    }
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/auth/resend-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t(data.error || "Kod yuborilmadi"));
        return;
      }
      setOtp("");
      setSecondsLeft(120);
      setStep("otp");
    } catch {
      setError(t("Serverga ulanib bo'lmadi."));
    } finally {
      setBusy(false);
    }
  };

  const resendCode = async () => {
    setBusy(true);
    setError("");
    try {
      await fetch("/api/auth/resend-invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      setOtp("");
      setSecondsLeft(120);
    } finally {
      setBusy(false);
    }
  };

  const confirmCode = (e: FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      setError(t("6 xonali kodni to'liq kiriting"));
      return;
    }
    setError("");
    setStep("password");
  };

  // Parolni o'rnatib akkauntni faollashtiramiz.
  const finish = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError(t("Parol kamida 8 ta belgidan iborat bo'lishi kerak"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("Parollar mos kelmadi"));
      return;
    }
    setError("");
    setBusy(true);
    try {
      const payload = tokenValid
        ? { token, new_password: password }
        : { phone, code: otp, new_password: password };
      const res = await fetch("/api/auth/activate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t(data.error || "Faollashtirib bo'lmadi"));
        // Kod bilan bog'liq xato bo'lsa, foydalanuvchini kod bosqichiga qaytaramiz.
        if (!tokenValid) setStep("otp");
        return;
      }
      setStep("done");
    } catch {
      setError(t("Serverga ulanib bo'lmadi."));
    } finally {
      setBusy(false);
    }
  };

  const submitBtn = (label: string, busyLabel: string) => (
    <button type="submit" disabled={busy} className={`${primaryBtn} h-11 w-full justify-center`}>
      {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {busy ? busyLabel : label}
    </button>
  );

  return (
    <div data-ui="v2" className="flex min-h-dvh bg-v2-bg font-v2 text-v2-body text-v2-text">
      <AuthBrandPanel />
      <main className="flex min-w-0 flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[368px]">
          <div className="mb-8 lg:hidden">
            <AuthLogo />
          </div>

          {step === "loading" && (
            <div role="status" className="flex items-center justify-center gap-2 py-6 text-v2-body text-v2-text-2">
              <Loader2 className="size-4 animate-spin" aria-hidden />
              {t("Havola tekshirilmoqda...")}
            </div>
          )}

          {step === "phone" && (
            <>
              <h1 className="text-[24px] font-semibold leading-8 text-v2-text">{t("Akkauntni faollashtirish")}</h1>
              <p className="mt-1 text-v2-body text-v2-text-2">
                {t("Sizga SMS orqali yuborilgan raqamni kiriting, tasdiqlash kodini yuboramiz")}
              </p>
              <form onSubmit={requestCode} noValidate className="mt-7 space-y-4">
                <Field label={t("Telefon raqam")} htmlFor="activate-phone">
                  <PhoneField id="activate-phone" value={phone} onChange={setPhone} state={error && phone.length < 9 ? "error" : "default"} />
                </Field>
                {error && <Alert>{error}</Alert>}
                {submitBtn(t("Kod yuborish"), t("Yuborilmoqda..."))}
              </form>
            </>
          )}

          {step === "otp" && (
            <>
              <h1 className="text-[24px] font-semibold leading-8 text-v2-text">{t("Kodni tasdiqlang")}</h1>
              <p className="mt-1 text-v2-body text-v2-text-2">
                <span className="font-medium tabular-nums text-v2-text">+998 {formatLocalPhone(phone)}</span> {t("raqamiga 6 xonali kod yuborildi")}
              </p>
              <form onSubmit={confirmCode} noValidate className="mt-7 space-y-4">
                <Field label={t("SMS kod")} htmlFor="activate-code">
                  <TextInput
                    id="activate-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    state={error ? "error" : "default"}
                    className="text-center text-[18px] font-semibold tracking-[0.5em] tabular-nums"
                  />
                </Field>
                {error && <Alert>{error}</Alert>}
                <button type="submit" className={`${primaryBtn} h-11 w-full justify-center`}>{t("Tasdiqlash")}</button>
                <div className="text-center">
                  {secondsLeft > 0 ? (
                    <span className="text-v2-small text-v2-text-3 tabular-nums">{t("Qayta yuborish")} · {timerLabel}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={resendCode}
                      disabled={busy}
                      className="rounded-v2-sm text-v2-small font-semibold text-v2-brand-text hover:underline focus-visible:outline-none focus-visible:shadow-v2-focus"
                    >
                      {t("Qayta kod yuborish")}
                    </button>
                  )}
                </div>
              </form>
            </>
          )}

          {step === "password" && (
            <>
              <h1 className="text-[24px] font-semibold leading-8 text-v2-text">{t("Parol o'rnating")}</h1>
              <p className="mt-1 text-v2-body text-v2-text-2">
                {maskedPhone
                  ? t("{phone} raqami uchun kamida 8 ta belgili parol kiriting", { phone: maskedPhone })
                  : t("Kamida 8 ta belgili parol kiriting")}
              </p>
              <form onSubmit={finish} noValidate className="mt-7 space-y-4">
                <Field label={t("Parolni kiriting")} htmlFor="activate-pass1" hint={t("Kamida 8 ta belgi")}>
                  <PasswordInput id="activate-pass1" value={password} onChange={setPassword} autoComplete="new-password" />
                </Field>
                <Field label={t("Parolni tasdiqlang")} htmlFor="activate-pass2">
                  <PasswordInput id="activate-pass2" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" />
                </Field>
                {error && <Alert>{error}</Alert>}
                {submitBtn(t("Faollashtirish"), t("Saqlanmoqda..."))}
              </form>
            </>
          )}

          {step === "done" && (
            <div role="status" className="py-4 text-center">
              <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-v2-success-bg text-v2-success">
                <CheckCircle2 className="size-6" strokeWidth={2} aria-hidden />
              </div>
              <p className="text-[18px] font-semibold text-v2-text">{t("Akkaunt faollashtirildi!")}</p>
              <p className="mt-1 text-v2-small text-v2-text-2">{t("Kirish sahifasiga yo'naltirilmoqda...")}</p>
            </div>
          )}

          {step !== "done" && step !== "loading" && (
            <div className="mt-7 flex items-center gap-2 rounded-v2-lg border border-v2-border bg-v2-surface px-3 py-3 text-v2-small text-v2-text-2">
              <UserCheck className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
              <p>
                {t("Akkountingiz faolmi?")}{" "}
                <Link href="/" className="rounded-v2-sm font-semibold text-v2-brand-text hover:underline focus-visible:outline-none focus-visible:shadow-v2-focus">
                  {t("Kirish")}
                </Link>
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
