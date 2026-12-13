import EduCategoriesPage from "@/components/eduCategories/EduCategoriesPage";
import CategoriesV2 from "@/components/v2/settings/CategoriesV2";
import SettingsFrameV2 from "@/components/v2/settings/SettingsFrameV2";
import StudentCategoriesV2 from "@/components/v2/settings/StudentCategoriesV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — «Sozlamalar → O'quv → Kategoriyalar» (24-qism, 13.11.2026): KURS
// kategoriyalari va ularning oylik narxlari (`offline_courses.category` + darajalar narxi).
// O'quvchi kartasidagi «Kategoriya» (`edu_categories`) — boshqa ro'yxat: `?tab=oquvchi` bilan
// «O'quvchi toifalari» (91-qism, StudentCategoriesV2.tsx) ochiladi. Boshqa `?tab=` va
// `?classic=1` — eski sahifa. Eski versiyada — o'zgarmagan.
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { tab, classic } = await searchParams;
  if (classic !== "1" && (await currentUiVersion()) === "v2") {
    if (!tab) {
      return (
        <SettingsFrameV2 current="/edu-category">
          <CategoriesV2 />
        </SettingsFrameV2>
      );
    }
    if (tab === "oquvchi") {
      return (
        <SettingsFrameV2 current="/edu-category">
          <StudentCategoriesV2 />
        </SettingsFrameV2>
      );
    }
  }
  return <EduCategoriesPage />;
}
