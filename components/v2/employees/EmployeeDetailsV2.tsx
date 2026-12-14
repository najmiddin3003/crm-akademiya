"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import type { UnpaidRow } from "@/components/employees/EmployeeProfileTabs";
import { useTransactionTypes } from "@/hooks/useTransactionTypes";
import type { Bonus } from "@/lib/bonuses";
import type { EmployeeNote } from "@/lib/employeeNotes";
import type { Order } from "@/lib/ordersData";
import type { Penalty } from "@/lib/penalties";
import { buildPerformanceRows } from "@/lib/performanceReport";
import type { EmployeePayroll } from "@/lib/salary";
import type { SalaryLedgerRow } from "@/lib/salaryLedger";
import type { TeacherStudent } from "@/lib/teacherRoster";
import type { TransactionEntry } from "@/lib/transactionEntries";
import type { TurnstileIoRecord } from "@/lib/turnstileIo";
import { DetailSkeleton, EmptyBox, siteGetJson, type ProfileGetJson } from "./employeeDetailKit";
import EmployeeTxTableV2 from "./EmployeeTxTableV2";
import {
  BalanceTabV2,
  KpiTabV2,
  NotesTabV2,
  PayoutTabV2,
  TeacherReportTabV2,
  UnpaidHistoryTabV2,
  UnpaidTabV2,
  WorkHoursTabV2,
  mineSum,
  payoutTotal,
} from "./EmployeeHistoryTabsV2";

// YANGI VERSIYA — XODIM PROFILI → «BATAFSIL» (92–94-qismlar, 13.12.2026, rasmsiz — o'quvchi profili
// tablari qolipida). Ilgari bu kartada eski profilga (`?classic=1&tab=…`) 9 ta havola turardi; endi
// eski profilning HAQIQIY ma'lumotli 11 tabi shu yerda:
//   Tranzaksiyalar tarixi · O'quvchilar to'lovlari · Avans tarixi · Oylik tarixi · Balans tarixi ·
//   To'lanmagan to'lovlar · To'lanmagan tarixi · Ish soati · KPI · O'qituvchining hisoboti · Eslatma.
// Eski profilda manbasi yo'q 5 tab (Reyting, Qo'ng'iroqlar, Harakatlar tarixi, …audit, Ish soati
// tarixi) faqat «ma'lumot yig'ilmaydi» deb turardi — ular yo'q (SAVOLLAR 831).
//
// Tab `?tab=` da (eski havolalar `?tab=transactions` … shu id'lar bilan ishlaydi; replaceState).
// «Tablarni sozlash» da admin yashirgan tablar (`settings` «management.employee-profile-tabs»)
// bu yerda ham ko'rinmaydi. Sozlash endi yangi profilda ham bor (106-qism, 13.12.2026,
// ./EmployeeTabsConfigDialogV2.tsx): yashirilganlar to'plamini profil (EmployeeProfileV2) ushlaydi
// va `hidden` prop'i bilan beradi — saqlangach tablar darhol yangilanadi.
//
// TELEGRAM «PROFILIM» (107-qism): `readOnly` + `getJson` berilsa — hamma so'rov shu funksiya orqali
// (/api/xodim/data), «Eslatma» tabi (yozish ham, o'qish ham) yo'q, tranzaksiya turlari katalogi so'ralmaydi.
// Berilmasa — hozirgidek oddiy fetch.
//
// MA'LUMOT: eski profil 15 so'rovni birdaniga yuborardi; bu yerda har tab faqat O'Z manbasini, birinchi
// ochilganda so'raydi (keyin xotirada). Manzillar va ajratish eski profil bilan bir xil. Pul ko'rsatadigan
// tab (Balans, KPI …) manbalaridan BIRORTASI kelmasa — chala raqam emas, xato va «Qayta urinish».
// Profilda oylik/xodim o'zgarsa (finVersion) karta qayta o'rnatiladi (`key`) — xotira tozalanadi.

