"use client";

// Onest — dizayn shrifti (qobiqsiz sahifa — o'zi yuklaydi, CabinetV2 dagidek).
import "@fontsource-variable/onest/wght.css";
import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useTelegramWebApp } from "@/components/employees/useTelegramWebApp";
import EmployeeProfileV2 from "./EmployeeProfileV2";
import { LessonSheetViewV2, LessonsCardV2 } from "./StaffLessonsTgV2";

// YANGI VERSIYA — XODIMLAR BOTI «👤 PROFILIM» MINI APP QOBIG'I (107-qism, 13.12.2026, rasmsiz).
// Eski: components/employees/StaffProfileTg.tsx (o'zgarmadi — `?classic=1` yoki versiya almashtirgich
// o'chiq bo'lsa app/xodim/page.tsx shuni beradi).
//
// Mantiq eskisi bilan BIR XIL: Telegram SDK (useTelegramWebApp — u Telegram qorong'i/yorug' mavzusini
// `<html class="dark">` ga o'zi qo'yadi, v2 tokenlari shuni o'qiydi), /api/xodim/me dan «bu kim», xodim id'si
// klientdan olinmaydi. Profil — yangi dizayndagi xodim profilining O'ZI, faqat ko'rish rejimida
// (EmployeeProfileV2 `readOnly`): hamma so'rov /api/xodim/data?u=<manzil> orqali `x-telegram-init-data`
// sarlavhasi bilan ketadi va server uni xodimning o'z ma'lumotigacha kesadi. Tepada bugungi darslar va
// guruh davomati (./StaffLessonsTgV2.tsx), pastroqda — profilning «Guruhlar va jadval» kartasi (846 javobi,
// 134-qism). `guruh` — «Davomatni boshlang» xabaridagi tugma shu guruhni to'g'ridan-to'g'ri ochib keladi
// (lib/staffBot/dayReminders.ts).

export default function StaffProfileTgV2({ guruh = null }: { guruh?: number | null }) {
  const { t } = useT();
  const { app, initData, error: sdkError } = useTelegramWebApp();
  const [me, setMe] = useState<{ id: number; name: string } | null>(null);
  const [error, setError] = useState("");
  const [sheetId, setSheetId] = useState<number | null>(guruh);

  useEffect(() => {
    if (!initData) return;
    let cancelled = false;
    fetch("/api/xodim/me", { headers: { "x-telegram-init-data": initData } })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d?.ok) setMe(d.employee as { id: number; name: string });
        else setError(t(d?.error || "Profil yuklanmadi"));
      })
      .catch(() => {
        if (!cancelled) setError(t("Tarmoq xatosi — qayta urinib ko'ring"));
      });
    return () => {
      cancelled = true;
    };
  }, [initData, t]);

  // BARQAROR bo'lishi shart — profil sahifasining effektlari unga bog'liq.
  const getJson = useCallback(
    (url: string) =>
      fetch(`/api/xodim/data?u=${encodeURIComponent(url)}`, {
        headers: { "x-telegram-init-data": initData ?? "" },
      })
        .then((r) => r.json())
        .catch(() => null),
    [initData],
  );

  const shownError = sdkError || error;
  let body: React.ReactNode;
  if (shownError) {
    body = (
      <div className="mx-auto max-w-md p-5">
        <div className="rounded-v2-lg border border-v2-border bg-v2-surface p-5 text-center shadow-v2-sm">
          <p className="text-v2-body font-semibold text-v2-text">{shownError}</p>
          <p className="mt-2 text-v2-small text-v2-text-2">{t("Botga qayting va «👤 Profilim» tugmasini bosing.")}</p>
        </div>
      </div>
    );
  } else if (!me) {
    body = (
      <div className="flex min-h-dvh items-center justify-center" aria-busy>
        <Loader2 className="size-7 animate-spin text-v2-text-3" aria-hidden />
      </div>
    );
  } else if (sheetId !== null) {
    body = <LessonSheetViewV2 groupId={sheetId} initData={initData ?? ""} app={app} onBack={() => setSheetId(null)} />;
  } else {
    body = (
      <div className="mx-auto w-full max-w-3xl">
        <div className="px-4 pt-4 sm:px-5">
          <LessonsCardV2 initData={initData ?? ""} onOpen={setSheetId} />
        </div>
        <EmployeeProfileV2 id={me.id} readOnly getJson={getJson} />
      </div>
    );
  }

  return (
    <div data-ui="v2" className="min-h-dvh bg-v2-surface font-v2 text-v2-body text-v2-text">
      {body}
    </div>
  );
}
