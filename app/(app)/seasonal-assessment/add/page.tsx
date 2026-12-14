import { redirect } from "next/navigation";
import AddSeasonalAssessmentPage from "@/components/seasonalAssessment/AddSeasonalAssessmentPage";
import { currentUiVersion } from "@/lib/uiVersionServer";

// O'quv bo'limi → Mavsumiy baholash → «Baholash» (eski ball tizimi: oyiga bitta ball va izoh).
// 127-qism (14.12.2026, SAVOLLAR 819 javobi — «Faqat arxiv»): yangi versiyada baholashning yagona yo'li — chorak
// baholash (`/seasonal-assessment`), shuning uchun bu manzil o'sha yerga o'tkaziladi. Eski ballar yangi versiyada faqat
// ko'rish uchun (`/seasonal-assessment?view=ball`). Eski versiya (va `?classic=1`) o'zgarmagan.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") redirect("/seasonal-assessment");
  return <AddSeasonalAssessmentPage />;
}
