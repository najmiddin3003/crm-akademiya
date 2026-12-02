// DARS KUZATUVI (16-qism, rasmlar «Nazorat · Dars kuzatuvi» va «Telefon — Dars kuzatuvi») — server va klient
// bo'lishadigan mezonlar, turlar va formatlash. Server qismi — lib/lessonObservations.ts.

/** Beshta mezon — har biriga 1–5 ball. Tartib rasmdagidek; `key` bazadagi `scores` maydoni. */
export const OBS_CRITERIA = [
  { key: "prep", title: "Tayyorgarlik", desc: "Dars rejasi, materiallar, doska" },
  { key: "explain", title: "Tushuntirish", desc: "Mavzuni aniq va tushunarli yetkazish" },
  { key: "activity", title: "O'quvchilar faolligi", desc: "Har bir o'quvchi darsga qatnashadi" },
  { key: "time", title: "Vaqtni boshqarish", desc: "Dars vaqtida boshlanib, rejaga sig'adi" },
  { key: "discipline", title: "Intizom va muhit", desc: "Tartib, hurmat, qulay muhit" },
] as const;

export type ObsCriterionKey = (typeof OBS_CRITERIA)[number]["key"];
export type ObsScores = Record<ObsCriterionKey, number>;

/** «Kuchli tomonlari» / «Yaxshilash kerak» — eng ko'p belgi. */
export const OBS_TEXT_MAX = 1000;

/** Oy rejasi: har o'qituvchi oyiga kamida shuncha marta kuzatilsin. */
export const OBS_PLAN_PER_MONTH = 1;

/** O'rtacha ball — bir xona aniqlikda (4,2). */
export function obsAvg(scores: Partial<Record<ObsCriterionKey, number>>): number {
  const vals = OBS_CRITERIA.map((c) => Number(scores[c.key])).filter((n) => Number.isInteger(n) && n >= 1 && n <= 5);
  if (!vals.length) return 0;
  return Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
}

/** 4.2 → «4,2»; 4 → «4,0» (rasmdagidek har doim bir xona). */
export function fmtScore(n: number | null | undefined): string {
  return n === null || n === undefined || !Number.isFinite(n) ? "—" : n.toFixed(1).replace(".", ",");
}

/** «Abdulloh Rahimov» → «Abdulloh R.» (jadvaldagi «Kuzatuvchi» ustuni). */
export function shortPersonName(name: string): string {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? "";
  return `${parts[0]} ${parts[1].charAt(0).toUpperCase()}.`;
}

export interface ObservationRow {
  id: number;
  /** "YYYY-MM-DD" — kuzatilgan dars kuni. */
  date: string;
  /** "14:00" — dars boshlanishi (guruh jadvalidan). */
  time: string;
  /** "14:00–16:00". */
  lessonTime: string;
  groupId: number;
  /** "Ona tili · Milliy sertifikat" — kuzatuv paytidagi guruh. */
  groupName: string;
  course: string;
  /** "207-xona". */
  room: string;
  teacher: string;
  teacherEmployeeId: number | null;
  /** Filtr va reja uchun kalit (lib/lessonObservations.ts → teacherKey). */
  teacherKey: string;
  scores: ObsScores;
  avg: number;
  strengths: string;
  improve: string;
  observer: string;
  /** Saqlangan (tahrirlangan bo'lsa — oxirgi tahrir) kuni va soati, Toshkent vaqti. */
  savedDay: string;
  savedHm: string;
  edited: boolean;
  /** O'qituvchi ochgan payt (Toshkent) — `null`: hali ko'rmagan. */
  seenDay: string | null;
  seenHm: string | null;
  /** Tahrirlash/o'chirish — rahbar (admin) yoki kuzatuvchining o'zi. */
  canEdit: boolean;
}

export interface ObsTeacher {
  key: string;
  name: string;
  employeeId: number | null;
}

/** «Kuzatuv qo'shish» oynasidagi dars (faol guruh). */
export interface ObsGroup {
  id: number;
  title: string;
  course: string;
  room: string;
  /** "14:00–16:00". */
  lessonTime: string;
  start: string;
  end: string;
  /** JS getDay(): 0 — yakshanba … 6 — shanba. */
  weekdays: number[];
  teacher: string;
  teacherKey: string;
  pupils: number;
}

export interface ObservationPayload {
  ok: true;
  month: string;
  today: string;
  /** "HH:MM" — Toshkent. */
  now: string;
  isAdmin: boolean;
  /** Oy rejasi: shu oyda faol guruhi bor (yoki kuzatilgan) o'qituvchilar. */
  teachers: ObsTeacher[];
  groups: ObsGroup[];
  /** Oy oxirigacha bo'lgan kuzatuvlar, yangilari tepada. */
  observations: ObservationRow[];
}

/** O'qituvchining o'z bosh sahifasidagi kuzatuv (app/api/lesson-observations/mine). */
export interface MyObservation {
  id: number;
  date: string;
  lessonTime: string;
  groupName: string;
  course: string;
  room: string;
  scores: ObsScores;
  avg: number;
  strengths: string;
  improve: string;
  observer: string;
  savedDay: string;
  savedHm: string;
  seen: boolean;
}

export interface MyObservationsPayload {
  ok: true;
  /** Rahbar o'qituvchi ko'rinishini ochgan — «Ko'rildi» yozilmaydi. */
  preview: boolean;
  items: MyObservation[];
  unseen: number;
}

/** Klient yuboradigan forma. */
export interface ObservationInput {
  date: string;
  groupId: number;
  scores: Partial<Record<ObsCriterionKey, number>>;
  strengths: string;
  improve: string;
}
