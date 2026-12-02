import AdsResultV2 from "@/components/v2/sales/AdsResultV2";

// Sotuv va marketing → Reklama natijasi (18-qism, 02.12.2026). Eski versiyada bunday sahifa yo'q edi — ikkala
// versiyada ham shu ko'rinish (components/v2/sales/AdsResultV2.tsx, server lib/reportAdsServer.ts).
// Ruxsat: bo'lim slug'i `/sales-ads` (sahifa — proxy, API — handler ichida).
export default function Page() {
  return <AdsResultV2 />;
}
