import type { Db } from "mongodb";
import { NextResponse } from "next/server";
import { compareSecret, hashSecret } from "./invite";
import { LOCK_COOKIE } from "./lock";
import { SESSION_COOKIE } from "./session";

// ILOVA QULFI (PIN) — 37-qism, rasm «Ilova qulfi (PIN) · Telefon».
//
// PIN QURILMA SESSIYASIGA bog'lanadi (`user_sessions` yozuvi, lib/userSessions.ts): faqat shu telefonda (shu
// kirishda) ishlaydi, boshqa qurilmaga o'tmaydi; chiqilganda yoki qurilma «Faol qurilmalar»dan chiqarilganda
// yozuv bilan birga yo'qoladi. Yozuvdagi maydonlar:
//   pinHash   — bcrypt (parol bilan bir xil algoritm, lib/invite.ts hashSecret). Ochiq PIN hech qayerda
//               saqlanmaydi; amallar jurnalida `pin` / `password` kalitlari «***» (lib/actionLog.ts SECRET_KEY);
//   pinSetAt  — o'rnatilgan vaqt;
//   authFails — shu qurilmadagi KETMA-KET xato urinishlar: qulf ekranidagi PIN va parol hamda PIN o'rnatishdagi
//               hisob paroli BIRGA sanaladi. 5-xatoda sessiya yopiladi (hisobdan chiqariladi). Har to'g'ri
//               kiritishda 0. /api/auth/lock buni NOLGA TUSHIRMAYDI — u qulflangan qurilmadan ham chaqiriladi
//               (aks holda «qulflash → yana 4 urinish» bilan cheksiz taxmin qilish mumkin bo'lardi).
//
// Urinish solishtirishdan OLDIN band qilinadi (atomik $inc, `reserveAttempt`): bir vaqtda yuborilgan 100 ta
// so'rov ham 5 tadan ortiq taxminni tekshirtira olmaydi.

export { isPinFormat, isTrivialPin, PIN_LENGTH } from "./pinRules";

export const SESSIONS = "user_sessions";
/** Shuncha xatodan keyin qurilma sessiyasi yopiladi. */
export const PIN_MAX_FAILS = 5;

export interface PinState {
  enabled: boolean;
  /** ISO vaqt yoki null. */
  setAt: string | null;
}

/** Joriy qurilma sessiyasida PIN bormi (eski, `sid`siz cookie — doim yo'q). */
export async function sessionPinState(db: Db, sid: string | undefined): Promise<PinState> {
  if (!sid) return { enabled: false, setAt: null };
  const s = await db.collection(SESSIONS).findOne({ sid }, { projection: { _id: 0, pinHash: 1, pinSetAt: 1 } });
  const enabled = typeof s?.pinHash === "string" && s.pinHash.length > 0;
  return { enabled, setAt: enabled && s?.pinSetAt instanceof Date ? s.pinSetAt.toISOString() : null };
}

export async function sessionPinHash(db: Db, sid: string): Promise<string | null> {
  const s = await db.collection(SESSIONS).findOne({ sid }, { projection: { _id: 0, pinHash: 1 } });
  return typeof s?.pinHash === "string" && s.pinHash ? s.pinHash : null;
}

/** PIN'ni o'rnatadi (yoki almashtiradi) va xato urinishlarni nolga tushiradi. */
export async function setSessionPin(db: Db, sid: string, pin: string): Promise<PinState> {
  const at = new Date();
  await db.collection(SESSIONS).updateOne({ sid }, { $set: { pinHash: await hashSecret(pin), pinSetAt: at, authFails: 0 } });
  return { enabled: true, setAt: at.toISOString() };
}

export async function clearSessionPin(db: Db, sid: string): Promise<void> {
  await db.collection(SESSIONS).updateOne({ sid }, { $unset: { pinHash: "", pinSetAt: "" } });
}

/**
 * Bitta urinishni band qiladi (solishtirishdan OLDIN). Qaytadi: band qilingandan keyingi xatolar soni;
 * `null` — sessiya yo'q yoki urinishlar allaqachon tugagan (chaqiruvchi hisobdan chiqaradi).
 */
export async function reserveAttempt(db: Db, sid: string): Promise<number | null> {
  const doc = await db
    .collection(SESSIONS)
    .findOneAndUpdate({ sid, authFails: { $not: { $gte: PIN_MAX_FAILS } } }, { $inc: { authFails: 1 } }, { returnDocument: "after", projection: { _id: 0, authFails: 1 } });
  return doc ? Number(doc.authFails) || 1 : null;
}

/** To'g'ri kiritildi — band qilingan urinish ham, oldingi xatolar ham unutiladi. */
export async function attemptSucceeded(db: Db, sid: string): Promise<void> {
  await db.collection(SESSIONS).updateOne({ sid }, { $set: { authFails: 0 } });
}

/** Shuncha urinish qoldi (band qilingan xatolar soni bo'yicha). */
export const attemptsLeft = (fails: number) => Math.max(0, PIN_MAX_FAILS - fails);

/**
 * 5-xato: shu qurilma sessiyasi yopiladi, sessiya va qulf cookie'lari o'chiriladi. Mijoz `loggedOut: true`
 * ni ko'rib kirish sahifasiga o'tadi (boshqa qurilmalardagi sessiyalarga tegilmaydi).
 */
export async function closeSessionResponse(db: Db, sid: string | undefined, error: string): Promise<NextResponse> {
  if (sid) await db.collection(SESSIONS).deleteOne({ sid });
  const out = NextResponse.json({ ok: false, loggedOut: true, error }, { status: 401 });
  out.cookies.delete(LOCK_COOKIE);
  out.cookies.delete(SESSION_COOKIE);
  return out;
}

/** PIN'ni tekshiradi (vaqt bo'yicha bcrypt bilan bir xil). */
export function comparePin(pin: string, hash: string): Promise<boolean> {
  return compareSecret(pin, hash);
}
