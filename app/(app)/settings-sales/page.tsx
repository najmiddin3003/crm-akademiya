import { redirectMovedSettingsTab } from "@/lib/settingsMovedTabs";
import SettingsSectionPage from "@/components/settings/SettingsSectionPage";
import SettingsFrameV2 from "@/components/v2/settings/SettingsFrameV2";
import SurveySettingsV2 from "@/components/v2/settings/SurveySettingsV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada `?tab=leads` — «Sozlamalar → Lidlar → So'rovnoma sahifasi» (24-qism,
// 13.11.2026: havola va QR, «Sahifa ochiq», savollar ro'yxatlari, telefon ko'rinishi).
// Boshqa tablar va `&view=old` (rad sabablari bilan to'liq eski Lidlar tabi) — eski
// «Sotuv va marketing» sozlamalari, o'zgarmadi.
// 133-qism (14.12.2026, 843 javobi — egasi: «Yashirish»): «Avto SMS» tabi YASHIRILDI — ikkala versiyada ham.
// U belgi va matnlarni faqat saqlardi, SMS'ni avtomatik yuboradigan kod yo'q edi (va bo'lmaydi: avtomatik SMS
// uchun har matnni Eskiz oldindan tasdiqlashi kerak, har xabar pulli, bot esa o'sha hodisalarni bepul aytadi).
// Eski havola `?tab=auto-sms` → «Avtomatik xabarlar» (bot), uni ocha olmaydiganga — eski sahifaning birinchi
// tabi. Saqlangan matnlar (`sale-marketing.auto-sms`) o'chirilmadi: «SMS yuborish» oynalari (SmsDialogV2,
// SmsModal) ularni avvalgidek shablon qilib ko'rsatadi; yangi shablonlar — «SMS shablonlari» (/sales-sms).
// 103-qism: qolgan eski tablar (tabsiz — birinchisi) yangi versiyada o'z sahifasiga yo'naltiriladi
// (lib/settingsMovedTabs.ts): belgi/hashtag/maydonlar va `leads&view=old` → Lid sozlamalari, «O'quvchilar turlari»
// (hech kim o'qimaydi) → O'quvchi toifalari, bot eslatmalari → Avtomatik xabarlar, SMS qurilmalar.
// Ocha olmaydigan xodimga va `?classic=1` da — eski sahifa.
const HIDDEN_TABS = ["auto-sms"] as const;
const MOVED: Record<string, string> = {
  "color-list": "/settings-leads?tab=teglar",
  hashtag: "/settings-leads?tab=teglar",
  field: "/settings-leads?tab=maydonlar",
  "leads-old": "/settings-leads",
  category: "/edu-category?tab=oquvchi",
  "bot-notes": "/sales-auto-messages?tab=lessons",
  "auto-sms": "/sales-auto-messages",
  "sms-device": "/settings-sms-devices",
};

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { tab, view, classic } = await searchParams;
  const c = typeof classic === "string" ? classic : undefined;
  if (typeof tab !== "string" || tab !== "leads" || view === "old") {
    await redirectMovedSettingsTab(tab === "leads" ? "leads-old" : typeof tab === "string" ? tab : "color-list", MOVED, c);
  }
  if (tab === "leads" && view !== "old" && (await currentUiVersion()) === "v2") {
    return (
      <SettingsFrameV2 current="/settings-sales?tab=leads">
        <SurveySettingsV2 />
      </SettingsFrameV2>
    );
  }
  return <SettingsSectionPage sectionKey="sale-marketing" hiddenTabs={HIDDEN_TABS} />;
}
