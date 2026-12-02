import type { Db } from "mongodb";
import type { CurrentUser } from "@/lib/auth";
import { cameStatus, type AttendanceStatus } from "@/lib/attendance";
import type { BranchScope } from "@/lib/branchScope";
import {
  addDays,
  currentNo,
  LESSON_TOPICS_COLLECTION,
  labelOf,
  loadCourses,
  loadPrograms,
  nextLessonOf,
  courseIdOf,
  planOf,
  programOfGroup,
  progressOf,
  shortName,
  toEntry,
  type ActiveGroup,
  type CourseProgram,
  type TopicEntry,
} from "@/lib/courseProgram";
import { activeGroups, employeeIdsByName, groupPupils, normName } from "@/lib/eduAcademic";
import { uzDateIso } from "@/lib/uzTime";

// O'QUV BO'LIMI → DARS JURNALI (17-qism, /edu-journal). Jurnal — alohida yozuv emas, mavjud manbalarning yig'indisi:
//   • o'tilgan mavzu va izoh — `lesson_topics` (o'qituvchining dars oynasi, lib/teacherDesk.ts saveTopic; dasturdan
//     tanlangani `programTopicId` bilan — lib/courseProgram.ts);
//   • uy vazifasi — `group_tasks` (o'sha kuni berilgan, «Manba» turi emas — dars oynasi va Guruh → Topshiriqlar);
//   • davomat — `attendance` (keldi / belgilangan), kim va qachon — `attendance_history` dagi o'sha kunning
//     oxirgi yozuvi (lib/attendanceWrite.ts).
// Dars kuni = shu oyda davomati, mavzusi yoki vazifasi bor sana (bugungacha).
//
// «Rejaga mos / N mavzu orqada»: dastur bo'yicha birinchi yozuvdan beri o'tgan darslar soni (davomat yoki mavzu
// yozilgan kunlar) → birinchi k mavzuning davomiyligi shu songa sig'adigan k (reja); reja − o'tilgan = orqada.
// «<sana> yozilmagan» — oxirgi davomatli dars kunida mavzu yozilmagan.

export type GroupStatus =
  | { kind: "missing"; date: string }
  | { kind: "behind"; n: number }
  | { kind: "ok" }
  | { kind: "notstarted" }
  | { kind: "noprogram" };

export interface JournalGroup {
  id: number;
  label: string;
  course: string;
  courseId: number | null;
  level: string;
  teacher: string;
  teacherShort: string;
  room: string;
  day: string;
  time: string;
  program: { id: number; total: number; passed: number } | null;
  status: GroupStatus;
}

export interface JournalRow {
  date: string;
  topic: { title: string; no: number | null; by: string; at: string } | null;
  note: string;
  homework: { name: string; note: string }[];
  attendance: { came: number; total: number; by: string; at: string } | null;
}

const timeOf = (time: string) => {
  const [a = "", b = ""] = String(time ?? "").split("-").map((x) => x.trim());
  return a && b ? `${a}–${b}` : String(time ?? "").trim();
};

/** «12.11.2026 | 18:00» → «2026-11-12». */
function stampIso(s: unknown): string | null {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(String(s ?? ""));
  return m ? `${m[3]}-${m[2]}-${m[1]}` : /^\d{4}-\d{2}-\d{2}/.test(String(s ?? "")) ? String(s).slice(0, 10) : null;
}
const stampHm = (s: unknown) => /\|\s*(\d{1,2}:\d{2})/.exec(String(s ?? ""))?.[1] ?? "";

interface GroupCalc {
  g: ActiveGroup;
  program: CourseProgram | null;
  entries: TopicEntry[];
  status: GroupStatus;
  passed: number;
  since: string | null;
  held: number;
  expected: number;
  behind: number;
}

