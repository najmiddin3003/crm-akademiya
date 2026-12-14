import { after } from "next/server";
import { ObjectId, type Db } from "mongodb";
import { normalizePhone } from "@/lib/eskiz";
import { esc } from "@/lib/telegramApi";
import { sendToStaff, type SendOutcome } from "@/lib/staffBot/api";
import { isStaffBotReady, loadStaffBotConfig } from "@/lib/staffBot/config";
import { markBlocked, STAFF_BOT_USERS } from "@/lib/staffBot/session";

// XODIMLAR BOTIDAN HAMMAGA XABAR (138-qism). Birinchi sabab — yangi versiyaga o'tish e'loni (egasi qarori,
// SAVOLLAR 881), lekin matn erkin: Sozlamalar → Funksiyalar → «Yangi versiyaga o'tish» kartasida direktor yozadi.
//
// KIMGA: `staff_bot_users` dagi botga kirgan (stage "in") va botni bloklamagan barcha suhbatlar.
// TARTIB (tasodifan hammaga ketib qolmasin):
//   1) «O'zimga sinov» — faqat direktorning o'z chatiga, javob shu zahoti;
//   2) «Hammaga yuborish» — klientda tasdiqlash oynasi (necha kishiga), keyin shu yerda.
// Hammaga yuborish javobdan KEYIN (`after`) bajariladi: 100+ xodimga ketma-ket yozish proksi kutish vaqtidan
// oshib ketishi mumkin. Holat `staff_broadcasts` yozuvida, karta uni so'rab turadi.
// Bir vaqtda bittadan ortiq yuborish yo'q (jarayon ichidagi qulf — server bitta jarayon).

export const STAFF_BROADCASTS = "staff_broadcasts";
export const BROADCAST_MAX_LEN = 2000;
/** Xabarlar orasidagi tanaffus — Telegram cheklovi sekundiga ~30 xabar, biz ~15 bilan boramiz. */
const GAP_MS = 65;
const TARGET = { stage: "in", blocked: { $ne: true } };

export type BroadcastCounts = { total: number; sent: number; blocked: number; failed: number };
export type BroadcastRow = BroadcastCounts & {
  id: string;
  mode: "test" | "all";
  text: string;
  by: string;
  at: string;
  status: "running" | "done";
  error?: string;
};

let running = false;

/** Hammaga yuborilsa necha suhbatga boradi. */
export async function broadcastAudience(db: Db): Promise<number[]> {
  const ids = await db.collection(STAFF_BOT_USERS).distinct("chatId", TARGET);
  return ids.map(Number).filter((n) => Number.isFinite(n));
}

/** Direktorning o'z suhbati(lari) — botga parol bilan (userId) yoki raqam ulashib (phone) kirgan. */
export async function ownChatIds(db: Db, user: { id: string; phone: string }): Promise<number[]> {
  const or: Record<string, unknown>[] = [{ userId: user.id }];
  const phone = user.phone ? normalizePhone(user.phone) : "";
  if (phone) or.push({ phone });
  const ids = await db.collection(STAFF_BOT_USERS).distinct("chatId", { ...TARGET, $or: or });
  return ids.map(Number).filter((n) => Number.isFinite(n));
}

/** Matn → Telegram HTML: hammasi eskeyp qilinadi (direktor yozgan «<» xabarni buzmasin), qatorlar saqlanadi. */
export function broadcastHtml(text: string): string {
  return esc(text.replace(/\r\n?/g, "\n").trim());
}

/**
 * Ketma-ket yuborish. `send` va `wait` tashqaridan — sinovda haqiqiy Telegram'siz tekshiriladi.
 * Bloklagan suhbat belgilanadi (keyingi push'lar ham o'tkazib yuboradi), boshqa xato — sanaladi.
 */
export async function deliver(
  chatIds: number[],
  send: (chatId: number) => Promise<SendOutcome>,
  hooks: { onBlocked?: (chatId: number) => Promise<void>; onProgress?: (c: BroadcastCounts) => Promise<void>; wait?: () => Promise<void> } = {},
): Promise<BroadcastCounts & { lastError?: string }> {
  const c: BroadcastCounts & { lastError?: string } = { total: chatIds.length, sent: 0, blocked: 0, failed: 0 };
  for (let i = 0; i < chatIds.length; i++) {
    const r = await send(chatIds[i]).catch((e): SendOutcome => ({ ok: false, blocked: false, error: e instanceof Error ? e.message : String(e) }));
    if (r.ok) c.sent++;
    else if (r.blocked) {
      c.blocked++;
      await hooks.onBlocked?.(chatIds[i]).catch(() => {});
    } else {
      c.failed++;
      c.lastError = r.error;
    }
    if (hooks.onProgress && (i + 1) % 10 === 0) await hooks.onProgress({ ...c }).catch(() => {});
    if (i < chatIds.length - 1) await (hooks.wait ?? (() => new Promise<void>((res) => setTimeout(res, GAP_MS))))();
  }
  return c;
}

