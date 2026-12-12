import CourseForm from "@/components/offline-courses/CourseForm";
import CoursesSettingsV2 from "@/components/v2/settings/CoursesSettingsV2";
import SettingsFrameV2 from "@/components/v2/settings/SettingsFrameV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// ?name=... — kurs nomini oldindan to'ldirish uchun (buyurtma detalidagi fan
// hali kurslar ro'yxatida bo'lmaganda o'sha yerdan shu manzilga o'tiladi).
// YANGI VERSIYADA (59-qism) — «Sozlamalar → Kurslar», yangi kurs qatori shu nom bilan ochiq
// (rang va filial narxlari — saqlangach qatorning «⋯» menyusidan); `?classic=1` — eski forma.
export default async function Page({ searchParams }: { searchParams: Promise<{ name?: string; classic?: string }> }) {
  const { name, classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") {
    return (
      <SettingsFrameV2 current="/offline-courses">
        <CoursesSettingsV2 initialNewName={name ?? ""} />
      </SettingsFrameV2>
    );
  }
  return <CourseForm initialName={name} />;
}
