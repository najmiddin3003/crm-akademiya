// O'QITUVCHILAR YUKLAMASI (17-qism, /edu-workload) — sof hisob (klient). Kun va vaqt qoidasi Dars jadvali va xodim
// profilidagi jadval bilan BITTA: components/v2/employees/scheduleUtils.ts (Toq = Du/Chor/Ju, Juft = Se/Pa/Sha,
// erkin «Du,Ju»; vaqt «14:00 - 16:00»). Haftalik soat — har kunda ustma-ust oraliqlar BIRLASHTIRILIB sanaladi.

import { hhmm, layoutDay, parseTimeRange, slotsOf, weeklyMinutes, type DayIndex, type Slot } from "@/components/v2/employees/scheduleUtils";

export interface WGroup {
  id: number;
  label: string;
  course: string;
  level: string;
  room: string;
  teacher: string;
  teacherId: number | null;
  day: string;
  time: string;
  pupilIds: number[];
}

/** Hafta Dushanbadan (SCHEDULE_DAY_ORDER indekslari, 0 — yakshanba). */
export const WEEK: DayIndex[] = [1, 2, 3, 4, 5, 6, 0];

/** Ustma-ust bo'lak: bir o'qituvchining bir vaqtga tushgan darslari (bir xil bo'lak bir necha kunda — bitta yozuv). */
export interface Overlap {
  days: DayIndex[];
  start: number;
  end: number;
  /** Bir vaqtda eng ko'p nechta guruh. */
  count: number;
  groupIds: number[];
}

export interface TeacherLoad {
  name: string;
  id: number | null;
  groups: WGroup[];
  pupils: number;
  days: DayIndex[];
  /** Band vaqt: eng erta boshlanish — eng kech tugash. */
  span: { start: number; end: number } | null;
  weeklyMin: number;
  overlaps: Overlap[];
  slots: Slot<WGroup>[];
}

export interface DayCluster {
  /** Jadvali AYNAN bir xil kunlar (Toq kunlar — Du, Chor, Ju). */
  days: DayIndex[];
  /** Shu kunlardagi bo'sh oraliq (hamma o'qituvchi bo'sh, o'q ichida, ≥ 60 daqiqa). */
  free: { start: number; end: number } | null;
}

export interface Workload {
  teachers: TeacherLoad[];
  groups: number;
  pupils: number;
  weeklyMin: number;
  overlaps: { teacher: string; overlap: Overlap }[];
  /** Vaqti yoki kuni o'qilmagan guruhlar (jadvalga tushmaydi). */
  unplaced: WGroup[];
  clusters: DayCluster[];
  /** Du–Sha ichida darsi yo'q kunlar. */
  emptyDays: DayIndex[];
  /** Vaqt o'qi (daqiqa): sukut 08:00–22:00, darslar chetga chiqsa kengayadi. */
  axis: { from: number; to: number };
}

/** Bir kundagi ustma-ust bo'laklar (faol guruhlar soni ≥ 2 bo'lgan oraliqlar). */
function dayOverlaps(slots: Slot<WGroup>[]): { start: number; end: number; count: number; groupIds: number[] }[] {
  const ev: { t: number; d: 1 | -1; g: number }[] = [];
  for (const s of slots) {
    ev.push({ t: s.start, d: 1, g: s.group.id });
    ev.push({ t: s.end, d: -1, g: s.group.id });
  }
  // Tugash boshlanishdan oldin: 14:00 da tugab 14:00 da boshlangan dars ustma-ust emas.
  ev.sort((a, b) => a.t - b.t || a.d - b.d);
  const out: { start: number; end: number; count: number; groupIds: number[] }[] = [];
  const active = new Map<number, number>();
  let cur: { start: number; count: number; ids: Set<number> } | null = null;
  for (const e of ev) {
    active.set(e.g, (active.get(e.g) ?? 0) + e.d);
    if (active.get(e.g)! <= 0) active.delete(e.g);
    const n = active.size;
    if (n >= 2) {
      if (!cur) cur = { start: e.t, count: n, ids: new Set(active.keys()) };
      else {
        cur.count = Math.max(cur.count, n);
        for (const k of active.keys()) cur.ids.add(k);
      }
    } else if (cur) {
      if (e.t > cur.start) out.push({ start: cur.start, end: e.t, count: cur.count, groupIds: [...cur.ids].sort((a, b) => a - b) });
      cur = null;
    }
  }
  return out;
}

