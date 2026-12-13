"use client";

import { useT } from "@/components/shared/Language";
import PersonLink from "@/components/shared/PersonDirectory";
import { rowsOf } from "@/components/finance/EmployeeSalaryModal";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { TH } from "@/components/v2/students/lists/listKit";
import { useGroups } from "@/hooks/useGroups";
import type { EmployeePayroll, PayrollPeriod } from "@/lib/salary";

// YANGI VERSIYA — «Kassa amali» oynasidagi ikki ma'lumot oynasi (12.12.2026, 83-qism):
//   • EmployeeSalaryDialogV2 — Chiqim → xodim tanlanganda «Oylik ma'lumoti». Eski
//     components/finance/EmployeeSalaryModal.tsx o'rniga; QATORLAR VA HISOB — o'sha fayldagi `rowsOf`
//     (Davomat, foiz/oklad, Bonus, Jarima, Akladi, Oylik, Avans, Olingan oylik, Balans), o'zgarmagan.
//   • StudentGroupsDialogV2 — Kirim/Chiqim → o'quvchi tanlanganda «Guruhlari». Eski
//     components/finance/StudentGroupsModal.tsx o'rniga (o'sha useGroups → studentIds).
// Eski fayllar o'zgarmadi (eski dizayn ishlatadi). Yangi: akkordeon yo'q — oynaning o'zi ma'lumot;
// summalar «so'm» bilan (yaxlitlash eskisidek). Ikkalasi «Kassa amali» ustida ochiladi (zIndex 300).

/** Eski fmtUZS bilan bir xil yaxlitlash va guruhlash — birlik «so'm». */
function fmtSom(n: number, som: string): string {
  const sign = n < 0 ? "−" : "";
  return `${sign}${Math.abs(Math.round(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} ${som}`;
}

export function EmployeeSalaryDialogV2({
  payroll,
  period,
  employeeName,
  onClose,
}: {
  /** Xodimning oylik qatori; sozlanmagan bo'lsa `undefined`. */
  payroll: EmployeePayroll | undefined;
  period: PayrollPeriod;
  employeeName: string;
  onClose: () => void;
}) {
  const { t, months } = useT();
  const rows = payroll?.configured ? rowsOf(payroll, period, months) : null;
  // `month` 0-11 (lib/salary.ts).
  const periodLabel = `${String(period.month + 1).padStart(2, "0")}.${period.year}`;

  return (
    <V2Dialog title={t("Oylik ma'lumoti")} subtitle={payroll?.configured ? `${employeeName} · ${periodLabel}` : employeeName} width={560} onClose={onClose} zIndex={300}>
      {rows ? (
        <ul className="divide-y divide-v2-border rounded-v2-md border border-v2-border">
          {rows.map((r) => (
            <li key={r.label} className={`flex items-center justify-between gap-4 px-3 py-2.5 ${r.strong ? "bg-v2-surface-2" : ""}`}>
              <span className="min-w-0 text-v2-body text-v2-text">
                {t(r.label)}
                {r.hint && <span className="text-v2-small text-v2-text-3"> ({t(r.hint)})</span>}
              </span>
              <span className={`shrink-0 tabular-nums ${r.strong ? "font-semibold text-v2-text" : "font-medium text-v2-text"} ${r.value < 0 ? "text-v2-danger!" : ""}`}>
                {fmtSom(r.value, t("so'm"))}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-v2-md bg-v2-surface-2 px-4 py-8 text-center">
          <p className="text-v2-body font-medium text-v2-text">{t("Oylik sozlanmagan")}</p>
          <p className="mt-1 text-v2-small text-v2-text-2">{t("Xodim kartasida ish haqi kiritilmagan — hisoblanadigan raqam yo'q.")}</p>
        </div>
      )}
    </V2Dialog>
  );
}

export function StudentGroupsDialogV2({
  pupilId,
  studentName,
  balance,
  onClose,
}: {
  pupilId: number;
  studentName: string;
  balance: number;
  onClose: () => void;
}) {
  const { t } = useT();
  const { groups, loading } = useGroups();
  const myGroups = groups.filter((g) => g.studentIds?.includes(pupilId));

  return (
    <V2Dialog title={t("Guruhlar")} subtitle={studentName} width={620} onClose={onClose} zIndex={300}>
      <div className="space-y-3">
        <div className="flex items-baseline justify-between rounded-v2-md bg-v2-surface-2 px-3 py-2.5">
          <span className="text-v2-small text-v2-text-2">{t("Balans")}</span>
          <span className={`text-v2-body font-semibold tabular-nums ${balance < 0 ? "text-v2-danger" : "text-v2-success"}`}>{fmtSom(balance, t("so'm"))}</span>
        </div>
        {loading ? (
          <div className="space-y-2" aria-busy="true">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-v2-md bg-v2-skeleton" />
            ))}
          </div>
        ) : myGroups.length === 0 ? (
          <p className="py-6 text-center text-v2-body text-v2-text-3">{t("Bu o'quvchi hech qanday guruhga qo'shilmagan")}</p>
        ) : (
          <div className="overflow-x-auto rounded-v2-md border border-v2-border">
            <table className="w-full text-v2-small text-v2-text">
              <thead>
                <tr>
                  <th className={TH}>{t("Guruh nomi")}</th>
                  <th className={TH}>{t("O'qituvchi")}</th>
                  <th className={TH}>{t("Dars vaqti")}</th>
                </tr>
              </thead>
              <tbody>
                {myGroups.map((g) => (
                  <tr key={g.id} className="border-t border-v2-border">
                    <td className="whitespace-nowrap px-2.5 py-2.5 font-medium">{g.name || g.id}</td>
                    <td className="whitespace-nowrap px-2.5 py-2.5 text-v2-text-2">
                      <PersonLink name={g.teacher} kind="staff" />
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-2.5 text-v2-text-2">{[g.day, g.time].filter(Boolean).join(" ") || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </V2Dialog>
  );
}
