"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Copy, Loader2 } from "lucide-react";
import Link from "@/components/ui/Link";
import RichTextEditor, { type RichTextEditorField } from "@/components/ui/RichTextEditor";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { Field, TextInput } from "@/components/v2/form/fields";
import { useReportData } from "@/components/v2/reports/reportHooks";
import { NoticeBar, PageHead, PageShell } from "@/components/v2/students/lists/listKit";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { CONTRACT_FIELDS, CONTRACT_TYPES } from "@/constants/contracts";
import type { Contract } from "@/lib/contracts";

// YANGI VERSIYA — O'QUV BO'LIMI → SHARTNOMA: YARATISH VA TAHRIRLASH (/contract/add, /contract/:id/edit;
// 64-qism, rasmsiz). Eski versiya — components/contracts/ContractFormPage.tsx (o'zgarmadi).
//
// Ma'lumot va amallar eskisi bilan bir xil: GET /api/contracts (tahrirda id bo'yicha topiladi),
// POST /api/contracts yoki PATCH /api/contracts/:id — { title, type, content }. Boy matn tahrirlagichi
// ham o'sha RichTextEditor, `ui="v2"` ko'rinishida (116-qism) — «@» tugmasi kursor joyiga maydon qo'yadi.
// Farqi: sarlavha xatosi maydon tagida ham ko'rinadi, saqlash tugmasi pastga yopishgan qatorda,
// yuklanish/topilmadi/xato holatlari alohida ko'rsatiladi.

const CONTRACT_FIELDS_MAP = CONTRACT_FIELDS as Record<string, RichTextEditorField[]>;

export default function ContractFormV2({ contractId }: { contractId?: number }) {
  const { t } = useT();
  const { data, error, reload } = useReportData<{ ok: boolean; contracts: Contract[] }>(contractId == null ? null : "/api/contracts");
  const contract = contractId == null ? undefined : data?.contracts?.find((c) => c.id === contractId);

  if (contractId != null && !contract) {
    const loading = !data && !error;
    return (
      <PageShell flow>
        <BackLink>{t("Shartnoma")}</BackLink>
        {loading ? (
          <div className="flex items-center gap-2 text-v2-small text-v2-text-3">
            <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
          </div>
        ) : (
          <NoticeBar
            action={
              error ? (
                <button type="button" onClick={reload} className={secondaryBtn}>
                  {t("Qayta urinish")}
                </button>
              ) : undefined
            }
          >
            {error ? t("Ma'lumot olinmadi") : t("Shartnoma topilmadi.")}
          </NoticeBar>
        )}
      </PageShell>
    );
  }
  return <FormBody key={contract?.id ?? "new"} contractId={contractId} editing={contract} />;
}

function BackLink({ children }: { children: ReactNode }) {
  return (
    <Link href="/contract" className="inline-flex w-fit items-center gap-1 text-v2-small text-v2-text-2 hover:text-v2-brand">
      <ArrowLeft className="size-3.5" strokeWidth={1.75} aria-hidden /> {children}
    </Link>
  );
}

const CARD = "rounded-v2-lg border border-v2-border bg-v2-surface p-4 shadow-v2-sm";

function FormBody({ contractId, editing }: { contractId?: number; editing?: Contract }) {
  const { t } = useT();
  const router = useRouter();
  const { showSuccess, showError } = useToast();

  const [title, setTitle] = useState(editing?.title ?? "");
  const [type, setType] = useState<string>(editing?.type ?? (CONTRACT_TYPES[0]?.value || ""));
  const [content, setContent] = useState(editing?.content ?? "");
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);

  const fields = CONTRACT_FIELDS_MAP[type] || [];
  const titleErr = tried && !title.trim() ? t("Sarlavhani kiriting") : "";

  function copyToken(token: string) {
    navigator.clipboard.writeText(`{{${token}}}`);
    showSuccess(t("Nusxalandi: {{{token}}}", { token }));
  }

  async function save() {
    setTried(true);
    if (!title.trim()) {
      showError(t("Sarlavhani kiriting"));
      return;
    }
    setSaving(true);
    const url = contractId != null ? `/api/contracts/${contractId}` : "/api/contracts";
    const method = contractId != null ? "PATCH" : "POST";
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, type, content }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      showSuccess(contractId != null ? t("Shartnoma yangilandi") : t("Shartnoma yaratildi"));
      router.push("/contract");
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  return (
    <PageShell flow>
      <BackLink>{t("Shartnoma")}</BackLink>
      <PageHead
        title={contractId != null ? t("Shartnomani tahrirlash") : t("Yangi shartnoma")}
        subtitle={t("Andoza matnida birlashtirish maydonlaridan foydalaning — o'quvchiga biriktirilganda ular to'ldiriladi")}
      />

      <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className={`${CARD} space-y-3`}>
          <Field label={t("Shartnoma turi")}>
            <V2Select label={t("Shartnoma turi")} value={type} onChange={setType} options={CONTRACT_TYPES.map((tv) => ({ value: tv.value, label: tv.label }))} clearable={false} searchable={false} />
          </Field>
          <p className="text-v2-caption text-v2-text-3">{t("Maydonni bossangiz nusxalanadi; tahrirlagichdagi «@» tugmasi uni kursor joyiga qo'yadi")}</p>
          <div className="space-y-1.5">
            {fields.map((f) => (
              <button
                key={f.token}
                type="button"
                onClick={() => copyToken(f.token)}
                title={t("Nusxalash")}
                className="flex h-9 w-full items-center justify-between gap-2 rounded-v2-md border border-v2-border bg-v2-surface px-3 text-left text-v2-small hover:bg-v2-surface-2"
              >
                <span className="truncate">{t(f.label)}</span>
                <Copy className="size-3.5 shrink-0 text-v2-text-3" strokeWidth={1.75} aria-hidden />
              </button>
            ))}
          </div>
        </aside>

        {/* Telefonda matn TEPADA: maydonlar ro'yxati uzun (~20 ta), «@» tugmasi ham ularni qo'yadi. */}
        <section className={`${CARD} order-first min-w-0 space-y-4 sm:p-5 lg:order-none`}>
          <Field label={t("Sarlavha")} htmlFor="ct-title" error={titleErr}>
            <TextInput id="ct-title" value={title} onChange={(e) => setTitle(e.target.value)} state={titleErr ? "error" : "default"} />
          </Field>
          <RichTextEditor ui="v2" value={content} onChange={setContent} fields={fields} minHeight={420} />
        </section>
      </div>

      {/* Saqlash qatori — sahifa pastiga yopishgan (CoinSystemV2 qolipi). */}
      <div className="sticky bottom-0 z-20 -mx-4 -mb-4 mt-auto flex flex-wrap items-center justify-end gap-2 border-t border-v2-border bg-v2-surface px-4 py-3 shadow-v2-md sm:-mx-5 sm:-mb-5 sm:px-5">
        <Link href="/contract" className={secondaryBtn}>
          {t("Bekor qilish")}
        </Link>
        <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} disabled:opacity-50`}>
          {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {t("Saqlash")}
        </button>
      </div>
    </PageShell>
  );
}
