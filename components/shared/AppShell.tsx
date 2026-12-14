"use client";

import { useState } from "react";
import Sidebar from "@/components/shared/Sidebar";
import Navbar, { type ShellUser } from "@/components/shared/Navbar";
import { PersonDirectoryProvider } from "@/components/shared/PersonDirectory";
import { BranchProvider } from "@/components/shared/BranchContext";
import { NotificationsProvider } from "@/components/shared/NotificationsProvider";
import { TaskInboxProvider, useTaskInbox } from "@/components/shared/TaskInboxProvider";
import TaskInboxModal from "@/components/shared/TaskInboxModal";
import TransferReturnNotice from "@/components/shared/TransferReturnNotice";
import TransitionNoticeV1 from "@/components/shared/TransitionNoticeV1";
import { isPathAllowed } from "@/lib/permissions";

// Umumiy qobiq (Navbar + Sidebar), app/layout.tsx orqali barcha sahifalarga
// o'raladi. Har bir sahifa endi o'zining nomlangan route papkasida (masalan
// app/tasks/page.tsx) yashaydi va Sidebar/Navbar ular bilan <Link> orqali
// bog'lanadi — bu yerda faqat mobil menyu ochiq/yopiqligi boshqariladi.
//
// Struktura referens saytdagidek (akademiya.edutizim.uz): header BUTUN
// kenglikda tepada turadi va logo ham uning ichida bo'ladi, sidebar esa
// header ostidan boshlanadi. Ilgari teskari edi — sidebar to'liq balandlikda
// chapda turib, logo o'zida saqlanardi va header faqat o'ngdagi joyni
// egallardi.
export default function AppShell({
  children,
  permissions = null,
  user = null,
  isAdmin = false,
  features = {},
  canSwitchUi = false,
  transition = null,
}: {
  children: React.ReactNode;
  /** Rol ruxsatlari — app/(app)/layout.tsx dan keladi. `null` = cheklovsiz. */
  permissions?: string[] | null;
  /** Joriy foydalanuvchi — o'sha layout'dan. `null` faqat testlarda. */
  user?: ShellUser | null;
  /** `users.role === "admin"` — sidebar'dagi `adminOnly` bo'limlar uchun. */
  isAdmin?: boolean;
  /** Yoqilgan modullar — sidebar'dagi `feature` bo'limlar uchun (layout'dan). */
  features?: Record<string, boolean>;
  /** Yangi versiyaga o'tish almashtirgichi ko'rinsinmi (lib/uiVersionServer.ts). */
  canSwitchUi?: boolean;
  /** Yangi versiyaga o'tish e'loni — sana qo'yilgan va bugun yopilmagan bo'lsa (lib/uiDefault.ts, 138-qism). */
  transition?: { from: string; active: boolean } | null;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  // PersonDirectoryProvider shu yerda — ism→profil xaritasi sessiyaga bir
  // marta yuklanib, barcha sahifalardagi <PersonLink> larga xizmat qiladi
  // (har sahifa o'zi so'rov yubormaydi).
  return (
    <PersonDirectoryProvider>
      {/* Filial tanlovi — navbar uni boshqaradi, sahifalar `useBranch()`
          orqali o'qiydi va tanlov o'zgarganda ma'lumotni qayta so'raydi. */}
      <BranchProvider>
      {/* Qo'ng'iroq paneli — Navbar ham, mobil chekma menyu ham BITTA
          manbadan o'qisin. Ilgari ikkalasi o'qilmaganlar sonini alohida
          hisoblardi va telefonda ikkita raqam bir-biriga zid bo'lardi.
          BranchProvider ICHIDA: filial almashtirilganda sahifa qayta
          yuklanadi, ya'ni bu ham qaytadan mount bo'ladi. */}
      <NotificationsProvider>
      {/* Xodimning shaxsiy topshiriq oynasi — navbardagi topshiriq ikonkasi,
          mobil menyu qatori va login'dan keyin o'zi ochiladigan modal shu
          provider'dan o'qiydi (components/shared/TaskInboxProvider.tsx). */}
      <TaskInboxProvider>
      <div className="flex h-screen flex-col overflow-hidden">
        <Navbar onOpenMobileMenu={() => setMobileOpen(true)} user={user} permissions={permissions} canSwitchUi={canSwitchUi} />
        {transition && <TransitionNoticeV1 from={transition.from} active={transition.active} />}
        <div className="flex flex-1 overflow-hidden">
          <Sidebar mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen} permissions={permissions} isAdmin={isAdmin} features={features} canSwitchUi={canSwitchUi} />
          <main className="flex-1 overflow-y-auto bg-secondary/30">{children}</main>
        </div>
      </div>
      <TaskInboxGate />
      {/* «Pul qaytdi» — rahbar ko'chirmani bekor qilsa jo'natuvchi kassirga
          (components/shared/TransferReturnNotice.tsx). Kassasiz xodim so'ramaydi. */}
      <TransferReturnNotice enabled={isPathAllowed("/finance-cash", permissions)} />
      </TaskInboxProvider>
      </NotificationsProvider>
      </BranchProvider>
    </PersonDirectoryProvider>
  );
}

/**
 * Modal FAQAT ochiq paytda mount bo'ladi (loyihadagi boshqa modallar kabi —
 * `{open && <XModal/>}`): yopiqda uning hisoblagich taymeri ham, holati
 * ham yashamaydi. Yangi versiya qobig'i (components/v2/shell/AppShellV2.tsx)
 * ham shuni ishlatadi.
 */
export function TaskInboxGate() {
  const { open } = useTaskInbox();
  return open ? <TaskInboxModal /> : null;
}
