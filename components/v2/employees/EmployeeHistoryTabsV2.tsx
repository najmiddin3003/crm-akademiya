"use client";

import { useMemo, useState } from "react";
import { CalendarClock, ClipboardList, NotebookPen, Trash2, Wallet } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { buildLedger, type LedgerRow, type UnpaidRow } from "@/components/employees/EmployeeProfileTabs";
import V2Confirm from "@/components/v2/form/V2Confirm";
import { Badge, fmtNum } from "@/components/v2/students/lists/listKit";
import { NazoratTurnstileLocationChip } from "@/components/v2/nazorat/nazoratTurnstileLocation";
import { primaryBtn } from "@/components/v2/ui/buttons";
import type { Bonus } from "@/lib/bonuses";
import type { EmployeeNote } from "@/lib/employeeNotes";
import { EMPLOYEE_NOTE_MAX } from "@/lib/employeeNotes";
import type { Penalty } from "@/lib/penalties";
import { STATE_KEYS, STATE_LABELS, type PerformanceRow } from "@/lib/performanceReport";
import type { TeacherStudent } from "@/lib/teacherRoster";
import type { TransactionEntry } from "@/lib/transactionEntries";
import { TURNSTILE_IO_STATUS_LABELS, type TurnstileIoRecord } from "@/lib/turnstileIo";
import { DetailHead, DetailTable, EmptyBox, EntryDate, PersonCell, ROW, TD, TxStatusBadge } from "./employeeDetailKit";

// YANGI VERSIYA — XODIM PROFILI → «Batafsil»ning qolgan tablari (92–94-qismlar, rasmsiz).
// Mazmun, manba va hisob eski profil tablari bilan BIR XIL (components/employees/EmployeeProfileTabs.tsx):
//   • Avans / Oylik tarixi — xodimning o'ziga yozilgan chiqimlar, `txName` bo'yicha (/avans/i, /oylik/i);
//   • Balans tarixi — bonus (+), jarima (−), to'langan avans/oylik (−) yig'indisi — `buildLedger` (eski
//     funksiyaning o'zi); ishlab topilgan oylik bu yerda YO'Q, shuning uchun ustun «balans» emas;
//   • To'lanmagan to'lovlar — o'qituvchi guruhlaridagi o'quvchilar qarzi; To'lanmagan tarixi — bekor
//     qilingan / kutilayotgan kirimlar; Ish soati — turniket (ism bo'yicha); KPI — manbasi bor 8 ko'rsatkich;
//   • O'qituvchining hisoboti — buyurtmalar holati; Eslatma — /api/hr-employees/:id/notes.

/** Bekor qilinmagan yozuvlar summasi (modul bo'yicha) — eski profildagi Avans/Oylik hisobi. */
export function payoutTotal(entries: TransactionEntry[]): number {
  return entries.filter((e) => e.status !== "cancelled").reduce((s, e) => s + Math.abs(Number(e.amount) || 0), 0);
}

/** Bonus/jarima — faqat shu xodimniki (ism bo'yicha), bekor qilinganlarsiz. */
export function mineSum(rows: (Bonus | Penalty)[], name: string): number {
  const lc = name.trim().toLowerCase();
  return rows
    .filter((r) => r.type === "employee" && (r.recipientName ?? "").trim().toLowerCase() === lc && r.status !== "cancelled")
    .reduce((s, r) => s + (Number(r.amount) || 0), 0);
}

const Amount = ({ n, cancelled, tone }: { n: number; cancelled?: boolean; tone?: "danger" | "success" | "auto" }) => {
  const cls = cancelled ? "text-v2-text-3 line-through" : tone === "danger" || (tone === "auto" && n < 0) ? "text-v2-danger" : tone === "success" || tone === "auto" ? "text-v2-success" : "text-v2-text";
  return <span className={`font-semibold tabular-nums ${cls}`}>{fmtNum(n)}</span>;
};

