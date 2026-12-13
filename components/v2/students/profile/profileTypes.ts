import type { ProfileEntry, ProfileGroup, PupilProfilePayload } from "@/lib/pupilProfile";
import type { ActivityItem } from "./profileActivity";
import type { ProfileFmt } from "./profileBits";
import type { Ledger } from "./profileLedger";

// YANGI VERSIYA — O'QUVCHI SAHIFASI: tablar bo'lishadigan tiplar.

/** Sahifa tablari (`?tab=`); eski profil tablarining bir qismi — «⋯» oynalari (ProfileExtra), qolgani eski ko'rinish. */
export type ProfileTab = "umumiy" | "tolovlar" | "davomat" | "tarix";
export const PROFILE_TABS: ProfileTab[] = ["umumiy", "tolovlar", "davomat", "tarix"];

/**
 * «⋯» oynalari (58-qism) va eski profil tablarining yangi o'rni (95–98-qismlar). Eski havola `?tab=…` —
 * yangi sahifa + shu oyna ochiq: `edit*` — «Tahrirlash» (kerakli bo'limga), `coins` — o'quvchi hamyoni
 * (tanga tarixi), `legacy` — eski tizimdagi to'lovlar, `contract-preview` — andozadan shartnoma ko'rinishi
 * (eski «Shartnoma biriktirish», 101-qism).
 */
export type ProfileExtra = "password" | "sms" | "tasks" | "contracts" | "edit" | "edit-crm" | "edit-address" | "coins" | "legacy" | "contract-preview";
export const EXTRA_OF_OLD_TAB: Record<string, ProfileExtra> = {
  parol: "password",
  sms: "sms",
  vazifa: "tasks",
  shartnomalar: "contracts",
  tahrirlash: "edit",
  moderator: "edit-crm",
  qarzdorlik: "edit-crm",
  manzil: "edit-address",
  coin: "coins",
  "shartnoma-biriktirish": "contract-preview",
};

/** «Tahrirlash» oynasi ochilganda fokus qo'yiladigan bo'lim. */
export type EditFocus = "birth" | "parents" | "crm" | "address";

/** «To'lov qabul qilish» oynasiga oldindan qo'yiladigan qiymatlar («Shu oyni to'lash →»). */
export interface PayPreset {
  groupId?: number | null;
  /** "YYYY-MM". */
  month?: string;
  amount?: number;
}

export interface TabProps {
  data: PupilProfilePayload;
  ledger: Ledger;
  activity: ActivityItem[];
  fmt: ProfileFmt;
  canPay: boolean;
  canGroups: boolean;
  onPay: (preset?: PayPreset) => void;
  onSms: () => void;
  onAddGroup: () => void;
  onTransfer: (g: ProfileGroup) => void;
  onRemove: (g: ProfileGroup) => void;
  onReceipt: (e: ProfileEntry) => void;
  /** «Eski tizimdagi to'lovlar (09.2026 gacha)» oynasi. */
  onLegacy: () => void;
  goTab: (tab: ProfileTab) => void;
}
