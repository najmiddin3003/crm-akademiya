import { Suspense } from "react";
import NazoratDavomatViewingPage from "@/components/nazorat/NazoratDavomatViewingPage";
import NazoratDavomatViewingV2 from "@/components/v2/nazorat/NazoratDavomatViewingV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Nazorat → Davomat → «O'quvchilarni davomatini ko'rish». YANGI VERSIYA (13.12.2026, 84-qism):
// components/v2/nazorat/NazoratDavomatViewingV2.tsx; `?classic=1` — eski sahifa.
// useSearchParams() Suspense chegarasini talab qiladi.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  const v2 = classic !== "1" && (await currentUiVersion()) === "v2";
  return <Suspense fallback={null}>{v2 ? <NazoratDavomatViewingV2 /> : <NazoratDavomatViewingPage />}</Suspense>;
}
