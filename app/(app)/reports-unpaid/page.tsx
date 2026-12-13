import { redirect } from "next/navigation";
import DebtorsReportPage from "@/components/reports/DebtorsReportPage";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Hisobotlar → Qarzdor o'quvchilar (href /reports-unpaid; referensda
// "O'quvchining umumiy to'lanmagani"). Hisob: lib/debtors.ts.
// Yangi versiyada — katalogdagi yangi hisobotga yo'naltiriladi (72-qism, 12.12.2026; ruxsat o'sha
// manzil bo'yicha — lib/reportsCatalog.ts). Eski versiyada — sahifa o'zgarmadi.
export default async function Page() {
  if ((await currentUiVersion()) === "v2") redirect("/reports/qarzdorlar");
  return <DebtorsReportPage />;
}
