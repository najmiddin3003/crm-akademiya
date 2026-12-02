"use client";

import type { ReactNode } from "react";
import { ArrowUp, Check, Eye, Info } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { FAN_DOT, fanOf } from "@/components/v2/ui/fan";
import { OBS_CRITERIA, fmtScore, type ObsScores } from "@/lib/lessonObservationTypes";

// DARS KUZATUVI (16-qism) — sahifa (ObservationV2), forma (ObservationForm) va o'qituvchining bosh sahifasidagi
// karta (ObservationTeacherCard) bo'lishadigan qismlar: ko'rildi belgisi, ball, mezonlar ro'yxati, izoh bloklari.

/** Fan rangidagi kichik kvadrat (rasmdagi «■ Ona-tili · 207-xona»). */
export function FanDot({ course, big = false }: { course: string; big?: boolean }) {
  return <span className={`shrink-0 rounded-[3px] ${big ? "size-2" : "size-[7px]"} ${FAN_DOT[fanOf(course)]}`} aria-hidden />;
}

/** «✓ Ko'rildi» (yashil) / «◎ Ko'rilmagan» (uzuq chegara). */
export function SeenPill({ seen, title }: { seen: boolean; title?: string }) {
  const { t } = useT();
  return seen ? (
    <span title={title} className="inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-v2-full bg-v2-success-bg pl-[7px] pr-[9px] text-[12.5px] font-semibold text-v2-success">
      <Check className="size-3.5" strokeWidth={2.25} aria-hidden />
      {t("Ko'rildi")}
    </span>
  ) : (
    <span title={title} className="inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-v2-full border border-dashed border-v2-border-strong pl-[7px] pr-[9px] text-[12.5px] font-semibold text-v2-text-3">
      <Eye className="size-3.5" strokeWidth={1.75} aria-hidden />
      {t("Ko'rilmagan")}
    </span>
  );
}

/** «4,2 / 5». */
export function ScoreValue({ avg }: { avg: number }) {
  return (
    <span className="inline-flex items-baseline gap-[3px] whitespace-nowrap">
      <b className="text-[15px] font-bold tabular-nums text-v2-text">{fmtScore(avg)}</b>
      <span className="text-v2-caption text-v2-text-3">/ 5</span>
    </span>
  );
}

/** Katta ball qutisi: «4,2 / 5» + o'ng tomonda qatorlar (o'rtacha ball · kim saqladi · holat). */
export function ScoreBox({ avg, children }: { avg: number; children: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-v2-lg border border-v2-border bg-v2-surface-2 px-4 py-3.5">
      <span className="flex shrink-0 items-baseline gap-1">
        <span className="text-[34px] font-semibold leading-10 tracking-[-0.02em] tabular-nums text-v2-text">{fmtScore(avg)}</span>
        <span className="text-[15px] font-semibold text-v2-text-3">/ 5</span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1 text-v2-small text-v2-text-2">{children}</span>
    </div>
  );
}

/** Mezonlar: nomi, izohi, 5 bo'lakli o'lchagich va ball. */
export function CriteriaList({ scores }: { scores: ObsScores }) {
  const { t } = useT();
  return (
    <div className="flex flex-col">
      <span className="pb-0.5 text-[12.5px] font-semibold text-v2-text-3">{t("Mezonlar")}</span>
      {OBS_CRITERIA.map((c, i) => {
        const v = Number(scores[c.key]) || 0;
        return (
          <div key={c.key} className={`flex items-center gap-3.5 py-[11px] ${i ? "border-t border-v2-border" : ""}`}>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[14px] font-semibold leading-5 text-v2-text">{t(c.title)}</span>
              <span className="text-[12.5px] leading-[17px] text-v2-text-3">{t(c.desc)}</span>
            </span>
            <span role="meter" aria-valuemin={1} aria-valuemax={5} aria-valuenow={v} aria-label={`${t(c.title)}: ${v} / 5`} className="flex w-24 shrink-0 gap-[3px]">
              {[1, 2, 3, 4, 5].map((n) => (
                <span key={n} className={`h-2 flex-1 rounded-[2px] ${n <= v ? "bg-v2-brand" : "bg-v2-brand-bg"}`} />
              ))}
            </span>
            <span className="w-[18px] shrink-0 text-right text-[15px] font-bold tabular-nums text-v2-text">{v || "—"}</span>
          </div>
        );
      })}
    </div>
  );
}

/** «✓ Kuchli tomonlari» (yashil fon) va «↑ Yaxshilash kerak» (sariq fon). */
export function NotesBlocks({ strengths, improve }: { strengths: string; improve: string }) {
  const { t } = useT();
  if (!strengths && !improve) return null;
  return (
    <div className="flex flex-col gap-2.5">
      {strengths && (
        <div className="flex flex-col gap-1 rounded-[10px] bg-v2-success-bg px-3.5 py-3">
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-v2-success">
            <Check className="size-3.5" strokeWidth={2.25} aria-hidden />
            {t("Kuchli tomonlari")}
          </span>
          <span className="whitespace-pre-line text-[13.5px] leading-5 text-v2-text">{strengths}</span>
        </div>
      )}
      {improve && (
        <div className="flex flex-col gap-1 rounded-[10px] bg-v2-warning-bg px-3.5 py-3">
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-v2-warning">
            <ArrowUp className="size-3.5" strokeWidth={2.25} aria-hidden />
            {t("Yaxshilash kerak")}
          </span>
          <span className="whitespace-pre-line text-[13.5px] leading-5 text-v2-text">{improve}</span>
        </div>
      )}
    </div>
  );
}

/** Pastdagi izoh qatori (ⓘ). */
export function InfoNote({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-start gap-2 text-[12.5px] leading-[18px] text-v2-text-3">
      <Info className="mt-px size-4 shrink-0" strokeWidth={1.75} aria-hidden />
      <span>{children}</span>
    </span>
  );
}
