import { NextResponse, after } from "next/server";
import { ensureIndexes } from "@/lib/mongodb";
import { staffFromInitData } from "@/lib/staffBot/webapp";
import { CHECKIN_OFF_MESSAGE, loadAttendanceSettings, type AttendanceKind } from "@/lib/attendanceQr";
import { faceState, linkShot, readFacePass } from "@/lib/staffFace";
import { fillLocationAddress, markAttendance, type ScanLocation } from "@/lib/attendanceCheck";
import { notifyLate } from "@/lib/attendanceNotify";
import { isValidPoint } from "@/lib/geo";
import { clientIp, clientUa, logAction } from "@/lib/actionLog";
import { logAttendanceAttempt, type AttemptClientMeta, type AttendanceAttempt } from "@/lib/attendanceAttempts";

// POST /api/xodim/davomat — «📷 Ishga keldim» / «🏁 Ishdan ketdim» Mini App'i
// (/xodim/keldim) kelish yoki ketishni yozadi.
// Body: { kind: "in"|"out", loc: { lat, lng, acc }, facePass?: string,
//         source?, ageMs?, tryNo?, platform?, locError? } — oxirgilari faqat jurnalga.
//
// QR'SIZ (31.10.2026): filial QR kodidan emas, JOYLASHUVDAN aniqlanadi —
// koordinatasi kiritilgan filiallardan radiusi ichidagi eng yaqini
// (lib/attendanceCheck.ts → locateBranch). Radiusga tushmasa — xodimning
// koordinatasi KIRITILMAGAN filiali (masofa tekshirilmaydi, joylashuv faqat
// yoziladi). Joylashuvsiz yoki koordinatali filialdan uzoqda (o'z filiali
// ham koordinatali bo'lsa) — yozilmaydi; javobdagi `code` Mini App'ga qaysi
// tugmani (sozlama / qayta urinish) ko'rsatishni aytadi.
//
// Xodim — Telegram `initData` dan (lib/staffBot/webapp.ts, bot bilan bir xil
// tekshiruv). Klient hech qanday id yubormaydi; `kind` — qaysi tugma bosilgani.
//
// `facePass` — FACE ID yoqilgan bo'lsa (30.10.2026, lib/staffFace.ts): Mini App
// avval /api/xodim/yuz da yuzni tasdiqlaydi va shu ruxsatni oladi. Ruxsatsiz
// yoki eskirgan bo'lsa `code: "face_required"` — Mini App yuz qadamiga qaytadi.
//
// Mini App bir bosishda bir necha o'qish yuborishi mumkin (StaffCheckinTg): rad
// etilgan har urinish `attendance_attempts` ga tushadi (lib/attendanceAttempts.ts).

const NO_STORE = { "Cache-Control": "private, no-store" };
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: NO_STORE });

/** Klient yuborgan joylashuv — raqamlar va chegaralar tekshiriladi, qolgani tashlanadi. */
function readLocation(raw: unknown): ScanLocation | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as { lat?: unknown; lng?: unknown; acc?: unknown };
  const p = { lat: Number(r.lat), lng: Number(r.lng) };
  if (!isValidPoint(p)) return null;
  const acc = r.acc === null || r.acc === undefined ? null : Number(r.acc);
  return { ...p, acc: acc !== null && Number.isFinite(acc) && acc >= 0 ? acc : null };
}

const SOURCES = ["telegram", "network", "gps"];
const LOC_ERRORS = ["denied", "unavailable", "timeout"];

/** Mini App aytgani — faqat jurnal uchun, ro'yxatdan tashqarisi tashlanadi. */
function readAttemptMeta(body: Record<string, unknown>): AttemptClientMeta {
  const num = (v: unknown, max: number) => {
    const n = Number(v);
    return v !== null && v !== undefined && Number.isFinite(n) && n >= 0 && n <= max ? Math.round(n) : null;
  };
  const oneOf = (v: unknown, list: string[]) => (typeof v === "string" && list.includes(v) ? v : null);
  return {
    source: oneOf(body.source, SOURCES),
    ageMs: num(body.ageMs, 7 * 86_400_000),
    tryNo: num(body.tryNo, 20),
    platform: typeof body.platform === "string" && /^[a-z_]{1,20}$/.test(body.platform) ? body.platform : null,
    locError: oneOf(body.locError, LOC_ERRORS),
  };
}

