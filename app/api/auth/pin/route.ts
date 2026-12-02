import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/auth";
import { compareSecret } from "@/lib/invite";
import { ensureIndexes } from "@/lib/mongodb";
import { attemptSucceeded, attemptsLeft, clearSessionPin, closeSessionResponse, isPinFormat, isTrivialPin, PIN_MAX_FAILS, reserveAttempt, sessionPinState, setSessionPin } from "@/lib/sessionPin";

// ILOVA QULFI (PIN) — Mening hisobim → Xavfsizlik → «Ilova qulfi (PIN)» (37-qism). Faqat JORIY qurilma
// sessiyasi uchun (lib/sessionPin.ts): boshqa qurilmalarga ta'sir qilmaydi.
//   GET    — { ok, enabled, setAt }
//   POST   { pin, password } — o'rnatish yoki almashtirish. HISOB PAROLI SHART: qulfi ochiq qolgan telefonni
//          bir daqiqa qo'liga olgan odam o'z PIN'ini qo'yib, keyin qulfni parolsiz ochib yurmasin. Xato parol
//          qulf ekranidagi xatolar bilan bir sanoqda — 5-xatoda shu sessiya yopiladi.
//   DELETE — o'chirish. Parol so'ralmaydi: PIN'siz qulf faqat parol bilan ochiladi, ya'ni bu himoyani
//          kuchaytiradi, hech narsa ochmaydi.
// Ruxsat — faqat sessiya (har xodim o'z qurilmasini boshqaradi). Qulflangan paytda proxy bu yo'lni yopadi.
// Kalit nomlari `pin` va `password` — amallar jurnalida «***» bo'lib yoziladi (lib/actionLog.ts).

const NO_SID = "Bu kirishda PIN o'rnatib bo'lmaydi — chiqib, qayta kiring";

export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Avtorizatsiya kerak" }, { status: 401 });
  const db = await ensureIndexes();
  return NextResponse.json({ ok: true, ...(await sessionPinState(db, me.sid)) });
}

export async function POST(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Avtorizatsiya kerak" }, { status: 401 });
  if (!me.sid) return NextResponse.json({ ok: false, error: NO_SID }, { status: 400 });

  const body = (await req.json().catch(() => null)) as { pin?: unknown; password?: unknown } | null;
  if (!body) return NextResponse.json({ ok: false, error: "Noto'g'ri so'rov" }, { status: 400 });
  if (!isPinFormat(body.pin)) return NextResponse.json({ ok: false, error: "PIN 4 ta raqamdan iborat bo'lsin" }, { status: 400 });
  if (isTrivialPin(body.pin)) return NextResponse.json({ ok: false, error: "Juda oddiy PIN — boshqasini tanlang" }, { status: 400 });
  const password = typeof body.password === "string" ? body.password : "";
  if (!password) return NextResponse.json({ ok: false, error: "Hisob parolini kiriting" }, { status: 400 });

  const db = await ensureIndexes();
  const user = await db.collection("users").findOne({ _id: new ObjectId(me.id) }, { projection: { passwordHash: 1 } });
  if (!user?.passwordHash) return NextResponse.json({ ok: false, error: "Parol tekshirib bo'lmadi" }, { status: 400 });

  const fails = await reserveAttempt(db, me.sid);
  if (fails === null) return closeSessionResponse(db, me.sid, "5 marta xato — hisobdan chiqarildingiz");
  if (!(await compareSecret(password, user.passwordHash))) {
    if (fails >= PIN_MAX_FAILS) return closeSessionResponse(db, me.sid, "5 marta xato parol — hisobdan chiqarildingiz");
    const left = attemptsLeft(fails);
    return NextResponse.json({ ok: false, field: "password", error: `Parol noto'g'ri · ${left} ta urinish qoldi`, left }, { status: 400 });
  }
  await attemptSucceeded(db, me.sid);
  return NextResponse.json({ ok: true, ...(await setSessionPin(db, me.sid, body.pin)) });
}

export async function DELETE() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Avtorizatsiya kerak" }, { status: 401 });
  if (!me.sid) return NextResponse.json({ ok: true, enabled: false, setAt: null });
  const db = await ensureIndexes();
  await clearSessionPin(db, me.sid);
  return NextResponse.json({ ok: true, enabled: false, setAt: null });
}
