import StaffCheckinTg from "@/components/employees/StaffCheckinTg";
import StaffCheckinV2 from "@/components/v2/public/StaffCheckinV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// «ISHGA KELDIM» — TELEGRAM MINI APP (28.09.2026): xodimlar botidagi
// «📷 Ishga keldim» (va yoqilganda «🏁 Ishdan ketdim», `?k=out`) tugmasi
// shu manzilni ochadi. 31.10.2026 dan QR yo'q: yuz (Face ID yoqilgan bo'lsa)
// va joylashuv tekshiriladi, filial joylashuvdan aniqlanadi
// (lib/attendanceCheck.ts). Kirish — `initData` (app/api/xodim).
//
// YANGI VERSIYA (13.12.2026, 114-qism): components/v2/public/StaffCheckinV2.tsx. Xodimda CRM
// cookie'si yo'q, shuning uchun versiya almashtirgich YOQILGAN serverda (uiSwitchEnabled)
// hammaga yangisi; `?classic=1` — eskisi (zaxira yo'l).
export const metadata = {
  title: "Ishga keldim",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ k?: string | string[]; classic?: string }> }) {
  const { k, classic } = await searchParams;
  if (classic !== "1" && uiSwitchEnabled()) return <StaffCheckinV2 kind={k === "out" ? "out" : "in"} />;
  return (
    <main className="min-h-screen bg-background">
      <StaffCheckinTg kind={k === "out" ? "out" : "in"} />
    </main>
  );
}
