import SalaryRunsPage from "@/components/finance/SalaryRunsPage";
import SalaryRunsV2 from "@/components/v2/finance/SalaryRunsV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — components/v2/finance/SalaryRunsV2.tsx (62-qism): chiqarishlar jadvali,
// qator bosilsa o'ngdan panel (xodimlar kesimi, chek), o'chirish tasdiq bilan. Eski versiya
// o'zgarmadi; ma'lumot va o'chirish so'rovi ikkalasida bitta (/api/salary-runs).
export default async function Page() {
  return (await currentUiVersion()) === "v2" ? <SalaryRunsV2 /> : <SalaryRunsPage />;
}
