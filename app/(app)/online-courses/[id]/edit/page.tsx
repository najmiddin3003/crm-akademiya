import CourseWizard from "@/components/online-courses/CourseWizard";
import OnlineCourseFormV2 from "@/components/v2/academic/OnlineCourseFormV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Onlayn kursni tahrirlash. YANGI VERSIYA (63-qism): yaratish formasi bilan bitta, holat o'zgarmaydi.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if ((await currentUiVersion()) === "v2") return <OnlineCourseFormV2 courseId={Number(id)} />;
  return <CourseWizard courseId={Number(id)} />;
}
