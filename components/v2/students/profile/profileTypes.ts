import type { ProfileEntry, ProfileGroup, PupilProfilePayload } from "@/lib/pupilProfile";
import type { ActivityItem } from "./profileActivity";
import type { ProfileFmt } from "./profileBits";
import type { Ledger } from "./profileLedger";

// YANGI VERSIYA — O'QUVCHI SAHIFASI: tablar bo'lishadigan tiplar.

/** Sahifa tablari (`?tab=`); eski profil tablarining bir qismi — «⋯» oynalari (ProfileExtra), qolgani eski ko'rinish. */
export type ProfileTab = "umumiy" | "tolovlar" | "davomat" | "tarix";
export const PROFILE_TABS: ProfileTab[] = ["umumiy", "tolovlar", "davomat", "tarix"];

/** «⋯» oynalari (58-qism). Eski havola `?tab=sms|parol|vazifa|shartnomalar` — yangi sahifa + shu oyna ochiq. */
export type ProfileExtra = "password" | "sms" | "tasks" | "contracts";
export const EXTRA_OF_OLD_TAB: Record<string, ProfileExtra> = { parol: "password", sms: "sms", vazifa: "tasks", shartnomalar: "contracts" };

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
  goTab: (tab: ProfileTab) => void;
}
