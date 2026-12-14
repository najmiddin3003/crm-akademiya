import { redirect } from "next/navigation";
import BalanceReportPage from "@/components/reports/BalanceReportPage";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Hisobotlar → Balans (href /reports-balance; menyuda yashirin — faqat manzil orqali).
// 128-qism (14.12.2026, SAVOLLAR 820 javobi): yangi versiyada bu manzil «Oylik va avans» hisobotiga
// (`/reports/oylik-avans`) o'tkaziladi. Sabab: Balansdagi «Ish haqi» = bonus − jarima − avans, hisoblangan
// oylik unda yo'q, shuning uchun deyarli hamma xodim minusda chiqadi (constants/sidebar.js dagi izoh).
// To'g'ri qoldiq — oylik, avans, to'langan, bonus, jarima — «Oylik va avans»da bor. 86-qismdagi yangi
// dizayn (BalansReportV2) o'chirildi. Ruxsat bo'yicha: /reports-balance rollar oynasida yo'q, uni faqat
// cheklovsiz xodim ochadi; «Oylik va avans» esa «Oylik chiqarish» ruxsatini so'raydi — kirish kengaymaydi.
// Eski versiya (va `?classic=1`) o'zgarmagan.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") redirect("/reports/oylik-avans");
  return <BalanceReportPage />;
}
