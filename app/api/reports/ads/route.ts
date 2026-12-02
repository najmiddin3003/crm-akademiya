import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureIndexes } from "@/lib/mongodb";
import { isPathAllowed } from "@/lib/permissions";
import { computeAdsReport } from "@/lib/reportAdsServer";
import { reportCtx } from "@/lib/reportRoute";

// GET /api/reports/ads — Sotuv va marketing → «Reklama natijasi» (18-qism, lib/reportAds.ts). Faqat o'qiydi.
// ?from&to (YYYY-MM-DD, sukut — oy boshidan bugungacha), ?branch=all|<id>, ?compare=1 (o'tgan oyning shu kunlari).
//
// RUXSAT — HANDLER ICHIDA: route lib/apiPermissions.generated.ts da yo'q (proxy faqat sessiyani tekshiradi),
// shu bois bu yerda `/sales-ads` bo'limi yoki admin. Qamrov — xodimga ruxsat etilgan filiallar (reportCtx).
export async function GET(req: Request) {
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 });
  if (me.role !== "admin" && !isPathAllowed("/sales-ads", me.permissions)) {
    return NextResponse.json({ ok: false, error: "Bu bo'lim sizga ochilmagan" }, { status: 403 });
  }
  const c = await reportCtx(req);
  if (c instanceof NextResponse) return c;
  const db = await ensureIndexes();
  const report = await computeAdsReport(db, c.br.ids, c.br.branch, c.from, c.to, { compare: c.sp.get("compare") === "1" });
  return NextResponse.json({ ok: true, ...report });
}
