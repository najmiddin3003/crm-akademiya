import { Suspense } from "react";
import ActivatePage from "@/components/auth/ActivatePage";
import ActivatePageV2 from "@/components/v2/auth/ActivatePageV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// Hisobni faollashtirish. YANGI VERSIYA (110-qism): components/v2/auth/ActivatePageV2.tsx —
// versiya almashtirgich YOQILGAN serverda (lib/uiVersionServer.ts → uiSwitchEnabled) hammaga
// yangisi; `?classic=1` — eski sahifa (zaxira yo'l).
// useSearchParams() Suspense chegarasini talab qiladi.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  const Comp = classic !== "1" && uiSwitchEnabled() ? ActivatePageV2 : ActivatePage;
  return (
    <Suspense fallback={null}>
      <Comp />
    </Suspense>
  );
}
