"use client";

import { useEffect, useRef, useState } from "react";
// Onest — dizayn shrifti (tokens.css → `--v2-font-sans: "Onest Variable"`). LOYIHA
// ICHIDAN (npm @fontsource-variable/onest, 20.10.2026; design/v2/SAVOLLAR.md 4):
// 17.10 dan beri brauzerda Google Fonts'dan olinardi, `next/font/google` esa build
// paytida yuklab prod build'ni yiqitardi. Fayl faqat matn shu shriftni so'raganda
// yuklanadi — eski versiya sahifalari uni olmaydi.
import "@fontsource-variable/onest/wght.css";
import { TaskInboxGate } from "@/components/shared/AppShell";
import { BranchProvider } from "@/components/shared/BranchContext";
import { NotificationsProvider } from "@/components/shared/NotificationsProvider";
import { PersonDirectoryProvider } from "@/components/shared/PersonDirectory";
import { NavbarSprite, SidebarSprite } from "@/components/shared/ShellSprites";
import { TaskInboxProvider } from "@/components/shared/TaskInboxProvider";
import TransferReturnNotice from "@/components/shared/TransferReturnNotice";
import { isPathAllowed } from "@/lib/permissions";
import { SIDEBAR_W_DEFAULT } from "@/lib/sidebarWidth";
import ReceiptHost from "@/components/v2/finance/ReceiptHost";
import AutoLock from "./AutoLock";
import { DevNoticeBanner, type UiTransitionInfo } from "./DevNotice";
import { CreateProvider } from "./CreateContext";
import MobileTabBarV2 from "./MobileTabBarV2";
import { ShellProvider } from "./ShellContext";
import SidebarResizer, { sidebarStyle } from "./SidebarResizer";
import SidebarV2 from "./SidebarV2";
import TopbarV2, { type ShellUserV2 } from "./TopbarV2";

// YANGI VERSIYA QOBIG'I (v2, 17.10.2026) — eski components/shared/AppShell.tsx
// o'rniga, foydalanuvchi «Yangi versiya» ni tanlaganda (lib/uiVersion.ts).
//
// Tuzilish dizayndagidek: yon menyu chapda TO'LIQ balandlikda (sahifa fonida),
// yuqori panel faqat o'ng ustunda. Provayderlar eski qobiq bilan bir xil —
// filial, bildirishnoma va topshiriqlar ikki versiyada bir manbadan.
//
// SAHIFALARNING ICHI HOZIRCHA ESKI: `data-ui="v2"` (yangi tokenlar, Onest
// shrifti, `color-scheme`) faqat menyu va panelda — kontent hududiga
// qo'yilmagan, ya'ni eski sahifalar o'z shrifti va ranglarida aynan
// avvalgidek chiziladi. Sahifa yangi dizaynga o'tkazilganda uning o'z ildizi
// `data-ui="v2"` oladi.
//
// Balandlik zanjiri eski qobiq bilan bir xil (globals.css → «QOTIB
// TURADIGAN JADVAL»): main — `.flex.flex-1.overflow-hidden` ichida
// `flex-1 overflow-y-auto`, aks holda `.page-frame` jadval sarlavhasi qotmaydi.
//
// TELEFONDA PASTKI MENYU (25-qism, ./MobileTabBarV2.tsx) — o'ng ustunning eng pastida, `main` dan keyin (oqimda,
// fixed emas): kontent uning ostida qolmaydi. Shu sabab qobiq balandligi `100dvh` — telefon brauzerida `100vh`
// manzil qatori ostiga kirib ketadi va pastki menyu ko'rinmay qolardi (dvh bilmaydigan brauzerda — h-screen).

