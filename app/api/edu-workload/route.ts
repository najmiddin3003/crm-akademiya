import { NextResponse } from "next/server";
import { labelOf } from "@/lib/courseProgram";
import { activeGroups, branchNameOf, eduContext, employeeIdsByName, groupPupils } from "@/lib/eduAcademic";

// O'QUV BO'LIMI → O'QITUVCHILAR YUKLAMASI (17-qism, /edu-workload). Joriy filialning faol guruhlari (kun, vaqt,
// xona, o'qituvchi) va hozirgi a'zolari. Hisob (haftalik soat, ustma-ust vaqt, bo'sh oraliq) — klientda,
// components/v2/academic/workloadCalc.ts (Dars jadvali bilan bitta kun/vaqt qoidasi: scheduleUtils).
// Ruxsat: `/edu-workload` bo'limi yoki admin (lib/eduAcademic.ts).
export const dynamic = "force-dynamic";

export async function GET() {
  const c = await eduContext("/edu-workload");
  if ("error" in c) return c.error;
  const { db, scope } = c;
  const groups = await activeGroups(db, scope);
  const [pupils, empId, branch] = await Promise.all([groupPupils(db, groups.map((g) => g.id)), employeeIdsByName(db), branchNameOf(db, scope.branchId)]);
  return NextResponse.json({
    ok: true,
    branch,
    groups: groups.map((g) => ({
      id: g.id,
      label: labelOf(g),
      course: g.course,
      level: g.level,
      room: g.room,
      teacher: g.teacher,
      teacherId: g.teacher ? empId(g.teacher) : null,
      day: g.day,
      time: g.time,
      pupilIds: pupils.get(g.id) ?? [],
    })),
  });
}
