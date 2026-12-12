"use client";

import type { BoundOnlineCourse } from "@/components/online-courses/OnlineCoursesProvider";
import { useReportData } from "@/components/v2/reports/reportHooks";

// ONLAYN KURS HUJJATI — yangi versiya sahifalari uchun (63-qism: kurs sahifasi va forma).
// Eski sahifalar (components/online-courses/*) kurslarni layout'dagi Provider xotirasidan oladi —
// u bir marta yuklanadi va «Onlayn kurslar» ro'yxatidagi o'zgarishlarni (ustoz, e'lon qilish, darslar —
// /api/online-course-admin) ko'rmaydi. Yangi sahifalar har ochilganda bazadan o'qiydi.

/** Hujjatdagi, lib/onlineCourses.ts tipida e'lon qilinmagan maydonlar (lib/onlineCourseAdmin.ts yozadi). */
export type OnlineCourseDoc = BoundOnlineCourse & { teacher?: string; audienceNote?: string };

export function useOnlineCourseDoc(id: number | null) {
  const { data, error, reload } = useReportData<{ ok: boolean; courses: OnlineCourseDoc[] }>(id === null ? null : "/api/online-courses");
  const course = data?.courses?.find((c) => c.id === id) ?? null;
  return { course, loading: id !== null && !data && !error, error, reload };
}

/** Yuklangan rasm manzili; eski seed muqovalari ('cosmic' kabi kalit) — rasm emas. */
export const coverUrlOf = (cover: string | undefined) => (cover && /^https?:\/\//.test(cover) ? cover : "");

/** Bepulmi — ro'yxat va o'quvchi kabinetidagi qoida bilan bir xil (lib/onlineCourseAdmin.ts). */
export const isFreeCourse = (c: { free?: boolean; price?: number }) => c.free !== false && !Number(c.price);
