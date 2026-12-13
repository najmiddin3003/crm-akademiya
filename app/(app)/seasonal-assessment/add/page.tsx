import AddSeasonalAssessmentPage from "@/components/seasonalAssessment/AddSeasonalAssessmentPage";
import SeasonalAssessmentAddV2 from "@/components/v2/academic/SeasonalAssessmentAddV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// O'quv bo'limi → Mavsumiy baholash → «Baholash» (eski ball tizimi). YANGI VERSIYA (13.12.2026, 85-qism):
// components/v2/academic/SeasonalAssessmentAddV2.tsx; `?classic=1` — eski sahifa.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string }> }) {
  const { classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") return <SeasonalAssessmentAddV2 />;
  return <AddSeasonalAssessmentPage />;
}
