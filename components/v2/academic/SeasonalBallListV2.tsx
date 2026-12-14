"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Archive, ClipboardList, Download, MoreHorizontal, RefreshCw } from "lucide-react";
import Link from "@/components/ui/Link";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import { Avatar, B, PageHead, PageShell, SummaryLine, TH, downloadCsv, fmtNum } from "@/components/v2/students/lists/listKit";
import ActionMenu from "@/components/v2/ui/ActionMenu";
import V2Pagination from "@/components/v2/ui/V2Pagination";
import V2Select from "@/components/v2/ui/V2Select";
import { secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import { ROW_TINT } from "@/components/v2/ui/table";
import { MONTHS } from "@/lib/i18n";
import type { SeasonalAssessment } from "@/lib/seasonalAssessments";

// YANGI VERSIYA — O'QUV BO'LIMI → MAVSUMIY BAHOLASH → «ESKI BALLAR (ARXIV)» (/seasonal-assessment?view=ball;
// 105-qism, 13.12.2026; 127-qismdan faqat ko'rish). Eski fayllar — components/seasonalAssessment/SeasonalAssessmentsPage.tsx
// va SeasonalAssessmentEditModal.tsx (o'zgarmagan).
// Bu — eski `seasonal_assessments` (oyiga bitta ball + izoh). SAVOLLAR 819 javobi (127-qism, «Faqat arxiv»): yangi
// versiyada baholashning yagona yo'li — chorak baholash (`/seasonal-assessment`, SeasonGradesV2; uning sarlavhasida
// shu sahifaga «Eski ballar (arxiv)» havolasi bor). Bu yerda qo'shish, tahrirlash va o'chirish YO'Q;
// `/seasonal-assessment/add` yangi versiyada chorak baholashga o'tkaziladi. Eski versiyada hammasi avvalgidek.
//
// Eskisidek: GET /api/seasonal-assessments; filtrlar oy / o'quvchi / kurs / guruh (variantlar ro'yxatning o'zidan),
// brauzerda; sahifalash (sukut 50); jami soni; «Amallar» → CSV va EXCEL (filtrlangan qatorlar, fayl nomi
// mavsumiy-baholash.csv/.xls).
// Farqi: eskidagi doim bo'sh «Sana» ustuni o'rniga yozuvning OYI ko'rsatiladi (yozuvda sana yo'q, faqat oy);
// Excel faylida ham shu ustun. Yangi: yuklanish skeleti, xato holati + «Qayta urinish», bo'sh holat.

const COLS = 7;
const TD = "px-2.5 py-2.5 align-middle";

function escHtml(v: string | number): string {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function SeasonalBallListV2() {
  const { t, lang } = useT();
  const { showSuccess } = useToast();

  const [rows, setRows] = useState<SeasonalAssessment[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [version, setVersion] = useState(0);

  const [month, setMonth] = useState("");
  const [student, setStudent] = useState("");
  const [course, setCourse] = useState("");
  const [group, setGroup] = useState("");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/seasonal-assessments")
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d?.ok) {
          setRows(d.assessments);
          setFailed(false);
        } else setFailed(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  const monthNames = MONTHS[lang] ?? MONTHS.uz;
  const monthLabel = (m: number) => monthNames[m - 1] ?? "—";

  const all = useMemo(() => rows ?? [], [rows]);
  const monthOptions = useMemo(() => monthNames.map((name, i) => ({ value: String(i + 1), label: name })), [monthNames]);
  const studentOptions = useMemo(() => Array.from(new Set(all.map((r) => r.studentName))).sort().map((s) => ({ value: s, label: s })), [all]);
  const courseOptions = useMemo(() => Array.from(new Set(all.map((r) => r.course))).sort().map((c) => ({ value: c, label: c })), [all]);
  const groupOptions = useMemo(() => Array.from(new Set(all.map((r) => r.groupName))).sort().map((g) => ({ value: g, label: g })), [all]);

  const filtered = useMemo(
    () =>
      all.filter((r) => {
        if (month && r.month !== Number(month)) return false;
        if (student && r.studentName !== student) return false;
        if (course && r.course !== course) return false;
        if (group && r.groupName !== group) return false;
        return true;
      }),
    [all, month, student, course, group],
  );
  const filtersOn = Boolean(month || student || course || group);

  const start = (page - 1) * pageSize;
  const slice = filtered.slice(start, start + pageSize);

  const headers = [t("№"), t("O'quvchi"), t("Kurs"), t("Guruh"), t("Oy"), t("Ball"), t("Izoh")];
  const exportRows = () => filtered.map((r, i) => [i + 1, r.studentName, r.course, r.groupName, monthLabel(r.month), r.ball, r.izoh]);

  function exportCSV() {
    downloadCsv("mavsumiy-baholash.csv", headers, exportRows());
    showSuccess(t("CSV yuklab olindi — {filtered} ta", { filtered: filtered.length }));
  }
  function exportExcel() {
    const head = "<tr>" + headers.map((h) => `<th style="background:#dbeafe;color:#1e3a8a;font-weight:bold;border:1px solid #94a3b8;padding:8px 10px;text-align:left;">${escHtml(h)}</th>`).join("") + "</tr>";
    const body = exportRows()
      .map((r) => "<tr>" + r.map((v) => `<td style="border:1px solid #cbd5e1;padding:6px 10px;">${escHtml(v)}</td>`).join("") + "</tr>")
      .join("");
    const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="UTF-8"><style>body{font-family:Calibri,Arial,sans-serif;font-size:11pt;}table{border-collapse:collapse;}</style></head><body><table><thead>${head}</thead><tbody>${body}</tbody></table></body></html>`;
    downloadBlob(new Blob(["﻿" + html], { type: "application/vnd.ms-excel;charset=utf-8" }), "mavsumiy-baholash.xls");
    showSuccess(t("Excel yuklab olindi — {filtered} ta", { filtered: filtered.length }));
  }

  function setFilter(set: (v: string) => void) {
    return (v: string) => {
      set(v);
      setPage(1);
    };
  }

  return (
    <PageShell>
      <PageHead
        title={t("Eski ballar (arxiv)")}
        subtitle={t("Oyiga bitta ball va izoh — eski tizim. Yangi baholar chorak baholashda qo'yiladi, bu yerda faqat ko'rish va yuklab olish.")}
        actions={
          <>
            <Link href="/seasonal-assessment" className={secondaryBtn}>
              <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
              {t("Chorak baholash")}
            </Link>
            <ActionMenu
              label={t("Amallar")}
              width={248}
              items={[
                { key: "csv", label: t("CSV faylini yuklab olish"), hint: "CSV", icon: Download, onSelect: exportCSV, disabled: filtered.length === 0, title: filtered.length === 0 ? t("Yuklab olinadigan qator yo'q") : undefined },
                { key: "xls", label: t("EXCEL faylini yuklab olish"), hint: "XLS", icon: Download, onSelect: exportExcel, disabled: filtered.length === 0, title: filtered.length === 0 ? t("Yuklab olinadigan qator yo'q") : undefined },
              ]}
            >
              {(trigger) => (
                <button type="button" {...trigger} title={t("Amallar")} aria-label={t("Amallar")} className={secondaryIcon}>
                  <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
                </button>
              )}
            </ActionMenu>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <V2Select variant="chip" label={t("Oy")} value={month} options={monthOptions} onChange={setFilter(setMonth)} searchable={false} />
        <V2Select variant="chip" label={t("O'quvchi")} value={student} options={studentOptions} onChange={setFilter(setStudent)} />
        <V2Select variant="chip" label={t("Kurs")} value={course} options={courseOptions} onChange={setFilter(setCourse)} />
        <V2Select variant="chip" label={t("Guruh")} value={group} options={groupOptions} onChange={setFilter(setGroup)} />
      </div>

      <SummaryLine
        items={[
          <span key="n">
            {t("Umumiy soni:")} <B>{rows ? fmtNum(filtered.length) : "—"}</B>
          </span>,
        ]}
      />

      <div className="flex min-h-0 min-w-0 flex-col overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm lg:flex-1">
        <div className="max-h-[70vh] min-h-0 overflow-auto lg:max-h-none lg:flex-1">
          <table className="w-full min-w-[820px] border-collapse text-v2-body">
            <thead>
              <tr>
                <th className={`${TH} w-14 pl-4`}>№</th>
                <th className={TH}>{t("O'quvchi")}</th>
                <th className={TH}>{t("Kurs")}</th>
                <th className={TH}>{t("Guruh")}</th>
                <th className={TH}>{t("Oy")}</th>
                <th className={`${TH} text-right`}>{t("Ball")}</th>
                <th className={`${TH} pr-4`}>{t("Izoh")}</th>
              </tr>
            </thead>
            <tbody>
              {!rows &&
                !failed &&
                Array.from({ length: 6 }, (_, i) => (
                  <tr key={`sk${i}`} className="h-14 border-b border-v2-border" aria-hidden>
                    <td className={`${TD} pl-4`}><div className="h-3 w-6 rounded bg-v2-skeleton" /></td>
                    <td className={TD}>
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-v2-full bg-v2-skeleton" />
                        <div className="h-3 w-32 rounded bg-v2-skeleton" />
                      </div>
                    </td>
                    <td className={TD}><div className="h-3 w-24 rounded bg-v2-skeleton" /></td>
                    <td className={TD}><div className="h-3 w-24 rounded bg-v2-skeleton" /></td>
                    <td className={TD}><div className="h-3 w-16 rounded bg-v2-skeleton" /></td>
                    <td className={TD}><div className="ml-auto h-3 w-8 rounded bg-v2-skeleton" /></td>
                    <td className={`${TD} pr-4`}><div className="h-3 w-28 rounded bg-v2-skeleton" /></td>
                  </tr>
                ))}

              {(failed && !rows) || (rows && slice.length === 0) ? (
                <tr>
                  <td colSpan={COLS} className="p-5">
                    <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-10 text-center">
                      <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
                        {failed && !rows ? <ClipboardList className="size-5" strokeWidth={1.75} aria-hidden /> : <Archive className="size-5" strokeWidth={1.75} aria-hidden />}
                      </span>
                      {failed && !rows ? (
                        <>
                          <div className="text-v2-section text-v2-text">{t("Ma'lumotni yuklab bo'lmadi")}</div>
                          <button
                            type="button"
                            onClick={() => {
                              setFailed(false);
                              setVersion((v) => v + 1);
                            }}
                            className={`${secondaryBtn} mt-2`}
                          >
                            <RefreshCw className="size-4" strokeWidth={1.75} aria-hidden />
                            {t("Qayta urinish")}
                          </button>
                        </>
                      ) : filtersOn ? (
                        <>
                          <div className="text-v2-section text-v2-text">{t("Baho topilmadi")}</div>
                          <button
                            type="button"
                            onClick={() => {
                              setMonth("");
                              setStudent("");
                              setCourse("");
                              setGroup("");
                              setPage(1);
                            }}
                            className={`${secondaryBtn} mt-2`}
                          >
                            {t("Filtrlarni tozalash")}
                          </button>
                        </>
                      ) : (
                        <>
                          <div className="text-v2-section text-v2-text">{t("Arxivda baho yo'q")}</div>
                          <div className="max-w-md text-v2-small text-v2-text-2">{t("Eski tizimda oylik ball qo'yilmagan. Yangi baholar chorak baholashda.")}</div>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ) : null}

              {slice.map((r, i) => (
                <tr key={r.id} className={`h-14 border-b border-v2-border last:border-b-0 ${ROW_TINT.hover}`}>
                  <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{start + i + 1}</td>
                  <td className={TD}>
                    <div className="flex min-w-0 items-center gap-3">
                      <Avatar name={r.studentName} />
                      <span className="truncate font-semibold text-v2-text">{r.studentName}</span>
                    </div>
                  </td>
                  <td className={`${TD} whitespace-nowrap`}>{r.course}</td>
                  <td className={`${TD} whitespace-nowrap`}>{r.groupName}</td>
                  <td className={`${TD} whitespace-nowrap text-v2-text-2`}>{monthLabel(r.month)}</td>
                  <td className={`${TD} text-right font-semibold tabular-nums text-v2-text`}>{r.ball}</td>
                  <td className={`${TD} max-w-[360px] truncate pr-4 text-v2-text-2`} title={r.izoh || undefined}>
                    {r.izoh || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <V2Pagination
          totalItems={filtered.length}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
        />
      </div>

    </PageShell>
  );
}
