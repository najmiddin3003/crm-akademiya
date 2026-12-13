import { redirect } from "next/navigation";
import SalesFunnelPage from "@/components/reports/SalesFunnelPage";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — katalogdagi yangi hisobotga yo'naltiriladi (72-qism, 12.12.2026; ruxsat o'sha
// manzil bo'yicha — lib/reportsCatalog.ts). Eski versiyada — sahifa o'zgarmadi.
export default async function Page() {
  if ((await currentUiVersion()) === "v2") redirect("/reports/sotuv-voronkasi");
  return <SalesFunnelPage />;
}
