"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, DoorOpen } from "lucide-react";
import Link from "@/components/ui/Link";
import type { DateRange } from "@/components/ui/DateRangePicker";
import { useT } from "@/components/shared/Language";
import { Segmented } from "@/components/v2/form/fields";
import { ErrorBanner } from "@/components/v2/reports/reportUi";
import { Avatar, PageHead, PageShell, TH, fmtNum } from "@/components/v2/students/lists/listKit";
import { ROW_TINT } from "@/components/v2/ui/table";
import V2DateRange, { rangeLabel } from "@/components/v2/ui/V2DateRange";
import V2Pagination from "@/components/v2/ui/V2Pagination";
import V2Select from "@/components/v2/ui/V2Select";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import { dateToIso, isoToLabel } from "@/components/nazorat/useNazoratAttendance";
import { loadPupilsCached } from "@/hooks/useStudents";
import { pupilFullName } from "@/lib/pupilsData";
import type { TurnstileIoRecord } from "@/lib/turnstileIo";

// YANGI VERSIYA — NAZORAT → DAVOMAT → «O'QUVCHILARNI DAVOMATINI KO'RISH» (/nazorat-davomat/viewing, 84-qism,
// 13.12.2026, rasmsiz — 28-qism «Turniket kirish-chiqish analitikasi» qolipida). Eski sahifa
// (components/nazorat/NazoratDavomatViewingPage.tsx) o'zgarmagan; versiya app/(app)/nazorat-davomat/viewing/page.tsx
// da serverda tanlanadi. Ochiladigan joy: «Davomat nazorati» sarlavhasidagi tugma (AttendanceControlV2).
// Saqlangan (eskisidek): ma'lumot — o'sha GET /api/turnstile-io, faqat o'quvchilar; «Keldi» — kirish vaqti bor
// yozuvlar, «Ketdi» — chiqish vaqti bor yozuvlar; sana oralig'i (sukut — barcha sanalar); o'quvchi manzildan
// (`?student=` ism, eski xatcho'p `?studentId=` — bir martalik o'quvchilar ro'yxatidan ism topiladi), tanlov
// ro'yxati shu yozuvlardan quriladi va tanlanganda manzil o'zgaradi; ism bo'yicha solishtirish (registrsiz).
// Yangi: v2 qobig'i, «Keldi/Ketdi» — segment, sahifalash (eskisida hamma qator birdan chiqardi).

type Tab = "keldi" | "ketdi";
const BASE = "/nazorat-davomat/viewing";
const COLS = 5;

