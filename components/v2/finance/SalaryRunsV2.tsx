"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, CreditCard, ReceiptText, Trash2, Wallet } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { useBranch } from "@/components/shared/BranchContext";
import { useToast } from "@/components/ui/Toast";
import SalaryReceiptDialogV2 from "@/components/v2/finance/SalaryReceiptDialogV2";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { useShell } from "@/components/v2/shell/ShellContext";
import {
  Badge,
  EmptyRow,
  NoticeBar,
  PageHead,
  PageShell,
  SearchBox,
  SimplePager,
  SummaryLine,
  TH,
  TableCard,
  fmtNum,
  matchQuery,
} from "@/components/v2/students/lists/listKit";
import V2Select from "@/components/v2/ui/V2Select";
import { secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import { ROW_TINT } from "@/components/v2/ui/table";
import { branchBuildingLabel } from "@/lib/branchPools";
import { invalidateTransactions } from "@/lib/cacheKeys";
import { isPathAllowed } from "@/lib/permissions";
import type { SalaryRun, SalaryRunItem } from "@/lib/salary";

// YANGI VERSIYA — MOLIYA → OYLIK CHIQARISH → CHIQARISHLAR TARIXI (/finance-payroll/history,
// 62-qism, rasmsiz — v2 ro'yxat qolipi). Eski versiya — components/finance/SalaryRunsPage.tsx
// (o'zgarmadi). Ma'lumot va o'chirish so'rovi ESKISIDAGIDEK: GET /api/salary-runs,
// DELETE /api/salary-runs/:id (chiqarilgan pulni kassaga qaytaradi).
//
// • Har qator — bitta «oylik chiqarish»: qaysi oy uchun, qaysi filialda, nechta xodim, summalar.
//   Davomat / Davomatdan foiz / Akladi ustunlari faqat birorta qatorda 0 dan farqli bo'lsa
//   chiqadi — tizimda ularning manbasi yo'q (api/salary-runs/route.ts), yangi yozuvlarda doim 0.
// • Qator bosilsa — o'ngdan panel: kassa va to'lov turlari, izoh, summalar, xodimlar kesimi
//   (ism — profilga, chek — eski chek oynasi, chop etish bilan).
// • O'chirish — tasdiq oynasi; chiqarilgan pul kassaga qaytishi oldindan aytiladi.

type Row = SalaryRun;

const NUM = "px-2 py-3 text-right tabular-nums whitespace-nowrap";

/** "26.07.2026 | 16:10" → { date: "26.07.2026", time: "16:10" }. */
function splitCreated(createdAt: string): { date: string; time: string } {
  const [date = "", time = ""] = (createdAt || "").split("|").map((s) => s.trim());
  return { date, time };
}

/** Chiqarishdagi xodim qarzdorligi (musbat). Eski yozuvlarda — items[] dagi manfiy qoldiqlardan. */
function debtOf(r: Row): number {
  if (typeof r.qarzdorlik === "number") return r.qarzdorlik;
  return (r.items ?? []).reduce((s, it) => s + Math.max(-(Number(it.amount) || 0), 0), 0);
}

/** Kassadan haqiqatan chiqarilgan summa (maydon qo'shilishidan oldingi yozuvlarda — 0). */
function paidOf(r: Row): number {
  if (typeof r.tolangan === "number") return r.tolangan;
  return (r.items ?? []).reduce((s, it) => s + (Number(it.paid) || 0), 0);
}

/**
 * Hisob davri: chiqarish O'SHA OYNING ichida qilingan bo'lsa — 1-dan chiqarilgan kungacha
 * (oklad pro-rata), oy tugagandan keyin qilingan bo'lsa — to'liq oy (lib/salary.ts →
 * payrollPeriodOf bilan bir xil qoida). Eski sahifa ikkinchi holatda ham chiqarilgan
 * kunni olardi («5-noyabrda» yopilgan oktabr → «1 — 5-oktabr»).
 */
function periodOf(r: Row): { day: number; daysIn: number } | null {
  if (!r.month) return null;
  const [y, m] = r.month.split("-").map(Number);
  if (!y || !m) return null;
  const daysIn = new Date(y, m, 0).getDate();
  const [dd, mm, yyyy] = splitCreated(r.createdAt).date.split(".").map(Number);
  const sameMonth = yyyy === y && mm === m;
  return { day: sameMonth && dd ? Math.min(dd, daysIn) : daysIn, daysIn };
}

export default function SalaryRunsV2() {
  const { t, months } = useT();
  const { showSuccess, showError } = useToast();
  const { permissions } = useShell();
  const branch = useBranch();

  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [month, setMonth] = useState(""); // "" — barcha oylar
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [openId, setOpenId] = useState<number | null>(null);
  const [confirmDel, setConfirmDel] = useState<Row | null>(null);
  const deleting = useRef(false);
  const [receipt, setReceipt] = useState<{ run: Row; item: SalaryRunItem } | null>(null);
  // Eski yozuvlarda xodim ismi yo'q (faqat employeeId) — filialga kesilmagan tor ro'yxatdan.
  const [empNames, setEmpNames] = useState<Map<number, string>>(new Map());

  useEffect(() => {
    let alive = true;
    fetch("/api/salary-runs")
      .then((r) => r.json())
      .then((d: { ok?: boolean; runs?: Row[] }) => {
        if (!alive) return;
        if (d?.ok && Array.isArray(d.runs)) setRows(d.runs);
        else setFailed(true);
      })
      .catch(() => alive && setFailed(true))
      .finally(() => alive && setLoading(false));
    fetch("/api/hr-employees/ref")
      .then((r) => r.json())
      .then((d: { ok?: boolean; employees?: { id: number; name: string }[] }) => {
        if (alive && d?.ok && Array.isArray(d.employees)) setEmpNames(new Map(d.employees.map((e) => [e.id, e.name])));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const monthLabel = (key: string | undefined) => {
    if (!key) return "";
    const [y, m] = key.split("-").map(Number);
    return `${months[(m - 1) % 12] ?? ""} ${y}`;
  };
/** «1–12-dekabr»; `full` — «1–12-dekabr (12/31 kun)» (panelda). */
  const periodText = (r: Row, full = false) => {
    const p = periodOf(r);
    if (!p || !r.month) return "";
    const name = (months[Number(r.month.slice(5, 7)) - 1] ?? "").toLowerCase();
    return full
      ? t("1–{day}-{month} ({day}/{days} kun)", { day: p.day, month: name, days: p.daysIn })
      : t("1–{day}-{month}", { day: p.day, month: name });
  };
  const branchLabel = (id: number | undefined) => {
    if (id === undefined) return "";
    const b = branch.branches.find((x) => x.id === id);
    return b ? branchBuildingLabel(b, (n) => t("{n}-bino", { n })) : t("Filial #{id}", { id });
  };
  const nameOf = (it: SalaryRunItem) => it.name || empNames.get(it.employeeId) || t("Xodim #{employeeId}", { employeeId: it.employeeId });
  const money = (n: number) => `${fmtNum(n)} ${t("so'm")}`;

  const monthOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) if (r.month) set.add(r.month);
    return [...set].sort().reverse();
  }, [rows]);

  const filtered = useMemo(
    () =>
      rows.filter((r) => {
        if (month && r.month !== month) return false;
        return matchQuery(
          query,
          `#${r.id}`,
          r.createdAt,
          r.month ? `${months[Number(r.month.slice(5, 7)) - 1] ?? ""} ${r.month.slice(0, 4)}` : "",
          r.cashboxName,
          r.note,
          ...(r.items ?? []).map((it) => it.name || empNames.get(it.employeeId) || ""),
        );
      }),
    [rows, month, query, months, empNames],
  );
  const totals = useMemo(
    () =>
      filtered.reduce(
        (s, r) => ({ oylik: s.oylik + r.oylik, paid: s.paid + paidOf(r), unpaid: s.unpaid + r.tolanmagan, debt: s.debt + debtOf(r) }),
        { oylik: 0, paid: 0, unpaid: 0, debt: 0 },
      ),
    [filtered],
  );

  // Manbasi yo'q ustunlar — faqat ma'lumot bo'lsa (eski import qilingan yozuvlar).
  const showDavomat = rows.some((r) => r.davomat > 0 || r.davomatFoizi > 0);
  const showAkladi = rows.some((r) => r.akladi > 0);
  const showBranch = rows.some((r) => r.branchId !== undefined) && branch.branches.length > 1;
  const cols = 11 + (showDavomat ? 2 : 0) + (showAkladi ? 1 : 0) + (showBranch ? 1 : 0);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pages);
  const slice = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const open = openId !== null ? (rows.find((r) => r.id === openId) ?? null) : null;

  async function deleteRun(run: Row) {
    if (deleting.current) return;
    deleting.current = true;
    try {
      const res = await fetch(`/api/salary-runs/${run.id}`, { method: "DELETE" });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; refunded?: number };
      invalidateTransactions(); // kassa yozuvlari bekor qilingan bo'lishi mumkin
      if (!data.ok) {
        showError(t(data.error || "O'chirilmadi"));
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== run.id));
      setConfirmDel(null);
      setOpenId(null);
      showSuccess(
        (data.refunded ?? 0) > 0
          ? t("Oylik chiqarish o'chirildi — {refunded} kassaga qaytarildi", { refunded: money(data.refunded ?? 0) })
          : "Oylik chiqarish o'chirildi",
      );
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      deleting.current = false;
    }
  }

  const zeroOr = (n: number, tone?: string) =>
    n > 0 ? <span className={tone ?? "text-v2-text"}>{fmtNum(n)}</span> : <span className="text-v2-text-3">0</span>;

  return (
    <PageShell>
      <PageHead
        title={t("Oylik chiqarishlar tarixi")}
        subtitle={loading ? t("Yuklanmoqda…") : t("{n} ta chiqarish", { n: filtered.length })}
        actions={
          <Link href="/finance-payroll" className={secondaryBtn}>
            <ArrowLeft className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
            {t("Oylik chiqarish")}
          </Link>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <SearchBox
          value={query}
          onChange={(v) => {
            setQuery(v);
            setPage(1);
          }}
          placeholder={t("ID, sana, kassa yoki xodim")}
          width={280}
        />
        <div className="w-full sm:w-[200px]">
          <V2Select
            label={t("Oy")}
            value={month}
            onChange={(v) => {
              setMonth(v);
              setPage(1);
            }}
            placeholder={t("Barcha oylar")}
            emptyLabel={t("Barcha oylar")}
            options={monthOptions.map((m) => ({ value: m, label: monthLabel(m) }))}
          />
        </div>
      </div>

      {!loading && filtered.length > 0 && (
        <SummaryLine
          items={[
            <span key="o">
              {t("Jami oylik")} <b className="font-semibold tabular-nums text-v2-text">{money(totals.oylik)}</b>
            </span>,
            <span key="p">
              {t("To'langan")} <b className="font-semibold tabular-nums text-v2-success">{money(totals.paid)}</b>
            </span>,
            <span key="u">
              {t("To'lanmagan")} <b className={`font-semibold tabular-nums ${totals.unpaid > 0 ? "text-v2-danger" : "text-v2-text"}`}>{money(totals.unpaid)}</b>
            </span>,
            totals.debt > 0 ? (
              <span key="d">
                {t("Xodim qarzdorligi")} <b className="font-semibold tabular-nums text-v2-warning">{money(totals.debt)}</b>
              </span>
            ) : null,
          ]}
        />
      )}

      <TableCard
        footer={
          filtered.length > 0 && (
            <SimplePager
              total={filtered.length}
              page={safePage}
              pageSize={pageSize}
              onPage={setPage}
              onPageSize={(n) => {
                setPageSize(n);
                setPage(1);
              }}
            />
          )
        }
      >
        <thead>
          <tr>
            <th className={`${TH} pl-4`}>{t("Sana")}</th>
            <th className={TH}>{t("Oy")}</th>
            {/* Filial — faqat keng ekranda (jadval 1366 px da sig'sin); panelda doim bor. */}
            {showBranch && <th className={`${TH} hidden 2xl:table-cell`}>{t("Filial")}</th>}
            <th className={`${TH} text-right`}>{t("Xodim")}</th>
            <th className={`${TH} text-right`}>{t("Oylik")}</th>
            {showDavomat && <th className={`${TH} text-right`}>{t("Davomat")}</th>}
            {showDavomat && <th className={`${TH} text-right`}>{t("Davomatdan foiz")}</th>}
            <th className={`${TH} text-right`}>{t("Bonus")}</th>
            <th className={`${TH} text-right`}>{t("Avans")}</th>
            <th className={`${TH} text-right`}>{t("Jarima")}</th>
            <th className={`${TH} text-right`}>{t("Soliq")}</th>
            {showAkladi && <th className={`${TH} text-right`}>{t("Akladi")}</th>}
            <th className={`${TH} text-right`}>{t("To'langan")}</th>
            <th className={`${TH} text-right`}>{t("To'lanmagan")}</th>
            <th className={`${TH} text-right`}>{t("Qarzdorlik")}</th>
            <th className={`${TH} pr-4 text-right`}>
              <span className="sr-only">{t("Amallar")}</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 6 }, (_, i) => (
              <tr key={`sk${i}`} className="border-b border-v2-border" aria-hidden>
                {Array.from({ length: cols }, (_, j) => (
                  <td key={j} className="px-2.5 py-3.5">
                    <div className={`h-3 rounded bg-v2-skeleton ${j === 1 ? "w-28" : "w-14"}`} />
                  </td>
                ))}
              </tr>
            ))
          ) : slice.length === 0 ? (
            <EmptyRow
              cols={cols}
              title={failed ? t("Ma'lumotni yuklab bo'lmadi") : rows.length === 0 ? t("Hali oylik chiqarilmagan") : t("Hech narsa topilmadi")}
              hint={
                failed
                  ? t("Sahifani yangilab ko'ring.")
                  : rows.length === 0
                    ? t("Oylik «Oylik chiqarish» sahifasida chiqariladi — har bir chiqarish shu yerda qoladi.")
                    : t("Qidiruv yoki oy filtrini o'zgartiring.")
              }
            />
          ) : (
            slice.map((r) => {
              const c = splitCreated(r.createdAt);
              const paid = paidOf(r);
              const debt = debtOf(r);
              return (
                <tr
                  key={r.id}
                  onClick={() => setOpenId(r.id)}
                  className={`cursor-pointer border-b border-v2-border ${ROW_TINT.hover}`}
                >
                  <td className="whitespace-nowrap py-3 pl-4 pr-2.5 tabular-nums">
                    <div className="text-v2-text">{c.date || "—"}</div>
                    <div className="text-v2-caption text-v2-text-3">
                      #{r.id}
                      {c.time && ` · ${c.time}`}
                    </div>
                  </td>
                  <td className="px-2.5 py-3">
                    <div className="whitespace-nowrap font-medium text-v2-text">{r.month ? monthLabel(r.month) : <span className="text-v2-text-3">—</span>}</div>
                    {(r.month || r.kind === "karta") && (
                      <div className="flex flex-wrap items-center gap-1.5 text-v2-caption text-v2-text-3">
                        {r.month && <span className="whitespace-nowrap">{periodText(r)}</span>}
                        {r.kind === "karta" && <Badge tone="info">{t("faqat karta")}</Badge>}
                      </div>
                    )}
                  </td>
                  {showBranch && (
                    <td className="hidden px-2.5 py-3 text-v2-small text-v2-text-2 2xl:table-cell">
                      <span className="block max-w-[150px] truncate" title={branchLabel(r.branchId)}>
                        {branchLabel(r.branchId) || "—"}
                      </span>
                    </td>
                  )}
                  <td className={NUM}>{r.employeeCount}</td>
                  <td className={`${NUM} font-semibold text-v2-text`}>{fmtNum(r.oylik)}</td>
                  {showDavomat && <td className={NUM}>{zeroOr(r.davomat)}</td>}
                  {showDavomat && <td className={NUM}>{zeroOr(r.davomatFoizi)}</td>}
                  <td className={NUM}>{zeroOr(r.bonus, "text-v2-success")}</td>
                  <td className={NUM}>{zeroOr(r.avans, "text-v2-warning")}</td>
                  <td className={NUM}>{zeroOr(r.jarima, "text-v2-danger")}</td>
                  <td className={NUM}>{zeroOr(r.soliq ?? 0, "text-v2-danger")}</td>
                  {showAkladi && <td className={NUM}>{zeroOr(r.akladi)}</td>}
                  <td className={`${NUM} font-semibold`}>{zeroOr(paid, "text-v2-success")}</td>
                  <td className={`${NUM} font-semibold`}>{zeroOr(r.tolanmagan, "text-v2-danger")}</td>
                  <td className={NUM}>{zeroOr(debt, "text-v2-warning")}</td>
                  <td className="py-3 pl-2.5 pr-4">
                    {/* Ko'rish — qatorni bosish (alohida «ko'z» tugmasi jadvalni kengaytirardi). */}
                    <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => setConfirmDel(r)}
                        className={`${secondaryIcon} hover:border-v2-danger hover:bg-v2-danger-bg`}
                        aria-label={t("O'chirish")}
                        title={t("O'chirish")}
                      >
                        <Trash2 className="size-4 text-v2-danger" strokeWidth={1.75} aria-hidden />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </TableCard>

      {open && (
        <RunPanel
          run={open}
          monthLabel={monthLabel(open.month)}
          periodText={periodText(open, true)}
          branchLabel={branchLabel(open.branchId)}
          nameOf={nameOf}
          money={money}
          canOpenProfile={(id) => isPathAllowed(`/management-xodimlar/${id}`, permissions)}
          onReceipt={(item) => setReceipt({ run: open, item })}
          onDelete={() => setConfirmDel(open)}
          onClose={() => setOpenId(null)}
        />
      )}

      {confirmDel && (
        <V2Confirm
          title={t("Oylik chiqarish #{id} o'chirilsinmi?", { id: confirmDel.id })}
          body={
            <>
              <span className="tabular-nums">
                {[splitCreated(confirmDel.createdAt).date, confirmDel.month ? monthLabel(confirmDel.month) : "", money(confirmDel.oylik)].filter(Boolean).join(" · ")}
              </span>
              {paidOf(confirmDel) > 0 && (
                <span className="mt-2 block text-v2-warning">
                  {confirmDel.cashboxName
                    ? t("Chiqarilgan {amount} «{cashbox}» kassasiga qaytariladi, kassa yozuvlari bekor qilingan deb belgilanadi.", {
                        amount: money(paidOf(confirmDel)),
                        cashbox: confirmDel.cashboxName,
                      })
                    : t("Chiqarilgan {amount} kassaga qaytariladi, kassa yozuvlari bekor qilingan deb belgilanadi.", { amount: money(paidOf(confirmDel)) })}
                </span>
              )}
            </>
          }
          confirmLabel={t("O'chirish")}
          onConfirm={() => deleteRun(confirmDel)}
          onCancel={() => setConfirmDel(null)}
        />
      )}

      {/* Chek — panel USTIDA (z 120 > 110): yopilsa xodimlar ro'yxatiga qaytiladi. */}
      {receipt && <SalaryReceiptDialogV2 run={receipt.run} item={receipt.item} onClose={() => setReceipt(null)} />}
    </PageShell>
  );
}

function Stat({ label, value, tone, hint, wide }: { label: string; value: ReactNode; tone?: string; hint?: string; wide?: boolean }) {
  return (
    <div className={`rounded-v2-md border border-v2-border px-3 py-2.5 ${wide ? "col-span-2" : ""}`}>
      <div className="text-v2-caption text-v2-text-2">{label}</div>
      <div className={`mt-0.5 text-v2-body font-semibold tabular-nums ${tone ?? "text-v2-text"}`}>{value}</div>
      {hint && <div className="mt-0.5 text-v2-caption text-v2-text-3">{hint}</div>}
    </div>
  );
}

function RunPanel({
  run,
  monthLabel,
  periodText,
  branchLabel,
  nameOf,
  money,
  canOpenProfile,
  onReceipt,
  onDelete,
  onClose,
}: {
  run: Row;
  monthLabel: string;
  periodText: string;
  branchLabel: string;
  nameOf: (it: SalaryRunItem) => string;
  money: (n: number) => string;
  canOpenProfile: (employeeId: number) => boolean;
  onReceipt: (item: SalaryRunItem) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const { t } = useT();
  const c = splitCreated(run.createdAt);
  const paid = paidOf(run);
  const debt = debtOf(run);
  const items = run.items ?? [];
  // Kanallar: yangi yozuvlarda `legs` (karta + naqd), eskilarida bitta `methodLabel`.
  const legs = (run.legs ?? []).filter((l) => l.total > 0);
  const channels = legs.length > 0 ? legs.map((l) => `${l.label} ${money(l.total)}`).join(" · ") : (run.methodLabel ?? "");

  return (
    <V2Dialog
      variant="right"
      width={560}
      title={t("Oylik chiqarish #{id}", { id: run.id })}
      subtitle={[c.time ? `${c.date}, ${c.time}` : c.date, monthLabel, t("{n} ta xodim", { n: run.employeeCount })].filter(Boolean).join(" · ")}
      onClose={onClose}
      footerStart={
        <button type="button" onClick={onDelete} className={`${secondaryBtn} text-v2-danger hover:border-v2-danger hover:bg-v2-danger-bg`}>
          <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
          {t("O'chirish")}
        </button>
      }
      footer={(api) => (
        <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
          {t("Yopish")}
        </button>
      )}
    >
      <div className="space-y-4">
        {run.kind === "karta" && (
          <NoticeBar icon={CreditCard}>
            {t("Faqat karta qismi chiqarilgan — naqd qismi keyin beriladi. Bunday chiqarish oyni yopmaydi.")}
          </NoticeBar>
        )}

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-v2-small">
          {periodText && (
            <>
              <dt className="text-v2-text-2">{t("Hisob davri")}</dt>
              <dd className="text-v2-text">{periodText}</dd>
            </>
          )}
          {branchLabel && (
            <>
              <dt className="text-v2-text-2">{t("Filial")}</dt>
              <dd className="text-v2-text">{branchLabel}</dd>
            </>
          )}
          {run.cashboxName && (
            <>
              <dt className="text-v2-text-2">{t("Kassa")}</dt>
              <dd className="text-v2-text">
                <span className="inline-flex items-center gap-1.5">
                  <Wallet className="size-3.5 text-v2-text-3" strokeWidth={1.75} aria-hidden />
                  {run.cashboxName}
                </span>
                {channels && <span className="block text-v2-caption tabular-nums text-v2-text-3">{channels}</span>}
              </dd>
            </>
          )}
          {run.note && (
            <>
              <dt className="text-v2-text-2">{t("Izoh")}</dt>
              <dd className="whitespace-pre-wrap text-v2-text">{run.note}</dd>
            </>
          )}
        </dl>

        <div className="grid grid-cols-2 gap-2">
          <Stat wide label={t("Oylik")} value={money(run.oylik)} />
          <Stat label={t("To'langan")} value={money(paid)} tone={paid > 0 ? "text-v2-success" : undefined} />
          <Stat label={t("To'lanmagan")} value={money(run.tolanmagan)} tone={run.tolanmagan > 0 ? "text-v2-danger" : undefined} />
          <Stat label={t("Bonus")} value={fmtNum(run.bonus)} tone={run.bonus > 0 ? "text-v2-success" : undefined} />
          <Stat label={t("Jarima")} value={fmtNum(run.jarima)} tone={run.jarima > 0 ? "text-v2-danger" : undefined} />
          <Stat label={t("Avans")} value={fmtNum(run.avans)} tone={run.avans > 0 ? "text-v2-warning" : undefined} />
          <Stat label={t("Soliq")} value={fmtNum(run.soliq ?? 0)} tone={(run.soliq ?? 0) > 0 ? "text-v2-danger" : undefined} />
          {(run.davomat > 0 || run.davomatFoizi > 0) && (
            <>
              <Stat label={t("Davomat")} value={fmtNum(run.davomat)} />
              <Stat label={t("Davomatdan foiz")} value={fmtNum(run.davomatFoizi)} />
            </>
          )}
          {run.akladi > 0 && <Stat label={t("Akladi")} value={fmtNum(run.akladi)} />}
          <Stat
            wide
            label={t("Xodim qarzdorligi")}
            value={money(debt)}
            tone={debt > 0 ? "text-v2-warning" : undefined}
            hint={t("keyingi oy hisobidan ushlab qolinadi")}
          />
        </div>

        {items.length > 0 && (
          <section>
            <h3 className="mb-1.5 text-v2-small font-semibold text-v2-text">
              {t("Xodimlar kesimi")} <span className="font-normal text-v2-text-3">· {items.length}</span>
            </h3>
            <ul className="divide-y divide-v2-border rounded-v2-md border border-v2-border">
              {items.map((it) => {
                const name = nameOf(it);
                const itPaid = Number(it.paid) || 0;
                const left = Number(it.amount) || 0;
                return (
                  <li key={it.employeeId} className="flex items-center gap-2 px-3 py-2">
                    {/* Telefonda ikki qavat (ism, summa), kengroq oynada — bir qatorda. */}
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                      <span className="min-w-0 flex-1">
                        {canOpenProfile(it.employeeId) ? (
                          <Link href={`/management-xodimlar/${it.employeeId}`} className="block truncate text-v2-body font-medium text-v2-text hover:underline">
                            {name}
                          </Link>
                        ) : (
                          <span className="block truncate text-v2-body font-medium text-v2-text">{name}</span>
                        )}
                      </span>
                      <span className="shrink-0 text-v2-small tabular-nums sm:text-right">
                        <span className="block whitespace-nowrap">
                          {itPaid > 0 ? (
                            <span className="font-semibold text-v2-success">
                              {money(itPaid)} <span className="font-normal text-v2-text-3">{t("to'landi")}</span>
                            </span>
                          ) : left < 0 ? (
                            <span className="font-semibold text-v2-warning">
                              −{money(-left)} <span className="font-normal text-v2-text-3">{t("qarzdor")}</span>
                            </span>
                          ) : left > 0 ? (
                            <span className="font-semibold text-v2-danger">
                              {money(left)} <span className="font-normal text-v2-text-3">{t("to'lanmagan")}</span>
                            </span>
                          ) : (
                            <span className="text-v2-text-3">{t("0 so'm")}</span>
                          )}
                        </span>
                        {/* Pul chiqarilgan bo'lsa ham qolgan qoldiq yoki xodim qarzi — izoh bo'lib. */}
                        {itPaid > 0 && left !== 0 && (
                          <span className={`block whitespace-nowrap text-v2-caption ${left > 0 ? "text-v2-danger" : "text-v2-warning"}`}>
                            {left > 0 ? t("qoldi {amount}", { amount: money(left) }) : t("qarzdor {amount}", { amount: money(-left) })}
                          </span>
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onReceipt(it)}
                      className={secondaryIcon}
                      aria-label={t("{name} — chekni ko'rish", { name })}
                      title={t("{name} — chekni ko'rish", { name })}
                    >
                      <ReceiptText className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </V2Dialog>
  );
}