/* ── Avans tarixi / Oylik tarixi ─────────────────────────────────────────── */
export function PayoutTabV2({ entries, cashboxName, caption }: { entries: TransactionEntry[]; cashboxName: (id: number) => string; caption: string }) {
  const { t } = useT();
  if (entries.length === 0) return <EmptyBox title={t("Ma'lumotlar topilmadi")} hint={caption} icon={Wallet} />;
  const total = payoutTotal(entries);
  return (
    <div className="flex flex-col gap-3">
      <DetailHead
        caption={
          <>
            {caption} {t("Jami (bekor qilinganlarsiz):")} <b className="font-semibold tabular-nums text-v2-text">{fmtNum(total)}</b> {t("so'm")}
          </>
        }
        count={entries.length}
      />
      <DetailTable
        minWidth={940}
        head={[
          { label: "№" },
          { label: t("Sana") },
          { label: t("Turi") },
          { label: t("Kassa") },
          { label: t("Qayd etgan") },
          { label: t("Izoh") },
          { label: t("Holati") },
          { label: t("Summa, so'm"), right: true },
        ]}
      >
        {entries.map((e, i) => (
          <tr key={e.id} className={`${ROW} ${e.status === "cancelled" ? "opacity-70" : ""}`}>
            <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{i + 1}</td>
            <td className={`${TD} whitespace-nowrap tabular-nums text-v2-text-2`}>
              <EntryDate date={e.date} time={e.time} />
            </td>
            <td className={`${TD} max-w-[200px]`}>
              <span className="block truncate text-v2-text">{e.txName || "—"}</span>
              {e.paymentType && <span className="block truncate text-v2-caption text-v2-text-3">{t(e.paymentType)}</span>}
            </td>
            <td className={`${TD} whitespace-nowrap text-v2-text-2`}>{cashboxName(e.cashboxId)}</td>
            <td className={`${TD} max-w-[180px]`}>
              <PersonCell name={e.moderator} kind="staff" />
            </td>
            <td className={`${TD} max-w-[240px]`}>
              <span className="block truncate text-v2-text-2" title={e.note || undefined}>
                {e.note || "—"}
              </span>
            </td>
            <td className={TD}>
              <TxStatusBadge status={e.status} />
            </td>
            <td className={`${TD} whitespace-nowrap pr-4 text-right`}>
              <Amount n={e.amount} cancelled={e.status === "cancelled"} tone="danger" />
            </td>
          </tr>
        ))}
      </DetailTable>
    </div>
  );
}

/* ── Balans tarixi ───────────────────────────────────────────────────────── */
const SOURCE_TONE: Record<string, "success" | "danger" | "neutral"> = { Bonus: "success", Jarima: "danger", Avans: "neutral", Oylik: "neutral" };

/** Daftar sanasi ikki shaklda keladi: kassa — "2026-12-03 | 10:00", bonus/jarima — "06.12.2026 10:00"; ikkalasi bir xil ko'rinsin. */
function LedgerDate({ label }: { label: string }) {
  const iso = /^(\d{4}-\d{2}-\d{2})(?:\s*\|\s*(\d{2}:\d{2}))?$/.exec(label);
  if (iso) return <EntryDate date={iso[1]} time={iso[2]} />;
  const uz = /^(\d{2})\.(\d{2})\.(\d{4})\D+(\d{2}:\d{2})/.exec(label);
  if (uz) return <EntryDate date={`${uz[3]}-${uz[2]}-${uz[1]}`} time={uz[4]} />;
  return <>{label || "—"}</>;
}

