import { NextResponse } from "next/server";
import {
  buildCatalog,
  courseIdOf,
  createProgram,
  deleteProgram,
  loadCourses,
  loadPrograms,
  normKey,
  programGroups,
  saveProgramTopics,
} from "@/lib/courseProgram";
import { activeGroups, eduContext } from "@/lib/eduAcademic";

// O'QUV BO'LIMI → KURS DASTURI (17-qism, /edu-program; lib/courseProgram.ts).
//   GET                                 — chap ro'yxat: kurslar → bosqichlar (mavzular soni, joriy filialdagi guruhlar)
//   GET ?view=detail&courseId=&level=   — tanlangan kurs+bosqich: dastur (yo'q — null) va shu bosqich guruhlari
//                                         (dasturdagi joyi, o'tilgan mavzular sanasi, keyingi dars kuni)
//   POST {action:"create", courseId, level, topics?: string[]}   — yangi dastur (bir kurs+bosqichga bitta)
//   POST {action:"save", id, updatedAt, topics:[{id?, title, lessons}]} — mavzular (qo'shish/tahrir/o'chirish/tartib)
//   POST {action:"delete", id}
// Ko'rish va tahrir — `/edu-program` bo'lim ruxsati yoki admin (lib/eduAcademic.ts).
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const c = await eduContext("/edu-program");
  if ("error" in c) return c.error;
  const { db, scope } = c;
  const sp = new URL(req.url).searchParams;
  const [courses, programs, groups] = await Promise.all([loadCourses(db), loadPrograms(db), activeGroups(db, scope)]);

  if (sp.get("view") === "detail") {
    const course = courses.find((x) => x.id === Number(sp.get("courseId")));
    if (!course) return NextResponse.json({ ok: false, error: "Kurs topilmadi" }, { status: 404 });
    const level = String(sp.get("level") ?? "");
    const lk = normKey(level);
    const program = programs.find((p) => p.courseId === course.id && normKey(p.level) === lk) ?? null;
    const mine = groups.filter((g) => courseIdOf(courses, g.course) === course.id && normKey(g.level) === lk);
    return NextResponse.json({ ok: true, course: { id: course.id, name: course.name }, level: program?.level ?? level, program, groups: await programGroups(db, program, mine) });
  }

  return NextResponse.json({ ok: true, courses: buildCatalog(courses, programs, groups) });
}

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return NextResponse.json({ ok: false, error: "So'rov o'qilmadi" }, { status: 400 });
  const c = await eduContext("/edu-program");
  if ("error" in c) return c.error;
  const { db, me } = c;
  const by = me.fullName || me.phone;
  const fail = (r: { error: string; status?: number }) => NextResponse.json({ ok: false, error: r.error }, { status: r.status ?? 400 });
  switch (b.action) {
    case "create": {
      const r = await createProgram(db, by, b);
      return r.ok ? NextResponse.json(r) : fail(r);
    }
    case "save": {
      const r = await saveProgramTopics(db, by, b);
      return r.ok ? NextResponse.json(r) : fail(r);
    }
    case "delete": {
      const r = await deleteProgram(db, Number(b.id));
      return r.ok ? NextResponse.json(r) : fail(r);
    }
    default:
      return fail({ error: "Noma'lum amal" });
  }
}
