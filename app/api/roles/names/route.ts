import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { ensureIndexes } from "@/lib/mongodb";

// ROL NOMLARI (122-qism) — faqat `{id, name}`, tizimga kirgan har bir xodimga.
//
// «Tug'ilgan kunlar», xodimlar ro'yxati va profili qo'lda qo'shilgan rolning (`hr_employees.centerRoleId`) nomini
// ko'rsatadi (components/employees/useRoleNames.ts). Ilgari nomlar GET /api/roles dan olinardi. U rollarning
// ruxsatlari bilan birga keladi va faqat «Rollar» yoki «Xodimlar» ruxsati borlarga ochiq. Shu ruxsati yo'q xodim
// «Tug'ilgan kunlar»da rol o'rniga umumiy «Xodim» ko'rardi. Rol nomi xodim kartasida baribir ko'rinadi.
// Xaritada SHARED (scripts/gen-api-permissions.mjs → SHARED_EXTRA).
export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ ok: false, error: "Kirish kerak" }, { status: 401 });
  const db = await ensureIndexes();
  const rows = await db.collection("roles").find({}, { projection: { _id: 0, id: 1, name: 1 } }).sort({ id: 1 }).toArray();
  return NextResponse.json({ ok: true, roles: rows.map((r) => ({ id: Number(r.id), name: String(r.name ?? "") })) });
}
