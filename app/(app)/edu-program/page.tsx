import EduProgramV2 from "@/components/v2/academic/EduProgramV2";

// O'quv bo'limi → Kurs dasturi (17-qism, 02.12.2026). Yangi sahifa — eski versiyasi yo'q, ikkala versiyada ham shu
// ko'rinish. `?course=<offline_courses.id>&level=<bosqich>` — shu dastur ochiladi (Dars jurnalidagi havola).
// Ma'lumot — /api/edu-program (lib/courseProgram.ts).
export default async function Page({ searchParams }: { searchParams: Promise<{ course?: string; level?: string }> }) {
  const { course, level } = await searchParams;
  return <EduProgramV2 initialCourseId={Number(course) || undefined} initialLevel={level ?? undefined} />;
}
