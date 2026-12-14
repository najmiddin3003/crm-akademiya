import type { Metadata } from "next";
import NotFoundView from "@/components/shared/NotFoundView";
import NotFoundV2 from "@/components/v2/public/NotFoundV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

export const metadata: Metadata = {
  title: "404",
  robots: { index: false },
};

// Yangi versiyani tanlagan foydalanuvchiga (cookie) — yangi ko'rinish (118-qism, 14.12.2026).
// Bu fayl props olmaydi, shuning uchun `?classic=1` yo'q: eski versiya — versiya almashtirgichi orqali.
export default async function NotFound() {
  if ((await currentUiVersion()) === "v2") return <NotFoundV2 />;
  return <NotFoundView />;
}
