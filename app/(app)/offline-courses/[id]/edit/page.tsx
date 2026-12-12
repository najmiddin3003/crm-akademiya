import CourseForm from "@/components/offline-courses/CourseForm";
import CoursePageV2 from "@/components/v2/academic/CoursePageV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Kursni tahrirlash. YANGI VERSIYADA (59-qism) — kurs sahifasi «Kursni tahrirlash» oynasi ochiq holda
// (components/v2/academic/CourseDialogsV2.tsx); `?classic=1` — eski to'liq sahifa forma.
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ classic?: string }> }) {
  const { id } = await params;
  const { classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") return <CoursePageV2 id={Number(id)} initialDialog={{ kind: "course" }} />;
  return <CourseForm courseId={Number(id)} />;
}
