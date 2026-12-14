"use client";

import { useEffect, useMemo, useState } from "react";
import { FileSignature, Info, Pencil, Printer, RefreshCw } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field } from "@/components/v2/form/fields";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { printHtml } from "@/components/v2/reports/reportExport";
import {
  CONTRACT_PRINT_BLANK,
  CONTRACT_PROSE_CLS,
  CONTRACT_TPL_MISSING_CLS,
  CONTRACT_TPL_TOKEN_RE,
  contractPrintDoc,
  contractTplPreviewHtml,
} from "@/components/v2/academic/contractHtml";
import { CONTRACT_FIELDS } from "@/constants/contracts";
import type { Contract } from "@/lib/contracts";
import type { PupilProfilePayload } from "@/lib/pupilProfile";

// O'QUVCHI KARTASI → «⋯ → SHARTNOMA KO'RINISHI» (101-qism, 13.12.2026; rasmi yo'q). Eski profilning
// «Shartnoma biriktirish» tabi o'rniga (components/students/ShartnomaBiriktirishTabContent.tsx).
//
// Andoza (O'quv bo'limi → Shartnoma, GET /api/contracts) tanlanadi va uning {{token}} lari shu
// o'quvchining ma'lumoti bilan to'ldirilib ko'rsatiladi. Eski tabdagi forma maydonlari (ism, ota-ona,
// manzil …) yangi dizaynda «Tahrirlash» oynasida — shu yerdan unga o'tiladi. Bo'sh qolgan maydon
// sariq yorliq bilan ko'rinadi (eskisida «—» edi — nima yetishmasligi ko'rinmasdi).
//
// Tanlangan andoza SAQLANMAYDI: `pupils` hujjatida ham, shartnoma modellarida ham o'quvchiga
// biriktirilgan andozani saqlaydigan maydon yo'q — eski tab ham shunday edi va buni ochiq aytardi.
// Bazada umuman yo'q tokenlar (kategoriya ID, so'rov ID, takliflar soni, teg ID lari, oferta) — eskisidagidek
// «—». Andoza HTML'i xavfsiz ko'rinishga keltiriladi (../../academic/contractHtml.ts).
//
// CHOP ETISH (839 javobi, 132-qism): «Chop etish» brauzerning chop etish oynasini ochadi — printer yoki «PDF
// sifatida saqlash» (loyihada PDF kutubxonasi yo'q, hisobotlardagidek — reportExport.ts → printHtml). Qog'ozga
// faqat andoza matni tushadi: A4, oq-qora; to'ldirilmagan maydon o'rnida qo'lda yozish uchun chiziq.

type Pupil = PupilProfilePayload["pupil"];

/** «2008-03-14» → «14.03.2008»; boshqa ko'rinish — o'zgarmaydi. */
function dmy(s: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || "");
  return m ? `${m[3]}.${m[2]}.${m[1]}` : s || "";
}
/** «93 214 55 07» → «+998 93 214 55 07» (bazada kod yo'q). */
function phoneOf(s: string): string {
  const v = (s || "").trim();
  if (!v) return "";
  return v.replace(/\D/g, "").length === 9 ? `+998 ${v}` : v;
}

/** Token → qiymat. Bazada yo'q tokenlar — «—» (to'ldirib bo'lmaydi, ogohlantirish ham emas). */
function fillOf(p: Pupil): Record<string, string> {
  return {
    ism: p.firstName,
    familiya: p.lastName,
    telefon: phoneOf(p.phone),
    email: p.email,
    tugilgan_sana: dmy(p.birthDate),
    dars_turi: p.lessonTime,
    til: p.language,
    tolov_sanasi: dmy(p.paymentDate),
    otasining_ismi: p.fatherName,
    otasining_telefon: phoneOf(p.fatherPhone),
    onasining_ismi: p.motherName,
    onasining_telefon: phoneOf(p.motherPhone),
    kategoriya_id: "—",
    sorov_id: "—",
    takliflar_soni: "—",
    teg_idlari: "—",
    "keys.ofertaAcceptances": "—",
  };
}

const STUDENT_FIELDS = (CONTRACT_FIELDS as Record<string, { label: string; token: string }[]>).student ?? [];

