"use client";

import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Clock, Info, Paperclip } from "lucide-react";
import {
  HOUR_MS,
  ms,
  redeadlineOf,
  uzMonthOf,
  windowStart,
  type StaffTask,
  type StaffTaskFileRef,
  type Tone,
} from "@/lib/staffTasks";
import type { StaffFmt } from "@/components/staff-tasks/format";
import { TONE_V2 } from "./taskBitsV2";

// YANGI VERSIYA — TOPSHIRIQ BATAFSIL PANELINING BO'LAKLARI (12.12.2026, 78-qism).
// Eski components/staff-tasks/bits.tsx (NextStep, FileTags) va DeadlineRail.tsx o'rniga
// (ular o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy: TaskDetailDrawerV2.
// Matnlar va hisob-kitob eski bilan BITTA; yangisi — faqat ko'rinish: «Keyingi qadam»
// rangli blok, muddat chizig'i har kenglikda vertikal bosqichlar ro'yxati (+ ingichka
// jarayon chizig'i), biriktirma — chegarali chip.

const TONE_ICON: Record<"clock" | "alert" | "check" | "info", ReactNode> = {
  clock: <Clock className="size-4" strokeWidth={1.75} />,
  alert: <AlertTriangle className="size-4" strokeWidth={1.75} />,
  check: <CheckCircle2 className="size-4" strokeWidth={1.75} />,
  info: <Info className="size-4" strokeWidth={1.75} />,
};

/** Biriktirilgan fayllar — bosilsa server orqali yangi oynada ochiladi (eski FileTags bilan bir xil manzil). */
export function FileTagsV2({ taskId, files, kind }: { taskId: number; files: StaffTaskFileRef[]; kind: "att" | "res" }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {files.map((f, i) => (
        <a
          key={`${kind}-${i}`}
          href={`/api/staff-tasks/${taskId}/file?k=${kind}${kind === "att" ? `&i=${i}` : ""}`}
          target="_blank"
          rel="noopener noreferrer"
          title={f.name}
          className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-v2-md border border-v2-border bg-v2-surface-2 px-2.5 text-v2-small text-v2-text transition-colors hover:bg-v2-surface focus-visible:shadow-v2-focus focus-visible:outline-none"
        >
          <Paperclip className="size-3.5 shrink-0 text-v2-text-2" strokeWidth={1.75} aria-hidden />
          <span className="truncate">{f.name}</span>
        </a>
      ))}
    </div>
  );
}

/**
 * «Keyingi qadam» — panel tepasidagi rangli izoh: kim nima qilishi kerak.
 * Ijrochi (yoki boshqara olmaydigan) uchun bir matn, rahbar uchun boshqa.
 */
