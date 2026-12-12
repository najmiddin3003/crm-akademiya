import { Suspense } from "react";
import GroupDetailPage from "@/components/groups/GroupDetailPage";
import GroupDetailV2 from "@/components/v2/groups/detail/GroupDetailV2";
import type { GroupExtra } from "@/components/v2/groups/detail/GroupExtrasV2";
import { currentUiVersion } from "@/lib/uiVersionServer";

// Suspense SHART: GroupDetailPage tab holatini manzildan o'qiydi
// (`useSearchParams`), Next esa bunday komponentni Suspense chegarasisiz
// build paytida rad etadi.
//
// YANGI VERSIYA (24.10.2026, 10-qism): guruh yangi dizayndagi sahifada ochiladi
// (components/v2/groups/detail/GroupDetailV2.tsx, tablar `?tab=bugun|jurnal|oquvchilar`).
// Eski tab kalitlari: `students` → O'quvchilar, `attendance` → Davomat jurnali;
// `tasks`, `lesson`, `history` — Bugungi dars + «⋯» dagi o'sha panel ochiq (60-qism,
// EXTRA_OF_OLD_TAB). `?classic=1` va noma'lum tab — eski sahifa.

/** Eski tab kaliti → yangi sahifa tabi; yo'q — eski sahifa ochiladi. */
const V2_TAB_OF: Record<string, string> = {
  bugun: "bugun",
  jurnal: "jurnal",
  oquvchilar: "oquvchilar",
  students: "oquvchilar",
  attendance: "jurnal",
};

/** Eski sahifa tabi → yangi sahifadagi «⋯» paneli. */
const EXTRA_OF_OLD_TAB: Record<string, GroupExtra> = {
  tasks: "tasks",
  lesson: "lesson",
  history: "history",
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; classic?: string }>;
}) {
  const { id } = await params;
  const { tab, classic } = await searchParams;
  const extra = tab && Object.hasOwn(EXTRA_OF_OLD_TAB, tab) ? EXTRA_OF_OLD_TAB[tab] : undefined;
  const v2Tab = !tab || extra ? "bugun" : Object.hasOwn(V2_TAB_OF, tab) ? V2_TAB_OF[tab] : null;
  if (classic !== "1" && v2Tab && Number.isFinite(Number(id)) && (await currentUiVersion()) === "v2") {
    return <GroupDetailV2 id={Number(id)} initialTab={v2Tab} initialExtra={extra} />;
  }
  return (
    <Suspense fallback={null}>
      <GroupDetailPage id={Number(id)} />
    </Suspense>
  );
}
