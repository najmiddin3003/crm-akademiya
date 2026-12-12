import BirthdaysPage from "@/components/birthdays/BirthdaysPage";
import BirthdaysV2 from "@/components/v2/birthdays/BirthdaysV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Yangi versiyada — components/v2/birthdays/BirthdaysV2.tsx (61-qism): oylik kalendar /
// yillik kartalar, kun bosilsa o'ngdan panel. Eski versiya o'zgarmadi. Ma'lumot ikkalasida
// bitta (o'quvchilar — /api/pupils, xodimlar — /api/hr-employees/ref).
export default async function Page() {
  if ((await currentUiVersion()) === "v2") return <BirthdaysV2 />;
  return <BirthdaysPage />;
}
