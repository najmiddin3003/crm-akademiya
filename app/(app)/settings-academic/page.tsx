import { redirect } from "next/navigation";
import { redirectMovedSettingsTab } from "@/lib/settingsMovedTabs";
import SettingsSectionPage from "@/components/settings/SettingsSectionPage";
import ExamSubjectsV2 from "@/components/v2/settings/ExamSubjectsV2";
import SettingsFrameV2 from "@/components/v2/settings/SettingsFrameV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// YANGI VERSIYA (25.10.2026, 12-qism): «Sozlamalar → O'quv → Imtihon fanlari» (`?tab=exam-subjects`) —
// UzBMB ball tuzilishi va fanlar, yangi sozlamalar ramkasida (components/v2/settings/ExamSubjectsV2.tsx).
// `?tab=nazorat` — eski havola, «Nazorat qoidalari» endi /settings-nazorat da.
// 103-qism (13.12.2026): qolgan eski tablar (tabsiz — birinchisi, «Sabablar») yangi versiyada o'z sahifasiga
// yo'naltiriladi (lib/settingsMovedTabs.ts); ocha olmaydigan xodimga va `?classic=1` da — eski sahifa.
const MOVED: Record<string, string> = {
  reasons: "/settings-reasons",
  activities: "/settings-activities",
  "student-essessment-level": "/settings-assessment",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; classic?: string }> }) {
  const { tab, classic } = await searchParams;
  if (tab === "nazorat") redirect("/settings-nazorat");
  await redirectMovedSettingsTab(tab ?? "reasons", MOVED, classic);
  if (tab === "exam-subjects" && (await currentUiVersion()) === "v2") {
    return (
      <SettingsFrameV2 current="/settings-academic?tab=exam-subjects">
        <ExamSubjectsV2 />
      </SettingsFrameV2>
    );
  }
  return <SettingsSectionPage sectionKey="study" />;
}