export async function POST(req: Request) {
  let body: { kind?: unknown; loc?: unknown; facePass?: unknown } & Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return json({ ok: false, error: "Noto'g'ri so'rov" }, 400);
  }
  const kind: AttendanceKind | null = body.kind === "in" || body.kind === "out" ? body.kind : null;
  if (!kind) return json({ ok: false, error: "Noto'g'ri so'rov" }, 400);

  try {
    const db = await ensureIndexes();
    const auth = await staffFromInitData(db, req.headers.get("x-telegram-init-data") || "");
    if (!auth.ok) return json({ ok: false, error: auth.error }, auth.status);

    const loc = readLocation(body.loc);
    const attempt = (a: Pick<AttendanceAttempt, "ok" | "fresh" | "code" | "error" | "branchId" | "distanceM">) => {
      const row: AttendanceAttempt = {
        at: new Date(),
        employeeId: auth.employee.id,
        name: auth.employee.name,
        kind,
        loc,
        ...readAttemptMeta(body),
        ...a,
      };
      after(() => logAttendanceAttempt(db, row));
    };

    // Botda belgilash o'chiq (02.12.2026, yuz terminali) — xodim terminaldan o'tadi.
    const settings = await loadAttendanceSettings(db);
    if (!settings.botCheckin) {
      attempt({ ok: false, fresh: null, code: "checkin_off", error: CHECKIN_OFF_MESSAGE, branchId: null, distanceM: null });
      return json({ ok: false, error: CHECKIN_OFF_MESSAGE, code: "checkin_off" }, 403);
    }

    // FACE ID: yoqilgan va xodim ozod bo'lmasa — yuz ruxsati shart.
    let faceShotId: string | null = null;
    if (settings.faceRequired && !(await faceState(db, auth.employee.id)).exempt) {
      faceShotId = readFacePass(body.facePass, auth.employee.id);
      if (!faceShotId) {
        const error = "Avval yuzingizni tasdiqlang";
        attempt({ ok: false, fresh: null, code: "face_required", error, branchId: null, distanceM: null });
        return json({ ok: false, error, code: "face_required" }, 403);
      }
    }

    const res = await markAttendance(db, auth.employee, kind, { loc, faceShotId });
    if (!res.ok) {
      attempt({ ok: false, fresh: null, code: res.code ?? null, error: res.error, branchId: res.near?.branchId ?? null, distanceM: res.near?.distanceM ?? null });
      return json({ ok: false, error: res.error, code: res.code ?? null }, res.status);
    }
    const mark = res.kind === "out" ? res.record.exitLocation : res.record.location;
    attempt({ ok: true, fresh: res.fresh, code: null, error: null, branchId: res.branch.id, distanceM: mark?.distanceM ?? null });

    // Yuz urinishi qaysi yozuvga ishlatildi — admin profilda ko'radi.
    if (faceShotId && res.fresh) {
      const shotId = faceShotId;
      const link = { recordId: res.record.id, kind: res.kind, date: res.record.date, branchId: res.branch.id };
      after(() => linkShot(db, shotId, link));
    }

    // AMALLAR JURNALI (lib/actionLog.ts): «Ishga keldim/ketdim» — kim, qaysi
    // bino. Mini App sessiyasiz keladi, proxy uni yozmaydi. Takror bosish — yo'q.
    if (res.fresh) {
      const emp = auth.employee;
      const rec = res.record;
      after(() =>
        logAction(db, {
          actor: { kind: "miniapp", employeeId: emp.id, name: emp.name || null },
          source: "miniapp",
          section: "attendance-qr",
          action: res.kind === "in" ? "qr_in" : "qr_out",
          target: String(emp.id),
          status: 200,
          ip: clientIp(req.headers),
          ua: clientUa(req.headers),
          branchId: res.branch.id,
          details: { date: rec.date, time: res.kind === "in" ? rec.enterTime : rec.exitTime, lateMinutes: rec.lateMinutes ?? 0 },
        }),
      );
    }
    // Javob xodimga ketgandan KEYIN — Telegram sekin bo'lsa ham xodim kutmaydi.
    if (res.fresh && res.kind === "in" && res.record.lateMinutes > 0) {
      const { record, branch } = res;
      const turi = auth.employee.turi;
      after(() => notifyLate(record, branch, turi));
    }
    // Manzil hozir topilmadi (ertalabki navbat yoki tarmoq) — fonda to'ldiriladi.
    if (res.addressPending) {
      const recordId = res.record.id;
      const field = res.addressPending;
      after(() => fillLocationAddress(db, recordId, field));
    }

    const r = res.record;
    return json({
      ok: true,
      kind: res.kind,
      fresh: res.fresh,
      branchName: res.branch.name,
      date: r.date,
      enterTime: r.enterTime,
      exitTime: r.exitTime,
      status: r.status,
      lateMinutes: r.lateMinutes,
      expected: r.expected,
      expectedWhy: r.expectedWhy,
      locationText: (res.kind === "out" ? r.exitLocation : r.location)?.text ?? null,
    });
  } catch (e) {
    console.error("[xodim/davomat]", e);
    return json({ ok: false, error: "Server xatosi — birozdan keyin qayta urinib ko'ring" }, 500);
  }
}
