import type { Db, Document, Filter } from "mongodb";
import type { CurrentUser } from "@/lib/auth";
import { groupWeekdays } from "@/lib/attendance";
import { branchCondition, pooledBranchInCondition, type BranchScope } from "@/lib/branchScope";
import { employeeNameById } from "@/lib/currentEmployee";
import { uzDateIso, uzTimeHm } from "@/lib/uzTime";
import {
  OBS_CRITERIA,
  OBS_TEXT_MAX,
  obsAvg,
  type MyObservation,
  type ObservationInput,
  type ObservationPayload,
  type ObservationRow,
  type ObsGroup,
  type ObsScores,
  type ObsTeacher,
} from "@/lib/lessonObservationTypes";

// DARS KUZATUVI (16-qism, Nazorat → «Dars kuzatuvi»). Rahbar darsga kirib 5 mezon bo'yicha 1–5 ball qo'yadi,
// kuchli tomonlari va yaxshilash kerak bo'lgan joyini yozadi; o'qituvchi natijani o'z bosh sahifasida ko'radi
// (components/v2/nazorat/ObservationTeacherCard.tsx) va ochganda «Ko'rildi» bo'ladi (`seenAt`).
//
// KOLLEKSIYA `lesson_observations` (yangi):
//   {id, date "YYYY-MM-DD", time "14:00", lessonTime "14:00–16:00", groupId, groupName, course, room, branchId,
//    teacher, teacherEmployeeId, scores {prep, explain, activity, time, discipline}, avg, strengths, improve,
//    observer, observerUserId, observerEmployeeId, createdAt ISO, updatedAt ISO|null, updatedBy, seenAt ISO|null}
// Guruh, xona, o'qituvchi — kuzatuv PAYTIDAGI nusxa (keyin guruh almashsa ham baho o'sha darsniki).
// O'qituvchi `hr_employees` ismi bilan bog'lanadi (`teacherEmployeeId`); topilmasa — faqat ism.
// Bitta kuzatuvchi bitta guruhni bir kunda bir marta kuzatadi (noyob indeks) — ikki marta bosilsa takrorlanmasin.
//
// Ruxsat: sahifa `/nazorat-observation` yoki admin (route ichida). Tahrir/o'chirish — admin yoki kuzatuvchining o'zi.
// Qamrov: ro'yxat va reja joriy filial HOVUZIDAN (`branchCondition`); id bo'yicha amal — ruxsat etilgan filiallar.

export const LESSON_OBSERVATIONS = "lesson_observations";
/** Sahifa (bo'lim ruxsati slug'i). */
export const OBS_PAGE = "/nazorat-observation";

type Fail = { ok: false; error: string; status: number };

const norm = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[ʻʼ`‘’']/g, "")
    .replace(/\s+/g, " ")
    .trim();

const ISO_DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Filtr/reja kaliti: xodim topilgan bo'lsa — id, aks holda ism. */
export function teacherKey(employeeId: number | null, name: string): string {
  return employeeId !== null ? `e${employeeId}` : `n:${norm(name)}`;
}

/** "207" / "4 - xona" → "207-xona" / "4-xona"; "Kichik zal" o'zgarmaydi. */
export function roomText(room: unknown): string {
  const r = String(room ?? "")
    .trim()
    .replace(/\s*-\s*xona$/i, "-xona");
  return /^\d+$/.test(r) ? `${r}-xona` : r;
}

/** "14:00 - 16:00" → {start, end, lessonTime: "14:00–16:00"}. */
function lessonTimeOf(time: unknown) {
  const [start = "", end = ""] = String(time ?? "")
    .split("-")
    .map((x) => x.trim());
  return { start, end, lessonTime: start && end ? `${start}–${end}` : start };
}

function groupTitle(g: Document): string {
  const course = String(g.course ?? "").trim();
  const level = String(g.level ?? "").trim();
  if (course && level) return `${course} · ${level}`;
  return course || String(g.name ?? "").trim() || `#${g.id}`;
}

const numOrNull = (v: unknown) => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

/** ISO vaqt tamg'asi → Toshkent kuni va soati. */
function uzParts(iso: unknown): { day: string; hm: string } | null {
  const d = new Date(String(iso ?? ""));
  if (!iso || Number.isNaN(d.getTime())) return null;
  return { day: uzDateIso(d), hm: uzTimeHm(d) };
}