const TABS = [
  { id: "transactions", label: "Tranzaksiyalar tarixi" },
  { id: "student-payments", label: "O'quvchilar to'lovlari" },
  { id: "advances", label: "Avans tarixi" },
  { id: "salary-log", label: "Oylik tarixi" },
  { id: "balance", label: "Balans tarixi" },
  { id: "unpaid-payments", label: "To'lanmagan to'lovlar" },
  { id: "unpaid-history", label: "To'lanmagan tarixi" },
  { id: "work-hours", label: "Ish soati" },
  { id: "kpi", label: "KPI" },
  { id: "teacher-report", label: "O'qituvchining hisoboti" },
  { id: "notes", label: "Eslatma" },
] as const;
type TabId = (typeof TABS)[number]["id"];
/** «Tablarni sozlash» oynasi shu ro'yxatni ko'rsatadi. */
export const EMPLOYEE_DETAIL_TABS: readonly { id: string; label: string }[] = TABS;
/** Ko'rish rejimida (Telegram) berilmaydigan tablar — eski profildagi READONLY_HIDDEN_TABS ning yangi profilda bori. */
const READONLY_HIDDEN: readonly string[] = ["notes"];
/** Mini App'da tranzaksiya turlari katalogi yuklanmaydi — filtr yozuvlardagi nomlardan. */
const NO_TX_TYPES: string[] = [];
const isTab = (v: string | null): v is TabId => TABS.some((x) => x.id === v);

type Res = "own" | "cash" | "roster" | "bonuses" | "penalties" | "unpaid" | "unfinished" | "turnstile" | "orders" | "notes" | "summary" | "ledger" | "facets" | "payOptions";

/** Tab ochilganda kerak manbalar. Tranzaksiya jadvallarining o'z sahifasi — jadvalning o'zida. */
const TAB_RES: Record<TabId, Res[]> = {
  transactions: ["roster", "ledger", "facets", "payOptions", "own"],
  "student-payments": ["roster", "ledger", "facets", "payOptions"],
  advances: ["own", "cash"],
  "salary-log": ["own", "cash"],
  balance: ["own", "bonuses", "penalties"],
  "unpaid-payments": ["unpaid", "roster"],
  "unpaid-history": ["unfinished"],
  "work-hours": ["turnstile"],
  kpi: ["summary", "own", "bonuses", "penalties", "roster"],
  "teacher-report": ["orders"],
  notes: ["notes"],
};
/** Tranzaksiya jadvallarida bu manbalar faqat yordamchi (tanlovlar, daftar ustunlari) — kelmasa ham jadval ochiladi. */
const SOFT_TABS: TabId[] = ["transactions", "student-payments"];

interface ResData {
  own: TransactionEntry[];
  cash: Record<number, string>;
  roster: TeacherStudent[];
  bonuses: Bonus[];
  penalties: Penalty[];
  unpaid: UnpaidRow[];
  unfinished: TransactionEntry[];
  turnstile: TurnstileIoRecord[];
  orders: Order[];
  notes: EmployeeNote[];
  summary: { count: number; amount: number; students: number };
  ledger: Map<number, SalaryLedgerRow>;
  facets: { txNames: string[]; studentNames: string[] };
  payOptions: string[];
}
type Store = { [K in Res]?: ResData[K] | "error" };

function resUrl(r: Res, id: number, q: string, payKey: string): string {
  switch (r) {
    case "own":
      return `/api/transaction-entries?studentName=${q}&txType=payOut`;
    case "cash":
      return "/api/cashboxes?names=1";
    case "roster":
      return `/api/hr-employees/${id}/students`;
    case "bonuses":
      return "/api/bonuses";
    case "penalties":
      return "/api/penalties";
    case "unpaid":
      return "/api/student-reports?kind=unpaid";
    case "unfinished":
      return `/api/transaction-entries?${payKey}=${q}&txType=payIn&status=cancelled,waiting&slim=1`;
    case "turnstile":
      return "/api/turnstile-io";
    case "orders":
      return "/api/orders";
    case "notes":
      return `/api/hr-employees/${id}/notes`;
    case "summary":
      return `/api/transaction-entries/moderator-summary?${payKey}=${q}`;
    case "ledger":
      return `/api/hr-employees/${id}/salary-ledger`;
    case "facets":
      return `/api/transaction-entries/facets?person=${q}`;
    case "payOptions":
      return `/api/transaction-entries/students?${payKey}=${q}&txType=payIn`;
  }
}

