import SettingsSectionPage from "@/components/settings/SettingsSectionPage";
import CashboxSettingsV2 from "@/components/v2/settings/CashboxSettingsV2";
import PaymentMethodsV2 from "@/components/v2/settings/PaymentMethodsV2";
import SettingsFrameV2 from "@/components/v2/settings/SettingsFrameV2";
import { redirectMovedSettingsTab } from "@/lib/settingsMovedTabs";
import { currentUiVersion } from "@/lib/uiVersionServer";

// YANGI VERSIYA (13.11.2026, 24-qism): «Sozlamalar → Moliya»:
//   • `?tab=cashboxes` — Kassalar sozlamasi (mas'ul, filial, bosh kassa, arxiv; faqat admin
//     boshqaradi) — components/v2/settings/CashboxSettingsV2.tsx. Pul sahifasi (/finance-cash)
//     alohida va o'zgarmagan.
//   • `?tab=payment-methods` — To'lov turlari (tartib, holat, qabul qilgan kassalar) —
//     components/v2/settings/PaymentMethodsV2.tsx.
//   • 89–90-qism (13.12.2026): `?tab=partners|third-persons` → /settings-partners, `?tab=tax|monthly` →
//     /settings-payroll — u yerda endi qo'shish/tahrirlash/o'chirish bor. Faqat DIREKTORGA: ikkala yangi
//     sahifa faqat direktor uchun (/api/partners-overview, /api/payroll-settings → isAdmin), ro'yxatni esa
//     `/settings-finance` ruxsati bor xodim ham tahrirlay olardi — unga eski tab qoladi. `?classic=1` — eski tab.
//   • 103-qism (13.12.2026): `payment-manager|kpi-manager|kvi` → /settings-bonus, `payment-student` → /settings-discounts
//     (eski tablar yozgan kalitlarni hech kim o'qimaydi; yangi sahifalarda ishlaydigan sozlamalar bor), tabsiz →
//     «To'lov turlari». Yo'naltirish — lib/settingsMovedTabs.ts (direktor-faqat sahifaga faqat direktor).
// Eski versiya, ocha olmaydigan xodim va `?classic=1` — eski sahifa (unda `cashboxes` tabi yo'q — birinchi tab ochiladi).
const MOVED: Record<string, string> = {
  partners: "/settings-partners",
  "third-persons": "/settings-partners",
  tax: "/settings-payroll",
  monthly: "/settings-payroll",
  "payment-manager": "/settings-bonus",
  "kpi-manager": "/settings-bonus",
  kvi: "/settings-bonus",
  "payment-student": "/settings-discounts",
  "": "/settings-finance?tab=payment-methods",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; classic?: string }> }) {
  const { tab, classic } = await searchParams;
  await redirectMovedSettingsTab(tab ?? "", MOVED, classic);
  if ((tab === "cashboxes" || tab === "payment-methods") && (await currentUiVersion()) === "v2") {
    return (
      <SettingsFrameV2 current={`/settings-finance?tab=${tab}`}>
        {tab === "cashboxes" ? <CashboxSettingsV2 /> : <PaymentMethodsV2 />}
      </SettingsFrameV2>
    );
  }
  return <SettingsSectionPage sectionKey="finance" />;
}
