"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, Send } from "lucide-react";
import { useT } from "@/components/shared/Language";
import type { SmsModalProps } from "@/components/orders/SmsModal";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker, { type PickerOption } from "@/components/v2/form/V2Picker";
import { studentPhoneLabel } from "@/components/v2/form/StudentSearchField";
import { FieldError, FieldHint, FieldLabel, FieldWarning, fieldCls } from "@/components/v2/form/fields";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { AUTO_SMS_SCENARIOS } from "@/constants/settingsAutoSms";
import { loadPupilsCached } from "@/hooks/useStudents";
import { smsSize } from "@/lib/absenceSmsText";
import { pupilFullName, type Pupil } from "@/lib/pupilsData";
import { renderSmsPreview, type SmsTemplate } from "@/lib/smsTemplates";

// YANGI VERSIYA — «SMS YUBORISH» oynasi (12.12.2026, 68-qism). Eski
// components/orders/SmsModal.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi);
// propslar AYNAN o'sha, chaqiruvchilar faqat import/tegni almashtirdi.
//
// Qoidalar eskisidan ko'chirildi:
//   • shablonlar ikki manbadan — «SMS shablonlari» (/api/sms-templates) va
//     «Avto sms» (settings: sale-marketing.auto-sms, matni to'ldirilganlari);
//     tanlansa matn maydonga tushadi, {name} — o'quvchi ismi;
//   • ota-ona raqamlari o'quvchi kartasidan (fatherPhone/motherPhone): o'quvchi
//     avval telefon, bo'lmasa to'liq ism bo'yicha topiladi; yo'q bo'lsa
//     «Ota-onaga» belgisi O'CHIQ — yo'q qabul qiluvchini va'da qilmaymiz;
//   • har bir raqamga alohida POST /api/sms-messages (jurnalga alohida yoziladi).
//
// Yangi: eski ikki tugmacha («Ota onaga», «Faqat ota-onaga») o'rniga ikki
// belgi — «O'quvchiga» va «Ota-onaga» (ma'nosi bir xil, lekin ochiq); bir xil
// raqam ikki marta yuborilmaydi; xabar necha SMS bo'lishi ko'rsatiladi
// (lib/absenceSmsText.ts smsSize); bir nechta raqamdan biriga ketmasa —
// qayta bosilganda FAQAT yuborilmaganlarga ketadi (matn o'zgarmaguncha).
// Enter bilan yuborilmaydi — SMS pulli, faqat tugma bilan.

interface Recipient {
  phone: string;
  /** Jurnalga yoziladigan nom (eskisidek: «Ali — otasi»). */
  name: string;
  /** Oynada ko'rinadigan rol: O'quvchi / Otasi / Onasi. */
  role: string;
}

const digitsOf = (s: string) => (s || "").replace(/\D/g, "");
const AREA = fieldCls("default", "h-auto! py-2 leading-5 resize-y");

