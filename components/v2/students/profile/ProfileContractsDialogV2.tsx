"use client";

import { useEffect, useMemo, useState } from "react";
import { FileText, Plus } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { CONTRACT_PILL, CreateContractDialog } from "@/components/v2/finance/ContractsV2";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { RELATION_LABELS, VIEW_LABELS, type ContractRow } from "@/lib/studentContractTypes";
import { useProfileFmt } from "./profileBits";

// YANGI VERSIYA — O'QUVCHI SAHIFASI → «⋯ → Shartnomalar» (58-qism, 12.12.2026; rasm yo'q — SAVOLLAR 750).
//
// Eski profil tabi (components/students/ShartnomalarTabContent.tsx) bo'sh namuna edi — hech qanday
// ma'lumot o'qimasdi. Endi shu o'quvchining HAQIQIY shartnomalari: Moliya → Shartnomalar reyestri
// (/api/student-contracts, lib/studentContracts.ts), `pupilId` bo'yicha. Ruxsat o'zgarmadi — reyestr
// faqat «Moliya → Shartnomalar» sahifasini ko'ra oladigan xodimga ochiq (menyu bandi ham faqat
// shunga chiqadi; scripts/gen-api-permissions.mjs → MANUAL). «Shartnoma tuzish» — reyestrdagi o'sha
// oyna, o'quvchi oldindan tanlangan; imzolash, uzaytirish, bekor qilish — reyestrda.

const nf = (n: number) => Math.round(n).toLocaleString("ru-RU");

export default function ProfileContractsDialogV2({ pupilId, name, onClose }: { pupilId: number; name: string; onClose: () => void }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const [rows, setRows] = useState<ContractRow[] | null>(null);
  const [failed, setFailed] = useState<"" | "denied" | "error">("");
  const [ver, setVer] = useState(0);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/student-contracts", { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (!alive) return;
        if (d?.ok) setRows(d.contracts as ContractRow[]);
        else setFailed(r.status === 403 ? "denied" : "error");
      })
      .catch(() => alive && setFailed("error"));
    return () => {
      alive = false;
    };
  }, [ver]);

  const mine = useMemo(() => (rows ?? []).filter((c) => c.pupilId === pupilId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [rows, pupilId]);

  function sub(c: ContractRow): string {
    if (c.view === "pending") return t("tuzildi · {d}", { d: fmt.dayMonth(c.createdAt.slice(0, 10)) });
    if (c.view === "cancelled") return [c.cancelledAt ? fmt.dayMonth(c.cancelledAt.slice(0, 10)) : "", c.cancelReason].filter(Boolean).join(" · ");
    const via = c.signedVia === "kabinet" ? t("kabinetda") : t("qog'ozda");
    return [via, c.signedAt ? fmt.stamp(c.signedAt.slice(0, 10), c.signedAt.slice(11, 16)) : ""].filter(Boolean).join(" · ");
  }

  return (
    <>
      <V2Dialog
        variant="right"
        title={t("Shartnomalar")}
        subtitle={rows ? t("{name} · {n} ta shartnoma", { name, n: mine.length }) : name}
        onClose={onClose}
        // Ko'rish paneli — «Enter saqlash» izohi kerak emas.
        footerStart={<span aria-hidden />}
        footer={(api) => (
          <>
            <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
              {t("Yopish")}
            </button>
            <button type="button" onClick={() => setCreating(true)} disabled={!rows} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
              <Plus className="size-4" strokeWidth={2.25} aria-hidden />
              {t("Shartnoma tuzish")}
            </button>
          </>
        )}
      >
        {failed ? (
          <p className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-text">
            {failed === "denied" ? t("Shartnomalarni ko'rish uchun «Moliya → Shartnomalar» ruxsati kerak.") : t("Ma'lumotni olib bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.")}
          </p>
        ) : !rows ? (
          <ul className="flex flex-col gap-2" aria-busy="true">
            {[0, 1].map((i) => (
              <li key={i} className="h-32 animate-pulse rounded-v2-md bg-v2-surface-2" />
            ))}
          </ul>
        ) : mine.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <FileText className="size-8 text-v2-text-3" strokeWidth={1.5} aria-hidden />
            <div className="font-semibold text-v2-text">{t("Shartnoma yo'q")}</div>
            <p className="text-v2-small text-v2-text-2">{t("Bu o'quvchi bilan hali shartnoma tuzilmagan.")}</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            <ul className="flex flex-col gap-2">
              {mine.map((c) => (
                <li key={c.id} className="rounded-v2-md border border-v2-border px-3.5 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold tabular-nums text-v2-text">{c.no}</div>
                      <div className="truncate text-v2-small text-v2-text-2">{c.groupLabel || c.course || t("Guruhsiz")}</div>
                    </div>
                    <span className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-v2-caption font-semibold ${CONTRACT_PILL[c.view]}`}>
                      {c.view === "expiring" ? t("{n} kunda tugaydi", { n: c.daysLeft ?? 0 }) : t(VIEW_LABELS[c.view])}
                    </span>
                  </div>
                  <dl className="mt-2.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-v2-small">
                    <dt className="text-v2-text-3">{t("Oylik narx")}</dt>
                    <dd className="font-semibold tabular-nums text-v2-text">
                      {nf(c.price)} {t("so'm")}
                    </dd>
                    <dt className="text-v2-text-3">{t("Amal qilish muddati")}</dt>
                    <dd className="tabular-nums text-v2-text">
                      {fmt.ddmmyyyy(c.from)} – {fmt.ddmmyyyy(c.to)}
                    </dd>
                    <dt className="text-v2-text-3">{t("Imzolovchi")}</dt>
                    <dd className="text-v2-text">
                      {c.signerName} <span className="text-v2-text-2">· {t(RELATION_LABELS[c.signerRelation])}</span>
                    </dd>
                  </dl>
                  {sub(c) && <div className="mt-1.5 text-v2-caption text-v2-text-3">{sub(c)}</div>}
                </li>
              ))}
            </ul>
            <p className="text-v2-caption text-v2-text-3">
              {t("Imzolash, uzaytirish va bekor qilish —")}{" "}
              <Link href="/finance-fin-contract" className="font-medium text-v2-brand-text underline-offset-2 hover:underline">
                {t("Moliya → Shartnomalar")}
              </Link>
            </p>
          </div>
        )}
      </V2Dialog>

      {creating && <CreateContractDialog pupilId={pupilId} onClose={() => setCreating(false)} onDone={() => setVer((v) => v + 1)} />}
    </>
  );
}
