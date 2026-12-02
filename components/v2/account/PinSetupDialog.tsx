"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { PIN_LEN, PinDots, PinPad, shake, usePinKeys } from "@/components/v2/auth/PinPad";
import PasswordInput from "@/components/v2/form/PasswordInput";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { isTrivialPin } from "@/lib/pinRules";

// ILOVA QULFI (PIN) — O'RNATISH / ALMASHTIRISH OYNASI (Mening hisobim → Xavfsizlik, 37-qism). Uch qadam:
// 1) yangi 4 xonali PIN (1111, 1234 kabi oddiylari qabul qilinmaydi), 2) takrorlash, 3) hisob paroli (tasdiq —
// qulfi ochiq qolgan telefonda begona odam o'z PIN'ini qo'ya olmasin). Saqlash: POST /api/auth/pin {pin, password}.
// Telefonda pastdan chiqadi (V2Dialog), raqamlar — ekrandagi panel; kompyuterda klaviatura ham ishlaydi.

export interface PinStateDto {
  enabled: boolean;
  setAt: string | null;
}

type Step = "pin1" | "pin2" | "pass";

export default function PinSetupDialog({ change, onClose, onDone }: { change: boolean; onClose: () => void; onDone: (st: PinStateDto) => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const [step, setStep] = useState<Step>("pin1");
  const [pin1, setPin1] = useState("");
  const [pin2, setPin2] = useState("");
  const [pass, setPass] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const dots = useRef<HTMLSpanElement>(null);
  const cur = step === "pin1" ? pin1 : pin2;
  // 3-qadamga o'tganda — parol maydoni fokusda (telefonda klaviatura o'zi ochiladi).
  useEffect(() => {
    if (step === "pass") document.getElementById("pin-pass")?.focus();
  }, [step]);

  function fail(msg: string) {
    setErr(msg);
    shake(dots.current);
  }
  function digit(d: string) {
    if (step === "pass" || cur.length >= PIN_LEN) return;
    const next = cur + d;
    setErr("");
    if (step === "pin1") {
      if (next.length < PIN_LEN) return setPin1(next);
      if (isTrivialPin(next)) {
        setPin1("");
        return fail(t("Juda oddiy PIN — boshqasini tanlang"));
      }
      setPin1(next);
      setStep("pin2");
      return;
    }
    if (next.length < PIN_LEN) return setPin2(next);
    if (next !== pin1) {
      setPin1("");
      setPin2("");
      setStep("pin1");
      return fail(t("Mos kelmadi — qaytadan kiriting"));
    }
    setPin2(next);
    setStep("pass");
  }
  const back = () => (step === "pin1" ? setPin1((p) => p.slice(0, -1)) : step === "pin2" ? setPin2((p) => p.slice(0, -1)) : undefined);
  usePinKeys(step !== "pass" && !busy, digit, back);

  function restart() {
    setPin1("");
    setPin2("");
    setPass("");
    setErr("");
    setStep("pin1");
  }
  async function save() {
    if (step !== "pass" || !pass || busy) return;
    setBusy(true);
    setErr("");
    const r = await fetch("/api/auth/pin", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: pin1, password: pass }) })
      .then((x) => x.json())
      .catch(() => null);
    setBusy(false);
    if (r?.ok) {
      onDone({ enabled: true, setAt: r.setAt ?? null });
      modal.close();
      return;
    }
    if (r?.loggedOut) {
      window.location.assign("/");
      return;
    }
    setPass("");
    if (r?.field === "password" && typeof r.left === "number") return setErr(t("Parol noto'g'ri · {n} ta urinish qoldi", { n: r.left }));
    setErr(t(r?.error || "Saqlab bo'lmadi"));
  }

  const head =
    step === "pin1"
      ? { title: t("Yangi PIN-kod"), sub: t("4 ta raqam · 1111 yoki 1234 kabi oddiy bo'lmasin") }
      : step === "pin2"
        ? { title: t("PIN-kodni takrorlang"), sub: t("Xato bo'lmasligi uchun yana bir marta") }
        : { title: t("Hisob parolingiz"), sub: t("Tasdiq: PIN'ni faqat hisob egasi qo'ya oladi") };

  return (
    <V2Dialog
      controller={modal}
      onClose={onClose}
      title={change ? t("PIN'ni o'zgartirish") : t("PIN o'rnatish")}
      subtitle={t("Faqat shu qurilmada ishlaydi")}
      width={420}
      saving={busy}
      onSubmit={() => void save()}
      footerStart={<span className="text-v2-small text-v2-text-2">{t("{n}-qadam / 3", { n: step === "pin1" ? 1 : step === "pin2" ? 2 : 3 })}</span>}
      footer={(api) => (
        <>
          <button type="button" onClick={step === "pin1" ? api.requestClose : restart} disabled={busy} className={`${secondaryBtn} justify-center`}>
            {step === "pin1" ? t("Bekor qilish") : t("Qaytadan")}
          </button>
          {step === "pass" && (
            <button type="button" onClick={() => void save()} disabled={!pass || busy} className={`${primaryBtn} justify-center disabled:opacity-50`}>
              {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" aria-hidden />} {t("PIN'ni saqlash")}
            </button>
          )}
        </>
      )}
    >
      <div className="mx-auto flex max-w-[300px] flex-col items-center pt-2 text-center">
        <div className="text-v2-section text-v2-text">{head.title}</div>
        <p className="text-v2-small text-v2-text-2">{head.sub}</p>
        {step === "pass" ? (
          <div className="mt-4 w-full text-left">
            <Field label={t("Hisob paroli")} htmlFor="pin-pass" error={err || undefined} hint={err ? undefined : t("Kirishdagi parolingiz")}>
              <PasswordInput id="pin-pass" value={pass} onChange={(v) => (setPass(v), setErr(""))} autoComplete="current-password" state={err ? "error" : "default"} />
            </Field>
          </div>
        ) : (
          <>
            <span ref={dots} className="mt-5">
              <PinDots count={cur.length} error={!!err && !cur} />
            </span>
            <p role="alert" aria-live="assertive" className="mt-2 min-h-5 text-v2-small font-medium text-v2-danger">
              {err}
            </p>
            <div className="mt-3 w-full">
              <PinPad compact onDigit={digit} onBack={back} disabled={busy} />
            </div>
          </>
        )}
      </div>
    </V2Dialog>
  );
}
