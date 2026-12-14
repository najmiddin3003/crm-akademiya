import StudentGameTg from "@/components/gamification/student/StudentGameTg";
import StudentGameTgV2 from "@/components/v2/public/StudentGameTgV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// O'QUVCHI SAHIFASI — TELEGRAM MINI APP (TZ 5.8): o'quvchilar botidagi
// «Mening sahifam» tugmasi shu manzilni ochadi. Kirish — Telegram `initData`
// imzosi (app/api/me/tg); o'quvchi token yoki telefon orqali bog'lanishdan
// topiladi, ota-onaning bir nechta farzandi bo'lsa tepada tanlov chiqadi.
//
// YANGI VERSIYA (13.12.2026, 113-qism): versiya almashtirgich YOQILGAN serverda
// yangi dizayn (components/v2/public/StudentGameTgV2.tsx); `?classic=1` — eski sahifa.
export const metadata = {
  title: "Mening sahifam",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  if (classic !== "1" && uiSwitchEnabled()) return <StudentGameTgV2 />;
  return (
    <main className="min-h-screen bg-background">
      <StudentGameTg />
    </main>
  );
}
