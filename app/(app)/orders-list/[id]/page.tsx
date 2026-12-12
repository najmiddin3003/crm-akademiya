import OrderDetailPage from "@/components/orders/OrderDetailPage";
import LeadCardV2 from "@/components/v2/leads/LeadCardV2";
import { getCurrentUser } from "@/lib/auth";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Lidning to'liq kartasi (Lidlar ro'yxatida «To'liq karta» yoki Ctrl + ism).
// Yangi versiyada (lib/uiVersion.ts, cookie `tizimli_ui`) — yangi dizayndagi karta
// (components/v2/leads/LeadCardV2.tsx, 12.12.2026): holat o'tishlari va oynalar Lidlar
// ro'yxati bilan bitta. `?classic=1` — eski ko'rinish (components/orders/OrderDetailPage.tsx).
// Direktor (admin) 10 daqiqadan keyin ham holatni orqaga qaytara oladi — rol serverda.
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ classic?: string }>;
}) {
  const [{ id }, sp, version] = await Promise.all([params, searchParams, currentUiVersion()]);
  if (version === "v2" && sp.classic !== "1") {
    const me = await getCurrentUser();
    return <LeadCardV2 orderId={Number(id)} isAdmin={me?.role === "admin"} />;
  }
  return <OrderDetailPage orderId={Number(id)} />;
}
