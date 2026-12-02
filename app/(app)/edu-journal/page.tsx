import EduJournalV2 from "@/components/v2/academic/EduJournalV2";

// O'quv bo'limi → Dars jurnali (17-qism, 02.12.2026). Yangi sahifa — eski versiyasi yo'q, ikkala versiyada ham shu
// ko'rinish. `?groupId=<guruh>&month=YYYY-MM` — shu guruh va oy ochiladi. Ma'lumot — /api/edu-journal (lib/eduJournal.ts).
export default async function Page({ searchParams }: { searchParams: Promise<{ groupId?: string; month?: string }> }) {
  const { groupId, month } = await searchParams;
  return <EduJournalV2 initialGroupId={Number(groupId) || undefined} initialMonth={month && /^\d{4}-\d{2}$/.test(month) ? month : undefined} />;
}
