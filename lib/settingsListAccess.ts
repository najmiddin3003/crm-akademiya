import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { DIRECTOR_READ_KINDS, DIRECTOR_WRITE_KINDS, type SettingsListKind } from "@/lib/settingsLists";

// /api/settings-lists uchun «faqat direktor» tekshiruvi (825 javobi, 130-qism). Route sahifa ruxsati bilan
// ochiladi (uni 27 ta sahifa ishlatadi — masalan «Guruhlar» ham), shuning uchun pul ro'yxatlarini shu yerda
// alohida yopamiz: qaysi ro'yxat ekani lib/settingsLists.ts → DIRECTOR_WRITE_KINDS / DIRECTOR_READ_KINDS.

/** Ro'yxat faqat direktorniki bo'lsa va so'rovchi direktor bo'lmasa — rad javobi; aks holda `null`. */
export async function directorOnlyDenied(kind: SettingsListKind, write: boolean): Promise<NextResponse | null> {
  if (!(write ? DIRECTOR_WRITE_KINDS : DIRECTOR_READ_KINDS).has(kind)) return null;
  const me = await getCurrentUser();
  if (me?.role === "admin") return null;
  return NextResponse.json(
    { ok: false, error: me ? "Bu ro'yxat faqat direktor uchun" : "Avtorizatsiya kerak" },
    { status: me ? 403 : 401 },
  );
}
