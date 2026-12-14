import FaceTestPage from "@/components/employees/FaceTestPage";
import FaceTestPageV2 from "@/components/v2/public/FaceTestPageV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// FACE ID SINOVI (30.10.2026): telefon kamerasi, yuz aniqlash va ko'z
// yumish (jonlilik) shu qurilmada ishlaydimi — haqiqiy «Ishga keldim» dan
// oldin tekshirish uchun. Hech narsa serverga yuborilmaydi va saqlanmaydi:
// hammasi brauzer ichida (components/employees/FaceCapture.tsx).
// `?live=0` — jonliliksiz (faqat avtomatik sinov uchun).
//
// YANGI VERSIYA (109-qism): components/v2/public/FaceTestPageV2.tsx. Versiya almashtirgich
// YOQILGAN serverda (lib/uiVersionServer.ts → uiSwitchEnabled) hammaga yangisi;
// `?classic=1` — eski sahifa (zaxira yo'l).
export const metadata = {
  title: "Face ID sinovi",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ live?: string | string[]; classic?: string }> }) {
  const { live, classic } = await searchParams;
  if (classic !== "1" && uiSwitchEnabled()) return <FaceTestPageV2 liveness={live !== "0"} />;
  return (
    <main className="min-h-screen bg-background">
      <FaceTestPage liveness={live !== "0"} />
    </main>
  );
}
