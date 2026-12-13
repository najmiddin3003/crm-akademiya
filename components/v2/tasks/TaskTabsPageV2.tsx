"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "@/components/ui/Link";
import { usePathname, useRouter } from "next/navigation";
import { AlertTriangle, ListChecks, MoreHorizontal, Plus, RefreshCw } from "lucide-react";
import { NoticeBar, PageHead, PageShell } from "@/components/v2/students/lists/listKit";
import ActionMenu, { type ActionMenuEntry } from "@/components/v2/ui/ActionMenu";
import { primaryBtn, secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import { useStaffFmt } from "@/components/staff-tasks/format";
import { useStaffTasksData, useStaffTasksDrawer } from "@/components/staff-tasks/useStaffTasksCore";
import type { StaffTaskSettings } from "@/lib/staffTasks";
import TaskActionDialogV2 from "./TaskActionDialogV2";
import TaskDetailDrawerV2 from "./TaskDetailDrawerV2";
import TaskFinesV2 from "./TaskFinesV2";
import TaskFormDialogV2 from "./TaskFormDialogV2";
import TaskSettingsV2 from "./TaskSettingsV2";
import TaskStatsV2 from "./TaskStatsV2";
import TaskTypesDialogV2 from "./TaskTypesDialogV2";

// YANGI VERSIYA — Topshiriqlar → «Jarimalar», «Statistika», «Sozlamalar» sahifa ramkasi
// (12.12.2026, 79-qism). Eski components/staff-tasks/StaffTasksPage.tsx o'rniga (u o'zgarmadi —
// eski dizayn ishlatadi). Ochiladigan joy: /tasks?tab=fines|stats|settings
// Saqlandi: ma'lumot yadrosi (useStaffTasksData/useStaffTasksDrawer), tablar tarkibi rolga
// qarab (direktor — 4, rahbar — 3, xodim — «…im» nomlari), jarimani bekor qilish oynasi,
// topshiriq turlari paneli (./TaskTypesDialogV2), batafsil panel (./TaskDetailDrawerV2). Yangi: TasksV2 sarlavhasi + tablar chiziq ko'rinishida; «Topshiriqlar»
// tabi `/tasks` (yangi ro'yxat)ga olib boradi.

type TabKey = "list" | "fines" | "stats" | "settings";
export type TaskTabKey = Exclude<TabKey, "list">;

export default function TaskTabsPageV2({ tab }: { tab: TaskTabKey }) {
  const fmt = useStaffFmt();
  const { t } = fmt;
  const router = useRouter();
  const pathname = usePathname();

  const core = useStaffTasksData();
  const { data, error, nowMs, reloadKey, load, viewer, role, mgr } = core;
  const hrefFor = (k: TabKey) => (k === "list" ? pathname : `${pathname}?tab=${k}`);
  const dr = useStaffTasksDrawer({ core, cleanHref: hrefFor(tab), fmt });
  const { drawer, setDrawer, action, setAction, openTask, closeDrawer, listTask, detailFor, detailError } = dr;
  const [typesOpen, setTypesOpen] = useState(false);

  const tabs = useMemo((): { key: TabKey; label: string }[] => {
    if (role === "direktor")
      return [
        { key: "list", label: "Topshiriqlar" },
        { key: "fines", label: "Jarimalar" },
        { key: "stats", label: "Statistika" },
        { key: "settings", label: "Sozlamalar" },
      ];
    if (role === "rahbar")
      return [
        { key: "list", label: "Topshiriqlar" },
        { key: "fines", label: "Jarimalar" },
        { key: "stats", label: "Statistika" },
      ];
    return [
      { key: "list", label: "Topshiriqlarim" },
      { key: "fines", label: "Jarimalarim" },
      { key: "stats", label: "Statistikam" },
    ];
  }, [role]);

  // «Sozlamalar» faqat direktorga: boshqa rol (eski sahifadagidek) ro'yxatga qaytadi.
  const forbidden = !!viewer && tab === "settings" && role !== "direktor";
  useEffect(() => {
    if (forbidden) router.replace(pathname, { scroll: false });
  }, [forbidden, router, pathname]);

  const sub = !viewer
    ? ""
    : role === "direktor"
      ? t("Direktor, barcha filiallar")
      : role === "rahbar"
        ? t("Rahbar, {branches}", {
            branches: (data?.branches ?? []).filter((b) => viewer.branchIds?.includes(b.id)).map((b) => b.name).join(", "),
          })
        : t("Xodim: {name}", { name: viewer.name || "—" });

  const moreMenu: ActionMenuEntry[] = [{ key: "types", label: t("O'quvchi vazifalari turlari"), icon: ListChecks, onSelect: () => setTypesOpen(true) }];

  const actions = mgr ? (
    <>
      <ActionMenu items={moreMenu} label={t("Qo'shimcha amallar")} width={248}>
        {(trigger) => (
          <button type="button" {...trigger} title={t("Qo'shimcha amallar")} aria-label={t("Qo'shimcha amallar")} className={secondaryIcon}>
            <MoreHorizontal className="size-4" strokeWidth={1.75} />
          </button>
        )}
      </ActionMenu>
      <button type="button" onClick={() => setDrawer({ mode: "form", id: null })} className={primaryBtn}>
        <Plus className="size-4" strokeWidth={2} aria-hidden />
        {t("Topshiriq berish")}
      </button>
    </>
  ) : undefined;

  return (
    <PageShell flow>
      <PageHead title={t("Topshiriqlar")} subtitle={sub || " "} actions={actions} />

      {/* Tablar — «Topshiriqlar» yangi ro'yxatga (/tasks) qaytaradi */}
      <nav role="tablist" aria-label={t("Topshiriqlar")} className="-mb-1 flex gap-1 overflow-x-auto border-b border-v2-border">
        {tabs.map((x) => {
          const on = x.key === tab;
          return (
            <Link
              key={x.key}
              href={hrefFor(x.key)}
              replace
              scroll={false}
              role="tab"
              aria-selected={on}
              className={`-mb-px inline-flex h-10 shrink-0 items-center whitespace-nowrap border-b-2 px-3 text-v2-body font-medium transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
                on ? "border-v2-brand text-v2-brand-text" : "border-transparent text-v2-text-2 hover:text-v2-text"
              }`}
            >
              {t(x.label)}
            </Link>
          );
        })}
      </nav>

      {error && (
        <div role="alert" className="flex flex-wrap items-center gap-3 rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-text">
          <AlertTriangle className="size-4 shrink-0 text-v2-danger" strokeWidth={2} aria-hidden />
          <span className="min-w-0 flex-1">{t(error)}</span>
          <button type="button" onClick={() => void load()} className={secondaryBtn}>
            <RefreshCw className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Qayta urinish")}
          </button>
        </div>
      )}

      {viewer && role === "xodim" && viewer.employeeId === null && (
        <NoticeBar>{t("Hisobingiz xodimlar ro'yxatiga bog'lanmagan — sizga topshiriq berib bo'lmaydi. Administratorga murojaat qiling.")}</NoticeBar>
      )}

      {/* Tab tarkibi: viewer kelmaguncha (yoki ruxsat yo'q bo'lsa) hech narsa chizilmaydi — eski sahifadagidek */}
      {!viewer && !error && <p className="text-v2-small text-v2-text-2">{t("Yuklanmoqda…")}</p>}
      {viewer && tab === "fines" && (
        <TaskFinesV2 viewer={viewer} nowMs={nowMs} fmt={fmt} reloadKey={reloadKey} onOpenTask={openTask} onCancelFine={(fine) => setAction({ kind: "fineCancel", fine })} />
      )}
      {viewer && tab === "stats" && <TaskStatsV2 viewer={viewer} branches={data?.branches ?? []} fmt={fmt} reloadKey={reloadKey} />}
      {viewer && tab === "settings" && role === "direktor" && (
        <TaskSettingsV2 fmt={fmt} onSaved={(s: StaffTaskSettings) => core.setData((d) => (d ? { ...d, settings: s } : d))} />
      )}

      {/* Jarima qatoridagi topshiriq nomi — batafsil panel (TasksV2 dagi bilan bir xil, 78-qism). */}
      {drawer?.mode === "detail" && data && (
        <TaskDetailDrawerV2
          state={drawer}
          listTask={listTask}
          detail={detailFor}
          detailError={detailError}
          branches={data.branches}
          settings={data.settings}
          nowMs={nowMs}
          fmt={fmt}
          onClose={closeDrawer}
          onMode={setDrawer}
          onAction={(task, kind) => setAction({ kind, task })}
        />
      )}

      {drawer?.mode === "form" && data && (drawer.id === null || listTask) && (
        <TaskFormDialogV2
          key={`${drawer.id ?? "new"}`}
          task={drawer.id === null ? null : (detailFor ?? listTask)}
          initialEmployeeIds={drawer.id === null && drawer.employeeId ? [drawer.employeeId] : undefined}
          employees={data.employees}
          branches={data.branches}
          settings={data.settings}
          nowMs={nowMs}
          fmt={fmt}
          onClose={() => (drawer.id === null ? closeDrawer() : setDrawer({ mode: "detail", id: drawer.id }))}
          onCreated={dr.onCreated}
          onUpdated={dr.onUpdated}
        />
      )}

      {action && (
        <TaskActionDialogV2
          target={action}
          nowMs={nowMs}
          fmt={fmt}
          onClose={() => setAction(null)}
          onTaskDone={dr.onTaskDone}
          onFineDone={dr.onFineDone}
        />
      )}

      {typesOpen && <TaskTypesDialogV2 onClose={() => setTypesOpen(false)} />}
    </PageShell>
  );
}
