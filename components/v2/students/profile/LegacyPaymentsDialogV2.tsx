"use client";

import { useEffect, useState } from "react";
import { Archive } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { fmtSum } from "@/components/v2/employees/employeeBits";
import { DetailHead, DetailSkeleton, DetailTable, EmptyBox, EntryDate, ROW, TD, TxStatusBadge } from "@/components/v2/employees/employeeDetailKit";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { methodDot } from "@/components/v2/form/fields";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import type { LegacyEntry } from "@/lib/legacyEntries";

// YANGI VERSIYA — ESKI TIZIMDAGI TO'LOVLAR (98-qism, 13.12.2026). Ilgari o'quvchi sahifasidagi
// «Eski tizimdagi to'lovlar (09.2026 gacha): N ta» havolasi ESKI profilning «Tranzaksiya» tabini
// ochardi — endi shu oyna (rasmi yo'q; «Batafsil» jadvallari qolipida).
//
// Ma'lumot — GET /api/legacy-entries?pupilId= (edutizim arxivi, lib/legacyEntries.ts). FAQAT
// KO'RISH: bu yozuvlar balansga, kassaga va hisobotlarga qo'shilmaydi — shuning uchun
// tahrirlash/bekor qilish tugmalari yo'q. Server eng ko'pi 500 ta yozuv qaytaradi (yangisi tepada).

const LIMIT = 500;

type State = { kind: "loading" } | { kind: "error" } | { kind: "ok"; rows: LegacyEntry[] };

export default function LegacyPaymentsDialogV2({ pupilId, name, onClose }: { pupilId: number; name: string; onClose: () => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose, "drawer");
  const [state, setState] = useState<State>({ kind: "loading" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch(`/api/legacy-entries?pupilId=${pupilId}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        setState(d?.ok ? { kind: "ok", rows: (d.entries ?? []) as LegacyEntry[] } : { kind: "error" });
      })
      .catch(() => alive && setState({ kind: "error" }));
    return () => {
      alive = false;
    };
  }, [pupilId, reloadKey]);

  const retry = () => {
    setState({ kind: "loading" });
    setReloadKey((k) => k + 1);
  };

  const rows = state.kind === "ok" ? state.rows : [];
  const active = rows.filter((r) => r.status !== "cancelled");
  const total = active.reduce((s, r) => s + (Number(r.amount) || 0), 0);

  return (
    <V2Dialog
      variant="right"
      controller={modal}
      width={980}
      title={t("Eski tizimdagi to'lovlar")}
      subtitle={name || undefined}
      onClose={onClose}
      footer={(api) => (
        <button type="button" onClick={api.close} className={`${secondaryBtn} justify-center`}>
          {t("Yopish")}
        </button>
      )}
    >
      <div className="flex flex-col gap-3">
        <div className="rounded-v2-md border border-v2-border bg-v2-surface-2 px-3 py-2.5 text-v2-small text-v2-text-2">
          {t("Edutizimdan ko'chirilgan arxiv (09.2026 gacha) — faqat ko'rish uchun: balansga, kassaga va hisobotlarga qo'shilmaydi.")}
        </div>

        {state.kind === "loading" ? (
          <DetailSkeleton rows={6} />
        ) : state.kind === "error" ? (
          <EmptyBox title={t("Ma'lumotni yuklab bo'lmadi")} onRetry={retry} />
        ) : rows.length === 0 ? (
          <EmptyBox icon={Archive} title={t("Eski tizimda to'lov topilmadi")} />
        ) : (
          <>
            <DetailHead
              caption={
                <>
                  {t("Jami (bekor qilinganlarsiz):")} <b className="font-semibold tabular-nums text-v2-text">{fmtSum(total)}</b>
                  {rows.length >= LIMIT && <> · {t("Oxirgi {n} ta yozuv ko'rsatilgan", { n: LIMIT })}</>}
                </>
              }
              count={rows.length}
            />
            <DetailTable
              minWidth={900}
              head={[
                { label: "№" },
                { label: t("Sana") },
                { label: t("Summa"), right: true },
                { label: t("To'lov turi") },
                { label: t("Tranzaksiya nomi") },
                { label: t("Izoh") },
                { label: t("Qabul qilgan") },
                { label: t("Holati") },
              ]}
            >
              {rows.map((r, i) => {
                const cancelled = r.status === "cancelled";
                return (
                  <tr key={r.id} className={ROW}>
                    <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{i + 1}</td>
                    <td className={`${TD} whitespace-nowrap`}>
                      <EntryDate date={r.date} time={r.time} />
                    </td>
                    <td className={`${TD} whitespace-nowrap text-right font-medium tabular-nums ${cancelled ? "text-v2-text-3 line-through" : "text-v2-success"}`}>
                      +{fmtSum(Number(r.amount) || 0)}
                    </td>
                    <td className={`${TD} whitespace-nowrap`}>
                      {r.paymentType ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span className={`size-2 shrink-0 rounded-full ${methodDot(r.paymentType)}`} aria-hidden />
                          {t(r.paymentType)}
                        </span>
                      ) : (
                        <span className="text-v2-text-3">—</span>
                      )}
                    </td>
                    <td className={TD}>{r.txName ? t(r.txName) : <span className="text-v2-text-3">—</span>}</td>
                    <td className={`${TD} max-w-[220px] break-words text-v2-text-2`}>{r.note || <span className="text-v2-text-3">—</span>}</td>
                    <td className={`${TD} whitespace-nowrap`}>{r.moderator || <span className="text-v2-text-3">—</span>}</td>
                    <td className={`${TD} pr-4`}>
                      <TxStatusBadge status={r.status} />
                    </td>
                  </tr>
                );
              })}
            </DetailTable>
          </>
        )}
      </div>
    </V2Dialog>
  );
}
