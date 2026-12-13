"use client";

import { useSearchParams } from "next/navigation";
import TaskTabsPageV2, { type TaskTabKey } from "./TaskTabsPageV2";
import TasksV2 from "./TasksV2";

// YANGI VERSIYADA /tasks: ro'yxat — TasksV2; Jarimalar, Statistika, Sozlamalar
// (`?tab=fines|stats|settings`) — yangi sahifa ramkasi (TaskTabsPageV2, 79-qism).
// Noma'lum `tab` — ro'yxat (eski sahifa ham shunday qilardi).
const TABS: readonly TaskTabKey[] = ["fines", "stats", "settings"];

export default function TasksRouteV2() {
  const tab = useSearchParams().get("tab");
  const key = TABS.find((k) => k === tab);
  return key ? <TaskTabsPageV2 tab={key} /> : <TasksV2 />;
}
