import { redirect } from "next/navigation";
import PerformanceReportPage from "@/components/reports/PerformanceReportPage";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — katalogdagi yangi hisobotga yo'naltiriladi (72-qism, 12.12.2026; ruxsat o'sha
// manzil bo'yicha — lib/reportsCatalog.ts). Eski versiyada — sahifa o'zgarmadi.
export default async function Page() {
  if ((await currentUiVersion()) === "v2") redirect("/reports/adminlar-samaradorligi");
  return <PerformanceReportPage groupBy="moderator" firstColumnLabel="Ism" />;
}
