import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureIndexes } from "@/lib/mongodb";
import { isPathAllowed } from "@/lib/permissions";
import { listAdSourceOptions } from "@/lib/reportAdsServer";

// GET /api/reports/ads/sources — kassa «Chiqim» oynasida toifa «Reklama» bo'lganda chiqadigan «Manba»
// tanlovi (18-qism): Sozlamalar → Manbalar dagi FAOL manbalar, «Pullik»lari oldinda. Faqat o'qiydi.
//
// NEGA /api/student-sources/options EMAS: u route faqat lid/o'quvchi sahifalariga ochiq
// (lib/apiPermissions.generated.ts), kassir esa ko'pincha faqat Kassalar bo'limida — unga 403 qaytardi.
// RUXSAT — HANDLER ICHIDA (route jadvalda yo'q): chiqim yozadigan kishi (`/finance-cash` — adjust route bilan
// bir xil), Reklama natijasi bo'limi yoki admin.
export async function GET() {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 });
  const can = me.role === "admin" || isPathAllowed("/finance-cash", me.permissions) || isPathAllowed("/sales-ads", me.permissions);
  if (!can) return NextResponse.json({ ok: false, error: "Bu bo'lim sizga ochilmagan" }, { status: 403 });
  const db = await ensureIndexes();
  return NextResponse.json({ ok: true, options: await listAdSourceOptions(db) });
}