export default function ContractPreviewDialogV2({ pupil, name, onEdit, onClose }: { pupil: Pupil; name: string; onEdit: () => void; onClose: () => void }) {
  const { t } = useT();
  const [templates, setTemplates] = useState<Contract[] | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [templateId, setTemplateId] = useState("");

  useEffect(() => {
    let off = false;
    fetch("/api/contracts")
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (off) return;
        if (!r.ok || !d?.ok) setError(String(d?.error || "Ma'lumot yuklanmadi"));
        else {
          const list = (d.contracts ?? []) as Contract[];
          setTemplates(list);
          setError("");
          // Bitta andoza bo'lsa — darrov tanlanadi.
          if (list.length === 1) setTemplateId(String(list[0].id));
        }
      })
      .catch(() => {
        if (!off) setError("Serverga ulanib bo'lmadi");
      });
    return () => {
      off = true;
    };
  }, [version]);

  const labels = useMemo(() => Object.fromEntries(STUDENT_FIELDS.map((f) => [f.token, t(f.label)])), [t]);
  const fill = useMemo(() => fillOf(pupil), [pupil]);
  const template = templates?.find((c) => String(c.id) === templateId) ?? null;
  const html = useMemo(() => (template ? contractTplPreviewHtml(template.content, labels, fill) : ""), [template, labels, fill]);
  const print = () => {
    if (!template) return;
    const body = contractTplPreviewHtml(template.content, labels, fill, { print: true });
    if (body.trim()) printHtml(contractPrintDoc(body, `${t(template.title)} — ${name}`));
  };
  /** Andozada ishlatilgan, lekin o'quvchi kartasida bo'sh maydonlar. */
  const missing = useMemo(() => {
    if (!template) return [];
    const used = new Set(Array.from((template.content || "").matchAll(CONTRACT_TPL_TOKEN_RE), (m) => m[1]));
    return [...used].filter((tok) => tok in fill && !fill[tok]?.trim()).map((tok) => labels[tok] ?? tok);
  }, [template, fill, labels]);

  return (
    <V2Dialog
      title={t("Shartnoma ko'rinishi")}
      subtitle={name}
      onClose={onClose}
      width={760}
      footer={(api) => (
        <>
          <button type="button" onClick={api.close} className={secondaryBtn}>
            {t("Yopish")}
          </button>
          <button type="button" onClick={print} disabled={!html.trim()} className={primaryBtn}>
            <Printer className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Chop etish")}
          </button>
        </>
      )}
    >
      {error && !templates ? (
        <div className="flex flex-col items-start gap-3 py-2">
          <p className="text-v2-body text-v2-text-2">{t(error)}</p>
          <button
            type="button"
            onClick={() => {
              setError("");
              setVersion((v) => v + 1);
            }}
            className={secondaryBtn}
          >
            <RefreshCw className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Qayta urinish")}
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <Field
            label={t("Shartnoma andozasi")}
            htmlFor="contract-tpl"
            hint={t("Andoza faqat ko'rish uchun — o'quvchiga biriktirilib saqlanmaydi (bazada mos maydon yo'q).")}
          >
            <V2Select
              id="contract-tpl"
              value={templateId}
              onChange={setTemplateId}
              label={t("Shartnoma andozasi")}
              placeholder={!templates ? t("Yuklanmoqda…") : templates.length ? t("Andozani tanlang") : t("Andoza yo'q")}
              options={(templates ?? []).map((c) => ({ value: String(c.id), label: t(c.title) }))}
              searchable={(templates?.length ?? 0) > 8}
            />
          </Field>

          {!template ? (
            <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-10 text-center">
              <FileSignature className="size-5 text-v2-text-3" strokeWidth={1.75} aria-hidden />
              <div className="text-v2-small text-v2-text-2">
                {!templates
                  ? t("Yuklanmoqda…")
                  : templates.length
                    ? t("Andozani tanlang — matn shu o'quvchining ma'lumoti bilan to'ldiriladi.")
                    : t("Shartnoma andozalari yo'q — O'quv bo'limi → Shartnoma bo'limida qo'shiladi.")}
              </div>
              {templates && templates.length === 0 && (
                <Link href="/contract" className={`${secondaryBtn} mt-1`}>
                  {t("Shartnoma andozalari")}
                </Link>
              )}
            </div>
          ) : (
            <>
              {missing.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-v2-md bg-v2-warning-bg px-3 py-2.5 text-v2-small text-v2-text">
                  <span className="flex min-w-0 items-start gap-1.5">
                    <Info className="mt-0.5 size-3.5 shrink-0 text-v2-warning" strokeWidth={1.75} aria-hidden />
                    <span>
                      {t("To'ldirilmagan:")} {missing.join(", ")}
                    </span>
                  </span>
                  <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 font-medium text-v2-brand-text hover:underline">
                    <Pencil className="size-3.5" strokeWidth={1.75} aria-hidden />
                    {t("Ma'lumotlarni tahrirlash")}
                  </button>
                </div>
              )}
              {html.trim() ? (
                <div
                  className={CONTRACT_PROSE_CLS}
                  // Xavfli teg va atributlar contractTplPreviewHtml da olib tashlangan; o'quvchi qiymatlari —
                  // matn tugun (HTML sifatida o'qilmaydi).
                  dangerouslySetInnerHTML={{ __html: html }}
                />
              ) : (
                <div className="rounded-v2-lg bg-v2-surface-2 px-6 py-10 text-center text-v2-small text-v2-text-2">{t("Andoza matni yozilmagan.")}</div>
              )}
              <p className="text-v2-caption text-v2-text-3">
                <span className={CONTRACT_TPL_MISSING_CLS}>{t("Ism")}</span> {t("— o'quvchi kartasida to'ldirilmagan maydon")}
                {" · "}
                {t("qog'ozda")} «{CONTRACT_PRINT_BLANK}»
              </p>
              <p className="text-v2-caption text-v2-text-3">{t("«Chop etish» brauzer oynasini ochadi: printer yoki «PDF sifatida saqlash» tanlanadi.")}</p>
            </>
          )}
        </div>
      )}
    </V2Dialog>
  );
}
