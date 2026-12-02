import type { Db } from "mongodb";
import { groupWeekdays } from "@/lib/attendance";
import { courseLevelNames } from "@/lib/courseLevels";
import { groupLabel } from "@/lib/groups";
import { uzDateIso } from "@/lib/uzTime";

// KURS DASTURI (17-qism, «O'quv bo'limi → Kurs dasturi», 02.12.2026) — har kurs va bosqich uchun mavzular
// ketma-ketligi. Dars jurnalida (o'qituvchining dars oynasi) mavzu shu ro'yxatdan tanlanadi.
//
// YANGI KOLLEKSIYA `course_programs`:
//   { id, courseId, course, level, levelKey, topics: [{id, title, lessons}], nextTopicId,
//     createdAt, createdBy, updatedAt, by }
//   • kurs — `offline_courses.id` (nomi `course` da nusxa — ko'rsatish uchun); bosqich — `offline_courses.levels[].name`
//     (memory «kurs-bosqichlari»: bosqich manbasi shu, filial bayroqlari TEKSHIRILMAYDI); `level = ""` — bosqichsiz
//     («Umumiy») dastur, bosqichi bo'sh guruhlar uchun;
//   • bir kurs + bosqichga BITTA dastur — `{courseId, levelKey}` noyob indeks (`levelKey` — kichik harfli bosqich);
//   • mavzu `id` — dastur ichida barqaror raqam (`nextTopicId` dan). Tartib o'zgarsa ham jurnaldagi havola
//     (`lesson_topics.programTopicId`) buzilmaydi; ko'rsatiladigan № — joriy tartibdagi o'rni;
//   • `updatedAt` — bir vaqtda ikki oynada tahrirlashda eskisi yangisini bosib ketmasin (saqlashda tekshiriladi).
//
// GURUH → DASTUR: guruhning `course` (nom) → `offline_courses` (lib/courseLevels.ts findCourseByName) → `courseId`;
// `level` → `levelKey`. Guruh kursi ro'yxatda bo'lmasa — dasturi yo'q.
//
// JURNAL YOZUVI (`lesson_topics`, lib/teacherDesk.ts): dasturdan tanlangan mavzu `programId`, `programTopicId`,
// `programNo` (saqlangan paytdagi №) bilan yoziladi; erkin matn — bu maydonlarsiz.

export const COURSE_PROGRAMS = "course_programs";
export const LESSON_TOPICS_COLLECTION = "lesson_topics";

export const PROGRAM_LIMITS = { topics: 300, title: 200, lessons: 20 } as const;

export interface ProgramTopic {
  id: number;
  title: string;
  /** Davomiyligi — necha dars. */
  lessons: number;
}

export interface CourseProgram {
  id: number;
  courseId: number;
  course: string;
  level: string;
  topics: ProgramTopic[];
  updatedAt: string;
  by: string;
}