export function computeWorkload(groups: WGroup[]): Workload {
  const placed = slotsOf(groups);
  const placedIds = new Set(placed.map((s) => s.group.id));
  const unplaced = groups.filter((g) => !placedIds.has(g.id));

  const byTeacher = new Map<string, WGroup[]>();
  for (const g of groups) {
    const k = g.teacher.trim();
    byTeacher.set(k, [...(byTeacher.get(k) ?? []), g]);
  }

  const teachers: TeacherLoad[] = [...byTeacher.entries()].map(([name, gs]) => {
    const slots = placed.filter((s) => gs.some((g) => g.id === s.group.id));
    const days = WEEK.filter((d) => slots.some((s) => s.day === d));
    const overlapsRaw = new Map<string, Overlap>();
    for (const d of days) {
      for (const o of dayOverlaps(slots.filter((s) => s.day === d))) {
        const key = `${o.start}-${o.end}-${o.groupIds.join(",")}`;
        const prev = overlapsRaw.get(key);
        if (prev) prev.days.push(d);
        else overlapsRaw.set(key, { days: [d], start: o.start, end: o.end, count: o.count, groupIds: o.groupIds });
      }
    }
    const times = gs.map((g) => parseTimeRange(g.time)).filter((x): x is { start: number; end: number } => x !== null);
    return {
      name,
      id: gs.find((g) => g.teacherId !== null)?.teacherId ?? null,
      groups: gs,
      pupils: new Set(gs.flatMap((g) => g.pupilIds)).size,
      days,
      span: times.length ? { start: Math.min(...times.map((x) => x.start)), end: Math.max(...times.map((x) => x.end)) } : null,
      weeklyMin: weeklyMinutes(slots),
      overlaps: [...overlapsRaw.values()].sort((a, b) => WEEK.indexOf(a.days[0]) - WEEK.indexOf(b.days[0]) || a.start - b.start),
      slots,
    };
  });
  teachers.sort((a, b) => (a.name ? 0 : 1) - (b.name ? 0 : 1) || b.weeklyMin - a.weeklyMin || a.name.localeCompare(b.name, "uz"));

  // Vaqt o'qi: 08:00–22:00, chetdagi dars bo'lsa butun soatga kengayadi.
  let from = 8 * 60;
  let to = 22 * 60;
  for (const s of placed) {
    from = Math.min(from, Math.floor(s.start / 60) * 60);
    to = Math.max(to, Math.ceil(s.end / 60) * 60);
  }

  // Kunlar to'plami: shu kundagi darslar (guruh + vaqt) imzosi bir xil kunlar — bitta ko'rinish.
  const sig = (d: DayIndex) =>
    placed
      .filter((s) => s.day === d)
      .map((s) => `${s.group.id}@${s.start}-${s.end}`)
      .sort()
      .join("|");
  const clusters: DayCluster[] = [];
  const seen = new Map<string, DayCluster>();
  for (const d of WEEK) {
    const k = sig(d);
    if (!k) continue;
    const c = seen.get(k);
    if (c) c.days.push(d);
    else {
      const nc: DayCluster = { days: [d], free: freeWindow(placed.filter((s) => s.day === d), from, to) };
      seen.set(k, nc);
      clusters.push(nc);
    }
  }

  const overlaps = teachers.flatMap((t) => t.overlaps.map((o) => ({ teacher: t.name, overlap: o })));
  return {
    teachers,
    groups: groups.length,
    pupils: new Set(groups.flatMap((g) => g.pupilIds)).size,
    weeklyMin: teachers.reduce((a, t) => a + t.weeklyMin, 0),
    overlaps,
    unplaced,
    clusters,
    emptyDays: WEEK.filter((d) => d !== 0 && !placed.some((s) => s.day === d)),
    axis: { from, to },
  };
}

/** Eng uzun bo'sh oraliq (hamma darslardan tashqari), o'q ichida; 60 daqiqadan qisqa bo'lsa — null. */
function freeWindow(slots: Slot[], from: number, to: number): { start: number; end: number } | null {
  const busy = slots.map((s) => ({ start: Math.max(from, s.start), end: Math.min(to, s.end) })).filter((x) => x.end > x.start).sort((a, b) => a.start - b.start);
  let best: { start: number; end: number } | null = null;
  let cursor = from;
  const consider = (s: number, e: number) => {
    if (e - s >= 60 && (!best || e - s > best.end - best.start)) best = { start: s, end: e };
  };
  for (const b of busy) {
    if (b.start > cursor) consider(cursor, b.start);
    cursor = Math.max(cursor, b.end);
  }
  if (to > cursor) consider(cursor, to);
  return best;
}

/** Bir o'qituvchining shu kundagi bloklari — qator (lane) bilan; ustma-ust bo'laklar alohida. */
export function teacherDayLayout(t: TeacherLoad, day: DayIndex) {
  const slots = t.slots.filter((s) => s.day === day);
  const blocks = layoutDay(slots).map(({ slot, lane }) => ({ slot, lane }));
  const lanes = blocks.reduce((m, b) => Math.max(m, b.lane + 1), 1);
  const shade = t.overlaps.filter((o) => o.days.includes(day));
  return { blocks, lanes, shade };
}

export const fmtRange = (start: number, end: number) => `${hhmm(start)}–${hhmm(end)}`;

/** Haftalik daqiqa → soat (butun bo'lmasa bir xona: 7,5). */
export function hoursOf(min: number): string {
  const h = Math.round((min / 60) * 10) / 10;
  return Number.isInteger(h) ? String(h) : String(h).replace(".", ",");
}
