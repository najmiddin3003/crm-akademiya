"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ReceiptText, X } from "lucide-react";
import { useT } from "@/components/shared/Language";
import type { DateRange } from "@/components/ui/DateRangePicker";
import { fmtNum } from "@/components/v2/students/lists/listKit";
import V2DateRange from "@/components/v2/ui/V2DateRange";
import V2Pagination from "@/components/v2/ui/V2Pagination";
import V2Select from "@/components/v2/ui/V2Select";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import { payrollPeriod, payrollTax, type EmployeePayroll } from "@/lib/salary";
import type { SalaryLedgerRow } from "@/lib/salaryLedger";
import type { TeacherStudent } from "@/lib/teacherRoster";
import type { TransactionEntry } from "@/lib/transactionEntries";
import { DetailHead, EmptyBox, EntryDate, PersonCell, ROW, TD, TH, TxStatusBadge, siteGetJson, type ProfileGetJson } from "./employeeDetailKit";

// YANGI VERSIYA — XODIM PROFILI → «Batafsil» → «Tranzaksiyalar tarixi» va «O'quvchilar to'lovlari»
// (92-qism, rasmsiz — Moliya → Tranzaksiyalar jadvali qolipida).
//
// So'rovlar, filtrlar va ustunlar ma'nosi eski profil bilan BIR XIL
// (components/employees/EmployeeProfilePage.tsx):
//   • «Tranzaksiyalar tarixi» — xodimga oid HAMMA yozuv: /api/transaction-entries?person=<ism>;
//   • «O'quvchilar to'lovlari» — o'qituvchida `teacherName`, boshqalarda `moderator` bo'yicha
//     kirimlar (`txType=payIn`);
//   • filtrlash va sahifalash SERVERDA (eng band kassirda 13 000+ qator); o'quvchi — `studentNameExact`
//     (xom ism), guruh — yozuvda saqlanmaydi, uning o'quvchilari ro'yxatiga aylanadi (`studentNames`);
//   • «Oyligiga ta'siri» va «Qoldiq keyin / oldin» — oylik daftaridan (/api/hr-employees/:id/salary-ledger),
//     kassa qoldig'i EMAS.
// Eski 11 ustun 9 taga yig'ildi (hech biri tushib qolmadi): O'quvchi + Guruh, Holati + Izoh.
// Sana tanlovi MAHALLIY kun bo'yicha yuboriladi (eski profildagi kabi).

export type TxMode = "all" | "pay";