export function NextStepV2({ task, manager, nowMs, fmt, graceHours }: { task: StaffTask; manager: boolean; nowMs: number; fmt: StaffFmt; graceHours: number }) {
  const { t, stamp, rel, money, monthLabel } = fmt;
  const dl = { deadline: stamp(task.deadline, nowMs), rel: rel(task.deadline, nowMs) };
  const rd = redeadlineOf(task, graceHours);
  const fine = money(task.fine?.amount ?? task.fineAmount);
  const month = task.fine ? monthLabel(task.fine.month) : task.failedAt ? monthLabel(uzMonthOf(ms(task.failedAt))) : "";
  const fineCancelled = task.fine?.status === "bekor";
  let tone: Tone = "pri";
  let icon: keyof typeof TONE_ICON = "clock";
  let text = "";

  if (!manager) {
    switch (task.status) {
      case "yangi":
      case "qaytarildi":
        text = t("Bajarib bo'lgach «Bajardim» ni bosing — natija havolasi yoki faylini qo'shing. Rahbar tasdiqlagach yakunlanadi. Deadline: {deadline} ({rel}).", dl);
        break;
      case "muddati_otdi":
        tone = "hot";
        icon = "alert";
        text = t("Deadline o'tdi. {redeadline} gacha «Bajardim» bossangiz jarima yozilmaydi, «kechikib bajarildi» deb belgilanadi. Undan keyin {fine} jarima avtomatik yoziladi.", {
          redeadline: stamp(rd, nowMs),
          fine,
        });
        break;
      case "tasdiq_kutilmoqda":
        tone = "vio";
        text = t("Natijangiz rahbarga yuborildi — tasdiq kutilmoqda.");
        break;
      case "yakunlandi":
        tone = "ok";
        icon = "check";
        text = t(task.completedLate ? "Rahbar tasdiqladi (kechikib bajarilgan, jarimasiz)." : "Rahbar tasdiqladi.");
        break;
      case "bajarilmadi":
        tone = "bad";
        icon = "alert";
        text = fineCancelled
          ? t("Qayta muddat ham o'tdi. Jarima keyin bekor qilingan.")
          : t("Qayta muddat ham o'tdi — {fine} jarima yozildi va {month} oyligidan ushlanadi.", { fine, month });
        break;
      default:
        tone = "gray";
        icon = "info";
        text = t("Rahbar bekor qilgan — jarima yozilmaydi.");
    }
  } else {
    switch (task.status) {
      case "yangi":
        text =
          (task.seenAt
            ? t("{name} ko'rdi ({seen}).", { name: task.employeeName, seen: stamp(task.seenAt, nowMs) })
            : t("{name} hali ochmagan.", { name: task.employeeName })) +
          " " +
          t("Deadline {deadline} ({rel}); o'tsa avtomatik {grace} soat qayta muddat beriladi.", { ...dl, grace: graceHours });
        break;
      case "qaytarildi":
        tone = "amber";
        text = t("Qaytarilgan (jami {n} marta), yangi deadline {deadline} ({rel}). Xodim qayta «Bajardim» bosishi kutilmoqda.", { n: task.returnCount, ...dl });
        break;
      case "muddati_otdi":
        tone = "hot";
        icon = "alert";
        text = t("Deadline o'tdi — xodimga {grace} soat qayta muddat berildi: {redeadline} gacha ({rel}). Bajarmasa {fine} jarima avtomatik yoziladi. Kerak bo'lsa muddatni tahrirlab suring.", {
          grace: Math.round((rd - ms(task.deadline)) / HOUR_MS),
          redeadline: stamp(rd, nowMs),
          rel: rel(rd, nowMs),
          fine,
        });
        break;
      case "tasdiq_kutilmoqda":
        tone = "vio";
        icon = "check";
        text =
          t("Xodim natijasini tekshiring: tasdiqlang yoki izoh va yangi deadline bilan qaytaring.") +
          (task.isLate ? " " + t("Kechikib bajarilgan — tasdiqlasangiz jarima yozilmaydi.") : "");
        break;
      case "yakunlandi":
        tone = "ok";
        icon = "check";
        text = t(task.completedLate ? "Yakunlangan (kechikib bajarilgan, jarimasiz)." : "Yakunlangan, o'z vaqtida.");
        break;
      case "bajarilmadi":
        tone = "bad";
        icon = "alert";
        text = fineCancelled
          ? t("Bajarilmadi — jarima bekor qilingan.")
          : t("Bajarilmadi — {fine} jarima {month} oyligidan ushlanadi. Asosli sabab bo'lsa direktor «Jarimalar» bo'limida bekor qiladi.", { fine, month });
        break;
      default:
        tone = "gray";
        icon = "info";
        text = t("Bekor qilingan — jarima yozilmagan.");
    }
  }
  // TONE_V2.chip = «<fon> <yozuv rangi>» — fonni blokka, rangni ikonkaga beramiz.
  const [bg, fg] = TONE_V2[tone].chip.split(" ");
  return (
    <div className={`flex items-start gap-2.5 rounded-v2-md px-3 py-2.5 ${bg}`}>
      <span className={`mt-0.5 shrink-0 ${fg}`}>{TONE_ICON[icon]}</span>
      <div className="min-w-0 text-v2-small text-v2-text">{text}</div>
    </div>
  );
}

// ── Muddat chizig'i ──────────────────────────────────────────────────────────

interface RailNode {
  p: number;
  lbl: string;
  time: string;
  cls: string;
  em?: string;
  emc?: string;
}

const P1 = 55;

