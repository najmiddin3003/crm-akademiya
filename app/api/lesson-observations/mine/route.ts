import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureIndexes } from "@/lib/mongodb";
import { ensureObservationIndexes, markObservationSeen, myObservations, resolveObservedTeacher } from "@/lib/lessonObservations";

// O'QITUVCHI — O'Z DARS KUZATUVLARI (16-qism; bosh sahifadagi karta, components/v2/nazorat/ObservationTeacherCard.tsx).
//   GET  [?teacher=ISM — faqat admin, ko'rish]   — oxirgi kuzatuvlar + ko'rilmaganlar soni
//   POST {id}                                     — ochdi → `seenAt` («Ko'rildi»); admin ko'rinishida yozilmaydi
//
// Faqat sessiya: bosh sahifa hammaga ochiq, bo'lim ruxsatiga bog'lab bo'lmaydi. Javob FAQAT o'z yozuvlari —
// kim ekani lib/teacherDesk.ts → resolveTeacher bilan bir xil qoida (lib/lessonObservations.ts → resolveObservedTeacher).
// O'qituvchi bo'lmagan xodimga bo'sh ro'yxat.

export async function GET(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 });
  const db = await ensureIndexes();
  await ensureObservationIndexes(db);
  const who = await resolveObservedTeacher(db, me, new URL(req.url).searchParams.get("teacher"));
  if (!who) return NextResponse.json({ ok: true, preview: false, items: [], unseen: 0 });
  const { items, unseen } = await myObservations(db, who);
  return NextResponse.json({ ok: true, preview: who.preview, items, unseen });
}

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 });
  let body: { id?: unknown; teacher?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Noto'g'ri so'rov" }, { status: 400 });
  }
  const db = await ensureIndexes();
  const who = await resolveObservedTeacher(db, me, typeof body?.teacher === "string" ? body.teacher : null);
  if (!who) return NextResponse.json({ ok: false, error: "Kuzatuv topilmadi" }, { status: 404 });
  const res = await markObservationSeen(db, who, Number(body?.id));
  if (!res.ok) return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
  return NextResponse.json(res);
}
