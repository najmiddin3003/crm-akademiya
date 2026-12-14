// YANGI / ESKI VERSIYA ALMASHTIRGICHI (17.10.2026).
//
// Loyiha yangi dizayn (v2, design/v2/) bilan bosqichma-bosqich qayta
// quriladi. O'tish davrida ikkala versiya BITTA baza va API ustida yashaydi,
// foydalanuvchi o'zi almashadi — 1–2 oydan keyin hamma yangisiga o'tadi.
//
// Tanlov cookie'da (`tizimli_ui`): manzillar o'zgarmaydi, server birinchi
// chizishdayoq kerakli qobiqni beradi (miltillash yo'q). Cookie'ni o'qish va
// almashtirgich qayerda yoqilgani — lib/uiVersionServer.ts.
//
// Bu fayl brauzerda ham ishlaydi — server-only narsa YO'Q.

export const UI_COOKIE = "tizimli_ui";

export type UiVersion = "v1" | "v2";

/**
 * Cookie qiymati: `v2` / `v1` yoki tanlov kuni bilan `v1.2026-12-20` (138-qism, switchUiVersion).
 * Kun — Toshkent vaqti bo'yicha; eski (kunsiz) qiymatda `day` = null.
 */
export function parseUiCookie(value: unknown): { v: UiVersion | null; day: string | null } {
  const m = typeof value === "string" ? /^(v1|v2)(?:\.(\d{4}-\d{2}-\d{2}))?$/.exec(value) : null;
  return m ? { v: m[1] as UiVersion, day: m[2] ?? null } : { v: null, day: null };
}

/** Noma'lum/bo'sh qiymat — eski versiya (o'tish sanasi qo'yilmagan bo'lsa sukut). */
export function normalizeUiVersion(value: unknown): UiVersion {
  return parseUiCookie(value).v ?? "v1";
}

/** Toshkent vaqti bo'yicha bugungi kun, «2026-12-20» (brauzerda ham, serverda ham bir xil). */
export function tashkentDay(ms: number = Date.now()): string {
  return new Date(ms + 5 * 3600_000).toISOString().slice(0, 10);
}

/**
 * YANGI VERSIYAGA O'TISH SANASI (138-qism, design/v2/ESKI-VERSIYA-OLIB-TASHLASH.md → 1-bosqich).
 *
 * `from` — Sozlamalar → Funksiyalar'da direktor qo'ygan kun (lib/uiDefault.ts). Shu kundan boshlab:
 *   • cookie'siz xodim — yangi versiyada;
 *   • `v1` ni O'TISH KUNI YOKI UNDAN KEYIN tanlagan xodim — eskisida (qaytish hali mumkin);
 *   • o'tishdan OLDIN tanlangan `v1` (kunsiz eski cookie ham) hisobga olinmaydi — bir marta hamma yangisini ko'radi.
 * `from` yo'q yoki hali kelmagan bo'lsa — avvalgidek: cookie bo'yicha, sukut eski versiya.
 * Sanani o'chirish — to'liq orqaga qaytish (cookie'lar o'zgartirilmagan).
 */
export function resolveUiVersion(cookie: unknown, from: string | null, today: string): UiVersion {
  const c = parseUiCookie(cookie);
  if (!from || today < from) return c.v ?? "v1";
  return c.v === "v1" && c.day !== null && c.day >= from ? "v1" : "v2";
}

/** Bir yil — tanlov «unutilib» qolmasin. */
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Brauzerda: tanlovni yozib, sahifani TO'LIQ qayta yuklaydi.
 *
 * `router.refresh()` emas: qobiq almashganda provayderlar (filial,
 * bildirishnoma, topshiriqlar), shrift va sprite'lar ham qaytadan
 * ulanadi — yarim eski, yarim yangi holat qolmasin.
 */
export function switchUiVersion(next: UiVersion): void {
  // Kun bilan: o'tish sanasidan keyin «eskisiga qaytdim» tanlovi shu kundan ajratiladi (resolveUiVersion).
  document.cookie = `${UI_COOKIE}=${next}.${tashkentDay()}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
  window.location.reload();
}

/**
 * «Yangi versiya ishlab chiqilmoqda» qatori (components/v2/shell/DevNotice.tsx)
 * yopilganini bildiradi. Cookie — localStorage emas: server ham o'qiydi
 * (lib/uiVersionServer.ts → devNoticeHidden), ya'ni yopilgan qator keyingi
 * yuklanishda bir lahza chiqib-yo'qolmaydi.
 */
export const UI_NOTICE_COOKIE = "tizimli_ui_notice";

/** Qatorni KUN OXIRIGACHA yopadi — cookie yarim tunda (brauzer vaqti) o'zi o'chadi, ertasi kuni qator yana ko'rinadi. */
export function hideDevNoticeForToday(): void {
  const now = new Date();
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const seconds = Math.max(60, Math.round((midnight.getTime() - now.getTime()) / 1000));
  document.cookie = `${UI_NOTICE_COOKIE}=1; path=/; max-age=${seconds}; SameSite=Lax`;
}
