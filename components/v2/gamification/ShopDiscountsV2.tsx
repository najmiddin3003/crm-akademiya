"use client";

import { Percent } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { Badge } from "@/components/v2/students/lists/listKit";
import { useProfileFmt } from "@/components/v2/students/profile/profileBits";
import { ROW_TINT } from "@/components/v2/ui/table";
import type { ShopData } from "./shopTypes";

// DO'KON → «TO'LOVGA CHEGIRMALAR» (99-qism, 13.12.2026; rasmi yo'q — «Do'kon» sahifasidagi bo'limlar
// qolipida). Ilgari faqat eski do'kon sahifasida edi (`/gamification-shop?classic=1`).
//
// O'quvchi do'kondan «Kurs to'lovidan N%» chegirmasini olsa, u keyingi oy to'loviga yoziladi va
// Moliyada AVTOMATIK qo'llanadi (lib/gamification/discounts.ts); ustoz foizi to'liq narxdan
// hisoblanadi. Bu yerda — shu va keyingi oy to'lovlariga chegirmalar, oy bo'yicha alohida jadval;
// bo'sh oy ko'rsatilmaydi. Ma'lumot — GET /api/gamification/shop → `discounts` (eski sahifa bilan
// bitta). Filial — do'kon sahifasidagi tanlov (tanlanmagan bo'lsa — hammasi). Faqat ko'rish.

const som = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
const TH = "bg-v2-surface-2 px-3 py-2.5 text-left text-v2-small font-medium text-v2-text-2 shadow-[inset_0_-1px_0_var(--v2-border)]";
const TD = "px-3 py-2.5 align-middle";

export default function ShopDiscountsV2({ discounts, branchId }: { discounts: ShopData["discounts"]; branchId: number | null }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const rows = discounts.filter((d) => branchId === null || d.branchId === branchId);
  if (rows.length === 0) return null;
  const months = [...new Set(rows.map((d) => d.month))].sort();

  return (
    <>
      {months.map((m) => {
        const list = rows.filter((d) => d.month === m);
        const total = list.reduce((s, d) => s + d.amountSom, 0);
        return (
          <section key={m} className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-v2-border px-5 py-4">
              <div className="min-w-0">
                <h2 className="text-v2-h3 font-semibold text-v2-text">{t("{month} to'lovlariga chegirmalar", { month: fmt.monthName(m) })}</h2>
                <p className="mt-0.5 text-v2-small text-v2-text-2">{t("Moliyada to'lovga avtomatik qo'llanadi · ustoz foizi to'liq narxdan hisoblanadi")}</p>
              </div>
              <span className="text-v2-small text-v2-text-2">
                {t("{n} ta", { n: list.length })} · <span className="tabular-nums">−{som(total)}</span> {t("so'm")}
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-collapse text-v2-body">
                <thead>
                  <tr>
                    <th className={`${TH} pl-5`}>{t("O'quvchi")}</th>
                    <th className={TH}>{t("Kurs")}</th>
                    <th className={`${TH} text-right`}>{t("Oylik narx")}</th>
                    <th className={`${TH} text-right`}>{t("Chegirma")}</th>
                    <th className={`${TH} text-right`}>{t("To'lanadi")}</th>
                    <th className={`${TH} pr-5`}>{t("Holat")}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((d) => (
                    <tr key={d.id} className={`border-b border-v2-border last:border-b-0 ${ROW_TINT.hover}`}>
                      <td className={`${TD} pl-5`}>
                        <Link href={`/student-edit/${d.pupilId}?src=list`} className="font-semibold text-v2-text hover:text-v2-brand-text hover:underline">
                          {d.pupilName}
                        </Link>
                      </td>
                      <td className={TD}>
                        <div className="text-v2-text">{d.groupLabel || "—"}</div>
                        {d.teacherName && <div className="text-v2-caption text-v2-text-3">{d.teacherName}</div>}
                      </td>
                      <td className={`${TD} whitespace-nowrap text-right tabular-nums text-v2-text-2`}>{som(d.monthlyPriceSom)}</td>
                      <td className={`${TD} whitespace-nowrap text-right tabular-nums`}>
                        <span className="inline-flex items-center gap-1 font-medium text-v2-danger">
                          −{som(d.amountSom)}
                          <span className="inline-flex items-center rounded-v2-sm bg-v2-surface-2 px-1 text-v2-caption text-v2-text-2">
                            <Percent className="mr-0.5 size-3" strokeWidth={2} aria-hidden />
                            {d.percent}
                          </span>
                        </span>
                      </td>
                      <td className={`${TD} whitespace-nowrap text-right font-semibold tabular-nums text-v2-text`}>{som(d.monthlyPriceSom - d.amountSom)}</td>
                      <td className={`${TD} pr-5 whitespace-nowrap`}>
                        {d.status === "applied" ? (
                          <Badge tone="success">{d.appliedAt ? t("Qo'llandi · {date}", { date: fmt.dayMonth(d.appliedAt) }) : t("Qo'llandi")}</Badge>
                        ) : (
                          <Badge tone="warning">{t("To'lov kutilmoqda")}</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}
    </>
  );
}
