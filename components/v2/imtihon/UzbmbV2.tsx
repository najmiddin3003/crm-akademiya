"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileDown, FilePlus2, FileUp, Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import { useBranch } from "@/components/shared/BranchContext";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Select from "@/components/v2/ui/V2Select";
import { B, EmptyRow, NoticeBar, SearchBox, SkeletonRows, SummaryLine, TH, TableCard } from "@/components/v2/students/lists/listKit";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { ROW_TINT } from "@/components/v2/ui/table";
import { UB_MAIN_SUBJECTS } from "@/constants/imtihon";
import { imMonthLabel, ubFmt, ubR1, type UzbmbExam } from "@/lib/imtihon";
import { downloadCsv } from "@/components/imtihon/importUtils";
import { BallBadge, UzbmbCompareDialog, UzbmbEntryDialog, UzbmbImportDialog, useUzbmbTemplate } from "./UzbmbV2Dialogs";

// YANGI VERSIYA — «UZBMB» bo'limi (12.12.2026, 77-qism). Eski components/imtihon/UzbmbView.tsx o'rniga (u
// o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy: Imtihon → UzBMB → «Eski natijalar» (ImtihonV2, ?eski=1).
// Saqlangan: /api/imtihon/uzbmb (GET, POST, DELETE /:id — faqat rahbar), filtr (oy, 1-blok fani, qidiruv), saralash,
// statistika, CSV eksport va shablon, ball hisobi. Yangi: v2 jadval (telefonda gorizontal aylanadi), o'chirishda
// tasdiq so'raladi, oynalar V2Dialog'da (UzbmbV2Dialogs.tsx).

const COLS = 8;

function StatCard({ label, value, sub, valueCls = "text-v2-text" }: { label: string; value: string | number; sub?: string; valueCls?: string }) {
  return (
    <div className="min-w-0 rounded-v2-lg border border-v2-border bg-v2-surface p-3.5 shadow-v2-sm">
      <div className="text-v2-small text-v2-text-2">{label}</div>
      <div className={`mt-0.5 text-v2-number tabular-nums ${valueCls}`}>{value}</div>
      {sub ? <div className="mt-0.5 truncate text-v2-caption font-normal text-v2-text-3">{sub}</div> : null}
    </div>
  );
}

