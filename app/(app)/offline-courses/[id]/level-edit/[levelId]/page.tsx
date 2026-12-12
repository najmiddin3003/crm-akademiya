import LevelForm from "@/components/offline-courses/LevelForm";
import CoursePageV2 from "@/components/v2/academic/CoursePageV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Darajani tahrirlash. YANGI VERSIYADA (59-qism) — kurs sahifasi «Darajani tahrirlash» oynasi ochiq
// holda (daraja topilmasa — oynasiz kurs sahifasi); `?classic=1` — eski to'liq sahifa forma.
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string; levelId: string }>;
  searchParams: Promise<{ classic?: string }>;
}) {
  const { id, levelId } = await params;
  const { classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") return <CoursePageV2 id={Number(id)} initialDialog={{ kind: "level", levelId: Number(levelId) }} />;
  return <LevelForm courseId={Number(id)} levelId={Number(levelId)} />;
}