export const normKey = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[ʻʼ`‘’']/g, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Indekslar SHU YERDA va kutib yaratiladi (lib/gamification/db.ts naqshi): `{courseId, levelKey}` noyob indeksi
 * birinchi yozuvdan OLDIN turishi kerak — aks holda bir kurs-bosqichga ikki dastur ochilib qolishi mumkin.
 */
let ready: Promise<void> | null = null;
export function ensureProgramIndexes(db: Db): Promise<void> {
  if (!ready) {
    ready = Promise.all([
      db.collection(COURSE_PROGRAMS).createIndex({ id: 1 }, { unique: true }),
      db.collection(COURSE_PROGRAMS).createIndex({ courseId: 1, levelKey: 1 }, { unique: true }),
      // Jurnal: guruh bo'yicha sanalar (oy, dastur progressi). lib/mongodb.ts da lesson_topics indeksi yo'q edi.
      db.collection(LESSON_TOPICS_COLLECTION).createIndex({ groupId: 1, date: 1 }),
    ]).then(
      () => undefined,
      (e) => {
        ready = null;
        throw e;
      },
    );
  }
  return ready;
}

function toProgram(d: Record<string, unknown>): CourseProgram {
  return {
    id: Number(d.id),
    courseId: Number(d.courseId),
    course: String(d.course ?? ""),
    level: String(d.level ?? ""),
    topics: ((d.topics as ProgramTopic[]) ?? []).map((x) => ({ id: Number(x.id), title: String(x.title ?? ""), lessons: Math.max(1, Number(x.lessons) || 1) })),
    updatedAt: String(d.updatedAt ?? ""),
    by: String(d.by ?? ""),
  };
}

export async function loadPrograms(db: Db): Promise<CourseProgram[]> {
  const rows = await db.collection(COURSE_PROGRAMS).find({}, { projection: { _id: 0 } }).sort({ courseId: 1, levelKey: 1 }).toArray();
  return rows.map((r) => toProgram(r));
}

export async function loadProgram(db: Db, id: number): Promise<CourseProgram | null> {
  const d = await db.collection(COURSE_PROGRAMS).findOne({ id }, { projection: { _id: 0 } });
  return d ? toProgram(d) : null;
}

export interface CourseRow {
  id: number;
  name: string;
  levels: string[];
}

export async function loadCourses(db: Db): Promise<CourseRow[]> {
  const rows = await db.collection("offline_courses").find({}, { projection: { _id: 0, id: 1, name: 1, levels: 1 } }).sort({ id: 1 }).toArray();
  return rows
    .map((c) => ({ id: Number(c.id), name: String(c.name ?? "").trim(), levels: courseLevelNames(c as unknown as { name: string; levels?: { name: string }[] }) }))
    .filter((c) => c.name);
}

/** Guruhning kursi (`offline_courses.id`) — nomi bo'yicha; topilmasa null. */
export function courseIdOf(courses: CourseRow[], courseName: string): number | null {
  // lib/courseLevels.ts findCourseByName bilan bir xil qoida (nom, katta-kichik harfsiz).
  const key = courseName.trim().toLowerCase();
  return key ? (courses.find((c) => c.name.toLowerCase() === key)?.id ?? null) : null;
}

/** Guruhga mos dastur (kurs + bosqich). */
export function programOfGroup(programs: CourseProgram[], courses: CourseRow[], g: { course?: string; level?: string }): CourseProgram | null {
  const cid = courseIdOf(courses, String(g.course ?? ""));
  if (cid === null) return null;
  const lk = normKey(g.level);
  return programs.find((p) => p.courseId === cid && normKey(p.level) === lk) ?? null;
}

/** Bitta guruh uchun — kurs va dasturlarni o'zi o'qiydi (dars oynasi). */
export async function programForGroup(db: Db, g: { course?: string; level?: string }): Promise<CourseProgram | null> {
  const courses = await loadCourses(db);
  const cid = courseIdOf(courses, String(g.course ?? ""));
  if (cid === null) return null;
  await ensureProgramIndexes(db);
  const d = await db.collection(COURSE_PROGRAMS).findOne({ courseId: cid, levelKey: normKey(g.level) }, { projection: { _id: 0 } });
  return d ? toProgram(d) : null;
}

/* ─────────────────────────── Guruhning dastur bo'yicha holati ─────────────────────────── */

export interface TopicEntry {
  groupId: number;
  date: string;
  topic: string;
  note: string;
  by: string;
  at: string;
  programId: number | null;
  programTopicId: number | null;
  programNo: number | null;
}

export function toEntry(d: Record<string, unknown>): TopicEntry {
  const n = (v: unknown) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));
  return {
    groupId: Number(d.groupId),
    date: String(d.date ?? ""),
    topic: String(d.topic ?? ""),
    note: String(d.note ?? ""),
    by: String(d.by ?? ""),
    at: String(d.at ?? ""),
    programId: n(d.programId),
    programTopicId: n(d.programTopicId),
    programNo: n(d.programNo),
  };
}

export interface ProgramProgress {
  /** O'tilgan mavzular: topicId → birinchi o'tilgan sana. */
  passed: Map<number, string>;
  /** Joriy tartibdagi eng katta o'tilgan № («2-mavzuda»), hali yo'q — 0. */
  position: number;
  /** Dastur bo'yicha keyingi (birinchi o'tilmagan) mavzu. */
  next: { topic: ProgramTopic; no: number } | null;
  /** Dastur bo'yicha birinchi yozuv sanasi. */
  since: string | null;
}

/** `entries` — shu guruhning jurnal yozuvlari (istalgan tartibda). */
export function progressOf(program: CourseProgram, entries: TopicEntry[]): ProgramProgress {
  const ids = new Set(program.topics.map((x) => x.id));
  const passed = new Map<number, string>();
  let since: string | null = null;
  for (const e of [...entries].sort((a, b) => a.date.localeCompare(b.date))) {
    if (e.programId !== program.id || e.programTopicId === null || !ids.has(e.programTopicId)) continue;
    if (!passed.has(e.programTopicId)) passed.set(e.programTopicId, e.date);
    if (since === null) since = e.date;
  }
  let position = 0;
  program.topics.forEach((x, i) => {
    if (passed.has(x.id)) position = i + 1;
  });
  const ni = program.topics.findIndex((x) => !passed.has(x.id));
  return { passed, position, next: ni >= 0 ? { topic: program.topics[ni], no: ni + 1 } : null, since };
}

/**
 * Reja: `since` dan beri o'tgan darslar soni bo'yicha dastur qayerda bo'lishi kerak edi — birinchi k mavzuning
 * jami davomiyligi o'tgan darslarga sig'gan eng katta k. Orqada = reja − o'tilgan (manfiy bo'lsa 0).
 */
export function planOf(program: CourseProgram, passedCount: number, lessonsHeld: number): { expected: number; behind: number } {
  let sum = 0;
  let expected = 0;
  for (const x of program.topics) {
    sum += Math.max(1, x.lessons);
    if (sum > lessonsHeld) break;
    expected += 1;
  }
  return { expected, behind: Math.max(0, expected - passedCount) };
}

/** Joriy tartibdagi № (mavzu o'chirilgan bo'lsa — saqlangan №). */
export function currentNo(program: CourseProgram | null, e: Pick<TopicEntry, "programId" | "programTopicId" | "programNo">): number | null {
  if (program && e.programId === program.id && e.programTopicId !== null) {
    const i = program.topics.findIndex((x) => x.id === e.programTopicId);
    if (i >= 0) return i + 1;
  }
  return e.programNo;
}

/* ─────────────────────────── Sana yordamchilari ─────────────────────────── */

const weekdayOf = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
export const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86400_000).toISOString().slice(0, 10);

/**
 * Guruhning keyingi dars kuni: bugun dars kuni va bugungi mavzu hali yozilmagan bo'lsa — bugun, aks holda
 * keyingi dars kuni (14 kun ichida).
 */
export function nextLessonOf(day: string, today: string, todayWritten: boolean): string | null {
  const wds = groupWeekdays(day);
  if (!wds.length) return null;
  for (let i = todayWritten ? 1 : 0; i <= 14; i++) {
    const d = addDays(today, i);
    if (wds.includes(weekdayOf(d))) return d;
  }
  return null;
}

/** Haftasiga necha dars (guruh kunlari bo'yicha). */
export const perWeekOf = (day: string) => groupWeekdays(day).length;

/* ─────────────────────────── Katalog va dastur sahifasi ─────────────────────────── */

export interface ActiveGroup {
  id: number;
  name: string;
  course: string;
  level: string;
  day: string;
  time: string;
  room: string;
  teacher: string;
  branchId: number;
}

export function toActiveGroup(g: Record<string, unknown>): ActiveGroup {
  return {
    id: Number(g.id),
    name: String(g.name ?? ""),
    course: String(g.course ?? "").trim(),
    level: String(g.level ?? "").trim(),
    day: String(g.day ?? ""),
    time: String(g.time ?? ""),
    room: String(g.room ?? ""),
    teacher: String(g.teacher ?? "").trim(),
    branchId: Number(g.branchId) || 1,
  };
}

/** «Madina Qosimjonova» → «Madina Q.» */
export function shortName(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length < 2) return p[0] ?? "";
  return `${p[0]} ${p[1].charAt(0).toUpperCase()}.`;
}

export const labelOf = (g: ActiveGroup) => groupLabel({ id: g.id, name: g.name, course: g.course });

export interface CatalogLevel {
  /** "" — bosqichsiz (umumiy). */
  level: string;
  program: { id: number; topics: number } | null;
  groups: number;
}
export interface CatalogCourse {
  id: number;
  name: string;
  levels: CatalogLevel[];
}

/** Chap ro'yxat: har kurs — bosqichlari (kurs hujjatidan) + bosqichsiz guruh/dastur bo'lsa «umumiy». */
export function buildCatalog(courses: CourseRow[], programs: CourseProgram[], groups: ActiveGroup[]): CatalogCourse[] {
  return courses.map((c) => {
    const myGroups = groups.filter((g) => courseIdOf(courses, g.course) === c.id);
    const myPrograms = programs.filter((p) => p.courseId === c.id);
    const names = [...c.levels];
    const extra = (lv: string) => {
      if (!names.some((n) => normKey(n) === normKey(lv))) names.push(lv);
    };
    // Bosqichi bo'sh guruh yoki shunday dastur — «umumiy»; kurs ro'yxatidan o'chirilgan bosqichning dasturi ham qolsin.
    for (const p of myPrograms) extra(p.level);
    if (myGroups.some((g) => !g.level)) extra("");
    // Bosqichsiz kursga (IT kabi) — umumiy qator doim (dastur ochish uchun).
    if (!names.length) names.push("");
    return {
      id: c.id,
      name: c.name,
      levels: names.map((lv) => {
        const p = myPrograms.find((x) => normKey(x.level) === normKey(lv)) ?? null;
        return { level: lv, program: p ? { id: p.id, topics: p.topics.length } : null, groups: myGroups.filter((g) => normKey(g.level) === normKey(lv)).length };
      }),
    };
  });
}

export interface ProgramGroupRow {
  id: number;
  label: string;
  teacher: string;
  teacherShort: string;
  course: string;
  perWeek: number;
  /** topicId → sana ("YYYY-MM-DD"). */
  passed: Record<number, string>;
  position: number;
  nextTopicId: number | null;
  nextDate: string | null;
}

/** «Shu dastur bo'yicha o'qiydi»: kurs+bosqich guruhlari va dasturdagi joyi. */
export async function programGroups(db: Db, program: CourseProgram | null, groups: ActiveGroup[]): Promise<ProgramGroupRow[]> {
  if (!groups.length) return [];
  const today = uzDateIso();
  const gids = groups.map((g) => g.id);
  const entries = (await db.collection(LESSON_TOPICS_COLLECTION).find({ groupId: { $in: gids } }, { projection: { _id: 0 } }).toArray()).map(toEntry);
  return groups.map((g) => {
    const mine = entries.filter((e) => e.groupId === g.id);
    const pr = program ? progressOf(program, mine) : null;
    return {
      id: g.id,
      label: labelOf(g),
      teacher: g.teacher,
      teacherShort: shortName(g.teacher),
      course: g.course,
      perWeek: perWeekOf(g.day),
      passed: pr ? Object.fromEntries(pr.passed) : {},
      position: pr?.position ?? 0,
      nextTopicId: pr?.next?.topic.id ?? null,
      nextDate: nextLessonOf(g.day, today, mine.some((e) => e.date === today)),
    };
  });
}

/* ─────────────────────────── Yozish ─────────────────────────── */

type Fail = { ok: false; error: string; status?: number };

export async function createProgram(db: Db, by: string, b: Record<string, unknown>): Promise<{ ok: true; id: number } | Fail> {
  await ensureProgramIndexes(db);
  const courses = await loadCourses(db);
  const course = courses.find((c) => c.id === Number(b.courseId));
  if (!course) return { ok: false, error: "Kurs topilmadi" };
  const raw = String(b.level ?? "").trim();
  // Bosqich kurs ro'yxatidan (kanonik yozilish bilan); bo'sh — bosqichsiz dastur.
  const level = raw ? course.levels.find((l) => normKey(l) === normKey(raw)) : "";
  if (level === undefined) return { ok: false, error: "Bu bosqich kursda yo'q" };
  const titles = Array.isArray(b.topics) ? (b.topics as unknown[]).map((x) => String(x ?? "").trim().slice(0, PROGRAM_LIMITS.title)).filter(Boolean) : [];
  if (titles.length > PROGRAM_LIMITS.topics) return { ok: false, error: `Mavzular ${PROGRAM_LIMITS.topics} tadan oshmasin` };
  const topics = titles.map((title, i) => ({ id: i + 1, title, lessons: 1 }));
  // `updatedAt` — versiya belgisi ham (ms aniqlikda: bir soniyada ikki saqlash farqlansin).
  const now = new Date().toISOString();
  for (let attempt = 0; attempt < 5; attempt++) {
    const last = await db.collection(COURSE_PROGRAMS).find({}, { projection: { _id: 0, id: 1 } }).sort({ id: -1 }).limit(1).toArray();
    const id = (Number(last[0]?.id) || 0) + 1;
    try {
      await db.collection(COURSE_PROGRAMS).insertOne({
        id,
        courseId: course.id,
        course: course.name,
        level,
        levelKey: normKey(level),
        topics,
        nextTopicId: topics.length + 1,
        createdAt: now,
        createdBy: by,
        updatedAt: now,
        by,
      });
      return { ok: true, id };
    } catch (e) {
      if ((e as { code?: number } | null)?.code !== 11000) throw e;
      if (await db.collection(COURSE_PROGRAMS).findOne({ courseId: course.id, levelKey: normKey(level) }, { projection: { _id: 1 } }))
        return { ok: false, error: "Bu kurs va bosqich uchun dastur allaqachon bor", status: 409 };
    }
  }
  return { ok: false, error: "Dasturni saqlab bo'lmadi — qayta urinib ko'ring" };
}

/**
 * Mavzular ro'yxatini butunligicha saqlaydi (qo'shish, tahrir, o'chirish, tartib — bitta yo'l). Yangi mavzu
 * `id` siz keladi — `nextTopicId` dan raqam oladi. `updatedAt` mos kelmasa — 409 (boshqa oynada o'zgargan).
 */
export async function saveProgramTopics(db: Db, by: string, b: Record<string, unknown>): Promise<{ ok: true; program: CourseProgram } | Fail> {
  const id = Number(b.id);
  const doc = await db.collection(COURSE_PROGRAMS).findOne({ id }, { projection: { _id: 0 } });
  if (!doc) return { ok: false, error: "Dastur topilmadi", status: 404 };
  if (String(b.updatedAt ?? "") !== String(doc.updatedAt ?? "")) return { ok: false, error: "Dastur boshqa oynada o'zgargan — sahifani yangilang", status: 409 };
  if (!Array.isArray(b.topics)) return { ok: false, error: "Mavzular ro'yxati kelmadi" };
  const list = b.topics as Record<string, unknown>[];
  if (list.length > PROGRAM_LIMITS.topics) return { ok: false, error: `Mavzular ${PROGRAM_LIMITS.topics} tadan oshmasin` };
  const known = new Set(((doc.topics as ProgramTopic[]) ?? []).map((x) => Number(x.id)));
  let nextId = Math.max(Number(doc.nextTopicId) || 1, ...[...known].map((x) => x + 1), 1);
  const seen = new Set<number>();
  const topics: ProgramTopic[] = [];
  for (const x of list) {
    const title = String(x.title ?? "").trim().slice(0, PROGRAM_LIMITS.title);
    if (!title) return { ok: false, error: "Mavzu nomini yozing" };
    const lessons = Math.round(Number(x.lessons));
    if (!Number.isFinite(lessons) || lessons < 1 || lessons > PROGRAM_LIMITS.lessons) return { ok: false, error: `Davomiyligi 1 dan ${PROGRAM_LIMITS.lessons} darsgacha bo'lsin` };
    let tid = Number(x.id);
    // Faqat shu dasturdagi mavjud raqam saqlanadi; begona/takror raqam — yangi mavzu.
    if (!Number.isInteger(tid) || !known.has(tid) || seen.has(tid)) tid = nextId++;
    seen.add(tid);
    topics.push({ id: tid, title, lessons });
  }
  const now = new Date().toISOString();
  const r = await db.collection(COURSE_PROGRAMS).findOneAndUpdate(
    { id, updatedAt: doc.updatedAt },
    { $set: { topics, nextTopicId: nextId, updatedAt: now, by } },
    { returnDocument: "after", projection: { _id: 0 } },
  );
  if (!r) return { ok: false, error: "Dastur boshqa oynada o'zgargan — sahifani yangilang", status: 409 };
  return { ok: true, program: toProgram(r) };
}

export async function deleteProgram(db: Db, id: number): Promise<{ ok: true } | Fail> {
  const r = await db.collection(COURSE_PROGRAMS).deleteOne({ id });
  if (!r.deletedCount) return { ok: false, error: "Dastur topilmadi", status: 404 };
  // Jurnal yozuvlari o'chmaydi: mavzu matni va saqlangan № (`programNo`) ularda qoladi.
  return { ok: true };
}