export default function UzbmbV2({ pupilNames }: { pupilNames: string[] }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const { isAdmin } = useBranch();
  const downloadTemplate = useUzbmbTemplate();

  const [exams, setExams] = useState<UzbmbExam[]>([]);
  const [loading, setLoading] = useState(true);

  // `null` — foydalanuvchi hali tanlamagan, eng oxirgi oy ko'rsatiladi.
  const [fMonth, setFMonth] = useState<string | null>(null);
  const [fSubject, setFSubject] = useState("");
  const [search, setSearch] = useState("");

  const [entryOpen, setEntryOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [cmpId, setCmpId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<UzbmbExam | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/imtihon/uzbmb")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d.ok) setExams(d.exams as UzbmbExam[]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const months = useMemo(() => [...new Set(exams.map((r) => r.month))].sort().reverse(), [exams]);
  const fm = fMonth ?? months[0] ?? "";

  const subjects = useMemo(() => [...new Set([...UB_MAIN_SUBJECTS, ...exams.map((r) => r.b1s)])], [exams]);

  const items = useMemo(() => {
    const q = search.toLowerCase().trim();
    return exams
      .filter((r) => {
        if (fm && r.month !== fm) return false;
        if (fSubject && r.b1s !== fSubject) return false;
        if (q && !r.student.toLowerCase().includes(q)) return false;
        return true;
      })
      .sort((a, b) => b.total - a.total || a.student.localeCompare(b.student));
  }, [exams, fm, fSubject, search]);

  const avg = useMemo(() => {
    const pool = fm ? exams.filter((r) => r.month === fm) : exams;
    return pool.length ? ubR1(pool.reduce((s, r) => s + r.total, 0) / pool.length) : 0;
  }, [exams, fm]);

  const best = items.length ? items[0] : null;
  const strong = items.filter((r) => r.total >= 150).length;

  // O'quvchi ismlari ota komponentdan (ImtihonV2 → useStudents) + imtihon yozuvlarida uchraganlari
  // (o'quvchi keyin o'chirilgan bo'lishi mumkin).
  const studentNames = useMemo(() => {
    const names = new Set<string>(pupilNames);
    exams.forEach((r) => names.add(r.student));
    return [...names];
  }, [exams, pupilNames]);

  /* ---- O'chirish (faqat rahbar; server ham 403 beradi) ---- */
  async function confirmDelete() {
    const r = deleteTarget;
    if (!r || deleting) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/imtihon/uzbmb/${r.id}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "O'chirilmadi"));
        return;
      }
      setExams((prev) => prev.filter((x) => x.id !== r.id));
      setCmpId((cur) => (cur === r.id ? null : cur));
      showSuccess(t("Natija o'chirildi — {student} · {month}", { student: r.student, month: imMonthLabel(r.month) }));
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  /* ---- Eksport ---- */
  function exportCsv() {
    const list = fm ? exams.filter((r) => r.month === fm) : exams;
    const head = [
      "O'quvchi", "1-blok fani", "1-blok to'g'ri", "1-blok ball",
      "2-blok fani", "2-blok to'g'ri", "2-blok ball",
      "Ona tili", "Matematika", "Tarix", "Majburiy ball", "Jami ball (189)", "Oy",
    ];
    const rows = list.map((r) => [
      r.student, r.b1s, r.b1c ?? "", ubFmt(r.b1),
      r.b2s, r.b2c ?? "", ubFmt(r.b2),
      r.m1, r.m2, r.m3, ubFmt(r.maj), ubFmt(r.total), r.month,
    ]);
    downloadCsv([head, ...rows], "uzbmb" + (fm ? "_" + fm : "") + ".csv");
    showSuccess(t("📤 Yuklab olindi — {list} ta UzBMB natijasi", { list: list.length }));
  }

  const cmp = cmpId === null ? null : exams.find((r) => r.id === cmpId) || null;
  const anyFilter = !!search.trim() || !!fSubject;
  const avgCls = avg >= 151.2 ? "text-v2-success" : avg >= 113.4 ? "text-v2-warning" : "text-v2-danger";

  return (
    <div className="flex flex-col gap-4">
      {/* Amallar */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={downloadTemplate} className={secondaryBtn}>
          <FileDown className="size-4" strokeWidth={1.75} aria-hidden />
          {t("Shablon")}
        </button>
        <button type="button" onClick={() => setImportOpen(true)} className={secondaryBtn}>
          <FileUp className="size-4" strokeWidth={1.75} aria-hidden />
          {t("Fayl yuklash (Excel/CSV)")}
        </button>
        <button type="button" onClick={exportCsv} className={secondaryBtn}>
          <Download className="size-4" strokeWidth={1.75} aria-hidden />
          {t("Yuklab olish")}
        </button>
        <div className="flex-1" />
        <button type="button" onClick={() => setEntryOpen(true)} className={`${primaryBtn} disabled:opacity-60`}>
          <FilePlus2 className="size-4" strokeWidth={1.75} aria-hidden />
          {t("Natija kiritish")}
        </button>
      </div>

      {/* Ball tizimi eslatmasi */}
      <NoticeBar>
        <span className="font-semibold">{t("UzBMB ball tizimi:")}</span>{" "}
        {t("1-blok (asosiy fan): 30 savol ×")} <b className="tabular-nums">3.1</b> = 93 {t("ball")}
        {" · "}
        {t("2-blok (asosiy fan): 30 savol ×")} <b className="tabular-nums">2.1</b> = 63 {t("ball")}
        {" · "}
        {t("3 majburiy fan: 10 tadan ×")} <b className="tabular-nums">1.1</b> = 33 {t("ball")}
        {" · "}
        <b>{t("Maksimal: 189 ball")}</b>
      </NoticeBar>

      {/* Statistika */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label={t("Natijalar") + (fm ? " (" + imMonthLabel(fm) + ")" : "")} value={items.length} sub={t("UzBMB imtihon natijasi")} />
        <StatCard label={t("O'rtacha ball")} value={ubFmt(avg)} sub={t("189 balldan")} valueCls={avgCls} />
        <StatCard label={t("Eng yuqori ball")} value={best ? ubFmt(best.total) : "—"} sub={best ? best.student : ""} valueCls="text-v2-success" />
        <StatCard
          label={t("150+ ball olganlar")}
          value={strong}
          sub={items.length ? t("{n}% o'quvchi", { n: Math.round((strong / items.length) * 100) }) : ""}
          valueCls="text-v2-brand-text"
        />
      </div>

      {/* Filtrlar */}
      <div className="flex flex-wrap items-center gap-2">
        <V2Select
          variant="chip"
          label={t("Oy")}
          value={fm}
          onChange={(v) => setFMonth(v)}
          options={months.map((m) => ({ value: m, label: imMonthLabel(m) }))}
          clearable
          placeholder={t("Barcha oylar")}
        />
        <V2Select
          variant="chip"
          label={t("1-blok fani")}
          value={fSubject}
          onChange={(v) => setFSubject(v)}
          options={subjects.map((s) => ({ value: s, label: s }))}
          clearable
          placeholder={t("1-blok fani — barchasi")}
        />
        <div className="flex-1" />
        <SearchBox value={search} onChange={setSearch} placeholder={t("O'quvchi bo'yicha qidirish")} width={288} />
      </div>

      <SummaryLine
        items={[
          <span key="n">
            {t("Umumiy soni:")} <B>{items.length}</B>
          </span>,
        ]}
      />

      {/* Jadval */}
      <TableCard>
        <thead>
          <tr>
            <th className={`${TH} w-14 pl-4`}>№</th>
            <th className={TH}>{t("O'quvchi")}</th>
            <th className={TH}>{t("1-blok (×3.1)")}</th>
            <th className={TH}>{t("2-blok (×2.1)")}</th>
            <th className={TH}>{t("Majburiy (×1.1)")}</th>
            <th className={TH}>{t("Jami ball (189)")}</th>
            <th className={TH}>{t("Oy")}</th>
            <th className={`${TH} pr-4`}>
              <span className="sr-only">{t("Amallar")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loading && <SkeletonRows cols={COLS} />}
          {!loading && items.length === 0 && (
            <EmptyRow
              cols={COLS}
              title={t("Natija topilmadi")}
              hint={t("\"Natija kiritish\" yoki fayl yuklashdan foydalaning.")}
              action={
                anyFilter ? (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFSubject("");
                    }}
                    className={`${secondaryBtn} mt-2`}
                  >
                    {t("Filtrlarni tozalash")}
                  </button>
                ) : undefined
              }
            />
          )}
          {!loading &&
            items.map((r, i) => (
              <tr key={r.id} onClick={() => setCmpId(r.id)} className={`cursor-pointer border-b border-v2-border last:border-b-0 ${ROW_TINT.hover}`}>
                <td className="py-3 pl-4 pr-2.5 tabular-nums text-v2-text-3">{i + 1}</td>
                <td className="px-2.5 py-3 align-middle">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setCmpId(r.id);
                    }}
                    className="text-left font-semibold text-v2-text underline-offset-2 hover:text-v2-brand-text hover:underline focus-visible:outline-none focus-visible:shadow-v2-focus"
                  >
                    {r.student}
                  </button>
                </td>
                <td className="px-2.5 py-3 align-middle">
                  <div className="whitespace-nowrap">
                    {r.b1s} — <b className="font-semibold tabular-nums">{ubFmt(r.b1)}</b>
                  </div>
                  <div className="text-v2-small tabular-nums text-v2-text-3">{r.b1cert ? t("🏅 Sertifikat (qo'lda)") : t("{n}/30 savol", { n: r.b1c ?? 0 })}</div>
                </td>
                <td className="px-2.5 py-3 align-middle">
                  <div className="whitespace-nowrap">
                    {r.b2s} — <b className="font-semibold tabular-nums">{ubFmt(r.b2)}</b>
                  </div>
                  <div className="text-v2-small tabular-nums text-v2-text-3">{r.b2cert ? t("🏅 Sertifikat (qo'lda)") : t("{n}/30 savol", { n: r.b2c ?? 0 })}</div>
                </td>
                <td className="px-2.5 py-3 align-middle">
                  <div className="whitespace-nowrap tabular-nums">
                    <b className="font-semibold">{ubFmt(r.maj)}</b> / 33
                  </div>
                  <div className="text-v2-small tabular-nums text-v2-text-3">{t("{a}+{b}+{c} to'g'ri", { a: r.m1, b: r.m2, c: r.m3 })}</div>
                </td>
                <td className="px-2.5 py-3 align-middle">
                  <BallBadge total={r.total} />
                </td>
                <td className="whitespace-nowrap px-2.5 py-3 align-middle tabular-nums">{imMonthLabel(r.month)}</td>
                <td className="whitespace-nowrap py-3 pl-2.5 pr-4 text-right align-middle">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCmpId(r.id);
                      }}
                      className={`${secondaryBtn} h-8 px-3 text-v2-small`}
                    >
                      {t("Solishtirish")}
                    </button>
                    {/* O'chirish — faqat rahbar (admin, 29.11.2026); server ham 403 beradi. */}
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteTarget(r);
                        }}
                        title={t("O'chirish")}
                        aria-label={t("O'chirish")}
                        className="inline-flex size-8 items-center justify-center rounded-v2-md text-v2-text-2 transition-colors hover:bg-v2-danger-bg hover:text-v2-danger focus-visible:outline-none focus-visible:shadow-v2-focus"
                      >
                        <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
        </tbody>
      </TableCard>

      {entryOpen && <UzbmbEntryDialog studentNames={studentNames} onClose={() => setEntryOpen(false)} onSaved={setExams} />}
      {importOpen && <UzbmbImportDialog onClose={() => setImportOpen(false)} onApplied={setExams} />}
      {cmp && <UzbmbCompareDialog exam={cmp} exams={exams} onClose={() => setCmpId(null)} />}
      {deleteTarget && (
        <V2Confirm
          title={t("Natijani o'chirasizmi?")}
          body={t("«{name}» — {month} natijasi ro'yxatdan olib tashlanadi.", { name: deleteTarget.student, month: imMonthLabel(deleteTarget.month) })}
          confirmLabel={deleting ? t("O'chirilmoqda…") : t("O'chirish")}
          onConfirm={() => void confirmDelete()}
          onCancel={() => {
            if (!deleting) setDeleteTarget(null);
          }}
        />
      )}
    </div>
  );
}