export default function AppShellV2({
  children,
  permissions = null,
  user = null,
  isAdmin = false,
  features = {},
  devNotice = true,
  transition,
  sidebarWidth = SIDEBAR_W_DEFAULT,
}: {
  children: React.ReactNode;
  /** Rol ruxsatlari — app/(app)/layout.tsx dan. `null` = cheklovsiz. */
  permissions?: string[] | null;
  user?: ShellUserV2 | null;
  /** `users.role === "admin"` — `adminOnly` bo'limlar va MohirAI ogohlantirishlari uchun. */
  isAdmin?: boolean;
  /** Yoqilgan modullar — menyudagi `feature` bo'limlar uchun. */
  features?: Record<string, boolean>;
  /** «Yangi versiya ishlab chiqilmoqda» qatori — bugun yopilmagan bo'lsa (./DevNotice.tsx). */
  devNotice?: boolean;
  /** Yangi versiyaga o'tish sanasi — qator e'longa aylanadi (lib/uiDefault.ts, 138-qism). */
  transition?: UiTransitionInfo;
  /** Kompyuterdagi yon menyu eni — cookie'dan (lib/sidebarWidth.ts). */
  sidebarWidth?: number;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Kompyuterda yon menyuni yig'ish. Saqlanmaydi: sahifa yangilansa menyu
  // yana ochiq (o'tishlarda qobiq qayta yaratilmaydi — holat saqlanadi).
  const [collapsed, setCollapsed] = useState(false);
  // Yopilsa shu sahifada darhol yo'qoladi; qayta yuklanganda server cookie'ni ko'radi.
  const [noticeOpen, setNoticeOpen] = useState(devNotice);
  // Yon menyu eni — o'ng chekkasidan suriladi (./SidebarResizer), yozuvlar ham kattalashadi.
  const [sbWidth, setSbWidth] = useState(sidebarWidth);
  const asideRef = useRef<HTMLElement>(null);

  // Chekma menyu Esc bilan yopiladi.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const sidebarProps = { permissions, isAdmin, features };

  return (
    <PersonDirectoryProvider>
      <BranchProvider>
        <NotificationsProvider>
          <TaskInboxProvider>
            {/* Eski sahifalar ikonkalarni shu sprite'lardan oladi (components/shared/ShellSprites.tsx). */}
            <SidebarSprite />
            <AutoLock />
            <NavbarSprite />

            {/* Ruxsatlar (./ShellContext) va «+ Yangi» formalari (./CreateContext) — yuqori
                panel ham, sahifalar ham, qobiqdagi formalar ham ko'radi. */}
            <ShellProvider value={{ permissions, isAdmin }}>
              <CreateProvider>
                {/* `data-shell` — bildirishnomalar yangi uslubda chiqsin (components/ui/Toast.tsx → readV2). */}
                <div data-shell="v2" className="flex h-screen overflow-hidden" style={{ height: "100dvh" }}>
                  {!collapsed && (
                    <aside
                      ref={asideRef}
                      data-ui="v2"
                      style={sidebarStyle(sbWidth)}
                      className="relative hidden shrink-0 flex-col border-r border-v2-border bg-v2-bg font-v2 text-v2-text lg:flex"
                    >
                      <SidebarV2 {...sidebarProps} variant="desktop" onClose={() => setCollapsed(true)} />
                      <SidebarResizer asideRef={asideRef} width={sbWidth} onChange={setSbWidth} />
                    </aside>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col">
                    <TopbarV2
                      user={user}
                      permissions={permissions}
                      isAdmin={isAdmin}
                      features={features}
                      sidebarCollapsed={collapsed}
                      onExpandSidebar={() => setCollapsed(false)}
                      onOpenMenu={() => setDrawerOpen(true)}
                    />
                    {noticeOpen && <DevNoticeBanner onHide={() => setNoticeOpen(false)} transition={transition} />}
                    <div className="flex flex-1 overflow-hidden">
                      <main className="flex-1 overflow-y-auto">{children}</main>
                    </div>
                    <MobileTabBarV2
                      permissions={permissions}
                      isAdmin={isAdmin}
                      features={features}
                      cacheKey={user?.phone}
                      menuOpen={drawerOpen}
                      onOpenMenu={() => setDrawerOpen(true)}
                    />
                  </div>
                </div>

                {/* Telefon/planshet: yon menyu chekma oynada. */}
                {drawerOpen && (
                  <div data-ui="v2" className="fixed inset-0 z-50 font-v2 lg:hidden">
                    <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} aria-hidden />
                    <aside className="absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col border-r border-v2-border bg-v2-bg text-v2-text shadow-v2-md">
                      <SidebarV2
                        {...sidebarProps}
                        variant="drawer"
                        onClose={() => setDrawerOpen(false)}
                        onNavigate={() => setDrawerOpen(false)}
                      />
                    </aside>
                  </div>
                )}
              </CreateProvider>
            </ShellProvider>

            <TaskInboxGate />
            {/* «Pul qaytdi» — rahbar ko'chirmani bekor qilsa jo'natuvchi kassirga (eski qobiq bilan bitta komponent). */}
            <TransferReturnNotice enabled={isPathAllowed("/finance-cash", permissions)} v2 />
            {/* Formalar saqlangach toastdagi «Chekni ko'rish» — chek shu yerda ochiladi. */}
            <ReceiptHost />
          </TaskInboxProvider>
        </NotificationsProvider>
      </BranchProvider>
    </PersonDirectoryProvider>
  );
}
