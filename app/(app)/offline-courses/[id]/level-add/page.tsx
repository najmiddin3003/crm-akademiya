import LevelForm from "@/components/offline-courses/LevelForm";
import CoursePageV2 from "@/components/v2/academic/CoursePageV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Daraja qo'shish. YANGI VERSIYADA (59-qism) — kurs sahifasi «Yangi daraja» oynasi ochiq holda;
// `?classic=1` — eski to'liq sahifa forma.
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ classic?: string }> }) {
  const { id } = await params;
  const { classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") return <CoursePageV2 id={Number(id)} initialDialog={{ kind: "level" }} />;
  return <LevelForm courseId={Number(id)} />;
}
