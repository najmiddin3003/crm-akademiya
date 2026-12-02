import type { Db } from "mongodb";
import type { CurrentUser } from "@/lib/auth";
import { resolveFront } from "@/lib/frontDesk";
import { resolveDesk } from "@/lib/staffDesk";
import { resolveTeacher } from "@/lib/teacherDesk";

// TELEFONDAGI PASTKI MENYU — KIM QAYSI TABLARNI KO'RADI (25-qism, rasm «Telefonda pastki menyu — rolga qarab»).
//
// Rol bosh sahifa (app/(app)/home/page.tsx) bilan AYNAN bir tartibda aniqlanadi — kim qaysi ish stolini ko'rsa,
// pastki menyusi ham o'shaniki: rahbar (users.role "admin") → o'qituvchi (lib/teacherDesk.ts) → menejer / IT /
// xizmat xodimi (filial biriktiruvidagi rol nomi, lib/staffDesk.ts) → qabul admin / moderator (lib/frontDesk.ts).
// Hech biriga tushmagan xodim — «other» (Bosh sahifa, Topshiriqlar, Menyu).
//
// Tablarning o'zi va ruxsat bo'yicha kesish — mijozda (components/v2/shell/MobileTabBarV2.tsx): bu yerda faqat rol.
// Route: GET /api/my-tabs.

export type MobileTabKind = "admin" | "teacher" | "manager" | "front" | "moderator" | "it" | "service" | "other";

export async function mobileTabKind(db: Db, user: CurrentUser): Promise<MobileTabKind> {
  if (user.role === "admin") return "admin";
  if (await resolveTeacher(db, user)) return "teacher";
  const desk = await resolveDesk(db, user);
  if (desk) return desk.mode;
  const front = await resolveFront(db, user);
  if (front) return front.mode === "moderator" ? "moderator" : "front";
  return "other";
}
