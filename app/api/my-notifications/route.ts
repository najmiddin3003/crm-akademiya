import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureIndexes } from "@/lib/mongodb";
import { myNotifyOff, myNotifyView, setMyNotify } from "@/lib/myNotifications";

// GET   /api/my-notifications          — «Bildirishnoma sozlamalari» sahifasi (/my-notifications)
// GET   /api/my-notifications?lite=1   — faqat o'chirilgan hodisalar kalitlari (qo'ng'iroq oynasi uchun)
// PATCH /api/my-notifications  { key, on } — bitta hodisani yoqish / o'chirish (darhol saqlanadi)
//
// HAR BIR XODIMGA OCHIQ — faqat O'Z sozlamasi (sessiyadagi foydalanuvchi, boshqa id qabul qilinmaydi). Qoidalar va
// halol holat — lib/myNotifications.ts.

const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 });
  const db = await ensureIndexes();
  if (new URL(req.url).searchParams.get("lite") === "1") {
    return NextResponse.json({ ok: true, off: await myNotifyOff(db, me.id) }, { headers: NO_STORE });
  }
  return NextResponse.json(await myNotifyView(db, me), { headers: NO_STORE });
}

export async function PATCH(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 });
  let body: { key?: unknown; on?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Noto'g'ri so'rov" }, { status: 400 });
  }
  if (typeof body?.key !== "string" || typeof body?.on !== "boolean") {
    return NextResponse.json({ ok: false, error: "Noto'g'ri so'rov" }, { status: 400 });
  }
  const db = await ensureIndexes();
  const r = await setMyNotify(db, me, body.key, body.on);
  if (!r.ok) return NextResponse.json(r, { status: 400 });
  return NextResponse.json(r.view, { headers: NO_STORE });
}