/** Javobni manba turiga aylantiradi (eski profildagi tekshiruvlar bilan bir xil); yaramasa — undefined. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function parseRes(r: Res, d: any, lcName: string): ResData[Res] | undefined {
  if (!d) return undefined;
  switch (r) {
    case "own":
    case "unfinished":
      return d.ok ? (d.entries as TransactionEntry[]) : undefined;
    case "cash":
      return Array.isArray(d.cashboxes) ? Object.fromEntries((d.cashboxes as { id: number; name: string }[]).map((c) => [c.id, c.name])) : undefined;
    case "roster":
      return d.ok ? (d.students as TeacherStudent[]) : undefined;
    case "bonuses":
      return Array.isArray(d.bonuses) ? (d.bonuses as Bonus[]) : undefined;
    case "penalties":
      return Array.isArray(d.penalties) ? (d.penalties as Penalty[]) : undefined;
    case "unpaid":
      return Array.isArray(d.rows) ? (d.rows as UnpaidRow[]) : undefined;
    case "turnstile":
      // Turniket yozuvlari faqat shu xodimniki (ism bo'yicha, `personType` "employee"), yangisi tepada.
      return Array.isArray(d.records)
        ? (d.records as TurnstileIoRecord[])
            .filter((x) => x.personType === "employee" && (x.personName || "").trim().toLowerCase() === lcName)
            .sort((a, b) => b.date.localeCompare(a.date))
        : undefined;
    case "orders":
      return Array.isArray(d.orders) ? (d.orders as Order[]) : undefined;
    case "notes":
      return Array.isArray(d.notes) ? (d.notes as EmployeeNote[]) : undefined;
    case "summary":
      return d.ok ? { count: Number(d.count) || 0, amount: Number(d.amount) || 0, students: Number(d.students) || 0 } : undefined;
    case "ledger":
      return d.ok && Array.isArray(d.ledger?.rows) ? new Map((d.ledger.rows as SalaryLedgerRow[]).map((x) => [x.id, x])) : undefined;
    case "facets":
      return d.ok ? { txNames: (d.txNames as string[]) ?? [], studentNames: (d.studentNames as string[]) ?? [] } : undefined;
    case "payOptions":
      return d.ok ? (d.students as string[]) : undefined;
  }
}

interface DetailsProps {
  employeeId: number;
  name: string;
  turi: string | undefined;
  /** Oylik qatori (profil allaqachon yuklagan) — «Qoldiq» izohi uchun. */
  payRow: EmployeePayroll | null;
  /** Admin yashirgan tab id'lari (profil yuklaydi va «Tablarni sozlash» dan yangilaydi). */
  hidden: ReadonlySet<string>;
  /** Faqat ko'rish (Telegram «Profilim»): yozuvchi amallar va «Eslatma» tabi yo'q. */
  readOnly?: boolean;
  /** So'rov funksiyasi; berilmasa — oddiy fetch. BARQAROR bo'lishi shart. */
  getJson?: ProfileGetJson;
}

export default function EmployeeDetailsV2(props: DetailsProps) {
  return props.readOnly ? <DetailsBody {...props} txTypeNames={NO_TX_TYPES} /> : <SiteDetails {...props} />;
}

/** Saytda tranzaksiya turlari katalogi bor; Mini App'da yo'q (u manzil ruxsat ro'yxatida emas). */
function SiteDetails(props: DetailsProps) {
  const { names } = useTransactionTypes();
  return <DetailsBody {...props} txTypeNames={names} />;
}