export function checkBroadcastText(raw: unknown): { ok: true; text: string } | { ok: false; error: string } {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (!text) return { ok: false, error: "Xabar matnini yozing" };
  if (text.length > BROADCAST_MAX_LEN) return { ok: false, error: `Xabar ${BROADCAST_MAX_LEN} belgidan oshmasin` };
  return { ok: true, text };
}

/** «O'zimga sinov» — faqat o'z chatiga, natija shu zahoti. */
export async function sendBroadcastTest(db: Db, text: string, user: { id: string; phone: string; fullName: string }) {
  const cfg = loadStaffBotConfig();
  if (!isStaffBotReady(cfg)) return { ok: false as const, error: "Xodimlar boti sozlanmagan" };
  const chats = await ownChatIds(db, user);
  if (chats.length === 0) return { ok: false as const, error: "Siz xodimlar botiga kirmagansiz — avval botga kiring" };
  const html = broadcastHtml(text);
  const c = await deliver(chats, (chatId) => sendToStaff(cfg, chatId, html), { onBlocked: (id) => markBlocked(db, id) });
  await db.collection(STAFF_BROADCASTS).insertOne({ mode: "test", text, by: user.fullName, at: new Date().toISOString(), status: "done", ...c });
  if (c.sent === 0) return { ok: false as const, error: c.lastError || "Xabar ketmadi" };
  return { ok: true as const, ...c };
}

/** «Hammaga yuborish» — yozuv ochiladi, yuborish javobdan keyin davom etadi. */
export async function startBroadcastAll(db: Db, text: string, by: string) {
  const cfg = loadStaffBotConfig();
  if (!isStaffBotReady(cfg)) return { ok: false as const, error: "Xodimlar boti sozlanmagan" };
  if (running) return { ok: false as const, error: "Oldingi xabar hali yuborilmoqda" };
  const chats = await broadcastAudience(db);
  if (chats.length === 0) return { ok: false as const, error: "Botga kirgan xodim yo'q" };

  running = true;
  const _id = new ObjectId();
  const html = broadcastHtml(text);
  try {
    await db.collection(STAFF_BROADCASTS).insertOne({
      _id, mode: "all", text, by, at: new Date().toISOString(), status: "running", total: chats.length, sent: 0, blocked: 0, failed: 0,
    });
  } catch (e) {
    running = false;
    throw e;
  }
  after(async () => {
    try {
      const c = await deliver(chats, (chatId) => sendToStaff(cfg, chatId, html), {
        onBlocked: (id) => markBlocked(db, id),
        onProgress: async (p) => {
          await db.collection(STAFF_BROADCASTS).updateOne({ _id }, { $set: p });
        },
      });
      const { lastError, ...counts } = c;
      await db.collection(STAFF_BROADCASTS).updateOne({ _id }, { $set: { ...counts, status: "done", ...(lastError ? { error: lastError } : {}) } });
    } catch (e) {
      console.error("[staff-bot] hammaga xabar:", e instanceof Error ? e.message : e);
      await db.collection(STAFF_BROADCASTS).updateOne({ _id }, { $set: { status: "done", error: "Yuborish to'xtadi" } }).catch(() => {});
    } finally {
      running = false;
    }
  });
  return { ok: true as const, id: _id.toString(), total: chats.length };
}

/** Kartadagi tarix — oxirgi 5 ta (sinovlar ham). 15 daqiqadan oshgan «running» — server qayta ishga tushgan. */
export async function broadcastHistory(db: Db): Promise<BroadcastRow[]> {
  const rows = await db.collection(STAFF_BROADCASTS).find({}).sort({ at: -1 }).limit(5).toArray();
  const stale = Date.now() - 15 * 60_000;
  return rows.map((r) => ({
    id: String(r._id),
    mode: r.mode === "all" ? "all" : "test",
    text: String(r.text ?? ""),
    by: String(r.by ?? ""),
    at: String(r.at ?? ""),
    status: r.status === "running" && Date.parse(String(r.at)) > stale ? "running" : "done",
    total: Number(r.total ?? 0),
    sent: Number(r.sent ?? 0),
    blocked: Number(r.blocked ?? 0),
    failed: Number(r.failed ?? 0),
    ...(r.error ? { error: String(r.error) } : {}),
  }));
}
