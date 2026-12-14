import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { isPathAllowed } from "@/lib/permissions";
import { DIRECTOR_READ_KINDS, LIST_WRITE_PAGE, type SettingsListKind } from "@/lib/settingsLists";

// /api/settings-lists uchun kirish tekshiruvi (825 — 130-qism, 874 — 131-qism). Route'ning o'zi sahifa ruxsati bilan
// ochiladi (uni 27 ta sahifa ishlatadi — masalan «Guruhlar» ham), shuning uchun ro'yxat bo'yicha shu yerda alohida
// tekshiramiz. Kimga nima mumkin — lib/settingsLists.ts → LIST_WRITE_PAGE va DIRECTOR_READ_KINDS.
//   • o'qish — sahifa ruxsati yetadi; faqat hamkorlar va 3-shaxs — faqat direktorga;
//   • yozish — direktorga; boshqa xodimga — ro'yxat tahrirlanadigan sozlama bo'limining ruxsati bilan;
//     pul ro'yxatlari (`null`) — faqat direktorga.

/** So'rovchi bu ro'yxatni o'qiy (`write: false`) yoki o'zgartira olmasa — rad javobi; aks holda `null`. */
export async function listAccessDenied(kind: SettingsListKind, write: boolean): Promise<NextResponse | null> {
  if (!write && !DIRECTOR_READ_KINDS.has(kind)) return null;
  const me = await getCurrentUser();
  if (!me) return NextResponse.json({ ok: false, error: "Avtorizatsiya kerak" }, { status: 401 });
  if (me.role === "admin") return null;
  const page = write ? LIST_WRITE_PAGE[kind] : null;
  if (page && isPathAllowed(page, me.permissions)) return null;
  return NextResponse.json(
    { ok: false, error: page ? "Bu ro'yxatni o'zgartirishga ruxsatingiz yo'q" : "Bu ro'yxat faqat direktor uchun" },
    { status: 403 },
  );
}
