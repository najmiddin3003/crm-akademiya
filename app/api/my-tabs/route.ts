import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { mobileTabKind } from "@/lib/mobileTabs";
import { ensureIndexes } from "@/lib/mongodb";

// GET /api/my-tabs — telefondagi pastki menyu uchun foydalanuvchining roli (lib/mobileTabs.ts).
// Har qanday tizimga kirgan xodimga ochiq: faqat O'ZI haqida, bitta so'z qaytaradi (sahifa ruxsati emas —
// tablar mijozda bo'lim ruxsatlari bilan kesiladi). Qobiq har to'liq yuklanishda bir marta so'raydi.

export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 });
  const db = await ensureIndexes();
  return NextResponse.json({ ok: true, kind: await mobileTabKind(db, me) }, { headers: { "Cache-Control": "private, no-store" } });
}
