import { NextResponse } from "next/server";
import { eduContext } from "@/lib/eduAcademic";
import { buildJournal } from "@/lib/eduJournal";

// O'QUV BO'LIMI → DARS JURNALI (17-qism, /edu-journal; lib/eduJournal.ts).
//   GET ?groupId=&month=YYYY-MM — joriy filial faol guruhlari (dastur progressi va holati) + tanlangan guruhning
//   oy jurnali (mavzu, uy vazifasi, izoh, davomat). groupId berilmasa — birinchi guruh, oy — joriy oy.
// Faqat o'qiydi; yozish — o'qituvchining dars oynasida (/teacher-lesson). Ruxsat: `/edu-journal` yoki admin.
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const c = await eduContext("/edu-journal");
  if ("error" in c) return c.error;
  const sp = new URL(req.url).searchParams;
  const data = await buildJournal(c.db, c.scope, c.me, Number(sp.get("groupId")) || 0, String(sp.get("month") ?? ""));
  return NextResponse.json({ ok: true, ...data });
}
