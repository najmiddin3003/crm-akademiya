import SeasonalAssessmentsPage from "@/components/seasonalAssessment/SeasonalAssessmentsPage";
import SeasonalBallListV2 from "@/components/v2/academic/SeasonalBallListV2";
import SeasonGradesV2 from "@/components/v2/academic/SeasonGradesV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// O'quv bo'limi → Mavsumiy baholash. YANGI VERSIYA (17.11.2026, 36-qism): chorak bo'yicha mezonli baholash, guruh
// holati, muddat, ota-onalarga yuborish (components/v2/academic/SeasonGradesV2.tsx); `?classic=1` — eski sahifa.
// 105-qism (13.12.2026): `?view=ball` — eski ball tizimi ro'yxati (oyiga bitta ball va izoh) yangi dizaynda
// (components/v2/academic/SeasonalBallListV2.tsx); «Baholash qo'shish» saqlagach shu yerga qaytadi.
export default async function Page({ searchParams }: { searchParams: Promise<{ classic?: string; view?: string }> }) {
  const { classic, view } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") return view === "ball" ? <SeasonalBallListV2 /> : <SeasonGradesV2 />;
  return <SeasonalAssessmentsPage />;
}
