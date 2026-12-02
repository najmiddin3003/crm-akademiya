import { NextResponse } from "next/server";
import type { Db } from "mongodb";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";
import { getBranchScope, withBranch, type BranchScope } from "@/lib/branchScope";
import { ensureProgramIndexes, toActiveGroup, type ActiveGroup } from "@/lib/courseProgram";
import { GROUP_MEMBERSHIPS } from "@/lib/groupMembership";
import { ensureIndexes } from "@/lib/mongodb";
import { isPathAllowed } from "@/lib/permissions";

// O'QUV BO'LIMI (17-qism: /edu-workload, /edu-program, /edu-journal) — API route'lari bo'lishadigan qism.
//
// RUXSAT HANDLER ICHIDA: yangi route'lar `lib/apiPermissions.generated.ts` ga hali tushmagan (generator qayta
// yurgizilmagan) — proxy ularni faqat sessiya bilan o'tkazadi. Shuning uchun har route o'z sahifasining bo'lim
// ruxsatini shu yerda tekshiradi (naqsh: app/api/home-stats/route.ts). Rahbar (admin) — doim.
//
// FILIAL QAMROVI: guruhlar — joriy filial (hovuz bilan, `withBranch` — /api/groups va Dars jadvali bilan bir xil);
// a'zolik, davomat, jurnal — shu guruhlar id'si bo'yicha (o'zi filialsiz kolleksiyalar). Kurslar va dasturlar —
// umumiy sozlama (filialsiz), sanoqlar esa joriy filial guruhlaridan.

export interface EduCtx {
  me: CurrentUser;
  scope: BranchScope;
  db: Db;
}

export async function eduContext(path: "/edu-workload" | "/edu-program" | "/edu-journal"): Promise<EduCtx | { error: NextResponse }> {
  const me = await getCurrentUser();
  if (!me) return { error: NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 }) };
  if (me.role !== "admin" && !isPathAllowed(path, me.permissions)) return { error: NextResponse.json({ ok: false, error: "Bu bo'limga ruxsatingiz yo'q" }, { status: 403 }) };
  const scope = await getBranchScope();
  if (!scope) return { error: NextResponse.json({ ok: false, error: "Tizimga kirmagansiz" }, { status: 401 }) };
  const db = await ensureIndexes();
  await ensureProgramIndexes(db);
  return { me, scope, db };
}

/** Joriy filialning FAOL guruhlari (status "active"), id tartibida. */
export async function activeGroups(db: Db, scope: BranchScope): Promise<ActiveGroup[]> {
  const rows = await db
    .collection("groups")
    .find(withBranch({ status: "active" }, scope), { projection: { _id: 0, id: 1, name: 1, course: 1, level: 1, day: 1, time: 1, room: 1, teacher: 1, branchId: 1 } })
    .sort({ id: 1 })
    .toArray();
  return rows.map((g) => toActiveGroup(g));
}

/** Guruhlarning hozirgi a'zolari (chiqmaganlar, o'quvchi yozuvi bor) — groupId → pupilId[]. */
export async function groupPupils(db: Db, groupIds: number[]): Promise<Map<number, number[]>> {
  const out = new Map<number, number[]>();
  if (!groupIds.length) return out;
  const mem = await db.collection(GROUP_MEMBERSHIPS).find({ groupId: { $in: groupIds }, leftAt: null }, { projection: { _id: 0, groupId: 1, pupilId: 1 } }).toArray();
  const ids = [...new Set(mem.map((m) => Number(m.pupilId)))];
  const exist = new Set((await db.collection("pupils").find({ id: { $in: ids } }, { projection: { _id: 0, id: 1 } }).toArray()).map((p) => Number(p.id)));
  for (const m of mem) {
    const pid = Number(m.pupilId);
    if (!exist.has(pid)) continue;
    const gid = Number(m.groupId);
    const list = out.get(gid) ?? [];
    if (!list.includes(pid)) list.push(pid);
    out.set(gid, list);
  }
  return out;
}

export async function branchNameOf(db: Db, id: number): Promise<string> {
  const b = await db.collection("branches").findOne({ id }, { projection: { _id: 0, name: 1 } });
  return String(b?.name ?? "");
}

const normName = (s: unknown) =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[ʻʼ`‘’']/g, "")
    .replace(/\s+/g, " ")
    .trim();

/** O'qituvchi ismi → xodim id (profil havolasi uchun). */
export async function employeeIdsByName(db: Db): Promise<(name: string) => number | null> {
  const emp = await db.collection("hr_employees").find({}, { projection: { _id: 0, id: 1, name: 1 } }).toArray();
  const map = new Map<string, number>();
  for (const e of emp) {
    const k = normName(e.name);
    if (k && !map.has(k)) map.set(k, Number(e.id));
  }
  return (name: string) => map.get(normName(name)) ?? null;
}

export { normName };