export default function NazoratDavomatViewingV2() {
  const { t, lang } = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const studentId = searchParams.get("studentId");
  const studentParam = searchParams.get("student");

  const [records, setRecords] = useState<TurnstileIoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [ver, setVer] = useState(0);

  const [tab, setTab] = useState<Tab>("keldi");
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/turnstile-io", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return;
        if (d?.ok) {
          setRecords(d.records);
          setError(false);
        } else setError(true);
      })
      .catch(() => !cancelled && setError(true))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [ver]);

  // Eski xatcho'p: `studentId` bor-u ism yo'q — ism o'quvchilar ro'yxatidan bir marta topiladi (eskisidek).
  const [legacyResult, setLegacyResult] = useState<{ id: string; name: string | null } | null>(null);
  useEffect(() => {
    if (!studentId || studentParam) return;
    let cancelled = false;
    loadPupilsCached({ light: true })
      .then((pupils) => {
        if (cancelled) return;
        const found = pupils.find((p) => String(p.id) === studentId);
        setLegacyResult({ id: studentId, name: found ? pupilFullName(found) : null });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [studentId, studentParam]);

  const needsLegacyLookup = Boolean(studentId) && !studentParam;
  const legacyResolved = legacyResult?.id === studentId;
  const legacyLoading = needsLegacyLookup && !legacyResolved;
  const studentName = studentParam ?? (legacyResolved ? legacyResult!.name : null);

  const studentOptions = useMemo(
    () => [...new Set(records.filter((r) => r.personType === "student").map((r) => r.personName))].sort().map((n) => ({ value: n, label: n })),
    [records],
  );

  const filtered = useMemo(() => {
    const startIso = range.start ? dateToIso(range.start) : null;
    const endIso = range.end ? dateToIso(range.end) : null;
    // Turniket yozuvida o'quvchining id'si emas, faqat ismi bor — ism bo'yicha solishtiriladi (eskisidek).
    const wantName = studentName?.trim().toLowerCase() ?? null;
    return records.filter((r) => {
      if (r.personType !== "student") return false;
      if (tab === "keldi" && !r.enterTime) return false;
      if (tab === "ketdi" && !r.exitTime) return false;
      if (startIso && r.date < startIso) return false;
      if (endIso && r.date > endIso) return false;
      if (wantName && r.personName.trim().toLowerCase() !== wantName) return false;
      return true;
    });
  }, [records, tab, range, studentName]);

  const busy = loading || legacyLoading;
  const start = (page - 1) * pageSize;
  const slice = filtered.slice(start, start + pageSize);

  return (
    <PageShell>
      <PageHead
        title={t("O'quvchilarni davomatini ko'rish")}
        subtitle={`${t("Turniket bo'yicha kelish va ketish vaqtlari")} · ${rangeLabel(range, lang, t)}`}
        actions={
          <Link href="/nazorat-davomat" className={secondaryBtn}>
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Davomat nazorati")}
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="w-full sm:w-[220px]">
          <Segmented
            label={t("Holati")}
            value={tab}
            onChange={(v) => {
              setTab(v as Tab);
              setPage(1);
            }}
            options={[
              { value: "keldi", label: t("Keldi"), dot: "bg-v2-success" },
              { value: "ketdi", label: t("Ketdi"), dot: "bg-v2-danger" },
            ]}
          />
        </div>
        <V2Select
          variant="chip"
          label={t("O'quvchi")}
          value={studentName ?? ""}
          onChange={(v) => {
            setPage(1);
            router.push(v ? `${BASE}?student=${encodeURIComponent(v)}` : BASE);
          }}
          // Eski xatcho'pdagi ism yozuvlarda bo'lmasa ham tanlangan ko'rinsin (aks holda chip bo'sh ko'rinardi).
          options={studentName && !studentOptions.some((o) => o.value === studentName) ? [{ value: studentName, label: studentName }, ...studentOptions] : studentOptions}
        />
        <V2DateRange
          value={range}
          onChange={(r) => {
            setRange(r);
            setPage(1);
          }}
          align="start"
        />
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-v2-full bg-v2-brand-bg px-3 py-1 text-v2-small text-v2-brand-text">
          {t("Umumiy soni:")}
          <span className="font-semibold tabular-nums">{busy ? "…" : fmtNum(filtered.length)}</span>
        </span>
      </div>

      {error && (
        <ErrorBanner
          message="Ma'lumot olinmadi"
          onRetry={() => {
            setLoading(true);
            setVer((v) => v + 1);
          }}
        />
      )}

      <div className="flex min-h-0 flex-col overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm lg:flex-1">
        <div className="relative max-h-[70vh] min-h-0 overflow-auto lg:max-h-none lg:flex-1">
          <table className="w-full min-w-[680px] border-collapse text-v2-body">
            <caption className="sr-only">{t("O'quvchilarni davomatini ko'rish")}</caption>
            <thead>
              <tr>
                <th scope="col" className={`${TH} w-12 pl-4`}>
                  №
                </th>
                <th scope="col" className={TH}>
                  {t("To'liq ismi")}
                </th>
                <th scope="col" className={TH}>
                  ID
                </th>
                <th scope="col" className={`${TH} text-right`}>
                  {t("Kelish sanasi")}
                </th>
                <th scope="col" className={`${TH} pr-4 text-right`}>
                  {t("Ketish sanasi")}
                </th>
              </tr>
            </thead>
            <tbody>
              {busy ? (
                Array.from({ length: 6 }, (_, i) => (
                  <tr key={`sk${i}`} className="border-b border-v2-border" aria-hidden>
                    <td className="py-3 pl-4 pr-2.5">
                      <div className="h-3 w-5 rounded bg-v2-skeleton" />
                    </td>
                    <td className="px-2.5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-v2-full bg-v2-skeleton" />
                        <div className="h-3 w-36 rounded bg-v2-skeleton" />
                      </div>
                    </td>
                    {Array.from({ length: COLS - 2 }, (_, j) => (
                      <td key={j} className="px-2.5 py-3">
                        <div className={`h-3 w-20 rounded bg-v2-skeleton ${j > 0 ? "ml-auto" : ""}`} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : slice.length === 0 ? (
                <tr>
                  <td colSpan={COLS} className="p-6">
                    <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-10 text-center">
                      <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
                        <DoorOpen className="size-5" strokeWidth={1.75} aria-hidden />
                      </span>
                      <div className="text-v2-section text-v2-text">{t("Ma'lumotlar topilmadi")}</div>
                      <p className="max-w-md text-v2-small text-v2-text-2">{t("Ma'lumotlar topilmadi. Filterni o'zgartirib ko'ring.")}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                slice.map((r, i) => (
                  <tr key={r.id} className={`border-b border-v2-border ${ROW_TINT.hover}`}>
                    <td className="py-2.5 pl-4 pr-2.5 tabular-nums text-v2-text-3">{start + i + 1}</td>
                    <td className="px-2.5 py-2.5">
                      <div className="flex min-w-[190px] items-center gap-3">
                        <Avatar name={r.personName} />
                        <span className="min-w-0 truncate font-semibold text-v2-text">{r.personName}</span>
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 font-mono text-v2-small text-v2-text-3">{r.id}</td>
                    <td className={`px-2.5 py-2.5 text-right tabular-nums ${r.enterTime ? "text-v2-text" : "text-v2-text-3"}`}>
                      {r.enterTime ? `${isoToLabel(r.date)} | ${r.enterTime}` : "—"}
                    </td>
                    <td className={`py-2.5 pl-2.5 pr-4 text-right tabular-nums ${r.exitTime ? "text-v2-text" : "text-v2-text-3"}`}>
                      {r.exitTime ? `${isoToLabel(r.date)} | ${r.exitTime}` : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!busy && filtered.length > 0 && (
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
        )}
      </div>
    </PageShell>
  );
}
