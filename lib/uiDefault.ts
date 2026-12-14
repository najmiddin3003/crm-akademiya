import type { Db } from "mongodb";

// YANGI VERSIYAGA O'TISH SANASI (138-qism). Qoida — lib/uiVersion.ts → resolveUiVersion; reja —
// design/v2/ESKI-VERSIYA-OLIB-TASHLASH.md (1-bosqich), egasi qarori — SAVOLLAR 881.
//
// Bitta yozuv: `app_settings` { key: "ui_v2_default", from: "2027-01-05" | null }. Env emas, baza:
//   • kod oldindan chiqariladi, o'tish kuni hech narsa deploy qilinmaydi;
//   • orqaga qaytish — Sozlamalar → Funksiyalar'da sanani o'chirish, qayta ishga tushirishsiz;
//   • e'lon qatori va bot xabari shu sanani aytadi — uchalasi bitta manbadan.
// Har markazning bazasi alohida: ikkala markazda ham shu sana qo'yiladi (egasi qarori — bir kunda).
//
// `currentUiVersion()` deyarli har sahifada chaqiriladi, shuning uchun qiymat jarayon xotirasida
// 10 soniya saqlanadi. Saqlanganda shu modul nusxasidagi kesh darhol yangilanadi, lekin sahifalar
// API'dan alohida nusxada ishlashi mumkin (lokal sinovda shunday chiqdi) — ular yangi sanani
// 10 soniyagacha kech ko'radi.

export const UI_DEFAULT_KEY = "ui_v2_default";
const TTL_MS = 10_000;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

let cached: { from: string | null; at: number } | null = null;

export function isUiDay(v: unknown): v is string {
  if (typeof v !== "string" || !DAY_RE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export async function loadUiDefaultFrom(db: Db): Promise<string | null> {
  if (cached && Date.now() - cached.at < TTL_MS) return cached.from;
  const doc = await db.collection("app_settings").findOne({ key: UI_DEFAULT_KEY }, { projection: { _id: 0, from: 1 } });
  const from = isUiDay(doc?.from) ? doc.from : null;
  cached = { from, at: Date.now() };
  return from;
}

export async function saveUiDefaultFrom(db: Db, from: string | null, by: string): Promise<void> {
  await db.collection("app_settings").updateOne(
    { key: UI_DEFAULT_KEY },
    { $set: { key: UI_DEFAULT_KEY, from, setBy: by, setAt: new Date().toISOString() } },
    { upsert: true },
  );
  cached = { from, at: Date.now() };
}