function frac(x: number, lo: number, hi: number): number {
  if (hi > lo) return Math.max(0, Math.min(1, (x - lo) / (hi - lo)));
  return x >= hi ? 1 : 0;
}

/** Bosqich nuqtasi: o'tgan — to'ldirilgan (rangi holatga qarab), joriy — halqa, kerak bo'lmagan — bo'sh. */
function dotCls(cls: string): string {
  if (cls.includes("off")) return "border border-v2-border-strong bg-v2-surface";
  const hue = cls.includes("bad") ? "danger" : cls.includes("hot") ? "warning" : cls.includes("ok") ? "success" : "brand";
  if (cls.includes("cur")) return `border-2 bg-v2-surface ${hue === "danger" ? "border-v2-danger" : hue === "warning" ? "border-v2-warning" : hue === "success" ? "border-v2-success" : "border-v2-brand"}`;
  return hue === "danger" ? "bg-v2-danger" : hue === "warning" ? "bg-v2-warning" : hue === "success" ? "bg-v2-success" : "bg-v2-brand";
}

const EM_CLS: Record<string, string> = {
  "c-hot": "text-v2-warning",
  "c-ok": "text-v2-success",
  "c-bad": "text-v2-danger",
};

const FILL_CLS: Record<string, string> = {
  pri: "bg-v2-brand",
  hot: "bg-v2-warning",
  ok: "bg-v2-success",
  bad: "bg-v2-danger",
};

