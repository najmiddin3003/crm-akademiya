import { NextResponse } from "next/server";
import { ObjectId, type Db } from "mongodb";
import { ensureIndexes } from "@/lib/mongodb";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { compareSecret } from "@/lib/invite";
import { LOCK_COOKIE } from "@/lib/lock";
import { SESSION_COOKIE } from "@/lib/session";
import { attemptSucceeded, attemptsLeft, closeSessionResponse, comparePin, isPinFormat, PIN_MAX_FAILS, reserveAttempt, sessionPinHash } from "@/lib/sessionPin";

/** Shuncha xato paroldan keyin hisobdan chiqariladi (37-qism, «Ekran qulfi» rasmi). */
const MAX_FAILS = PIN_MAX_FAILS;

// POST /api/auth/unlock — qulfni ochadi:
//   { password } — hisob paroli (avvalgidek);
//   { pin }      — ILOVA QULFI (37-qism, «Ilova qulfi (PIN) · Telefon»): shu qurilma sessiyasiga o'rnatilgan
//                  4 xonali PIN (lib/sessionPin.ts, /api/auth/pin).
// Sessiya qulflash paytida ham saqlanib turgani uchun qayta login qilinmaydi.
//
// XATOLAR SANOG'I — qurilma sessiyasida (`user_sessions.authFails`, PIN va parol BIRGA): 5-xatoda shu sessiya
// yopiladi va mijoz kirish sahifasiga ketadi. Ilgari parol xatosi `users.lockFails` da sanalardi, uni esa
// /api/auth/lock nolga tushirardi — qulflangan qurilmadan «qulflash» chaqirib, cheksiz taxmin qilish mumkin edi.
// `sid`siz eski cookie'lar uchun eski yo'l (`users.lockFails`) qoldirildi.
export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) {
    return NextResponse.json({ ok: false, error: "Avtorizatsiya kerak" }, { status: 401 });
  }

  let body: { password?: string; pin?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Noto'g'ri so'rov" }, { status: 400 });
  }

  const db = await ensureIndexes();
  if (body.pin !== undefined) return unlockWithPin(db, me, body.pin);

  if (!body.password) {
    return NextResponse.json({ ok: false, error: "Parolni kiriting" }, { status: 400 });
  }

  const user = await db.collection("users").findOne({ _id: new ObjectId(me.id) }, { projection: { passwordHash: 1, lockFails: 1 } });
  if (!user?.passwordHash) {
    return NextResponse.json({ ok: false, error: "Parol tekshirib bo'lmadi" }, { status: 400 });
  }

  if (me.sid) {
    const fails = await reserveAttempt(db, me.sid);
    if (fails === null) return loggedOut(db, me, "5 marta xato — hisobdan chiqarildingiz");
    if (await compareSecret(body.password, user.passwordHash)) return opened(db, me);
    if (fails >= MAX_FAILS) return loggedOut(db, me, "5 marta xato parol — hisobdan chiqarildingiz");
    return NextResponse.json({ ok: false, error: "Parol noto'g'ri", left: attemptsLeft(fails) }, { status: 401 });
  }

  // Eski cookie (`sid` yo'q) — sanoq foydalanuvchi hujjatida.
  const match = await compareSecret(body.password, user.passwordHash);
  if (!match) {
    const fails = Number(user.lockFails ?? 0) + 1;
    if (fails >= MAX_FAILS) {
      await db.collection("users").updateOne({ _id: user._id }, { $set: { lockFails: 0 }, $unset: { lockedAt: "" } });
      const out = NextResponse.json({ ok: false, loggedOut: true, error: "5 marta xato parol — hisobdan chiqarildingiz" }, { status: 401 });
      out.cookies.delete(LOCK_COOKIE);
      out.cookies.delete(SESSION_COOKIE);
      return out;
    }
    await db.collection("users").updateOne({ _id: user._id }, { $set: { lockFails: fails } });
    return NextResponse.json({ ok: false, error: "Parol noto'g'ri", left: MAX_FAILS - fails }, { status: 401 });
  }
  return opened(db, me);
}

async function unlockWithPin(db: Db, me: CurrentUser, pin: unknown) {
  if (!me.sid) {
    return NextResponse.json({ ok: false, noPin: true, error: "Bu qurilmada PIN o'rnatilmagan — parol bilan oching" }, { status: 400 });
  }
  const hash = await sessionPinHash(db, me.sid);
  if (!hash) {
    return NextResponse.json({ ok: false, noPin: true, error: "Bu qurilmada PIN o'rnatilmagan — parol bilan oching" }, { status: 400 });
  }
  // Format xatosi (bo'sh, 3 xona …) ham urinish hisoblanadi — aks holda tekshiruvsiz «sinab ko'rish» bo'lardi.
  const fails = await reserveAttempt(db, me.sid);
  if (fails === null) return loggedOut(db, me, "5 marta xato — hisobdan chiqarildingiz");
  if (isPinFormat(pin) && (await comparePin(pin, hash))) return opened(db, me);
  if (fails >= MAX_FAILS) return loggedOut(db, me, "5 marta xato PIN — hisobdan chiqarildingiz");
  const left = attemptsLeft(fails);
  return NextResponse.json({ ok: false, error: `Noto'g'ri PIN · ${left} ta urinish qoldi`, left }, { status: 401 });
}

/** To'g'ri — qulf ochiladi, xatolar unutiladi. */
async function opened(db: Db, me: CurrentUser) {
  await Promise.all([
    db.collection("users").updateOne({ _id: new ObjectId(me.id) }, { $set: { lockFails: 0 }, $unset: { lockedAt: "" } }),
    me.sid ? attemptSucceeded(db, me.sid) : null,
  ]);
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(LOCK_COOKIE);
  return res;
}

/** 5-xato — shu qurilma sessiyasi yopiladi (boshqa qurilmalar qoladi). */
async function loggedOut(db: Db, me: CurrentUser, error: string) {
  await db.collection("users").updateOne({ _id: new ObjectId(me.id) }, { $set: { lockFails: 0 }, $unset: { lockedAt: "" } });
  return closeSessionResponse(db, me.sid, error);
}