export function BalanceTabV2({ name, bonuses, penalties, own }: { name: string; bonuses: Bonus[]; penalties: Penalty[]; own: TransactionEntry[] }) {
  const { t } = useT();
  const rows = useMemo(() => {
    const out: (LedgerRow & { running: number })[] = [];
    for (const r of buildLedger(name, bonuses, penalties, own)) out.push({ ...r, running: (out.length > 0 ? out[out.length - 1].running : 0) + r.delta });
    return out;
  }, [name, bonuses, penalties, own]);
  if (rows.length === 0) {
    return <EmptyBox title={t("Ma'lumotlar topilmadi")} hint={t("Bu xodim uchun hali bonus, jarima yoki to'langan avans/oylik yozuvi yo'q.")} icon={Wallet} />;
  }
  return (
    <div className="flex flex-col gap-3">
      <DetailHead
        caption={t("Bonus, jarima va to'langan avans/oylik yozuvlari — vaqt bo'yicha. Ishlab topilgan oylik bu yerga kirmaydi, shuning uchun oxirgi ustun balans emas — aynan shu uch oqim yig'indisi.")}
        count={rows.length}
      />
      <DetailTable
        minWidth={860}
        head={[
          { label: "№" },
          { label: t("Sana") },
          { label: t("Manba") },
          { label: t("Izoh") },
          { label: t("Qayd etgan") },
          { label: t("O'zgarish, so'm"), right: true },
          { label: t("Bonus − jarima − to'langan"), right: true, title: t("Shu qatorgacha bo'lgan yig'indi — xodim balansi EMAS") },
        ]}
      >
        {rows.map((r, i) => (
          <tr key={r.key} className={ROW}>
            <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{i + 1}</td>
            <td className={`${TD} whitespace-nowrap tabular-nums text-v2-text-2`}>
              <LedgerDate label={r.dateLabel} />
            </td>
            <td className={TD}>
              <Badge tone={SOURCE_TONE[r.source] ?? "neutral"}>{t(r.source)}</Badge>
            </td>
            <td className={`${TD} max-w-[260px]`}>
              <span className="block truncate text-v2-text-2" title={r.note}>
                {r.note}
              </span>
            </td>
            <td className={`${TD} max-w-[180px]`}>{r.by === "—" ? <span className="text-v2-text-3">—</span> : <PersonCell name={r.by} kind="staff" />}</td>
            <td className={`${TD} whitespace-nowrap text-right`}>
              <Amount n={r.delta} tone="auto" />
            </td>
            <td className={`${TD} whitespace-nowrap pr-4 text-right tabular-nums ${r.running < 0 ? "text-v2-danger" : "text-v2-text"}`}>{fmtNum(r.running)}</td>
          </tr>
        ))}
      </DetailTable>
    </div>
  );
}

/* ── To'lanmagan to'lovlar ───────────────────────────────────────────────── */
export function UnpaidTabV2({ rows, rosterEmpty }: { rows: UnpaidRow[]; rosterEmpty: boolean }) {
  const { t } = useT();
  if (rows.length === 0) {
    return (
      <EmptyBox
        title={t("Ma'lumotlar topilmadi")}
        icon={ClipboardList}
        hint={
          rosterEmpty
            ? t("Bu xodimga guruh biriktirilmagan. Guruhga o'qituvchi belgilangach, uning o'quvchilari qarzi shu yerda ko'rinadi.")
            : t("Bu xodimning o'quvchilarida to'lanmagan summa yo'q.")
        }
      />
    );
  }
  const total = rows.reduce((s, r) => s + (Number(r.totalUnpaid) || 0), 0);
  return (
    <div className="flex flex-col gap-3">
      <DetailHead
        caption={
          <>
            {t("O'qituvchining guruhlaridagi o'quvchilar qarzi. Jami:")} <b className="font-semibold tabular-nums text-v2-danger">{fmtNum(total)}</b> {t("so'm")}
          </>
        }
        count={rows.length}
      />
      <DetailTable
        minWidth={640}
        head={[{ label: "№" }, { label: t("O'quvchi") }, { label: t("Guruh") }, { label: t("To'lanmagan darslar"), right: true }, { label: t("Summa, so'm"), right: true }]}
      >
        {rows.map((r, i) => (
          <tr key={r.id} className={ROW}>
            <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{i + 1}</td>
            <td className={`${TD} max-w-[240px]`}>
              <PersonCell name={r.studentName} strong />
            </td>
            <td className={`${TD} max-w-[260px]`}>
              <span className="block truncate text-v2-text-2">{r.groups || "—"}</span>
            </td>
            <td className={`${TD} text-right tabular-nums text-v2-text-2`}>{r.unpaidLessons}</td>
            <td className={`${TD} whitespace-nowrap pr-4 text-right`}>
              <Amount n={r.totalUnpaid} tone="danger" />
            </td>
          </tr>
        ))}
      </DetailTable>
    </div>
  );
}

