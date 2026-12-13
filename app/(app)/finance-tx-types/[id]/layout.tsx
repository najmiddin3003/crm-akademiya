import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — /finance-tx-types ro'yxatiga yo'naltiriladi (72-qism, 12.12.2026): u yerda qo'shish
// va tahrirlash oynada (components/v2/settings/TransactionTypeDialogV2.tsx). Eski versiyada —
// /finance-tx-types/add va /[id]/edit sahifalari o'zgarmadi.
export default async function Layout({ children }: { children: ReactNode }) {
  if ((await currentUiVersion()) === "v2") redirect("/finance-tx-types");
  return children;
}