function isoDay(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** Yozuv boshqa oy uchun bo'lsa (Kirim oynasida «Davr» tanlangan) — o'sha oy nomi, aks holda null. */
function periodTagOf(e: TransactionEntry, months: string[]): string | null {
  const pm = String(e.periodMonth ?? "").trim();
  if (!pm || pm === String(e.date ?? "").slice(0, 7)) return null;
  return months[Number(pm.slice(5, 7)) - 1] ?? pm;
}

const COLS = 9;

export default function EmployeeTxTableV2({
  mode,
  name,
  payKey,
  roster,
  ledger,
  facets,
  payOptions,
  own,
  txTypeNames,
  payRow,
  getJson = siteGetJson,
}: {
  mode: TxMode;
  /** Xodim ismi (chetlari kesilgan) — so'rovlar shu bo'yicha. */
  name: string;
  payKey: "teacherName" | "moderator";
  roster: TeacherStudent[];
  /** null — daftar kelmadi (ustunlar «—»). */
  ledger: Map<number, SalaryLedgerRow> | null;
  facets: { txNames: string[]; studentNames: string[] } | null;
  payOptions: string[];
  /** Xodimning o'z chiqimlari — faqat «O'quvchi» tanlovi zaxirasi (facets kelmasa). */
  own: TransactionEntry[];
  txTypeNames: string[];
  /** Oylik qatori — «Qoldiq» va «Qolgan oylik» farqi izohi uchun. */
  payRow: EmployeePayroll | null;
  /** So'rov funksiyasi (Telegram «Profilim» — /api/xodim/data orqali); berilmasa — oddiy fetch. BARQAROR bo'lishi shart. */
  getJson?: ProfileGetJson;
}) {
  const { t, months } = useT();
  const [range, setRange] = useState<DateRange>({ start: null, end: null });
  const [txName, setTxName] = useState("");
  const [student, setStudent] = useState("");
  const [group, setGroup] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);

  const [entries, setEntries] = useState<TransactionEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const seqRef = useRef(0);

  const query = useMemo(() => {
    const qs =
      mode === "pay"
        ? new URLSearchParams({ [payKey]: name, txType: "payIn", page: String(page), limit: String(pageSize), slim: "1" })
        : new URLSearchParams({ person: name, page: String(page), limit: String(pageSize), slim: "1" });
    if (student) {
      // Aynan tanlangan o'quvchi guruhdan kuchliroq — ikkalasi birga yuborilsa route 400 qaytaradi.
      qs.set("studentNameExact", student);
    } else if (group) {
      for (const s of roster) if (s.groupName === group && s.name) qs.append("studentNames", s.name);
    }
    if (txName) qs.set("txName", txName);
    if (range.start) qs.set("dateFrom", isoDay(range.start));
    if (range.end) qs.set("dateTo", isoDay(range.end));
    return qs.toString();
  }, [mode, payKey, name, page, pageSize, student, group, roster, txName, range]);

  const reqKey = `${query}|${retry}`;
  useEffect(() => {
    const seq = ++seqRef.current;
    const key = `${query}|${retry}`;
    getJson(`/api/transaction-entries?${query}`)
      .then((d) => {
        if (seq !== seqRef.current) return;
        if (!d?.ok) throw new Error(d?.error || "yuklab bo'lmadi");
        setEntries(d.entries as TransactionEntry[]);
        setTotal(Number(d.total) || 0);
        setError(false);
        setLoadedKey(key);
      })
      .catch(() => {
        if (seq !== seqRef.current) return;
        setEntries([]);
        setTotal(0);
        setError(true);
        setLoadedKey(key);
      });
  }, [query, retry, getJson]);

  const loading = loadedKey !== reqKey;
  const firstLoad = loadedKey === null;
  const offset = (page - 1) * pageSize;

  // Tanlovlar — BUTUN ro'yxat bo'yicha (facets), ochiq turgan sahifadan emas.
  const allStudents =
    mode === "pay"
      ? payOptions
      : facets && facets.studentNames.length > 0
        ? facets.studentNames
        : [...new Set([...payOptions, ...own.map((e) => e.studentName)].filter(Boolean))].sort();
  const groupOptions = [...new Set(roster.map((s) => s.groupName).filter(Boolean))].sort();
  const inGroup = group ? roster.filter((s) => s.groupName === group).map((s) => s.name.trim().toLowerCase()) : null;
  const studentOptions = inGroup ? allStudents.filter((s) => inGroup.includes(s.trim().toLowerCase())) : allStudents;
  const txNameOptions = [...txTypeNames, ...(facets?.txNames ?? []).filter((n) => !txTypeNames.includes(n))];
  const groupByStudent = new Map(roster.map((s) => [s.name, s.groupName]));

  // «Qoldiq» ustunlari kassa yozuvlaridan yuradi — shu oyning bonus/jarima/solig'i ularga kirmaydi,
  // «Oylik» kartasidagi «Qolgan oylik» esa ularni hisobga oladi. Farq bo'lsa sababi shu yerda.
  const gapNote = (() => {
    if (!payRow?.configured || !ledger) return "";
    const tax = payrollTax(payRow, payrollPeriod());
    const parts: string[] = [];
    if (payRow.bonus) parts.push(t("bonus +{bonus}", { bonus: fmtNum(payRow.bonus) }));
    if (payRow.jarima) parts.push(t("jarima −{jarima}", { jarima: fmtNum(payRow.jarima) }));
    if (tax) parts.push(t("soliq −{tax}", { tax: fmtNum(tax) }));
    if (parts.length === 0) return "";
    return t("«Qoldiq» ustunlariga shu oyning {parts} kirmaydi — «Oylik» kartasidagi «Qolgan oylik» ularni hisobga oladi.", { parts: parts.join(", ") });
  })();

  const anyFilter = !!(range.start || range.end || txName || student || group);
  const clearAll = () => {
    setRange({ start: null, end: null });
    setTxName("");
    setStudent("");
    setGroup("");
    setPage(1);
  };
  const on = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setPage(1);
  };

  const caption =
    mode === "pay"
      ? payKey === "teacherName"
        ? t("Shu ustozning o'quvchilari qilgan to'lovlar")
        : t("Shu xodim qabul qilgan o'quvchi to'lovlari")
      : t("Shu xodimga oid barcha kirim va chiqimlar (avans, oylik, o'quvchi to'lovlari)");
  const balanceTitle = t(
    "Xodimning oylik qoldig'i shu yozuvdan keyin/oldin. Oy boshida — o'tgan oydan qolgan qoldiq (okladli xodimda + shu oy okladi: o'tgan oyda to'liq, joriy oyda bugungi kungacha), keyin har yozuvning «Oyligiga ta'siri» qo'shilib boradi. Shu oyning bonus, jarima va solig'i bu ustunga kirmaydi — «Oylik» kartasidagi «Qolgan oylik» ularni ham hisobga oladi.",
  );
  const bal = (v: number | null | undefined) =>
    v === null || v === undefined ? <span className="text-v2-text-3">—</span> : <span className={v < 0 ? "text-v2-danger" : "text-v2-text-2"}>{fmtNum(v)}</span>;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <V2DateRange value={range} onChange={on(setRange)} align="start" />
        {txNameOptions.length > 0 && (
          <V2Select variant="chip" label={t("Turi")} value={txName} onChange={on(setTxName)} options={txNameOptions.map((n) => ({ value: n, label: n }))} searchable="auto" />
        )}
        {groupOptions.length > 0 && (
          <V2Select
            variant="chip"
            label={t("Guruh")}
            value={group}
            onChange={(v) => {
              setGroup(v);
              setStudent("");
              setPage(1);
            }}
            options={groupOptions.map((g) => ({ value: g, label: g }))}
            searchable="auto"
          />
        )}
        {studentOptions.length > 1 && (
          <V2Select variant="chip" label={t("O'quvchi")} value={student} onChange={on(setStudent)} options={studentOptions.map((n) => ({ value: n, label: n }))} searchable />
        )}
        {anyFilter && (
          <button type="button" onClick={clearAll} className="inline-flex h-9 items-center gap-1 rounded-v2-md px-2 text-v2-small text-v2-text-2 hover:bg-v2-surface-2 hover:text-v2-text">
            <X className="size-3.5" strokeWidth={2} aria-hidden />
            {t("Tozalash")}
          </button>
        )}
      </div>

      <DetailHead caption={gapNote ? `${caption}. ${gapNote}` : caption} count={firstLoad || error ? null : total} />

      <div className="overflow-hidden rounded-v2-lg border border-v2-border">
        <div className="max-h-[560px] overflow-auto">
          <table className="w-full min-w-[1080px] border-collapse text-v2-body">
            <thead>
              <tr>
                <th className={`${TH} w-12 pl-4`}>№</th>
                <th className={TH}>{t("Sana")}</th>
                <th className={TH}>{t("O'quvchi")}</th>
                <th className={TH}>{t("Turi")}</th>
                <th className={`${TH} text-right`}>{t("Summa, so'm")}</th>
                <th
                  className={`${TH} cursor-help text-right`}
                  title={t("Foizli o'qituvchida o'quvchi to'lovi × foiz (qaytarim ham foizi qadar); avans/oylik — olingan summa")}
                >
                  {t("Oyligiga ta'siri")}
                </th>
                <th className={`${TH} cursor-help text-right`} title={balanceTitle}>
                  {t("Qoldiq keyin")}
                </th>
                <th className={`${TH} cursor-help text-right`} title={balanceTitle}>
                  {t("Qoldiq oldin")}
                </th>
                <th className={`${TH} pr-4`}>
                  {t("Holati")} · {t("Izoh")}
                </th>
              </tr>
            </thead>
            <tbody className={loading && !firstLoad ? "opacity-60" : undefined}>
              {firstLoad &&
                Array.from({ length: 6 }, (_, i) => (
                  <tr key={i} className="h-12 border-b border-v2-border last:border-b-0">
                    {Array.from({ length: COLS }, (__, j) => (
                      <td key={j} className={`${TD} ${j === 0 ? "pl-4" : ""}`}>
                        <div className={`h-3 rounded bg-v2-skeleton ${j === 0 ? "w-6" : j === 2 ? "w-32" : "w-20"} ${j >= 4 && j <= 7 ? "ml-auto" : ""}`} />
                      </td>
                    ))}
                  </tr>
                ))}

              {!firstLoad && entries.length === 0 && (
                <tr>
                  <td colSpan={COLS} className="p-4">
                    {error ? (
                      <EmptyBox title={t("Ma'lumotni yuklab bo'lmadi")} icon={ReceiptText} onRetry={() => setRetry((n) => n + 1)} />
                    ) : (
                      <EmptyBox
                        title={t("Tranzaksiya topilmadi")}
                        icon={ReceiptText}
                        hint={
                          anyFilter ? (
                            <>
                              {t("Qidiruv yoki filtrlarni o'zgartirib ko'ring.")}{" "}
                              <button type="button" onClick={clearAll} className={`${secondaryBtn} mt-2`}>
                                {t("Filtrlarni tozalash")}
                              </button>
                            </>
                          ) : undefined
                        }
                      />
                    )}
                  </td>
                </tr>
              )}

              {!firstLoad &&
                entries.map((e, i) => {
                  const led = ledger?.get(e.id) ?? null;
                  const period = periodTagOf(e, months);
                  const cancelled = e.status === "cancelled";
                  const groupName = groupByStudent.get(e.studentName);
                  return (
                    <tr key={e.id} className={`${ROW} ${cancelled ? "opacity-70" : ""}`}>
                      <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{offset + i + 1}</td>
                      <td className={`${TD} whitespace-nowrap tabular-nums text-v2-text-2`}>
                        <EntryDate date={e.date} time={e.time} />
                        {period && (
                          <span className="block text-v2-caption text-v2-text-3" title={t("Kirim oynasida tanlangan davr — qoldiq o'sha oyning daftaridan")}>
                            {t("{month} uchun", { month: period })}
                          </span>
                        )}
                      </td>
                      <td className={`${TD} max-w-[220px]`}>
                        <PersonCell name={e.studentName} strong />
                        {groupName && <span className="block truncate text-v2-caption text-v2-text-3">{groupName}</span>}
                      </td>
                      <td className={`${TD} max-w-[200px]`}>
                        <span className="block truncate text-v2-text" title={e.txName || undefined}>
                          {e.txName || "—"}
                        </span>
                        {e.paymentType && <span className="block truncate text-v2-caption text-v2-text-3">{t(e.paymentType)}</span>}
                      </td>
                      <td className={`${TD} whitespace-nowrap text-right font-semibold tabular-nums ${cancelled ? "text-v2-text-3 line-through" : e.amount < 0 ? "text-v2-danger" : "text-v2-success"}`}>
                        {e.amount > 0 ? "+" : ""}
                        {fmtNum(e.amount)}
                      </td>
                      <td className={`${TD} whitespace-nowrap text-right tabular-nums`}>
                        {led ? (
                          <>
                            <span className={`font-medium ${led.effect < 0 ? "text-v2-danger" : "text-v2-success"}`}>
                              {led.effect < 0 ? "−" : "+"}
                              {fmtNum(Math.abs(led.effect))}
                            </span>
                            <span className="block text-v2-caption text-v2-text-3">{led.note}</span>
                          </>
                        ) : (
                          <span className="text-v2-text-3">—</span>
                        )}
                      </td>
                      <td className={`${TD} whitespace-nowrap text-right tabular-nums`}>{bal(led?.after)}</td>
                      <td className={`${TD} whitespace-nowrap text-right tabular-nums`}>{bal(led?.before)}</td>
                      <td className={`${TD} max-w-[240px] pr-4`}>
                        <TxStatusBadge status={e.status} />
                        {e.note && (
                          <span className="mt-0.5 block truncate text-v2-caption text-v2-text-3" title={e.note}>
                            {e.note}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
        <V2Pagination
          totalItems={error ? 0 : total}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={(s) => {
            setPageSize(s);
            setPage(1);
          }}
        />
      </div>
    </div>
  );
}
