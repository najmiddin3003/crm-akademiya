import type { Metadata } from "next";
import TapTestPage from "@/components/tezlik/TapTestPage";
import TapTestPageV2 from "@/components/v2/public/TapTestPageV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// Ommaviy "Tezlik sinovi" — mijoz o'z qurilmasidan serverning javob
// tezligini jonli ko'radi (barmoq sinovi). 12.09.2026 da, VPS'ga ko'chgan
// kuni ochilgan; 15.09 gacha eski Vercel nusxasi bilan poyga ham bor edi
// (components/tezlik/TapTest.tsx izohi). `(app)` guruhidan tashqarida —
// sidebar/navbar yo'q, login talab qilmaydi (proxy.ts PUBLIC_PATHS).
// Mantiq: components/tezlik/TapTestPage.tsx.
//
// YANGI VERSIYA (108-qism): components/v2/public/TapTestPageV2.tsx. Versiya almashtirgich
// YOQILGAN serverda (lib/uiVersionServer.ts → uiSwitchEnabled) hammaga yangisi;
// `?classic=1` — eski sahifa (zaxira yo'l). Ariza sahifasidagi (app/ariza) naqsh.

export const metadata: Metadata = {
  title: "Tezlik sinovi — Tizimli",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  if (classic !== "1" && uiSwitchEnabled()) return <TapTestPageV2 />;
  return <TapTestPage />;
}
