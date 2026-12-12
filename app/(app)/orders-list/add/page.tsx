import { redirect } from "next/navigation";
import AddOrderPage from "@/components/orders/AddOrderPage";
import { currentUiVersion } from "@/lib/uiVersionServer";

// «Buyurtma qo'shish» — eski versiyada Kanbandagi to'liq sahifa forma
// (components/orders/AddOrderPage.tsx: bosqich, mas'ul shaxs, maydon sozlamalari).
// Yangi versiyada (lib/uiVersion.ts, cookie `tizimli_ui`) lid FAQAT o'ngdan chiqadigan
// «Yangi lid» panelida qo'shiladi (components/v2/leads/LeadFormV2.tsx, 12.12.2026) —
// Lidlar ro'yxati `?add=1` bilan ochiladi (yuqori paneldagi «+ Yangi → Lid» kabi).
// `?classic=1` — eski sahifa. Taxmin: design/v2/SAVOLLAR.md, 57-qism.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const [sp, version] = await Promise.all([searchParams, currentUiVersion()]);
  if (version === "v2" && sp.classic !== "1") redirect("/orders-list?add=1");
  return <AddOrderPage />;
}
