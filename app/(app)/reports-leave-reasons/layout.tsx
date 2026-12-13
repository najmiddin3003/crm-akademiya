import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — katalogdagi yangi hisobotga yo'naltiriladi (72-qism, 12.12.2026; ruxsat o'sha
// manzil bo'yicha — lib/reportsCatalog.ts). Sahifaning o'zi "use client" bo'lgani uchun versiya shu
// yerda, serverda tanlanadi. Eski versiyada — sahifa o'zgarmadi.
export default async function Layout({ children }: { children: ReactNode }) {
  if ((await currentUiVersion()) === "v2") redirect("/reports/ketish-sabablari");
  return children;
}
