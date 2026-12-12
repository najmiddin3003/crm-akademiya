import CourseWizard from "@/components/online-courses/CourseWizard";
import OnlineCourseFormV2 from "@/components/v2/academic/OnlineCourseFormV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Onlayn kurs yaratish. YANGI VERSIYA (63-qism): bitta sahifali forma, kurs qoralama bo'lib yaratiladi
// (components/v2/academic/OnlineCourseFormV2.tsx); eskisi — 4 bosqichli g'ilofchi.
export default async function Page() {
  if ((await currentUiVersion()) === "v2") return <OnlineCourseFormV2 />;
  return <CourseWizard />;
}
