"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageSquareText, Send } from "lucide-react";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { smsChannelLabel, smsPurposeLabel, type SmsMessage } from "@/lib/smsMessages";
import { useProfileFmt } from "./profileBits";

// YANGI VERSIYA — O'QUVCHI SAHIFASI → «⋯ → SMS tarixi» (58-qism, 12.12.2026; rasm yo'q — SAVOLLAR 748).
//
// O'ngdan chiqadigan ko'rish paneli. Manba — eski profil tabi (components/students/SmsTabContent.tsx)
// bilan bir xil: /api/sms-messages jurnali, shu o'quvchining xabarlari ISM bo'yicha ajratiladi
// (yozuvda o'quvchi id'si yo'q — o'sha cheklov: bir xil ismli o'quvchilar bir-birining xabarini
// ko'radi). Eski jadvaldan farqi: matn to'liq (kesilmaydi), sababi (to'lov, davomat …), kanal va
// «Yuborilmadi» sababi ko'rinadi — Sotuv → SMS xabarlar sahifasidagidek. «SMS yuborish» — profildagi
// o'sha oyna (onSend).

const STATUS_PILL: Record<string, string> = {
  "Qabul qilindi": "bg-v2-success-bg text-v2-success",
  Kutilmoqda: "bg-v2-warning-bg text-v2-warning",
  Yuborilmadi: "bg-v2-danger-bg text-v2-danger",
};

export default function ProfileSmsDialogV2({ name, onClose, onSend }: { name: string; onClose: () => void; onSend: () => void }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const [messages, setMessages] = useState<SmsMessage[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/sms-messages", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d?.ok) setMessages(d.messages as SmsMessage[]);
        else setFailed(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  const mine = useMemo(() => {
    const key = name.trim().toLowerCase();
    if (!messages || !key) return [];
    return messages.filter((m) => (m.recipientName || "").trim().toLowerCase() === key);
  }, [messages, name]);

  return (
    <V2Dialog
      variant="right"
      title={t("SMS tarixi")}
      subtitle={messages ? t("{name} · {n} ta xabar", { name, n: mine.length }) : name}
      onClose={onClose}
      // Ko'rish paneli — «Enter saqlash» izohi kerak emas.
      footerStart={<span aria-hidden />}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
            {t("Yopish")}
          </button>
          <button
            type="button"
            onClick={() => {
              api.close();
              onSend();
            }}
            className={`${primaryBtn} justify-center`}
          >
            <Send className="size-4" strokeWidth={2} aria-hidden />
            {t("SMS yuborish")}
          </button>
        </>
      )}
    >
      {failed ? (
        <p className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-text">{t("Ma'lumotni olib bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.")}</p>
      ) : !messages ? (
        <ul className="flex flex-col gap-2" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <li key={i} className="h-24 animate-pulse rounded-v2-md bg-v2-surface-2" />
          ))}
        </ul>
      ) : mine.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
          <MessageSquareText className="size-8 text-v2-text-3" strokeWidth={1.5} aria-hidden />
          <div className="font-semibold text-v2-text">{t("Xabarlar topilmadi")}</div>
          <p className="text-v2-small text-v2-text-2">{t("Bu o'quvchiga hali SMS yuborilmagan.")}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {mine.map((m) => {
            const why = [m.purpose ? t(smsPurposeLabel(m.purpose)) : "", m.cashboxName].filter(Boolean).join(" · ");
            return (
              <li key={m.id} className="rounded-v2-md border border-v2-border px-3.5 py-3">
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <span className="text-v2-small tabular-nums text-v2-text-2">{fmt.stamp(m.date, m.time)}</span>
                  <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-v2-caption font-semibold ${STATUS_PILL[m.status] ?? "bg-v2-surface-2 text-v2-text-2"}`}>
                    {m.status ? t(m.status) : "—"}
                  </span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap break-words text-v2-body text-v2-text">{m.text}</p>
                <div className="mt-1.5 text-v2-caption text-v2-text-3">{[why, t(smsChannelLabel(m.channel)), m.moderator].filter(Boolean).join(" · ")}</div>
                {m.status === "Yuborilmadi" && m.providerError && <p className="mt-1 text-v2-caption text-v2-danger">{m.providerError}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </V2Dialog>
  );
}
