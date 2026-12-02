import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getBranchScope } from "@/lib/branchScope";
import { ensureIndexes } from "@/lib/mongodb";
import { isPathAllowed } from "@/lib/permissions";
import { uzDateIso } from "@/lib/uzTime";
import { OBS_PAGE, createObservation, deleteObservation, ensureObservationIndexes, loadObservationPage, updateObservation } from "@/lib/lessonObservations";
import type { ObservationInput } from "@/lib/lessonObservationTypes";

// Nazorat → Dars kuzatuvi (16-qism, lib/lessonObservations.ts).
//   GET    ?month=YYYY-MM          — oy rejasi (o'qituvchilar), faol guruhlar (forma uchun), kuzatuvlar
//   POST   {date, groupId, scores, strengths, improve}             — yangi kuzatuv
//   PATCH  {id, date?, groupId?, scores?, strengths?, improve?}    — tahrir (admin yoki kuzatuvchi)
//   DELETE ?id=                    — o'chirish (admin yoki kuzatuvchi)
//
// RUXSAT SHU YERDA: route generator (scripts/gen-api-permissions.mjs) qayta yurgizilmaguncha proxy yangi route'ni
// faqat sessiya bilan o'tkazadi — bo'lim ruxsati (`/nazorat-observation`) yoki admin handler ichida tekshiriladi.

async function guard() {
  const me = await getCurrentUser();
  if (!me) return { fail: NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 }) } as const;
  if (me.role !== "admin" && !isPathAllowed(OBS_PAGE, me.permissions)) {
    return { fail: NextResponse.json({ ok: false, error: "Bu bo'limga ruxsatingiz yo'q" }, { status: 403 }) } as const;
  }
  const scope = await getBranchScope();
  if (!scope) return { fail: NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 }) } as const;
  const db = await ensureIndexes();
  await ensureObservationIndexes(db);
  return { me, scope, db } as const;
}

async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  try {
    const b = await req.json();
    return b && typeof b === "object" ? (b as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const BAD = () => NextResponse.json({ ok: false, error: "Noto'g'ri so'rov" }, { status: 400 });

export async function GET(req: Request) {
  const g = await guard();
  if ("fail" in g) return g.fail;
  const raw = new URL(req.url).searchParams.get("month") ?? "";
  const cur = uzDateIso().slice(0, 7);
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(raw) && raw <= cur ? raw : cur;
  return NextResponse.json(await loadObservationPage(g.db, g.scope, g.me, month));
}

export async function POST(req: Request) {
  const g = await guard();
  if ("fail" in g) return g.fail;
  const body = await readBody(req);
  if (!body) return BAD();
  const res = await createObservation(g.db, g.scope, g.me, body as Partial<ObservationInput>);
  if (!res.ok) return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
  return NextResponse.json(res);
}

export async function PATCH(req: Request) {
  const g = await guard();
  if ("fail" in g) return g.fail;
  const body = await readBody(req);
  if (!body) return BAD();
  const res = await updateObservation(g.db, g.scope, g.me, Number(body.id), body as Partial<ObservationInput>);
  if (!res.ok) return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
  return NextResponse.json(res);
}

export async function DELETE(req: Request) {
  const g = await guard();
  if ("fail" in g) return g.fail;
  const res = await deleteObservation(g.db, g.scope, g.me, Number(new URL(req.url).searchParams.get("id")));
  if (!res.ok) return NextResponse.json({ ok: false, error: res.error }, { status: res.status });
  return NextResponse.json(res);
}
