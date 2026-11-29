import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/adminOnly";
import { ensureIndexes } from "@/lib/mongodb";

// DELETE /api/imtihon/uzbmb/:id — bitta UzBMB natijasini o'chiradi (eski versiya). FAQAT ADMIN (29.11.2026).
export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ ok: false, error: "Natijani faqat rahbar (administrator) o'chira oladi" }, { status: 403 });
  }
  const { id } = await params;
  const examId = Number(id);
  if (!Number.isFinite(examId)) {
    return NextResponse.json({ ok: false, error: "Noto'g'ri id" }, { status: 400 });
  }
  const db = await ensureIndexes();
  const res = await db.collection("uzbmb_exams").deleteOne({ id: examId });
  if (res.deletedCount === 0) {
    return NextResponse.json({ ok: false, error: "Natija topilmadi" }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
