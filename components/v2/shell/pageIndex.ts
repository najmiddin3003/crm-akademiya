import type { TFn } from "@/components/shared/Language";
import { isLockedRoute, type SidebarItem } from "@/components/shared/sidebarModel";
import { HOME_KEY, V2_EXTRA_ITEMS, V2_HIDDEN_ITEMS, V2_ITEM_HREFS, V2_ITEM_LABELS, V2_LABELS } from "./sidebarSections";

// SAHIFALAR RO'YXATI (yon menyu modeli) — buyruq palitrasi (./CommandPaletteV2.tsx) shu ro'yxatdan
// qidiradi, Mohira (components/ai/pageContext.ts, 135-qism) esa ochiq sahifaning nomini oladi.
// 135-qismda palitradan o'zgarishsiz ko'chirildi.

export interface PageEntry {
  href: string;
  title: string;
  /** Yon menyudagi bo'lim («Moliya»); bosh sahifada — bo'sh. */
  parent: string;
  iconKey: string;
}

/** Dizayn qoidasi — interfeysda emoji yo'q (SidebarV2 dagi bilan bir xil). */
export const noEmoji = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").trim();

/** SidebarV2 dagi nomlar bilan: `V2_LABELS`, `V2_ITEM_LABELS`, `V2_EXTRA_ITEMS`; qurilmagan sahifa — yo'q. */
export function buildPages(items: SidebarItem[], t: TFn): PageEntry[] {
  const out: PageEntry[] = [];
  const seen = new Set<string>();
  // `lockHref` — qulf tekshiriladigan manzil (yangi versiyada boshqa sahifaga yo'naltirilgan band — eski manzil).
  const push = (href: string | undefined, title: string, parent: string, iconKey: string, lockHref = href) => {
    if (!href || seen.has(href) || isLockedRoute(lockHref ?? href)) return;
    seen.add(href);
    out.push({ href, title, parent, iconKey });
  };
  push("/home", t("Bosh sahifa"), "", HOME_KEY);
  for (const item of items) {
    const parent = noEmoji(t(V2_LABELS[item.key] ?? item.label));
    const subs = item.menu?.items ?? item.menu?.columns?.flatMap((c) => c.items) ?? [];
    const all = subs.length > 0 ? [...(V2_EXTRA_ITEMS[item.key] ?? []), ...subs] : [];
    if (all.length === 0) push(item.href, parent, "", item.key);
    for (const it of all.filter((x) => !V2_HIDDEN_ITEMS.has(x.href))) push(V2_ITEM_HREFS[it.href] ?? it.href, noEmoji(t(V2_ITEM_LABELS[it.href] ?? it.label)), parent, item.key, it.href);
  }
  return out;
}
