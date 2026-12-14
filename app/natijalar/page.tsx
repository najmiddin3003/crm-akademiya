import PublicResultsPage from "@/components/imtihon/PublicResultsPage";
import PublicResultsPageV2 from "@/components/v2/public/PublicResultsPageV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// OCHIQ IMTIHON NATIJALARI — KALITSIZ MANZIL (01.11.2026). Natijalar endi faqat GURUH
// havolasi bilan ochiladi: /natijalar/<kalit> (app/natijalar/[kalit]/page.tsx; havola
// Imtihon → Sarhisob'dagi «Havolani nusxalash»dan). Bu yerda — «guruhingiz havolasini
// oching» yozuvi; avvalgi butun filial havolasi (/natijalar?filial=…&oy=…) ham shu yerga
// tushadi — boshqa guruhlar natijasi endi ko'rinmaydi.
// YANGI VERSIYA (13.12.2026, 111-qism): telefon birinchi dizayn — components/v2/public/PublicResultsPageV2.tsx.
// Kirgan foydalanuvchida CRM cookie'si yo'q, shuning uchun versiya almashtirgich YOQILGAN serverda
// (uiSwitchEnabled) hammaga yangisi; `?classic=1` — eski sahifa (zaxira yo'l).

export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  if (classic !== "1" && uiSwitchEnabled()) return <PublicResultsPageV2 view="nolink" />;
  return <PublicResultsPage view="nolink" />;
}
