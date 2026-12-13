"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Info, Loader2 } from "lucide-react";
import Link from "@/components/ui/Link";
import { useLang, useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { gamApi } from "@/components/gamification/api";
import { MoneyField } from "@/components/v2/form/fields";
import { NoticeBar, fmtNum } from "@/components/v2/students/lists/listKit";
import { MONTHS } from "@/lib/i18n";

// YANGI VERSIYA — SOZLAMALAR → GAMIFIKATSIYA → «SOVG'A BYUDJETI» (88-qism, 13.12.2026, rasmsiz — Sozlamalar
// ro'yxatlari qolipida). Eski versiyada — components/gamification/settings/BranchesTab.tsx o'zgarmadi.
// Ma'lumot va so'rovlar eskisidek: GET /api/gamification/shop/budget (filiallar, joriy oy sarfi, guruhlar soni),
// PUT /api/gamification/shop/budget `{ branchId, monthlyLimitSom }` — maydondan chiqqanda yoki Enter'da
// saqlanadi (bo'sh — cheklanmagan). Faqat direktor (server ham tekshiradi — ruxsat bo'lmasa xabar ko'rinadi).

interface Row {
  branchId: number;
  name: string;
  limit: number | null;
  spent: number;
  groups: number;
}

function BudgetInput({ row, onSaved }: { row: Row; onSaved: (r: Row) => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const initial = row.limit === null ? "" : String(row.limit);
  const [draft, setDraft] = useState(initial);
  const [busy, setBusy] = useState(false);
  async function commit() {
    if (draft === initial || busy) return;
    setBusy(true);
    const res = await gamApi<{ monthlyLimitSom: number | null }>("/api/gamification/shop/budget", {
      method: "PUT",
      body: { branchId: row.branchId, monthlyLimitSom: draft },
    });
    setBusy(false);
    if (!res.ok) {
      showError(t(res.error));
      setDraft(initial);
      return;
    }
    onSaved({ ...row, limit: res.monthlyLimitSom });
    showSuccess(res.monthlyLimitSom === null ? t("Byudjet cheklanmagan") : t("Saqlandi"));
  }
  return (
    <div
      className="w-full max-w-[220px]"
      onKeyDown={(e) => {
        if (e.key === "Enter" && e.target instanceof HTMLInputElement) e.target.blur();
      }}
    >
      <MoneyField compact ariaLabel={t("Oylik byudjet")} placeholder={t("cheklanmagan")} value={draft} disabled={busy} onChange={setDraft} onBlur={() => void commit()} />
    </div>
  );
}

export default function GiftBudgetV2() {
  const { t } = useT();
  const [lang] = useLang();
  const [data, setData] = useState<{ month: string; rows: Row[] } | null>(null);
  const [loadError, setLoadError] = useState("");

  const load = useCallback(
    () =>
      gamApi<{ month: string; rows: Row[] }>("/api/gamification/shop/budget").then((res) => {
        if (!res.ok) setLoadError(res.error);
        else setData({ month: res.month, rows: res.rows });
      }),
    [],
  );
  useEffect(() => {
    void load();
  }, [load]);

  if (loadError && !data) return <div className="p-6"><NoticeBar>{t(loadError)}</NoticeBar></div>;
  if (!data)
    return (
      <div className="flex items-center gap-2 p-6 text-v2-small text-v2-text-3">
        <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
      </div>
    );
  const month = (MONTHS[lang] ?? MONTHS.uz)[Number(data.month.slice(5, 7)) - 1] ?? data.month;
  const spentLabel = t("{month}da berilgan", { month });
  const th = "px-4 py-2.5 text-left text-v2-caption font-medium text-v2-text-3 whitespace-nowrap";

  return (
    <div className="space-y-4 p-4 sm:p-6 lg:px-8">
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-v2-small text-v2-text-2">{t("Gamifikatsiya")}</div>
          <h1 className="text-v2-page text-v2-text">{t("Sovg'a byudjeti")}</h1>
          <p className="max-w-[640px] text-v2-small text-v2-text-2">
            {t("Byudjet — oyiga shu filialda beriladigan buyumlar tannarxi chegarasi; bo'sh qoldirilsa cheklanmagan.")}
          </p>
        </div>
        <Link href="/management-filiallar" className="inline-flex items-center gap-1 text-v2-small font-semibold text-v2-brand-text hover:underline">
          {t("Filiallarni boshqarish")} <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>

      <section className="rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[640px] text-v2-small">
            <caption className="sr-only">{t("Filiallar va oylik sovg'a byudjeti")}</caption>
            <thead>
              <tr className="border-b border-v2-border">
                <th scope="col" className={th}>{t("Filial")}</th>
                <th scope="col" className={th}>{t("Oylik byudjet (so'm)")}</th>
                <th scope="col" className={`${th} text-right`}>{spentLabel}</th>
                <th scope="col" className={`${th} text-right`}>{t("Qoldiq")}</th>
                <th scope="col" className={`${th} text-right`}>{t("Guruhlar")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-v2-border">
              {data.rows.map((r) => {
                const left = r.limit === null ? null : r.limit - r.spent;
                return (
                  <tr key={r.branchId}>
                    <td className="px-4 py-3 font-semibold text-v2-text">{r.name}</td>
                    <td className="px-4 py-2">
                      <BudgetInput
                        key={`${r.branchId}:${r.limit ?? ""}`}
                        row={r}
                        onSaved={(nr) => setData((d) => (d ? { ...d, rows: d.rows.map((x) => (x.branchId === nr.branchId ? nr : x)) } : d))}
                      />
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-v2-text">{fmtNum(r.spent)}</td>
                    <td className={`px-4 py-3 text-right tabular-nums ${left !== null && left < 0 ? "font-semibold text-v2-danger" : "text-v2-text"}`}>{left === null ? "—" : fmtNum(left)}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-v2-text">{r.groups}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <p className="flex items-start gap-1.5 text-v2-caption text-v2-text-2">
        <Info className="mt-px size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
        <span>{t("Faqat buyumlar tannarxi hisoblanadi (xizmat va chegirma kirmaydi). Byudjet tugasa buyum berilmaydi.")}</span>
      </p>
    </div>
  );
}
