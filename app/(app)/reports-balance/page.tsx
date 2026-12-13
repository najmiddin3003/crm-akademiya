import BalanceReportPage from "@/components/reports/BalanceReportPage";
import BalansReportV2 from "@/components/v2/reports/BalansReportV2";
import { shortPersonName } from "@/components/v2/reports/reportFormat";
import { getCurrentUser } from "@/lib/auth";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Hisobotlar → Balans (href /reports-balance; menyuda yashirin — faqat manzil orqali).
// Yangi versiyada (cookie `tizimli_ui`) — yangi dizaynda (components/v2/reports/BalansReportV2.tsx,
// 86-qism, 13.12.2026): o'sha /api/reports/balance, hisob serverda. Eski versiyada — o'zgarishsiz
// (kod components/reports/BalanceReportPage.tsx ga aynan ko'chdi); `?classic=1` — eski sahifa.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") {
    return <BalansReportV2 author={shortPersonName((await getCurrentUser())?.fullName || "")} />;
  }
  return <BalanceReportPage />;
}