function DetailsBody({
  employeeId,
  name: rawName,
  turi,
  payRow,
  hidden,
  readOnly = false,
  getJson = siteGetJson,
  txTypeNames,
}: DetailsProps & { txTypeNames: string[] }) {
  const { t } = useT();
  const { showError, showSuccess } = useToast();
  const sp = useSearchParams();
  const name = rawName.trim();
  const lcName = name.toLowerCase();
  // «O'quvchilar to'lovlari» manbasi: o'qituvchida — o'quvchilari qilgan to'lovlar, boshqalarda — o'zi qabul qilganlari.
  const payKey = turi === "teacher" ? "teacherName" : "moderator";

  const [tab, setTab] = useState<TabId>(() => {
    const v = sp.get("tab");
    return isTab(v) ? v : "transactions";
  });
  const [store, setStore] = useState<Store>({});
  const inflight = useRef(new Set<Res>());

  const shown = useMemo(() => {
    const open = readOnly ? TABS.filter((x) => !READONLY_HIDDEN.includes(x.id)) : TABS;
    const list = open.filter((x) => !hidden.has(x.id));
    return list.length > 0 ? list : [...open];
  }, [hidden, readOnly]);
  const active: TabId = shown.some((x) => x.id === tab) ? tab : shown[0].id;

  // Ochilgan tabning manbalari — hali so'ralmagan/kelmaganlari.
  useEffect(() => {
    const q = encodeURIComponent(name);
    for (const r of TAB_RES[active]) {
      if (store[r] !== undefined || inflight.current.has(r)) continue;
      inflight.current.add(r);
      getJson(resUrl(r, employeeId, q, payKey)).then((d) => {
        inflight.current.delete(r);
        const v = parseRes(r, d, lcName);
        setStore((s) => ({ ...s, [r]: v === undefined ? "error" : v }));
      });
    }
  }, [active, store, name, lcName, employeeId, payKey, getJson]);

  const goTab = useCallback((next: TabId) => {
    setTab(next);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", next);
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
  }, []);

  const need = TAB_RES[active];
  const failed = need.filter((r) => store[r] === "error");
  const pending = need.some((r) => store[r] === undefined);
  const retry = () =>
    setStore((s) => {
      const next = { ...s };
      for (const r of failed) delete next[r];
      return next;
    });
  const get = <K extends Res>(r: K): ResData[K] | null => {
    const v = store[r];
    return v === undefined || v === "error" ? null : (v as ResData[K]);
  };

  async function addNote(text: string): Promise<boolean> {
    try {
      const res = await fetch(`/api/hr-employees/${employeeId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Eslatma saqlanmadi"));
        return false;
      }
      setStore((s) => ({ ...s, notes: [...(Array.isArray(s.notes) ? s.notes : []), data.note as EmployeeNote] }));
      showSuccess(t("Eslatma saqlandi"));
      return true;
    } catch {
      showError(t("Tarmoq xatosi — eslatma saqlanmadi"));
      return false;
    }
  }

  async function deleteNote(noteId: number) {
    try {
      const res = await fetch(`/api/hr-employees/${employeeId}/notes?noteId=${noteId}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "O'chirilmadi"));
        return;
      }
      setStore((s) => ({ ...s, notes: (Array.isArray(s.notes) ? s.notes : []).filter((n) => n.id !== noteId) }));
      showSuccess(t("Eslatma o'chirildi"));
    } catch {
      showError(t("Tarmoq xatosi — o'chirilmadi"));
    }
  }

  const cashboxName = (cid: number) => get("cash")?.[cid] ?? (cid ? `${t("Kassa")} ${cid}` : "—");
  const notesCount = get("notes")?.length;

  let panel: React.ReactNode;
  if (SOFT_TABS.includes(active)) {
    panel = pending ? (
      <DetailSkeleton />
    ) : (
      <EmployeeTxTableV2
        key={active}
        mode={active === "student-payments" ? "pay" : "all"}
        name={name}
        payKey={payKey}
        roster={get("roster") ?? []}
        ledger={get("ledger")}
        facets={get("facets")}
        payOptions={get("payOptions") ?? []}
        own={get("own") ?? []}
        txTypeNames={txTypeNames}
        payRow={payRow}
        getJson={getJson}
      />
    );
  } else if (failed.length > 0) {
    panel = <EmptyBox title={t("Ma'lumotni yuklab bo'lmadi")} hint={t("Internet aloqasini tekshirib, qayta urinib ko'ring.")} onRetry={retry} />;
  } else if (pending) {
    panel = <DetailSkeleton />;
  } else {
    const own = get("own") ?? [];
    switch (active) {
      case "advances":
        panel = (
          <PayoutTabV2
            entries={own.filter((e) => /avans/i.test(e.txName || ""))}
            cashboxName={cashboxName}
            caption={t("Xodimga to'langan avanslar (Kassa → Chiqim orqali yozilgan).")}
          />
        );
        break;
      case "salary-log":
        panel = (
          <PayoutTabV2
            entries={own.filter((e) => /oylik/i.test(e.txName || ""))}
            cashboxName={cashboxName}
            caption={t("Xodimga to'langan oyliklar (Kassa → Chiqim orqali yozilgan).")}
          />
        );
        break;
      case "balance":
        panel = <BalanceTabV2 name={name} bonuses={get("bonuses") ?? []} penalties={get("penalties") ?? []} own={own} />;
        break;
      case "unpaid-payments": {
        const roster = get("roster") ?? [];
        const names = new Set(roster.map((s) => s.name.trim().toLowerCase()));
        panel = <UnpaidTabV2 rows={(get("unpaid") ?? []).filter((r) => names.has((r.studentName || "").trim().toLowerCase()))} rosterEmpty={roster.length === 0} />;
        break;
      }
      case "unpaid-history":
        panel = <UnpaidHistoryTabV2 entries={get("unfinished") ?? []} />;
        break;
      case "work-hours":
        panel = <WorkHoursTabV2 records={get("turnstile") ?? []} />;
        break;
      case "kpi":
        panel = (
          <KpiTabV2
            summary={get("summary") ?? { count: 0, amount: 0, students: 0 }}
            avans={payoutTotal(own.filter((e) => /avans/i.test(e.txName || "")))}
            oylik={payoutTotal(own.filter((e) => /oylik/i.test(e.txName || "")))}
            bonus={mineSum(get("bonuses") ?? [], name)}
            jarima={mineSum(get("penalties") ?? [], name)}
            students={get("roster") ?? []}
          />
        );
        break;
      case "teacher-report": {
        // O'qituvchida — `teacher`, boshqalarda — `moderator` maydoni (eski profil bilan bir xil).
        const row =
          buildPerformanceRows(get("orders") ?? [], (o) => String((turi === "teacher" ? o.teacher : o.moderator) ?? ""), { start: null, end: null }).find((r) => r.name === rawName) ??
          null;
        panel = <TeacherReportTabV2 row={row} />;
        break;
      }
      case "notes":
        panel = <NotesTabV2 notes={get("notes") ?? []} onAdd={addNote} onDelete={deleteNote} />;
        break;
    }
  }

  return (
    <section className="min-w-0 rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm" aria-label={t("Batafsil")}>
      <div className="flex items-baseline justify-between gap-2 px-5 pt-4">
        <h2 className="text-v2-section text-v2-text">{t("Batafsil")}</h2>
      </div>
      <div role="tablist" aria-label={t("Batafsil")} className="mt-2 flex gap-1 overflow-x-auto overflow-y-hidden px-3 shadow-[inset_0_-1px_0_var(--v2-border)]">
        {shown.map((x) => {
          const on = active === x.id;
          return (
            <button
              key={x.id}
              type="button"
              role="tab"
              id={`emp-tab-${x.id}`}
              aria-selected={on}
              aria-controls="emp-tab-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => goTab(x.id)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                e.preventDefault();
                const at = shown.findIndex((y) => y.id === active);
                const next = shown[(at + (e.key === "ArrowRight" ? 1 : shown.length - 1)) % shown.length];
                goTab(next.id);
                requestAnimationFrame(() => document.getElementById(`emp-tab-${next.id}`)?.focus());
              }}
              className={`relative inline-flex h-10 shrink-0 items-center gap-1.5 px-2.5 text-v2-small transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
                on ? "font-semibold text-v2-text" : "text-v2-text-2 hover:text-v2-text"
              }`}
            >
              {t(x.label)}
              {x.id === "notes" && notesCount ? <span className="rounded-v2-full bg-v2-surface-2 px-1.5 py-px text-v2-caption font-medium tabular-nums text-v2-text-2">{notesCount}</span> : null}
              {on && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-t-full bg-v2-brand" aria-hidden />}
            </button>
          );
        })}
      </div>
      <div role="tabpanel" id="emp-tab-panel" aria-labelledby={`emp-tab-${active}`} className="p-4 sm:p-5">
        {panel}
      </div>
    </section>
  );
}
