"use client";

import "@fontsource-variable/onest/wght.css";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Loader2, Lock, LogOut } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { HIDDEN_AT_KEY, LAST_ACTIVITY_KEY } from "@/components/v2/shell/AutoLock";
import { PIN_LEN, PinDots, PinPad, shake, usePinKeys } from "./PinPad";

// ILOVA QULFI (PIN) — QULF EKRANI (37-qism, rasm «Ilova qulfi (PIN) · Telefon», yorug'/qorong'i). Shu qurilma
// sessiyasida PIN o'rnatilgan bo'lsa /lock shuni ko'rsatadi (app/lock/page.tsx): tepada «Tizimli», avatar qulf
// belgisi bilan, ism, «PIN-kodni kiriting», 4 nuqta, 3×4 raqam paneli, pastda «Parol bilan ochish» (oddiy parol
// formasiga o'tadi) va «Chiqish», izoh. Telefon birinchi; kompyuterda ustun markazda, klaviatura raqamlari ishlaydi.
// 4-raqamdan keyin o'zi yuboriladi (/api/auth/unlock {pin}); 5 marta xato — sessiya yopiladi, kirish sahifasi.

export interface PinLockInfo {
  fullName: string;
  avatar: string;
}

/** Qulf ochilgach — avtomatik qulf taymeri «hozir faol» dan boshlansin (components/v2/shell/AutoLock.tsx). */
export function markUnlocked() {
  try {
    localStorage.setItem(LAST_ACTIVITY_KEY, String(Date.now()));
    localStorage.removeItem(HIDDEN_AT_KEY);
  } catch {}
}

export default function PinLockV2({ info, onPassword }: { info: PinLockInfo; onPassword: () => void }) {
  const { t } = useT();
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const dots = useRef<HTMLSpanElement>(null);
  const parts = info.fullName.trim().split(/\s+/);
  const ini = `${parts[0]?.[0] ?? ""}${parts[1]?.[0] ?? ""}`.toUpperCase() || "?";

  async function submit(code: string) {
    setBusy(true);
    const r = await fetch("/api/auth/unlock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pin: code }) })
      .then((x) => x.json())
      .catch(() => null);
    if (r?.ok) {
      markUnlocked();
      if (window.history.length > 1) router.back();
      else router.replace("/home");
      router.refresh();
      return;
    }
    if (r?.loggedOut) {
      router.replace("/");
      router.refresh();
      return;
    }
    setBusy(false);
    setPin("");
    if (r?.noPin) return onPassword();
    setErr(typeof r?.left === "number" ? t("Noto'g'ri PIN · {n} ta urinish qoldi", { n: r.left }) : t(r?.error || "Tarmoq xatosi — qayta urinib ko'ring"));
    shake(dots.current);
  }
  function digit(d: string) {
    if (busy || pin.length >= PIN_LEN) return;
    const next = pin + d;
    setPin(next);
    setErr("");
    if (next.length === PIN_LEN) void submit(next);
  }
  const back = () => !busy && setPin((p) => p.slice(0, -1));
  usePinKeys(true, digit, back);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/");
    router.refresh();
  }

  return (
    <div
      data-ui="v2"
      className="flex min-h-dvh justify-center font-v2 text-v2-text"
      style={{ background: "radial-gradient(120% 60% at 50% 0%, var(--v2-brand-bg) 0%, var(--v2-bg) 70%)" }}
    >
      <main className="flex min-h-dvh w-full max-w-[390px] flex-col items-center px-7 pb-[26px] pt-[22px]">
        <span className="flex items-center gap-2 text-[15px] font-bold">
          <span className="flex size-[26px] items-center justify-center rounded-v2-md bg-v2-brand text-v2-on-brand" aria-hidden>
            <GraduationCap className="size-[15px]" strokeWidth={1.75} />
          </span>
          Tizimli
        </span>

        <span className="relative mt-[34px]">
          {info.avatar ? (
            // eslint-disable-next-line @next/next/no-img-element -- yuklangan rasm
            <img src={info.avatar} alt="" className="size-[76px] rounded-full object-cover" />
          ) : (
            <span className="flex size-[76px] items-center justify-center rounded-full bg-v2-brand text-[26px] font-bold text-v2-on-brand" aria-hidden>
              {ini}
            </span>
          )}
          <span className="absolute -bottom-0.5 -right-0.5 flex size-7 items-center justify-center rounded-full bg-v2-surface text-v2-text-2 shadow-[0_0_0_1px_var(--v2-border)]" aria-hidden>
            <Lock className="size-[15px]" strokeWidth={1.75} />
          </span>
        </span>
        <h1 className="mt-3 text-center text-[19px] font-semibold leading-[26px]">{info.fullName}</h1>
        <p className="text-v2-body text-v2-text-2">{t("PIN-kodni kiriting")}</p>

        <span ref={dots} className="mt-[22px]">
          <PinDots count={pin.length} error={!!err && !pin} />
        </span>
        <p role="alert" aria-live="assertive" className="mt-2.5 flex min-h-5 items-center gap-1.5 text-center text-v2-small font-medium text-v2-danger">
          {busy ? <Loader2 className="size-4 animate-spin text-v2-text-3" aria-label={t("Tekshirilmoqda…")} /> : err}
        </p>

        <div className="mt-5 w-full">
          <PinPad onDigit={digit} onBack={back} disabled={busy} />
        </div>

        <div className="mt-auto flex w-full items-center justify-between pt-6 text-v2-body">
          <button type="button" onClick={onPassword} className="inline-flex min-h-11 items-center font-semibold text-v2-brand-text">
            {t("Parol bilan ochish")}
          </button>
          <button type="button" onClick={() => void logout()} className="inline-flex min-h-11 items-center gap-1.5 font-medium text-v2-text-2 hover:text-v2-text">
            <LogOut className="size-4" strokeWidth={1.75} aria-hidden /> {t("Chiqish")}
          </button>
        </div>
        <p className="mt-3 text-center text-[12.5px] leading-[17px] text-v2-text-3">{t("PIN faqat shu telefonda saqlanadi · 5 marta xato — hisobdan chiqariladi")}</p>
      </main>
    </div>
  );
}