/* ── To'lanmagan tarixi ──────────────────────────────────────────────────── */
export function UnpaidHistoryTabV2({ entries }: { entries: TransactionEntry[] }) {
  const { t } = useT();
  if (entries.length === 0) {
    return <EmptyBox title={t("Ma'lumotlar topilmadi")} hint={t("Bu xodimda bekor qilingan yoki kutilayotgan to'lov yozuvi yo'q.")} icon={ClipboardList} />;
  }
  return (
    <div className="flex flex-col gap-3">
      <DetailHead caption={t("Shu xodim qabul qilgan, lekin oxiriga yetmagan to'lovlar — bekor qilingan yoki kutilayotgan.")} count={entries.length} />
      <DetailTable
        minWidth={900}
        head={[{ label: "№" }, { label: t("Sana") }, { label: t("O'quvchi") }, { label: t("Tranzaksiya nomi") }, { label: t("Holati") }, { label: t("Izoh") }, { label: t("Summa, so'm"), right: true }]}
      >
        {entries.map((e, i) => (
          <tr key={e.id} className={ROW}>
            <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{i + 1}</td>
            <td className={`${TD} whitespace-nowrap tabular-nums text-v2-text-2`}>
              <EntryDate date={e.date} time={e.time} />
            </td>
            <td className={`${TD} max-w-[220px]`}>
              <PersonCell name={e.studentName} strong />
            </td>
            <td className={`${TD} max-w-[200px]`}>
              <span className="block truncate text-v2-text">{e.txName || "—"}</span>
              {e.paymentType && <span className="block truncate text-v2-caption text-v2-text-3">{t(e.paymentType)}</span>}
            </td>
            <td className={TD}>
              <TxStatusBadge status={e.status} />
            </td>
            <td className={`${TD} max-w-[240px]`}>
              <span className="block truncate text-v2-text-2" title={e.note || undefined}>
                {e.note || "—"}
              </span>
            </td>
            <td className={`${TD} whitespace-nowrap pr-4 text-right`}>
              <Amount n={e.amount} />
            </td>
          </tr>
        ))}
      </DetailTable>
    </div>
  );
}

/* ── Ish soati ───────────────────────────────────────────────────────────── */
function workedMinutes(r: TurnstileIoRecord): number | null {
  if (!r.enterTime || !r.exitTime) return null;
  const toMin = (s: string) => {
    const [h, m] = s.split(":").map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : null;
  };
  const a = toMin(r.enterTime);
  const b = toMin(r.exitTime);
  if (a === null || b === null || b < a) return null;
  return b - a;
}

const IO_TONE: Record<string, "success" | "warning" | "danger"> = { kelgan: "success", kechikkan: "warning", kelmagan: "danger" };

export function WorkHoursTabV2({ records }: { records: TurnstileIoRecord[] }) {
  const { t } = useT();
  const dur = (min: number | null) => (min === null ? "—" : t("{h} soat {m} daq", { h: Math.floor(min / 60), m: String(min % 60).padStart(2, "0") }));
  const totals = useMemo(() => {
    let mins = 0;
    const by: Record<string, number> = { kelgan: 0, kechikkan: 0, kelmagan: 0 };
    for (const r of records) {
      const m = workedMinutes(r);
      if (m !== null) mins += m;
      by[r.status] = (by[r.status] ?? 0) + 1;
    }
    return { mins, by };
  }, [records]);
  if (records.length === 0) {
    return <EmptyBox title={t("Ma'lumotlar topilmadi")} hint={t("Turniketda bu xodim nomiga yozuv topilmadi.")} icon={CalendarClock} />;
  }
  return (
    <div className="flex flex-col gap-3">
      <DetailHead
        caption={
          <>
            {t("Turniket kirish-chiqish yozuvlari. Jami ishlangan vaqt:")} <b className="font-semibold text-v2-text">{dur(totals.mins)}</b> · {t("Kelgan")} {totals.by.kelgan ?? 0} · {t("Kechikkan")}{" "}
            {totals.by.kechikkan ?? 0} · {t("Kelmagan")} {totals.by.kelmagan ?? 0}
          </>
        }
        count={records.length}
      />
      <DetailTable
        minWidth={820}
        head={[{ label: "№" }, { label: t("Sana") }, { label: t("Kirish vaqti") }, { label: t("Chiqish vaqti") }, { label: t("Ish soati") }, { label: t("Joylashuv") }, { label: t("Holati") }]}
      >
        {records.map((r, i) => (
          <tr key={r.id} className={ROW}>
            <td className={`${TD} pl-4 tabular-nums text-v2-text-3`}>{i + 1}</td>
            <td className={`${TD} whitespace-nowrap tabular-nums text-v2-text-2`}>
              <EntryDate date={r.date} />
            </td>
            <td className={`${TD} tabular-nums`}>{r.enterTime ?? <span className="text-v2-text-3">—</span>}</td>
            <td className={`${TD} tabular-nums`}>{r.exitTime ?? <span className="text-v2-text-3">—</span>}</td>
            <td className={`${TD} whitespace-nowrap tabular-nums text-v2-text-2`}>{dur(workedMinutes(r))}</td>
            <td className={`${TD} max-w-[260px]`}>
              <NazoratTurnstileLocationChip loc={r.location} person={r.personName} when={`${r.date} · ${r.enterTime ?? ""}`} />
            </td>
            <td className={`${TD} pr-4`}>
              <Badge tone={IO_TONE[r.status] ?? "neutral"}>{t(TURNSTILE_IO_STATUS_LABELS[r.status] ?? r.status)}</Badge>
            </td>
          </tr>
        ))}
      </DetailTable>
    </div>
  );
}