// ── Indekslar va id ─────────────────────────────────────────────────────

let indexesReady: Promise<void> | null = null;

/** Bir marta (jarayon boshiga) — keyingi chaqiruvlar o'sha va'dani kutadi. */
export function ensureObservationIndexes(db: Db): Promise<void> {
  if (!indexesReady) {
    const c = db.collection(LESSON_OBSERVATIONS);
    indexesReady = Promise.all([
      c.createIndex({ id: 1 }, { unique: true }),
      c.createIndex({ branchId: 1, date: -1 }),
      c.createIndex({ teacherEmployeeId: 1, date: -1 }),
      c.createIndex({ groupId: 1, date: 1, observerUserId: 1 }, { unique: true }),
    ])
      .then(() => undefined)
      .catch((e) => {
        indexesReady = null; // keyingi so'rov qayta urinsin
        console.error("[lessonObservations] indekslar yaratilmadi:", e);
      });
  }
  return indexesReady;
}

/** Keyingi id — atomik hisoblagich (`counters`), mavjud eng katta id'dan orqada qolmaydi. */
async function nextObservationId(db: Db): Promise<number> {
  const counters = db.collection<{ _id: string; seq: number }>("counters");
  const res = await counters.findOneAndUpdate({ _id: LESSON_OBSERVATIONS }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  let id = Number(res?.seq);
  const top = await db.collection(LESSON_OBSERVATIONS).find({}, { projection: { _id: 0, id: 1 } }).sort({ id: -1 }).limit(1).next();
  const max = Number(top?.id ?? 0);
  if (!(id > max)) {
    id = max + 1;
    await counters.updateOne({ _id: LESSON_OBSERVATIONS }, { $max: { seq: id } });
  }
  return id;
}

// ── O'qituvchilar ───────────────────────────────────────────────────────

type EmpIdx = Map<string, { id: number; name: string }>;

/** Ism (norm) → xodim; ismdoshlardan `turi: "teacher"` ustun. */
async function employeeIndex(db: Db): Promise<EmpIdx> {
  const emps = await db.collection("hr_employees").find({}, { projection: { _id: 0, id: 1, name: 1, turi: 1 } }).toArray();
  const idx: EmpIdx = new Map();
  for (const e of emps) {
    const k = norm(e.name);
    const id = numOrNull(e.id);
    if (!k || id === null) continue;
    if (!idx.has(k) || e.turi === "teacher") idx.set(k, { id, name: String(e.name ?? "").trim() });
  }
  return idx;
}

function toRow(o: Document, me: CurrentUser): ObservationRow {
  const scores = Object.fromEntries(OBS_CRITERIA.map((c) => [c.key, Number(o.scores?.[c.key]) || 0])) as ObsScores;
  const saved = uzParts(o.updatedAt || o.createdAt);
  const seen = uzParts(o.seenAt);
  const empId = numOrNull(o.teacherEmployeeId);
  return {
    id: Number(o.id),
    date: String(o.date ?? ""),
    time: String(o.time ?? ""),
    lessonTime: String(o.lessonTime ?? o.time ?? ""),
    groupId: Number(o.groupId),
    groupName: String(o.groupName ?? ""),
    course: String(o.course ?? ""),
    room: String(o.room ?? ""),
    teacher: String(o.teacher ?? ""),
    teacherEmployeeId: empId,
    teacherKey: teacherKey(empId, String(o.teacher ?? "")),
    scores,
    avg: Number(o.avg) || obsAvg(scores),
    strengths: String(o.strengths ?? ""),
    improve: String(o.improve ?? ""),
    observer: String(o.observer ?? ""),
    savedDay: saved?.day ?? String(o.date ?? ""),
    savedHm: saved?.hm ?? "",
    edited: Boolean(o.updatedAt),
    seenDay: seen?.day ?? null,
    seenHm: seen?.hm ?? null,
    canEdit: me.role === "admin" || String(o.observerUserId ?? "") === me.id,
  };
}

// ── Sahifa ma'lumoti ────────────────────────────────────────────────────

export async function loadObservationPage(db: Db, scope: BranchScope, me: CurrentUser, month: string): Promise<ObservationPayload> {
  const from = `${month}-01`;
  const to = `${month}-31`;
  const [groupsRaw, obsRaw, emp] = await Promise.all([
    db
      .collection("groups")
      .find({ $and: [{ status: "active" }, branchCondition(scope)] }, { projection: { _id: 0, id: 1, name: 1, course: 1, level: 1, day: 1, time: 1, room: 1, teacher: 1, startDate: 1, endDate: 1 } })
      .sort({ id: 1 })
      .toArray(),
    db
      .collection(LESSON_OBSERVATIONS)
      .find({ $and: [{ date: { $lte: to } }, branchCondition(scope)] }, { projection: { _id: 0 } })
      .sort({ date: -1, time: -1, id: -1 })
      .limit(500)
      .toArray(),
    employeeIndex(db),
  ]);

  const gids = groupsRaw.map((g) => Number(g.id));
  const counts = gids.length
    ? await db
        .collection("group_memberships")
        .aggregate<{ _id: number; n: number }>([{ $match: { groupId: { $in: gids }, leftAt: null } }, { $group: { _id: "$groupId", n: { $sum: 1 } } }])
        .toArray()
    : [];
  const pupilsBy = new Map(counts.map((c) => [Number(c._id), c.n]));

  const keyOfName = (name: string) => {
    const e = emp.get(norm(name));
    return { key: teacherKey(e?.id ?? null, name), employeeId: e?.id ?? null };
  };

  const groups: ObsGroup[] = groupsRaw
    .filter((g) => String(g.teacher ?? "").trim())
    .map((g) => {
      const teacher = String(g.teacher ?? "").trim();
      const t = lessonTimeOf(g.time);
      return {
        id: Number(g.id),
        title: groupTitle(g),
        course: String(g.course ?? "").trim(),
        room: roomText(g.room),
        lessonTime: t.lessonTime,
        start: t.start,
        end: t.end,
        weekdays: groupWeekdays(String(g.day ?? "")),
        teacher,
        teacherKey: keyOfName(teacher).key,
        pupils: pupilsBy.get(Number(g.id)) ?? 0,
      };
    });

  // Oy rejasi: shu oyda faol guruhi bor o'qituvchilar (guruh boshlanishi oy oxirigacha, tugashi oy boshidan
  // keyin) + shu oyda kuzatilganlar (guruhi keyin arxivga tushgan bo'lsa ham reja «bajarildi»dan chiqib ketmasin).
  const teachers = new Map<string, ObsTeacher>();
  for (const g of groupsRaw) {
    const name = String(g.teacher ?? "").trim();
    if (!name) continue;
    const s = String(g.startDate ?? "");
    const e = String(g.endDate ?? "");
    if ((s && s > to) || (e && e < from)) continue;
    const k = keyOfName(name);
    if (!teachers.has(k.key)) teachers.set(k.key, { key: k.key, name: emp.get(norm(name))?.name || name, employeeId: k.employeeId });
  }
  const rows = obsRaw.map((o) => {
    const r = toRow(o, me);
    // Kuzatuv paytida xodim yozuvi bo'lmagan o'qituvchi keyin qo'shilgan bo'lsa — reja bilan bir kalitda bo'lsin.
    if (r.teacherEmployeeId === null) r.teacherKey = keyOfName(r.teacher).key;
    return r;
  });
  for (const r of rows) {
    if (r.date < from || teachers.has(r.teacherKey)) continue;
    teachers.set(r.teacherKey, { key: r.teacherKey, name: r.teacher, employeeId: r.teacherEmployeeId });
  }

  return {
    ok: true,
    month,
    today: uzDateIso(),
    now: uzTimeHm(),
    isAdmin: me.role === "admin",
    teachers: [...teachers.values()].sort((a, b) => a.name.localeCompare(b.name, "uz")),
    groups,
    observations: rows,
  };
}

// ── Yozish ──────────────────────────────────────────────────────────────

function parseScores(raw: unknown): ObsScores | null {
  const src = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const out: Partial<ObsScores> = {};
  for (const c of OBS_CRITERIA) {
    const n = Number(src[c.key]);
    if (!Number.isInteger(n) || n < 1 || n > 5) return null;
    out[c.key] = n;
  }
  return out as ObsScores;
}

const cleanText = (v: unknown) => String(v ?? "").trim().slice(0, OBS_TEXT_MAX);

/** Guruh → kuzatuvga yoziladigan nusxa (o'qituvchi, xona, vaqt, filial). */
async function groupSnapshot(db: Db, scope: BranchScope, groupId: number): Promise<Document | Fail> {
  const g = await db
    .collection("groups")
    .findOne({ $and: [{ id: groupId }, pooledBranchInCondition(scope.allowed)] }, { projection: { _id: 0, id: 1, name: 1, course: 1, level: 1, time: 1, room: 1, teacher: 1, branchId: 1 } });
  if (!g) return { ok: false, error: "Guruh topilmadi", status: 404 };
  const teacher = String(g.teacher ?? "").trim();
  if (!teacher) return { ok: false, error: "Guruhga o'qituvchi biriktirilmagan", status: 422 };
  const emp = (await employeeIndex(db)).get(norm(teacher));
  const t = lessonTimeOf(g.time);
  return {
    groupId,
    groupName: groupTitle(g),
    course: String(g.course ?? "").trim(),
    room: roomText(g.room),
    time: t.start,
    lessonTime: t.lessonTime,
    branchId: numOrNull(g.branchId) ?? 1,
    teacher: emp?.name || teacher,
    teacherEmployeeId: emp?.id ?? null,
  };
}

function checkDate(date: unknown): string | Fail {
  const d = String(date ?? "");
  if (!ISO_DAY.test(d)) return { ok: false, error: "Sanani tanlang", status: 400 };
  if (d > uzDateIso()) return { ok: false, error: "Kelajakdagi darsni kuzatib bo'lmaydi", status: 422 };
  return d;
}

const isFail = (x: unknown): x is Fail => !!x && typeof x === "object" && (x as Fail).ok === false;

const DUP_LESSON: Fail = { ok: false, error: "Bu darsni shu kuni allaqachon kuzatgansiz — o'shani tahrirlang", status: 409 };

function dupKeyOf(e: unknown): Record<string, unknown> | null {
  const err = e as { code?: number; keyPattern?: Record<string, unknown> } | null;
  return err?.code === 11000 ? (err.keyPattern ?? {}) : null;
}

export async function createObservation(db: Db, scope: BranchScope, me: CurrentUser, input: Partial<ObservationInput>): Promise<{ ok: true; id: number } | Fail> {
  const date = checkDate(input.date);
  if (isFail(date)) return date;
  const groupId = Number(input.groupId);
  if (!Number.isInteger(groupId)) return { ok: false, error: "Darsni tanlang", status: 400 };
  const scores = parseScores(input.scores);
  if (!scores) return { ok: false, error: "Beshala mezonni baholang", status: 400 };
  const strengths = cleanText(input.strengths);
  if (!strengths) return { ok: false, error: "Kuchli tomonlarini yozing", status: 400 };
  const snap = await groupSnapshot(db, scope, groupId);
  if (isFail(snap)) return snap;

  await ensureObservationIndexes(db);
  const observer = (await employeeNameById(db, me.hrEmployeeId)) || String(me.fullName ?? "").trim();
  for (let attempt = 0; attempt < 2; attempt++) {
    const id = await nextObservationId(db);
    try {
      await db.collection(LESSON_OBSERVATIONS).insertOne({
        id,
        date,
        ...snap,
        scores,
        avg: obsAvg(scores),
        strengths,
        improve: cleanText(input.improve),
        observer,
        observerUserId: me.id,
        observerEmployeeId: me.hrEmployeeId,
        createdAt: new Date().toISOString(),
        updatedAt: null,
        updatedBy: null,
        seenAt: null,
      });
      return { ok: true, id };
    } catch (e) {
      const dup = dupKeyOf(e);
      if (!dup) throw e;
      if ("groupId" in dup) return DUP_LESSON;
      // id to'qnashdi (hisoblagich orqada qolgan) — bir marta qayta urinamiz.
    }
  }
  return { ok: false, error: "Saqlab bo'lmadi, qayta urinib ko'ring", status: 500 };
}

/** Tahrir/o'chirish uchun yozuv — ruxsat etilgan filiallardan va huquq bilan. */
async function editable(db: Db, scope: BranchScope, me: CurrentUser, id: number): Promise<Document | Fail> {
  if (!Number.isInteger(id)) return { ok: false, error: "Noto'g'ri so'rov", status: 400 };
  const o = await db.collection(LESSON_OBSERVATIONS).findOne({ $and: [{ id }, pooledBranchInCondition(scope.allowed)] }, { projection: { _id: 0 } });
  if (!o) return { ok: false, error: "Kuzatuv topilmadi", status: 404 };
  if (me.role !== "admin" && String(o.observerUserId ?? "") !== me.id) return { ok: false, error: "Faqat kuzatuvchi yoki rahbar o'zgartira oladi", status: 403 };
  return o;
}

export async function updateObservation(db: Db, scope: BranchScope, me: CurrentUser, id: number, input: Partial<ObservationInput>): Promise<{ ok: true } | Fail> {
  const o = await editable(db, scope, me, id);
  if (isFail(o)) return o;
  const set: Document = {};

  if (input.date !== undefined) {
    const date = checkDate(input.date);
    if (isFail(date)) return date;
    if (date !== o.date) set.date = date;
  }
  if (input.groupId !== undefined && Number(input.groupId) !== Number(o.groupId)) {
    const groupId = Number(input.groupId);
    if (!Number.isInteger(groupId)) return { ok: false, error: "Darsni tanlang", status: 400 };
    const snap = await groupSnapshot(db, scope, groupId);
    if (isFail(snap)) return snap;
    Object.assign(set, snap);
  }
  if (input.scores !== undefined) {
    const scores = parseScores(input.scores);
    if (!scores) return { ok: false, error: "Beshala mezonni baholang", status: 400 };
    if (OBS_CRITERIA.some((c) => Number(o.scores?.[c.key]) !== scores[c.key])) {
      set.scores = scores;
      set.avg = obsAvg(scores);
    }
  }
  if (input.strengths !== undefined) {
    const strengths = cleanText(input.strengths);
    if (!strengths) return { ok: false, error: "Kuchli tomonlarini yozing", status: 400 };
    if (strengths !== o.strengths) set.strengths = strengths;
  }
  if (input.improve !== undefined) {
    const improve = cleanText(input.improve);
    if (improve !== String(o.improve ?? "")) set.improve = improve;
  }
  if (!Object.keys(set).length) return { ok: true };

  // Mazmun o'zgardi — o'qituvchi yangilangan bahoni qayta ko'rsin («Yangi» bo'lib chiqadi).
  set.seenAt = null;
  set.updatedAt = new Date().toISOString();
  set.updatedBy = (await employeeNameById(db, me.hrEmployeeId)) || String(me.fullName ?? "").trim();
  try {
    await db.collection(LESSON_OBSERVATIONS).updateOne({ id }, { $set: set });
  } catch (e) {
    if (dupKeyOf(e)) return DUP_LESSON;
    throw e;
  }
  return { ok: true };
}

export async function deleteObservation(db: Db, scope: BranchScope, me: CurrentUser, id: number): Promise<{ ok: true } | Fail> {
  const o = await editable(db, scope, me, id);
  if (isFail(o)) return o;
  await db.collection(LESSON_OBSERVATIONS).deleteOne({ id });
  return { ok: true };
}

// ── O'qituvchining o'z kuzatuvlari ──────────────────────────────────────

export interface ObservedTeacher {
  name: string;
  employeeId: number | null;
  /** Rahbar o'qituvchi ko'rinishini ochgan — faqat ko'rish, «Ko'rildi» yozilmaydi. */
  preview: boolean;
}

/**
 * Kim — lib/teacherDesk.ts → resolveTeacher bilan BIR XIL qoida (u faylga tegmaslik uchun nusxa):
 * o'qituvchi — `hrEmployeeId` → `hr_employees` (`turi: "teacher"`); admin — `?teacher=ISM`
 * (bo'lmasa birinchi faol guruh o'qituvchisi). Boshqalar — null.
 */
export async function resolveObservedTeacher(db: Db, user: CurrentUser, asName?: string | null): Promise<ObservedTeacher | null> {
  if (user.role === "admin") {
    let name = String(asName ?? "").trim();
    if (!name) {
      const g = await db.collection("groups").findOne({ status: "active", teacher: { $nin: ["", null] } }, { projection: { _id: 0, teacher: 1 }, sort: { id: 1 } });
      name = String(g?.teacher ?? "").trim();
    }
    if (!name) return null;
    const e = (await employeeIndex(db)).get(norm(name));
    return { name, employeeId: e?.id ?? null, preview: true };
  }
  if (user.hrEmployeeId === null) return null;
  const emp = await db.collection("hr_employees").findOne({ id: user.hrEmployeeId }, { projection: { _id: 0, id: 1, name: 1, turi: 1 } });
  if (!emp || emp.turi !== "teacher") return null;
  return { name: String(emp.name ?? "").trim() || user.fullName, employeeId: Number(emp.id), preview: false };
}

/** Ism bo'yicha moslik (xodim topilmagan eski yozuvlar uchun): katta-kichik harf va apostrof turlari farq qilmaydi. */
function nameRegex(name: string): RegExp {
  const esc = name
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
    .replace(/[ʻʼ`‘’']/g, "[ʻʼ`‘’']?")
    .replace(/ /g, "\\s+");
  return new RegExp(`^\\s*${esc}\\s*$`, "i");
}

/** Faqat shu o'qituvchining yozuvlari: xodim id'si bo'yicha, id'siz yozuvlar — ism bo'yicha. */
function ownFilter(who: ObservedTeacher): Filter<Document> {
  const or: Filter<Document>[] = [{ teacherEmployeeId: null, teacher: { $regex: nameRegex(who.name) } }];
  if (who.employeeId !== null) or.unshift({ teacherEmployeeId: who.employeeId });
  return { $or: or };
}

export async function myObservations(db: Db, who: ObservedTeacher, limit = 10): Promise<{ items: MyObservation[]; unseen: number }> {
  const own = ownFilter(who);
  const [rows, unseen] = await Promise.all([
    db.collection(LESSON_OBSERVATIONS).find(own, { projection: { _id: 0 } }).sort({ date: -1, time: -1, id: -1 }).limit(limit).toArray(),
    db.collection(LESSON_OBSERVATIONS).countDocuments({ $and: [own, { seenAt: null }] }),
  ]);
  const items = rows.map((o): MyObservation => {
    const scores = Object.fromEntries(OBS_CRITERIA.map((c) => [c.key, Number(o.scores?.[c.key]) || 0])) as ObsScores;
    const saved = uzParts(o.updatedAt || o.createdAt);
    return {
      id: Number(o.id),
      date: String(o.date ?? ""),
      lessonTime: String(o.lessonTime ?? o.time ?? ""),
      groupName: String(o.groupName ?? ""),
      course: String(o.course ?? ""),
      room: String(o.room ?? ""),
      scores,
      avg: Number(o.avg) || obsAvg(scores),
      strengths: String(o.strengths ?? ""),
      improve: String(o.improve ?? ""),
      observer: String(o.observer ?? ""),
      savedDay: saved?.day ?? String(o.date ?? ""),
      savedHm: saved?.hm ?? "",
      seen: Boolean(o.seenAt),
    };
  });
  return { items, unseen };
}

/** O'qituvchi o'z kuzatuvini ochdi — birinchi marta `seenAt` yoziladi (keyingilari o'zgartirmaydi). */
export async function markObservationSeen(db: Db, who: ObservedTeacher, id: number): Promise<{ ok: true } | Fail> {
  if (who.preview) return { ok: true };
  if (!Number.isInteger(id)) return { ok: false, error: "Noto'g'ri so'rov", status: 400 };
  const own = ownFilter(who);
  const o = await db.collection(LESSON_OBSERVATIONS).findOne({ $and: [own, { id }] }, { projection: { _id: 0, id: 1 } });
  if (!o) return { ok: false, error: "Kuzatuv topilmadi", status: 404 };
  await db.collection(LESSON_OBSERVATIONS).updateOne({ id, seenAt: null }, { $set: { seenAt: new Date().toISOString() } });
  return { ok: true };
}