export default function SmsDialogV2({ studentName, phone, onClose, onSent, onError }: SmsModalProps) {
  const { t } = useT();
  const [options, setOptions] = useState<(PickerOption & { text: string })[]>([]);
  // Shablonlar yig'ilguncha «Shablon yo'q» deyish YOLG'ON bo'lardi (eski oyna izohi).
  const [loading, setLoading] = useState(true);
  const [parents, setParents] = useState<Recipient[]>([]);
  const [picked, setPicked] = useState("");
  const [toStudent, setToStudent] = useState(true);
  const [toParents, setToParents] = useState(false);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [err, setErr] = useState("");
  // Shu matn bilan allaqachon yuborilgan raqamlar (raqamlari) — qayta bosilsa o'tkazib yuboriladi.
  const [sentTo, setSentTo] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch("/api/sms-templates").then((r) => r.json()).catch(() => null),
      fetch("/api/settings?key=sale-marketing.auto-sms").then((r) => r.json()).catch(() => null),
      // Ota/ona telefonlari kerak → to'liq hujjatlar (umumiy keshdan).
      loadPupilsCached<"fatherPhone" | "motherPhone">({ extra: ["fatherPhone", "motherPhone"] }).catch(() => null),
    ])
      .then(([tplRes, autoRes, pupils]) => {
        if (cancelled) return;
        const list: (PickerOption & { text: string })[] = [];
        if (tplRes?.ok) {
          for (const tv of tplRes.templates as SmsTemplate[]) {
            if (tv.text?.trim()) list.push({ value: `tpl:${tv.id}`, label: tv.title, sublabel: tv.text.trim(), text: tv.text, group: t("SMS shablonlari") });
          }
        }
        const scenarios = (autoRes?.ok ? autoRes.values?.scenarios : null) as Record<string, { text?: string }> | undefined;
        if (scenarios) {
          for (const s of AUTO_SMS_SCENARIOS) {
            const body = scenarios[s.key]?.text?.trim();
            if (body) list.push({ value: `auto:${s.key}`, label: t(s.title), sublabel: body, text: body, group: t("Avto sms") });
          }
        }
        setOptions(list);

        if (pupils) {
          const list2 = pupils as Pupil[];
          const wantedDigits = digitsOf(phone);
          const wantedName = studentName.trim().toLowerCase();
          const pupil =
            (wantedDigits ? list2.find((p) => digitsOf(p.phone) === wantedDigits) : undefined) ??
            list2.find((p) => pupilFullName(p).toLowerCase() === wantedName);
          const found: Recipient[] = [];
          if (pupil?.fatherPhone?.trim()) found.push({ phone: pupil.fatherPhone.trim(), name: t("{studentName} — otasi", { studentName }), role: t("Otasi") });
          if (pupil?.motherPhone?.trim()) found.push({ phone: pupil.motherPhone.trim(), name: t("{studentName} — onasi", { studentName }), role: t("Onasi") });
          setParents(found);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [phone, studentName, t]);

  const hasParents = parents.length > 0;
  const studentPhone = phone.trim();

  // Bir xil raqam (ota va ona, yoki o'quvchi va otasi) bir marta.
  const recipients = useMemo(() => {
    const all: Recipient[] = [
      ...(toStudent && studentPhone ? [{ phone: studentPhone, name: studentName, role: t("O'quvchi") }] : []),
      ...(toParents && hasParents ? parents : []),
    ];
    return all.filter((r, i) => all.findIndex((x) => digitsOf(x.phone) === digitsOf(r.phone)) === i);
  }, [toStudent, toParents, studentPhone, studentName, hasParents, parents, t]);

  const size = smsSize(text);
  const leftover = text.match(/\{\w+\}/g);
  const textMissing = !text.trim();
  const noRecipient = recipients.length === 0;

  function pick(value: string) {
    setPicked(value);
    const opt = options.find((o) => o.value === value);
    if (opt) {
      setText(renderSmsPreview(opt.text, { name: studentName }));
      setSentTo([]);
    }
  }

  async function send() {
    if (sending) return;
    setSubmitted(true);
    const body = text.trim();
    if (!body || noRecipient) return;
    setErr("");
    setSending(true);
    const done = new Set(sentTo);
    let simulated = false;
    for (const r of recipients) {
      const key = digitsOf(r.phone);
      if (done.has(key)) continue;
      const res = await fetch("/api/sms-messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: r.phone, text: body, recipientName: r.name }),
      })
        .then((x) => x.json())
        .catch(() => null);
      if (!res?.ok) {
        const msg = res?.error ? t(res.error) : t("SMS yuborishda xatolik yuz berdi — {name}", { name: r.name });
        setSentTo([...done]);
        setSending(false);
        setErr(done.size > 0 ? `${msg} ${t("Qolganlarga yuborildi — qayta bosilsa faqat yuborilmaganlarga ketadi.")}` : msg);
        onError(msg);
        return;
      }
      done.add(key);
      simulated = simulated || Boolean(res.simulated);
    }
    setSentTo([...done]);
    setSending(false);
    onSent({ simulated });
  }

  const pending = recipients.filter((r) => !sentTo.includes(digitsOf(r.phone))).length;

  return (
    <V2Dialog
      title={t("SMS yuborish")}
      subtitle={studentName}
      width={520}
      onClose={onClose}
      saving={sending}
      dirty={!!text.trim() && !sending}
      footerStart={
        <span className="text-v2-caption text-v2-text-2">
          {noRecipient ? "" : t("{n} ta raqamga", { n: recipients.length })}
        </span>
      }
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={sending} className={`${secondaryBtn} h-10 justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void send()} disabled={sending} className={`${primaryBtn} h-10 justify-center disabled:opacity-60`}>
            {sending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" strokeWidth={2} aria-hidden />}
            {sentTo.length > 0 && pending > 0 ? t("Qolganlarga yuborish ({n})", { n: pending }) : t("Yuborish")}
          </button>
        </>
      )}
    >
      <div className="space-y-5">
        <div>
          <FieldLabel>{t("Kimga")}</FieldLabel>
          <div className="space-y-2">
            <RecipientRow
              checked={toStudent && !!studentPhone}
              disabled={!studentPhone}
              onChange={setToStudent}
              title={t("O'quvchiga")}
              detail={studentPhone ? studentPhoneLabel(studentPhone) : t("Telefon raqami yozilmagan")}
            />
            <RecipientRow
              checked={toParents && hasParents}
              disabled={!hasParents}
              onChange={setToParents}
              title={t("Ota-onaga")}
              detail={
                loading
                  ? t("Yuklanmoqda…")
                  : hasParents
                    ? parents.map((p) => `${p.role}: ${studentPhoneLabel(p.phone)}`).join(" · ")
                    : t("O'quvchi kartochkasida ota-ona telefoni yozilmagan")
              }
            />
          </div>
          {noRecipient && <FieldWarning>{t("Yuborish uchun telefon raqam yo'q")}</FieldWarning>}
        </div>

        <div>
          <FieldLabel htmlFor="sms-v2-template" optional>
            {t("Shablon")}
          </FieldLabel>
          <V2Picker
            id="sms-v2-template"
            value={picked}
            onChange={pick}
            options={options}
            label={t("Shablon")}
            loading={loading}
            disabled={!loading && options.length === 0}
            placeholder={loading ? t("Yuklanmoqda…") : options.length ? t("Shablonsiz") : t("Shablon yo'q")}
            searchPlaceholder={t("Shablonni qidirish")}
            renderValue={(o) => <span className="truncate">{o.label}</span>}
            clearable
          />
          <FieldHint>{t("Shablon tanlansa matni xabarga tushadi — keyin tahrirlash mumkin.")}</FieldHint>
        </div>

        <div>
          <FieldLabel htmlFor="sms-v2-text">{t("Xabar")}</FieldLabel>
          <textarea
            id="sms-v2-text"
            data-autofocus
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setSentTo([]);
            }}
            rows={5}
            placeholder={t("Xabar matnini yozing")}
            aria-invalid={submitted && textMissing}
            className={`${AREA} ${submitted && textMissing ? "border-v2-danger!" : ""}`}
          />
          {submitted && textMissing ? (
            <FieldError>{t("Xabar matnini kiriting")}</FieldError>
          ) : (
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-v2-caption text-v2-text-2">
              <span className="tabular-nums">
                {t("{n} belgi · {parts} ta SMS", { n: size.length, parts: text ? size.parts : 0 })}
                {recipients.length > 1 && text ? ` · ${t("jami {n} ta", { n: size.parts * recipients.length })}` : ""}
              </span>
              {size.encoding === "UCS-2" && text && <span>{t("Maxsus belgilar bor — bitta SMS 70 belgigacha")}</span>}
            </div>
          )}
          {leftover && <FieldWarning>{t("Matnda to'ldirilmagan o'rinbosar bor: {list}", { list: [...new Set(leftover)].join(", ") })}</FieldWarning>}
        </div>

        {err && <div className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-danger" role="alert">{err}</div>}
      </div>
    </V2Dialog>
  );
}

function RecipientRow({
  checked,
  disabled,
  onChange,
  title,
  detail,
}: {
  checked: boolean;
  disabled: boolean;
  onChange: (v: boolean) => void;
  title: string;
  detail: string;
}) {
  return (
    <label
      className={`flex items-start gap-3 rounded-v2-md border px-3 py-2.5 transition-colors ${
        disabled ? "cursor-not-allowed border-v2-border opacity-60" : checked ? "cursor-pointer border-v2-brand/40 bg-v2-brand-bg" : "cursor-pointer border-v2-border hover:bg-v2-surface-2"
      }`}
    >
      <V2Checkbox checked={checked} onChange={onChange} label={title} disabled={disabled} className="mt-0.5" />
      <span className="min-w-0">
        <span className="block text-v2-body font-medium text-v2-text">{title}</span>
        <span className="block text-v2-small text-v2-text-2 tabular-nums">{detail}</span>
      </span>
    </label>
  );
}
