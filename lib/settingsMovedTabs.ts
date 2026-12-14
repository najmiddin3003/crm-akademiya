import { redirect } from "next/navigation";
import { navPath, SETTINGS_NAV } from "@/components/v2/settings/settingsNav";
import { getCurrentUser } from "@/lib/auth";
import { isPathAllowed } from "@/lib/permissions";
import { currentUiVersion } from "@/lib/uiVersionServer";

// ESKI SOZLAMA TABLARI → YANGI SAHIFALAR (103-qism, 13.12.2026).
//
// Eski «Sozlamalar» bo'limlari (`/settings-general|academic|sales|finance|gamification?tab=…`) yangi
// dizaynda alohida sahifalarga bo'lingan. Eski havola (xatcho'p, eski xabar, eski versiyadan qolgan
// manzil) yangi versiyada ochilsa — eski tabli sahifa emas, uning yangi o'rni ochiladi.
//
// KIMGA: faqat yangi sahifani ocha oladiganga. Yangi sahifalarning ko'pi faqat direktorga
// (settingsNav.ts → `adminOnly`), eski tabni esa bo'lim ruxsati bor xodim ham ochardi — unga eski tab
// qoladi (aks holda proxy uni bosh sahifaga otib yuborardi). Qolganlarga — o'sha yangi sahifa yo'lining
// ruxsati (`isPathAllowed`). `?classic=1` — har doim eski tab (zaxira yo'l).

function isAdminOnly(to: string): boolean {
  const items = SETTINGS_NAV.flatMap((g) => g.items);
  const exact = items.find((it) => it.href === to);
  if (exact) return !!exact.adminOnly;
  return items.some((it) => it.adminOnly && it.href && navPath(it.href) === navPath(to));
}

/** `tab` uchun yangi manzil bo'lsa va foydalanuvchi uni ocha olsa — o'sha yerga yo'naltiradi (qaytmaydi). */
export async function redirectMovedSettingsTab(
  tab: string,
  moved: Record<string, string>,
  classic?: string,
): Promise<void> {
  const to = moved[tab];
  if (!to || classic === "1" || (await currentUiVersion()) !== "v2") return;
  const me = await getCurrentUser();
  if (!me) return;
  if (me.role === "admin" || (!isAdminOnly(to) && isPathAllowed(navPath(to), me.permissions))) redirect(to);
}