/* ── KPI ─────────────────────────────────────────────────────────────────── */
export function KpiTabV2({
  summary,
  avans,
  oylik,
  bonus,
  jarima,
  students,
}: {
  summary: { count: number; amount: number; students: number };
  avans: number;
  oylik: number;
  bonus: number;
  jarima: number;
  students: TeacherStudent[];
}) {
  const { t } = useT();
  const groups = new Set(students.map((s) => s.groupId)).size;
  const sum = (n: number) => `${fmtNum(n)} ${t("so'm")}`;
  const tiles: { label: string; value: string; tone?: "danger" | "success" }[] = [
    { label: t("Qabul qilingan to'lovlar"), value: fmtNum(summary.count) },
    { label: t("Qabul qilingan summa"), value: sum(summary.amount) },
    { label: t("To'lov qilgan o'quvchilar"), value: fmtNum(summary.students) },
    { label: t("Guruhlar / o'quvchilar"), value: `${groups} / ${students.length}` },
    { label: t("Bonus"), value: sum(bonus), tone: "success" },
    { label: t("Jarima"), value: sum(jarima), tone: "danger" },
    { label: t("Avans"), value: sum(avans) },
    { label: t("Oylik"), value: sum(oylik) },
  ];
  return (
    <div className="flex flex-col gap-3">
      <DetailHead caption={t("Butun davr bo'yicha, manbasi bor ko'rsatkichlar. Davomat va oklad bu yerda yo'q — ular uchun tizimda hisob yuritilmaydi.")} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((x) => (
          <div key={x.label} className="rounded-v2-lg border border-v2-border bg-v2-surface p-4">
            <div className="text-v2-small text-v2-text-2">{x.label}</div>
            <div className={`mt-1 text-[18px] font-semibold leading-6 tabular-nums ${x.tone === "danger" ? "text-v2-danger" : x.tone === "success" ? "text-v2-success" : "text-v2-text"}`}>{x.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── O'qituvchining hisoboti ─────────────────────────────────────────────── */
export function TeacherReportTabV2({ row }: { row: PerformanceRow | null }) {
  const { t } = useT();
  if (!row) {
    return (
      <EmptyBox
        title={t("Ma'lumotlar topilmadi")}
        hint={t("Bu xodimga biriktirilgan buyurtma topilmadi. Buyurtmada o'qituvchi/moderator ko'rsatilgach shu yerda hisobot chiqadi.")}
        icon={ClipboardList}
      />
    );
  }
  return (
    <div className="flex flex-col gap-3">
      <DetailHead caption={t("Buyurtmalar bo'yicha holat — davr boshi, o'zgarish va davr oxiri.")} />
      <DetailTable minWidth={520} head={[{ label: t("Holat") }, { label: t("Davr boshida"), right: true }, { label: t("O'zgarish"), right: true }, { label: t("Davr oxirida"), right: true }]}>
        {STATE_KEYS.map((k) => (
          <tr key={k} className={ROW}>
            <td className={`${TD} pl-4 text-v2-text`}>{t(STATE_LABELS[k])}</td>
            <td className={`${TD} text-right tabular-nums text-v2-text-2`}>{row.start[k]}</td>
            <td className={`${TD} text-right tabular-nums text-v2-text-2`}>{row.change[k]}</td>
            <td className={`${TD} pr-4 text-right font-semibold tabular-nums text-v2-text`}>{row.end[k]}</td>
          </tr>
        ))}
      </DetailTable>
    </div>
  );
}

/* ── Eslatma ─────────────────────────────────────────────────────────────── */
export function NotesTabV2({
  notes,
  onAdd,
  onDelete,
}: {
  notes: EmployeeNote[];
  /** true — saqlandi (maydon tozalanadi); false — xato (matn qoladi). */
  onAdd: (text: string) => Promise<boolean>;
  onDelete: (id: number) => Promise<void>;
}) {
  const { t } = useT();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [del, setDel] = useState<EmployeeNote | null>(null);
  const submit = async () => {
    const v = text.trim();
    if (!v || busy) return;
    setBusy(true);
    // Matn faqat saqlangandan KEYIN tozalanadi — tarmoq uzilsa yozilgani yo'qolmasin.
    if (await onAdd(v)) setText("");
    setBusy(false);
  };
  return (
    <div className="flex flex-col gap-3">
      <DetailHead caption={t("Xodim haqida ichki eslatmalar — xodimlar botidagi «Profilim»da ko'rinmaydi.")} count={notes.length} />
      {notes.length === 0 ? (
        <EmptyBox title={t("Hali eslatma yozilmagan.")} icon={NotebookPen} />
      ) : (
        <ul className="flex max-h-[420px] flex-col gap-2 overflow-y-auto pr-1">
          {notes.map((n) => (
            <li key={n.id} className="group rounded-v2-lg border border-v2-border bg-v2-surface-2 px-3.5 py-3">
              <div className="flex items-start justify-between gap-3">
                <p className="min-w-0 whitespace-pre-wrap break-words text-v2-body text-v2-text">{n.text}</p>
                <button
                  type="button"
                  onClick={() => setDel(n)}
                  title={t("O'chirish")}
                  aria-label={t("Eslatmani o'chirish")}
                  className="inline-flex size-7 shrink-0 items-center justify-center rounded-v2-md text-v2-text-3 hover:bg-v2-surface hover:text-v2-danger focus-visible:outline-none focus-visible:shadow-v2-focus"
                >
                  <Trash2 className="size-3.5" strokeWidth={1.75} aria-hidden />
                </button>
              </div>
              <div className="mt-1.5 text-v2-caption text-v2-text-3">
                {n.author} · {n.createdAt}
              </div>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-col gap-2 border-t border-v2-border pt-3 sm:flex-row sm:items-end">
        <label className="min-w-0 flex-1">
          <span className="sr-only">{t("Yangi eslatma")}</span>
          <textarea
            value={text}
            maxLength={EMPLOYEE_NOTE_MAX}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) submit();
            }}
            rows={2}
            placeholder={t("Eslatma qoldirish… (Ctrl+Enter — yuborish)")}
            className="block w-full resize-y rounded-v2-md border border-v2-border-strong bg-v2-surface px-3 py-2 text-v2-body text-v2-text placeholder:text-v2-text-3 focus-visible:outline-none focus-visible:shadow-v2-focus"
          />
        </label>
        <button type="button" onClick={submit} disabled={busy || !text.trim()} className={primaryBtn}>
          {busy ? t("Saqlanmoqda…") : t("Saqlash")}
        </button>
      </div>
      {del && (
        <V2Confirm
          title={t("Eslatma o'chirilsinmi?")}
          body={<span className="line-clamp-3 whitespace-pre-wrap break-words">{del.text}</span>}
          confirmLabel={t("O'chirish")}
          onCancel={() => setDel(null)}
          onConfirm={async () => {
            const id = del.id;
            setDel(null);
            await onDelete(id);
          }}
        />
      )}
    </div>
  );
}