/** Muddat chizig'i — topshiriq qayerda turgani: berilgan payt, deadline, qayta muddat oxiri va «hozir». */
export function DeadlineRailV2({ task, nowMs, fmt, graceHours }: { task: StaffTask; nowMs: number; fmt: StaffFmt; graceHours: number }) {
  const { t, stamp, rel, num } = fmt;
  const start = windowStart(task);
  const dl = ms(task.deadline);
  const rd = redeadlineOf(task, graceHours);
  const grace = Math.max(1, Math.round((rd - dl) / HOUR_MS));
  const pos = (x: number) => (x <= dl ? P1 * frac(x, start, dl) : P1 + (100 - P1) * frac(x, dl, rd));
  const fineShort = t("jarima {n}", { n: num(task.fine?.amount ?? task.fineAmount) });

  const n0: RailNode = { p: 0, lbl: t(task.returnCount ? "Qaytarildi" : "Berildi"), time: stamp(start, nowMs), cls: "done" };
  const n1: RailNode = { p: P1, lbl: t("Deadline"), time: stamp(dl, nowMs), cls: "" };
  const n2: RailNode = { p: 100, lbl: t("+{n} soat", { n: grace }), time: stamp(rd, nowMs), cls: "" };
  let cur: { p: number; lbl: string; cls: string } | null = null;
  let fill = 0;
  let fillC = "pri";
  let note = "";

  switch (task.status) {
    case "yangi":
    case "qaytarildi":
      n1.cls = "cur";
      n2.cls = "off";
      n2.em = fineShort;
      cur = { p: pos(nowMs), lbl: t("hozir, {rel}", { rel: rel(dl, nowMs) }), cls: "" };
      fill = cur.p;
      note = t("«Bajardim» bosilgan vaqt asos olinadi — undan keyin deadline o'tsa ham muddati o'tgan hisoblanmaydi.");
      break;
    case "muddati_otdi":
      n1.cls = "done hot";
      n1.em = t("o'tdi");
      n1.emc = "c-hot";
      n2.cls = "cur hot";
      n2.em = fineShort;
      n2.emc = "c-bad";
      cur = { p: pos(nowMs), lbl: t("hozir, {rel}", { rel: rel(rd, nowMs) }), cls: "hot" };
      fill = cur.p;
      fillC = "hot";
      note = t("Qayta muddat faqat 1 marta. Shu vaqt ichida «Bajardim» bosilsa jarima yozilmaydi («kechikib bajarildi» deb belgilanadi).");
      break;
    case "tasdiq_kutilmoqda":
      if (task.isLate) {
        n1.cls = "done hot";
        n1.em = t("o'tdi");
        n1.emc = "c-hot";
        n2.cls = "done ok";
        n2.em = t("ichida bajarildi");
        n2.emc = "c-ok";
      } else {
        n1.cls = "done ok";
        n1.em = t("o'z vaqtida");
        n1.emc = "c-ok";
        n2.cls = "off";
        n2.time = t("kerak bo'lmadi");
      }
      cur = { p: pos(ms(task.doneAt)), lbl: t("Bajardim, {stamp}", { stamp: stamp(task.doneAt, nowMs) }), cls: "ok" };
      fill = cur.p;
      fillC = "ok";
      note = t("Rahbar tasdiqlasa yakunlanadi; qaytarsa yangi deadline bilan sanoq qaytadan boshlanadi.");
      break;
    case "yakunlandi": {
      const x = ms(task.doneAt ?? task.completedAt);
      if (task.completedLate) {
        n1.cls = "done hot";
        n1.em = t("o'tdi");
        n1.emc = "c-hot";
        n2.cls = "done ok";
        n2.em = t("jarimasiz");
        n2.emc = "c-ok";
      } else {
        n1.cls = "done ok";
        n1.em = t("o'z vaqtida");
        n1.emc = "c-ok";
        n2.cls = "off";
        n2.time = t("kerak bo'lmadi");
      }
      cur = { p: Number.isFinite(x) ? pos(x) : P1, lbl: t("Bajardim, {stamp}", { stamp: stamp(x, nowMs) }), cls: "ok" };
      fill = cur.p;
      fillC = "ok";
      break;
    }
    case "bajarilmadi":
      n1.cls = "done hot";
      n1.em = t("o'tdi");
      n1.emc = "c-hot";
      n2.cls = "done bad";
      n2.em = task.fine?.status === "bekor" ? t("jarima bekor") : fineShort;
      n2.emc = "c-bad";
      cur = { p: 100, lbl: t("Bajarilmadi, {stamp}", { stamp: stamp(task.failedAt, nowMs) }), cls: "bad" };
      fill = 100;
      fillC = "bad";
      break;
    default:
      n0.cls = "off";
      n1.cls = "off";
      n2.cls = "off";
      n2.time = "—";
      note = t("Topshiriq bekor qilingan — jarima yozilmaydi.");
  }

  const nodes = [n0, n1, n2];
  // «Hozir» belgisi tegishli bosqichlar orasiga qo'yiladi.
  const nowIdx = cur ? (cur.p <= P1 ? 1 : cur.p < 100 ? 2 : 3) : -1;
  const items: { key: string; cls: string; body: ReactNode }[] = nodes.map((n, i) => ({
    key: `n${i}`,
    cls: n.cls,
    body: (
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
        <span className="text-v2-small font-semibold text-v2-text">{n.lbl}</span>
        <span className="text-v2-small tabular-nums text-v2-text-2">{n.time}</span>
        {n.em && <span className={`text-v2-caption font-medium ${EM_CLS[n.emc ?? ""] ?? "text-v2-text-2"}`}>{n.em}</span>}
      </div>
    ),
  }));
  if (cur) {
    const curColor = cur.cls === "bad" ? "text-v2-danger" : cur.cls === "hot" ? "text-v2-warning" : cur.cls === "ok" ? "text-v2-success" : "text-v2-brand-text";
    items.splice(nowIdx, 0, {
      key: "now",
      cls: `cur ${cur.cls}`,
      body: <span className={`text-v2-small font-semibold ${curColor}`}>{cur.lbl}</span>,
    });
  }

  return (
    <div>
      {cur && (
        <div className="mb-3 h-1.5 overflow-hidden rounded-v2-full bg-v2-surface-2" aria-hidden>
          <div className={`h-full rounded-v2-full ${FILL_CLS[fillC]}`} style={{ width: `${fill}%` }} />
        </div>
      )}
      <ol className="ml-1.5 space-y-3 border-l border-v2-border pl-4">
        {items.map((it) => (
          <li key={it.key} className="relative">
            <span className={`absolute -left-[21.5px] top-1 size-2.5 rounded-full ${dotCls(it.cls)}`} aria-hidden />
            {it.body}
          </li>
        ))}
      </ol>
      {note && <p className="mt-3 text-v2-caption font-normal text-v2-text-3">{note}</p>}
    </div>
  );
}
