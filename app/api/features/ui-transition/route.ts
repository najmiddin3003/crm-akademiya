import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getBranchScope } from "@/lib/branchScope";
import { FEATURE_LOG } from "@/lib/features";
import { ensureIndexes } from "@/lib/mongodb";
import { isUiDay, saveUiDefaultFrom } from "@/lib/uiDefault";
import { uiSwitchEnabled, uiTransition } from "@/lib/uiVersionServer";
import {
  broadcastAudience,
  broadcastHistory,
  checkBroadcastText,
  ownChatIds,
  sendBroadcastTest,
  startBroadcastAll,
} from "@/lib/staffBot/broadcast";
import { isStaffBotReady, loadStaffBotConfig } from "@/lib/staffBot/config";

// Sozlamalar → Funksiyalar → «Yangi versiyaga o'tish» (138-qism, components/v2/settings/UiTransitionCard.tsx).
// Faqat direktor. O'tish sanasi — lib/uiDefault.ts, botdan hammaga xabar — lib/staffBot/broadcast.ts.

async function admin() {
  const scope = await getBranchScope();
  if (!scope?.isAdmin) return null;
  return getCurrentUser();
}
const deny = () => NextResponse.json({ ok: false, error: "Faqat direktor uchun" }, { status: 403 });
const bad = (error: string) => NextResponse.json({ ok: false, error }, { status: 400 });

export async function GET() {
  const user = await admin();
  if (!user) return deny();
  const db = await ensureIndexes();
  const [t, audience, own, history] = await Promise.all([
    uiTransition(),
    broadcastAudience(db),
    ownChatIds(db, user),
    broadcastHistory(db),
  ]);
  return NextResponse.json({
    ok: true,
    from: t.from,
    active: t.active,
    switchOn: uiSwitchEnabled(),
    botReady: isStaffBotReady(loadStaffBotConfig()),
    audience: audience.length,
    ownLinked: own.length > 0,
    history,
  });
}

export async function POST(req: Request) {
  const user = await admin();
  if (!user) return deny();
  const b = (await req.json().catch(() => null)) as { action?: string; from?: unknown; text?: unknown; confirm?: unknown } | null;
  const db = await ensureIndexes();
  const log = (text: string) => db.collection(FEATURE_LOG).insertOne({ text, by: user.fullName, at: new Date().toISOString() });

  if (b?.action === "date") {
    const from = b.from === null || b.from === "" ? null : b.from;
    if (from !== null && !isUiDay(from)) return bad("Sana noto'g'ri");
    await saveUiDefaultFrom(db, from, user.fullName);
    await log(from ? `Yangi versiyaga o'tish sanasi — ${from.split("-").reverse().join(".")}` : "Yangi versiyaga o'tish sanasi olib tashlandi");
    return NextResponse.json({ ok: true });
  }

  if (b?.action === "test" || b?.action === "all") {
    const c = checkBroadcastText(b.text);
    if (!c.ok) return bad(c.error);
    if (b.action === "test") {
      const r = await sendBroadcastTest(db, c.text, user);
      return NextResponse.json(r, { status: r.ok ? 200 : 400 });
    }
    // Klientdagi tasdiqlash oynasidan o'tmagan so'rov yubormaydi.
    if (b.confirm !== true) return bad("Tasdiqlanmagan");
    const r = await startBroadcastAll(db, c.text, user.fullName);
    if (r.ok) await log(`Xodimlar botidan hammaga xabar — ${r.total} kishiga`);
    return NextResponse.json(r, { status: r.ok ? 200 : 400 });
  }

  return bad("Noto'g'ri so'rov");
}
