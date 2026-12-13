"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, RefreshCw } from "lucide-react";
import { useT } from "@/components/shared/Language";
import V2DateField from "@/components/v2/form/V2DateField";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { dateOfIso, isoOfDate } from "@/components/v2/leads/leadUtils";
import { TH } from "@/components/v2/students/lists/listKit";
import { secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import type { HandoverReport, HandoverRow } from "@/lib/handoverReport";
import { uzDateIso } from "@/lib/uzTime";

// YANGI VERSIYA — «Kunlik topshiruv — rahbar kassa» oynasi (12.12.2026, 83-qism). Eski
// components/finance/HandoverModal.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy:
// Moliya → Kassalar → rahbar kassa kartochkasi ⋯ → «Kunlik topshiruv».
// FAQAT KO'RSATADI — raqamlar /api/cashboxes/handover?date= dan (lib/handoverReport.ts), ustunlar va
// hisob AYNAN eskisidek (Topshirishi kerak = Tushum − Chiqim; harakatsiz kassa — «—»). Sana: ← →,
// kalendar, «Bugun»; ertangi kunga o'tilmaydi. Tasdiqlash jurnaldagi ✓ / × tugmalarida qoladi.
// Yangi: ✓/⏳ ustunlari rangli matn o'rniga v2 ranglari; telefonda jadval yonga suriladi.

function fmtNum(n: number): string {
  return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

function shiftDay(iso: string, days: number): string {
  const d = dateOfIso(iso);
  d.setDate(d.getDate() + days);
  return isoOfDate(d);
}

function fmtUz(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? `${m[3]}.${m[2]}.${m[1]}` : iso;
}

export default function HandoverDialogV2({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const today = uzDateIso();
  const [date, setDate] = useState(today);
  const [report, setReport] = useState<HandoverReport | null>(null);
  const [error, setError] = useState<{ date: string; msg: string } | null>(null);
  const [tick, setTick] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const seqRef = useRef(0);

  // Effekt ichida holat sinxron o'zgartirilmaydi: «yuklanmoqda» — hisobot sanasi tanlangan sanaga
  // mos kelmasligidan; ketma-ket tez bosilganda faqat ENG OXIRGI javob qabul qilinadi (eskisidek).
  useEffect(() => {
    const seq = ++seqRef.current;
    fetch(`/api/cashboxes/handover?date=${date}`)
      .then((r) => r.json())
      .then((j) => {
        if (seq !== seqRef.current) return;
        if (!j.ok) throw new Error(j.error || "Hisobot yuklanmadi");
        setReport(j as HandoverReport);
        setError(null);
      })
      .catch((e: Error) => {
        if (seq !== seqRef.current) return;
        setError({ date, msg: e.message || "Serverga ulanib bo'lmadi" });
      })
      .finally(() => {
        if (seq === seqRef.current) setRefreshing(false);
      });
  }, [date, tick]);

  const errorMsg = error?.date === date ? error.msg : null;
  const loading = !errorMsg && (report?.date !== date || refreshing);
  const rows = report?.date === date ? report.rows : [];
  const tv = report?.date === date ? report.totals : undefined;
  const isToday = date >= today;
  const hasActivity = (r: HandoverRow) => r.income > 0 || r.expense > 0 || r.sentAccepted > 0 || r.sentPending > 0;
  const td = "whitespace-nowrap px-2.5 py-2.5 tabular-nums";
  const num = (active: boolean, n: number) => (active ? fmtNum(n) : "—");

  return (
    <V2Dialog title={t("Kunlik topshiruv — rahbar kassa")} subtitle={t("Filial kassalari shu kuni qancha yig'di, sarfladi va rahbarga qanchasini topshirdi")} width={980} onClose={onClose}>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setDate((d) => shiftDay(d, -1))} className={secondaryIcon} aria-label={t("Oldingi kun")} title={t("Oldingi kun")}>
            <ChevronLeft className="size-4" strokeWidth={2} aria-hidden />
          </button>
          <div className="w-44">
            <V2DateField value={dateOfIso(date)} onChange={(d) => setDate(isoOfDate(d) > today ? today : isoOfDate(d))} />
          </div>
          <button type="button" onClick={() => setDate((d) => shiftDay(d, 1))} disabled={isToday} className={`${secondaryIcon} disabled:cursor-not-allowed disabled:opacity-40`} aria-label={t("Keyingi kun")} title={t("Keyingi kun")}>
            <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
          </button>
          {!isToday && (
            <button type="button" onClick={() => setDate(today)} className={secondaryBtn}>
              {t("Bugun")}
            </button>
          )}
          <div className="flex-1" />
          {tv && tv.pendingCount > 0 && (
            <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-v2-warning-bg px-3 text-v2-small font-medium text-v2-warning">
              <Clock className="size-3.5" strokeWidth={2} aria-hidden />
              {t("{n} ta ko'chirma tasdiq kutmoqda", { n: tv.pendingCount })}
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              setTick((n) => n + 1);
            }}
            disabled={loading}
            className={`${secondaryIcon} disabled:opacity-50`}
            aria-label={t("Yangilash")}
            title={t("Yangilash")}
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} strokeWidth={2} aria-hidden />
          </button>
        </div>

        {errorMsg ? (
          <p className="rounded-v2-md bg-v2-danger-bg px-4 py-8 text-center text-v2-body text-v2-danger">{t(errorMsg)}</p>
        ) : loading && !tv ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-v2-md bg-v2-skeleton" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-v2-md border border-v2-border">
            <table className="w-full text-v2-small text-v2-text">
              <thead>
                <tr>
                  <th className={TH}>{t("Kassa")}</th>
                  <th className={TH}>{t("Egasi")}</th>
                  <th className={`${TH} text-right!`}>{t("Tushum")}</th>
                  <th className={`${TH} text-right!`}>{t("Chiqim")}</th>
                  <th className={`${TH} text-right!`} title={t("Tushum − Chiqim")}>
                    {t("Topshirishi kerak")}
                  </th>
                  <th className={`${TH} text-right!`}>{t("Jo'natdi")}</th>
                  <th className={`${TH} text-right! text-v2-success!`}>{t("✓ Tasdiqlangan")}</th>
                  <th className={`${TH} text-right! text-v2-warning!`}>{t("⏳ Kutilmoqda")}</th>
                </tr>
              </thead>
              <tbody className={loading ? "opacity-60" : ""}>
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-3 py-10 text-center text-v2-text-3">
                      {t("Filial kassalari yo'q")}
                    </td>
                  </tr>
                )}
                {rows.map((r) => {
                  const active = hasActivity(r);
                  return (
                    <tr key={r.cashboxId} className={`border-t border-v2-border ${active ? "" : "text-v2-text-3"}`}>
                      <td className={`${td} font-medium`}>{r.name}</td>
                      <td className={td}>{r.moderator || <span className="text-v2-text-3">{t("mas'ul belgilanmagan")}</span>}</td>
                      <td className={`${td} text-right`}>{num(active, r.income)}</td>
                      <td className={`${td} text-right`}>{num(active, r.expense)}</td>
                      <td className={`${td} text-right font-semibold`}>{num(active, r.mustSend)}</td>
                      <td className={`${td} text-right`}>{num(active, r.sentAccepted + r.sentPending)}</td>
                      <td className={`${td} text-right ${r.sentAccepted > 0 ? "font-medium text-v2-success" : ""}`}>{num(active, r.sentAccepted)}</td>
                      <td className={`${td} text-right ${r.sentPending > 0 ? "font-medium text-v2-warning" : ""}`}>
                        {num(active, r.sentPending)}
                        {r.pendingCount > 0 && <span className="ml-1 text-v2-caption text-v2-warning">({r.pendingCount})</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {tv && rows.length > 0 && (
                <tfoot>
                  <tr className="border-t-2 border-v2-border bg-v2-surface-2 font-semibold">
                    <td className={td} colSpan={2}>
                      {t("Jami")}
                    </td>
                    <td className={`${td} text-right`}>{fmtNum(tv.income)}</td>
                    <td className={`${td} text-right`}>{fmtNum(tv.expense)}</td>
                    <td className={`${td} text-right`}>{fmtNum(tv.mustSend)}</td>
                    <td className={`${td} text-right`}>{fmtNum(tv.sentAccepted + tv.sentPending)}</td>
                    <td className={`${td} text-right text-v2-success`}>{fmtNum(tv.sentAccepted)}</td>
                    <td className={`${td} text-right text-v2-warning`}>{fmtNum(tv.sentPending)}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        )}

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-v2-caption text-v2-text-3">
          <span>
            <b className="font-semibold text-v2-text">{fmtUz(date)}</b> {t("uchun, jurnaldagi sana bo'yicha")}
          </span>
          <span>{t("Topshirishi kerak = Tushum − Chiqim")}</span>
          <span>{t("Tasdiqlash — jurnaldagi ✓ / × tugmalarida")}</span>
        </div>
      </div>
    </V2Dialog>
  );
}
