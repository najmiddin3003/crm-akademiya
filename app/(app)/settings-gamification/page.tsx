import { redirectMovedSettingsTab } from "@/lib/settingsMovedTabs";
import SettingsSectionPage from "@/components/settings/SettingsSectionPage";
import CoinRulesV2 from "@/components/v2/settings/CoinRulesV2";
import CoinSystemV2 from "@/components/v2/settings/CoinSystemV2";
import GiftBudgetV2 from "@/components/v2/settings/GiftBudgetV2";
import SettingsFrameV2 from "@/components/v2/settings/SettingsFrameV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// YANGI VERSIYA (Sozlamalar ramkasida, components/v2/settings/):
//   • `?tab=general` (yoki tabsiz) — «Tanga tizimi» (33-qism, CoinSystemV2.tsx);
//   • `?tab=reasons` — «Tanga sabablari» (11-qism, 33-qismda yangilandi — CoinRulesV2.tsx).
//   • `?tab=branches` — «Sovg'a byudjeti» (88-qism, GiftBudgetV2.tsx).
//   • 103-qism (13.12.2026): `?tab=gifts` (sovg'alar katalogi) → Do'kon (/gamification-shop) — u yerda yangi dizaynda.
// `?classic=1` va Do'konni ocha olmaydigan xodim — eski sahifa.
export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; classic?: string }> }) {
  const { tab, classic } = await searchParams;
  if (tab === "gifts") await redirectMovedSettingsTab(tab, { gifts: "/gamification-shop" }, classic);
  if (classic !== "1" && (await currentUiVersion()) === "v2") {
    if (tab === "branches") {
      return (
        <SettingsFrameV2 current="/settings-gamification?tab=branches">
          <GiftBudgetV2 />
        </SettingsFrameV2>
      );
    }
    if (tab === "reasons") {
      return (
        <SettingsFrameV2 current="/settings-gamification?tab=reasons">
          <CoinRulesV2 />
        </SettingsFrameV2>
      );
    }
    if (!tab || tab === "general") {
      return (
        <SettingsFrameV2 current="/settings-gamification?tab=general">
          <div className="p-4 sm:p-6 lg:px-8">
            <CoinSystemV2 />
          </div>
        </SettingsFrameV2>
      );
    }
  }
  return <SettingsSectionPage sectionKey="gamification" />;
}
