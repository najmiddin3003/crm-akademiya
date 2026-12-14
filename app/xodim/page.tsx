import StaffProfileTg from "@/components/employees/StaffProfileTg";
import StaffProfileTgV2 from "@/components/v2/employees/StaffProfileTgV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// XODIM PROFILI — TELEGRAM MINI APP (28.09.2026): xodimlar botidagi
// «👤 Profilim» tugmasi shu manzilni ochadi (lib/staffBot/keyboards.ts).
// Xodim o'z profilini saytdagidek, faqat ko'rish rejimida ko'radi. Kirish —
// Telegram `initData` imzosi (app/api/xodim/*), CRM sessiyasi kerak emas.
//
// `?guruh=ID` (05.11.2026) — «Davomatni boshlang» xabaridagi tugma: sahifa shu
// guruhning bugungi davomatini ochib keladi (lib/staffBot/dayReminders.ts).
//
// YANGI VERSIYA (107-qism, 13.12.2026): yangi dizayndagi xodim profili
// (components/v2/employees/StaffProfileTgV2.tsx). Xodimda CRM cookie'si yo'q, shuning
// uchun versiya almashtirgich YOQILGAN serverda (lib/uiVersionServer.ts → uiSwitchEnabled)
// hammaga yangisi; `?classic=1` — eski Mini App (zaxira yo'l).
export const metadata = {
  title: "Profilim",
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ guruh?: string | string[]; classic?: string | string[] }> }) {
  const { guruh, classic } = await searchParams;
  const groupId = Number(Array.isArray(guruh) ? guruh[0] : guruh);
  const guruhId = Number.isInteger(groupId) && groupId > 0 ? groupId : null;
  const classicFlag = Array.isArray(classic) ? classic[0] : classic;
  if (classicFlag !== "1" && uiSwitchEnabled()) return <StaffProfileTgV2 guruh={guruhId} />;
  return (
    <main className="min-h-screen bg-background">
      <StaffProfileTg guruh={guruhId} />
    </main>
  );
}
