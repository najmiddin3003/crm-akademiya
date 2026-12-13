"use client";

import { useEffect, useState } from "react";
import { Info, RefreshCw } from "lucide-react";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { secondaryBtn } from "@/components/v2/ui/buttons";

// «O'QUVCHILAR OQIMI» (100-qism, 13.12.2026; rasmi yo'q — «Manbalar» sahifasidan ochiladigan oyna).
// Ilgari eski sahifada edi (`/sales-sources?view=old`, components/sales/StudentSourcesPage.tsx).
//
// O'quvchi kartalaridagi «Manba» (`pupils.source`) bo'yicha taqsimot — BUTUN davr, o'quvchilar
// ro'yxati bilan bir xil filial qamrovida. Ma'lumot — GET /api/student-sources (eski sahifa bilan
// bitta, faqat o'qiydi). Ulush FAQAT manbasi ma'lum o'quvchilardan: «Manba» maydoni 04.09.2026 da
// majburiy qilingan, undan oldingilarda bo'sh — ular «Ko'rsatilmagan» da alohida turadi.
// Manbalar ro'yxatini boshqarish — «Manbalar» sahifasining o'zida (eski «Manbalar ro'yxati» tugmasi
// shuning uchun bu yerda yo'q).

interface FlowData {
  sources: { name: string; n: number }[];
  known: number;
  unknown: number;
  total: number;
}

const pctOf = (n: number, of: number) => (of > 0 ? (n / of) * 100 : 0);
const pctLabel = (p: number) => `${p >= 10 || p === 0 ? Math.round(p) : p.toFixed(1)}%`;

export default function SourcesFlowDialogV2({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const [data, setData] = useState<FlowData | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let off = false;
    fetch("/api/student-sources")
      .then(async (r) => {
        const d = await r.json().catch(() => null);
        if (off) return;
        if (!r.ok || !d?.ok) setError(String(d?.error || "Ma'lumot yuklanmadi"));
        else {
          setData({ sources: d.sources ?? [], known: d.known ?? 0, unknown: d.unknown ?? 0, total: d.total ?? 0 });
          setError("");
        }
      })
      .catch(() => {
        if (!off) setError("Serverga ulanib bo'lmadi");
      });
    return () => {
      off = true;
    };
  }, [version]);

  const top = data?.sources[0] ?? null;
  const second = data?.sources[1] ?? null;
  const knownPct = data ? pctOf(data.known, data.total) : 0;
  const maxShare = data && top ? pctOf(top.n, data.known) : 0;

  return (
    <V2Dialog
      title={t("O'quvchilar oqimi")}
      subtitle={t("O'quvchi kartalaridagi «Manba» bo'yicha · butun davr")}
      onClose={onClose}
      width={640}
      footer={(api) => (
        <button type="button" onClick={api.close} className={secondaryBtn}>
          {t("Yopish")}
        </button>
      )}
    >
      {error && !data ? (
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
      ) : !data ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[76px] animate-pulse rounded-v2-md bg-v2-surface-2" />
            ))}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-7 animate-pulse rounded-v2-sm bg-v2-surface-2" />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {/* 1. Uchta raqam */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-v2-md border border-v2-border bg-v2-surface p-3.5">
              <div className="text-v2-caption text-v2-text-2">{t("Eng ko'p manba")}</div>
              <div className="mt-1 truncate text-[18px] font-semibold leading-6 text-v2-text" title={top ? t(top.name) : undefined}>
                {top ? t(top.name) : "—"}
              </div>
              <div className="mt-0.5 text-v2-caption text-v2-text-3">
                {top
                  ? second && top.n > second.n
                    ? t("{n} ta o'quvchi · 2-o'rindan +{d}", { n: top.n, d: top.n - second.n })
                    : t("{n} ta o'quvchi", { n: top.n })
                  : t("ma'lumot yig'ilmoqda")}
              </div>
            </div>
            <div className="rounded-v2-md border border-v2-border bg-v2-surface p-3.5">
              <div className="text-v2-caption text-v2-text-2">{t("Manbasi ma'lum")}</div>
              <div className="mt-1 text-[18px] font-semibold leading-6 tabular-nums text-v2-text">{data.known}</div>
              <div className="mt-0.5 text-v2-caption text-v2-text-3">{t("{p} jami o'quvchidan", { p: pctLabel(knownPct) })}</div>
            </div>
            <div className="rounded-v2-md border border-v2-border bg-v2-surface p-3.5">
              <div className="text-v2-caption text-v2-text-2">{t("Ko'rsatilmagan")}</div>
              <div className="mt-1 text-[18px] font-semibold leading-6 tabular-nums text-v2-text">{data.unknown}</div>
              <div className="mt-0.5 text-v2-caption text-v2-text-3">{t("ulushga kirmaydi")}</div>
            </div>
          </div>

          {/* 2. Qamrov o'lchagichi */}
          <div>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="text-v2-small font-medium text-v2-text">{t("Manbasi ko'rsatilgan o'quvchilar")}</span>
              <span className="text-v2-caption tabular-nums text-v2-text-2">
                {data.known} / {data.total} · {pctLabel(knownPct)}
              </span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-v2-brand-bg"
              role="meter"
              aria-valuemin={0}
              aria-valuemax={data.total}
              aria-valuenow={data.known}
              aria-label={t("Manbasi ko'rsatilgan o'quvchilar")}
            >
              <div className="h-full rounded-full bg-v2-brand" style={{ width: `${data.known > 0 ? Math.max(1, knownPct) : 0}%` }} />
            </div>
            {data.unknown > 0 && (
              <p className="mt-2 flex items-start gap-1.5 text-v2-caption text-v2-text-2">
                <Info className="mt-px size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
                <span>
                  {t("«Manba» maydoni 04.09.2026 da majburiy qilingan — undan oldin qo'shilganlarning qayerdan kelgani ma'lum emas. Ulushlar faqat manbasi ma'lum {n} ta o'quvchidan.", { n: data.known })}
                </span>
              </p>
            )}
          </div>

          {/* 3. Manbalar — chiziqlar */}
          {data.sources.length === 0 ? (
            <div className="rounded-v2-md bg-v2-surface-2 px-4 py-8 text-center text-v2-small text-v2-text-2">
              {t("Hali birorta o'quvchida manba ko'rsatilmagan.")}
            </div>
          ) : (
            <div>
              <ul className="flex flex-col gap-2.5">
                {data.sources.map((s) => {
                  const share = pctOf(s.n, data.known);
                  return (
                    <li key={s.name} className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3 sm:grid-cols-[minmax(0,12rem)_1fr_auto]">
                      <span className="truncate text-v2-small text-v2-text" title={t(s.name)}>
                        {t(s.name)}
                      </span>
                      <span className="h-2 overflow-hidden rounded-full bg-v2-surface-2" aria-hidden>
                        <span className="block h-full rounded-full bg-v2-brand" style={{ width: `${maxShare > 0 ? Math.max(2, (share / maxShare) * 100) : 0}%` }} />
                      </span>
                      <span className="w-[5.5rem] text-right text-v2-small tabular-nums text-v2-text-2">
                        <b className="font-semibold text-v2-text">{s.n}</b> · {pctLabel(share)}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex items-baseline justify-between border-t border-v2-border pt-3 text-v2-small">
                <span className="text-v2-text-2">{t("Jami (manbasi ma'lum)")}</span>
                <span className="font-semibold tabular-nums text-v2-text">{data.known}</span>
              </div>
            </div>
          )}
        </div>
      )}
    </V2Dialog>
  );
}