function calcGroup(g: ActiveGroup, program: CourseProgram | null, entries: TopicEntry[], attDates: string[], today: string): GroupCalc {
  const held = attDates.filter((d) => d <= today).sort();
  const last = held[held.length - 1] ?? null;
  const missing = last && !entries.some((e) => e.date === last) ? last : null;
  if (!program) return { g, program, entries, status: missing ? { kind: "missing", date: missing } : { kind: "noprogram" }, passed: 0, since: null, held: 0, expected: 0, behind: 0 };
  const pr = progressOf(program, entries);
  const days = new Set<string>();
  if (pr.since) {
    for (const d of held) if (d >= pr.since) days.add(d);
    for (const e of entries) if (e.date >= pr.since && e.date <= today) days.add(e.date);
  }
  const plan = planOf(program, pr.passed.size, days.size);
  const status: GroupStatus = missing ? { kind: "missing", date: missing } : !pr.since ? { kind: "notstarted" } : plan.behind > 0 ? { kind: "behind", n: plan.behind } : { kind: "ok" };
  return { g, program, entries, status, passed: pr.passed.size, since: pr.since, held: days.size, expected: plan.expected, behind: plan.behind };
}

export async function buildJournal(db: Db, scope: BranchScope, me: CurrentUser, groupIdRaw: number, monthRaw: string) {
  const today = uzDateIso();
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(monthRaw) ? monthRaw : today.slice(0, 7);
  const groups = await activeGroups(db, scope);
  const gids = groups.map((g) => g.id);
  const [courses, programs, entriesRaw] = await Promise.all([
    loadCourses(db),
    loadPrograms(db),
    gids.length ? db.collection(LESSON_TOPICS_COLLECTION).find({ groupId: { $in: gids } }, { projection: { _id: 0 } }).toArray() : Promise.resolve([]),
  ]);
  const entries = entriesRaw.map(toEntry);

  // Davomatli kunlar: dastur bo'yicha eng erta yozuvdan (yoki 62 kun oldindan) bugungacha — progress va «yozilmagan» uchun.
  let from = addDays(today, -62);
  for (const e of entries) if (e.programId !== null && e.date < from) from = e.date;
  const pairs = gids.length
    ? await db
        .collection("attendance")
        .aggregate<{ _id: { g: number; d: string } }>([{ $match: { groupId: { $in: gids }, date: { $gte: from, $lte: today } } }, { $group: { _id: { g: "$groupId", d: "$date" } } }])
        .toArray()
    : [];
  const attByGroup = new Map<number, string[]>();
  for (const p of pairs) {
    const k = Number(p._id.g);
    attByGroup.set(k, [...(attByGroup.get(k) ?? []), String(p._id.d)]);
  }

  const calcs = groups.map((g) => calcGroup(g, programOfGroup(programs, courses, g), entries.filter((e) => e.groupId === g.id), attByGroup.get(g.id) ?? [], today));
  const list: JournalGroup[] = calcs.map((c) => ({
    id: c.g.id,
    label: labelOf(c.g),
    course: c.g.course,
    courseId: courseIdOf(courses, c.g.course),
    level: c.g.level,
    teacher: c.g.teacher,
    teacherShort: shortName(c.g.teacher),
    room: c.g.room,
    day: c.g.day,
    time: timeOf(c.g.time),
    program: c.program ? { id: c.program.id, total: c.program.topics.length, passed: c.passed } : null,
    status: c.status,
  }));

  const sel = calcs.find((c) => c.g.id === groupIdRaw) ?? calcs[0] ?? null;
  if (!sel) return { today, month, groups: list, selected: null };

  const g = sel.g;
  const mFrom = `${month}-01`;
  const mTo = `${month}-31`;
  const [att, hist, tasks, pupils, empId, myName] = await Promise.all([
    db.collection("attendance").find({ groupId: g.id, date: { $gte: mFrom, $lte: mTo } }, { projection: { _id: 0, date: 1, status: 1 } }).toArray(),
    db.collection("attendance_history").find({ groupId: g.id, date: { $gte: mFrom, $lte: mTo } }, { projection: { _id: 0, id: 1, date: 1, author: 1, createdAt: 1 } }).sort({ id: -1 }).toArray(),
    db.collection("group_tasks").find({ groupId: g.id, type: { $ne: "Manba" } }, { projection: { _id: 0, id: 1, name: 1, note: 1, createdAt: 1 } }).sort({ id: 1 }).toArray(),
    groupPupils(db, [g.id]),
    employeeIdsByName(db),
    me.role !== "admin" && me.hrEmployeeId !== null
      ? db.collection("hr_employees").findOne({ id: me.hrEmployeeId }, { projection: { _id: 0, name: 1, turi: 1 } })
      : Promise.resolve(null),
  ]);

  const dates = new Set<string>();
  for (const a of att) dates.add(String(a.date));
  for (const e of sel.entries) if (e.date >= mFrom && e.date <= mTo) dates.add(e.date);
  const hwByDate = new Map<string, { name: string; note: string }[]>();
  for (const x of tasks) {
    const d = stampIso(x.createdAt);
    if (!d || d < mFrom || d > mTo) continue;
    dates.add(d);
    hwByDate.set(d, [...(hwByDate.get(d) ?? []), { name: String(x.name ?? ""), note: String(x.note ?? "") }]);
  }
  const lastMark = new Map<string, { by: string; at: string }>();
  for (const h of hist) {
    const d = String(h.date);
    if (!lastMark.has(d)) lastMark.set(d, { by: String(h.author ?? ""), at: stampHm(h.createdAt) });
  }

  const rows: JournalRow[] = [...dates]
    .filter((d) => d <= today)
    .sort((a, b) => b.localeCompare(a))
    .map((d) => {
      const e = sel.entries.find((x) => x.date === d) ?? null;
      const marks = att.filter((a) => String(a.date) === d);
      const who = lastMark.get(d);
      return {
        date: d,
        topic: e ? { title: e.topic, no: currentNo(sel.program, e), by: e.by, at: e.at } : null,
        note: e?.note ?? "",
        homework: hwByDate.get(d) ?? [],
        attendance: marks.length ? { came: marks.filter((a) => cameStatus(a.status as AttendanceStatus)).length, total: marks.length, by: who?.by ?? "", at: who?.at ?? "" } : null,
      };
    });

  // Keyingi dars: shu oy ichida bo'lsa — jadvalning tepasida «Rejada N. mavzu».
  const nextDate = nextLessonOf(g.day, today, sel.entries.some((e) => e.date === today));
  const nextTopic = sel.program ? progressOf(sel.program, sel.entries).next : null;
  const next = nextDate && nextDate.slice(0, 7) === month ? { date: nextDate, topic: nextTopic ? { no: nextTopic.no, title: nextTopic.topic.title } : null } : null;

  // «Jurnalga yozish» — o'qituvchining dars oynasi (/teacher-lesson, bugungi dars). Rahbar — `?teacher=` bilan
  // (lib/teacherDesk.ts resolveTeacher), o'qituvchi — faqat o'z guruhida; boshqalarga havola berilmaydi.
  let writeHref: string | null = null;
  if (g.teacher) {
    if (me.role === "admin") writeHref = `/teacher-lesson?groupId=${g.id}&teacher=${encodeURIComponent(g.teacher)}`;
    else if (myName && myName.turi === "teacher" && normName(myName.name) === normName(g.teacher)) writeHref = `/teacher-lesson?groupId=${g.id}`;
  }

  return {
    today,
    month,
    groups: list,
    selected: {
      group: { ...list.find((x) => x.id === g.id)!, teacherId: g.teacher ? empId(g.teacher) : null, pupils: (pupils.get(g.id) ?? []).length },
      program: sel.program
        ? { id: sel.program.id, course: sel.program.course, level: sel.program.level, total: sel.program.topics.length, passed: sel.passed, since: sel.since, held: sel.held, expected: sel.expected, behind: sel.behind }
        : null,
      rows,
      next,
      writeHref,
    },
  };
}
