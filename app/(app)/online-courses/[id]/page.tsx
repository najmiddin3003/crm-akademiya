import CourseDetail from "@/components/online-courses/CourseDetail";
import OnlineCourseViewV2 from "@/components/v2/academic/OnlineCourseViewV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Onlayn kurs sahifasi. YANGI VERSIYA (63-qism): kurs haqida, tuzilma, ko'rsatkichlar, guruh biriktirish,
// e'lon qilish va o'chirish (components/v2/academic/OnlineCourseViewV2.tsx).
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if ((await currentUiVersion()) === "v2") return <OnlineCourseViewV2 courseId={Number(id)} />;
  return <CourseDetail courseId={Number(id)} />;
}
