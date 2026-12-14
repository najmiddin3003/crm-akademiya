import { redirectMovedSettingsTab } from "@/lib/settingsMovedTabs";
import SettingsSectionPage from "@/components/settings/SettingsSectionPage";
import CenterInfoV2 from "@/components/v2/settings/CenterInfoV2";
import SettingsFrameV2 from "@/components/v2/settings/SettingsFrameV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — «Sozlamalar → Umumiy → Markaz ma'lumotlari» (23-qism, 13.11.2026):
// markaz ma'lumotlari va chek ko'rinishi. Eski «Umumiy sozlamalar» tablari `?tab=` bilan
// eski ko'rinishda ochiladi, lekin yangi dizayndan ularga havola yo'q (102-qism): bayram
// kunlari, oferta, obuna — o'z sahifalarida; Funksionallik / Foydalanuvchi filtrlari
// yozgan kalitlarni hech kim o'qimaydi (SAVOLLAR 840).
// 103-qism (13.12.2026): eski tablar yangi versiyada o'z o'rniga yo'naltiriladi (lib/settingsMovedTabs.ts):
// bayram kunlari, oferta, obuna — o'z sahifalari; «Funksionallik» → Funksiyalar; «Chek» → shu sahifa (chek
// ko'rinishi shu yerda); «Foydalanuvchi sozlamalari» (hech kim o'qimaydi) → shu sahifa. `?classic=1` — eski tab.
const MOVED: Record<string, string> = {
  general: "/settings-features",
  check: "/settings-general",
  billing: "/settings-subscription",
  holidays: "/settings-holidays",
  "public-oferta": "/settings-oferta",
  "user-filter-settings": "/settings-general",
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { tab, classic } = await searchParams;
  if (typeof tab === "string") await redirectMovedSettingsTab(tab, MOVED, typeof classic === "string" ? classic : undefined);
  if ((await currentUiVersion()) === "v2" && !tab) {
    return (
      <SettingsFrameV2 current="/settings-general">
        <CenterInfoV2 />
      </SettingsFrameV2>
    );
  }
  return <SettingsSectionPage sectionKey="system" />;
}
