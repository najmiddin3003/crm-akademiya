"use client";

import type { ReactNode } from "react";
import { Check, Link2, Loader2, Pencil, Undo2, X } from "lucide-react";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { eventDetail } from "@/components/staff-tasks/bits";
import type { TaskActionKind } from "@/components/staff-tasks/ActionModal";
import type { StaffFmt } from "@/components/staff-tasks/format";
import {
  EVENT_LABEL,
  OPEN_STATUSES,
  isActive,
  isLateDone,
  type StaffTask,
  type StaffTaskBranch,
  type StaffTaskSettings,
} from "@/lib/staffTasks";
import { PriorityBadgeV2, StatusChipV2 } from "./taskBitsV2";
import { DeadlineRailV2, FileTagsV2, NextStepV2 } from "./taskDetailBitsV2";

// YANGI VERSIYA — «TOPSHIRIQ TAFSILOTI» PANELI (12.12.2026, 78-qism). Eski
// components/staff-tasks/TaskDrawer.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: Topshiriqlar (TasksV2) — qatorni bosganda / «Batafsil».
// Eski bilan bir xil: bo'limlar (keyingi qadam, muddat chizig'i, tavsif, biriktirmalar, natija,
// jarima, bekor sababi, ma'lumot, tarix), amallar ro'yxati va qaysi holat/rolda qaysi tugma.
// Yangi: V2Dialog (o'ngdan panel, telefonda pastdan), tugmalar pastki qatorda v2 uslubida.
// Yaratish/tahrirlash formasi bu panelda emas — «Tahrirlash» TaskFormDialogV2 ni ochadi (TasksV2).

/** Faqat tafsilot rejimi — forma TaskFormDialogV2 da. */
export type DetailState = { mode: "detail"; id: number };

interface Props {
  state: DetailState;
  /** Ro'yxatdagi nusxa (tarixsiz) — batafsil kelguncha shu chiziladi. */
  listTask: StaffTask | null;
  /** Batafsil (tarix bilan); kelmagan bo'lsa `null`. */
  detail: StaffTask | null;
  detailError: string;
  branches: StaffTaskBranch[];
  settings: StaffTaskSettings;
  nowMs: number;
  fmt: StaffFmt;
  onClose: () => void;
  onMode: (m: { mode: "form"; id: number }) => void;
  onAction: (task: StaffTask, kind: TaskActionKind) => void;
}

const dangerBtn =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-v2-md border border-v2-border-strong bg-v2-surface px-3 text-v2-body font-medium text-v2-danger transition-colors hover:bg-v2-danger-bg focus-visible:outline-none focus-visible:shadow-v2-focus";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-5">
      <h3 className="mb-2 text-v2-small font-semibold text-v2-text">{title}</h3>
      {children}
    </section>
  );
}

function ExtLink({ href }: { href: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex max-w-full items-start gap-1.5 text-v2-small text-v2-brand-text hover:underline" style={{ overflowWrap: "anywhere" }}>
      <Link2 className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
      <span className="min-w-0">{href}</span>
    </a>
  );
}

export default function TaskDetailDrawerV2({ state, listTask, detail, detailError, branches, settings, nowMs, fmt, onClose, onMode, onAction }: Props) {
  const { t, stamp, money } = fmt;
  const task = detail ?? listTask;
  const branchName = (id: number) => branches.find((b) => b.id === id)?.name ?? "";

  // Yuklanmoqda / xato — topshiriq hali kelmagan.
  if (!task) {
    return (
      <V2Dialog variant="right" width={560} title={t("Topshiriq")} onClose={onClose}>
        <div className="text-v2-small text-v2-text-2">{detailError ? t(detailError) : <Loader2 className="size-5 animate-spin" aria-hidden />}</div>
      </V2Dialog>
    );
  }

  const mine = task.isMine;
  const manage = task.canManage;
  const late = isLateDone(task);
  const history = detail?.history ? [...detail.history].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)) : null;
  const fine = task.fine;

  // Amallar — eski panel bilan bir xil shartlar.
  const showDone = mine && isActive(task.status);
  const waitingMine = mine && task.status === "tasdiq_kutilmoqda";
  const canEdit = manage && isActive(task.status);
  const canCancel = manage && OPEN_STATUSES.includes(task.status);
  const canReview = manage && task.status === "tasdiq_kutilmoqda";
  const hint = showDone ? t("Rahbar tasdiqlagach yakunlanadi") : waitingMine ? t("Rahbar tasdig'i kutilmoqda") : "";
  const hasButtons = showDone || canReview || canEdit || canCancel;

  return (
    <V2Dialog
      variant="right"
      width={560}
      title={task.title}
      subtitle={
        <>
          {!mine && `${task.employeeName}, ${branchName(task.branchId)}. `}
          {t("Berdi: {name}, {stamp}", { name: task.createdByName || "—", stamp: stamp(task.createdAt, nowMs) })}
        </>
      }
      onClose={onClose}
      footerStart={hint ? <span className="text-v2-caption font-normal text-v2-text-2">{hint}</span> : <span />}
      footer={
        hasButtons || hint
          ? () => (
              <>
                {showDone && (
                  <button type="button" onClick={() => onAction(task, "done")} className={`${primaryBtn} justify-center`}>
                    <Check className="size-4" strokeWidth={2} aria-hidden />
                    {t("Bajardim")}
                  </button>
                )}
                {canReview && (
                  <>
                    <button type="button" onClick={() => onAction(task, "approve")} className={`${primaryBtn} justify-center`}>
                      <Check className="size-4" strokeWidth={2} aria-hidden />
                      {t("Tasdiqlash")}
                    </button>
                    <button type="button" onClick={() => onAction(task, "return")} className={`${secondaryBtn} justify-center`}>
                      <Undo2 className="size-4" strokeWidth={1.75} aria-hidden />
                      {t("Qaytarish")}
                    </button>
                  </>
                )}
                {canEdit && (
                  <button type="button" onClick={() => onMode({ mode: "form", id: task.id })} className={`${secondaryBtn} justify-center`}>
                    <Pencil className="size-4" strokeWidth={1.75} aria-hidden />
                    {t("Tahrirlash")}
                  </button>
                )}
                {canCancel && (
                  <button type="button" onClick={() => onAction(task, "cancel")} className={dangerBtn}>
                    <X className="size-4" strokeWidth={1.75} aria-hidden />
                    {t("Bekor qilish")}
                  </button>
                )}
              </>
            )
          : undefined
      }
    >
      <div key={`detail-${state.id}`}>
        {/* Holat */}
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <StatusChipV2 status={task.status} />
          {late && <span className="inline-flex h-6 items-center rounded-v2-full bg-v2-warning-bg px-2 text-v2-caption font-medium text-v2-warning">{t("kechikib bajarildi")}</span>}
        </div>

        <NextStepV2 task={task} manager={manage} nowMs={nowMs} fmt={fmt} graceHours={settings.graceHours} />

        <Section title={t("Muddat chizig'i")}>
          <DeadlineRailV2 task={detail ?? task} nowMs={nowMs} fmt={fmt} graceHours={settings.graceHours} />
        </Section>

        {task.desc && (
          <Section title={t("Nima qilish kerak")}>
            <div className="whitespace-pre-wrap text-v2-body text-v2-text" style={{ overflowWrap: "anywhere" }}>
              {task.desc}
            </div>
          </Section>
        )}

        {(task.attachments.length > 0 || task.link) && (
          <Section title={t("Biriktirmalar")}>
            <FileTagsV2 taskId={task.id} files={task.attachments} kind="att" />
            {task.link && (
              <div className="mt-2">
                <ExtLink href={task.link} />
              </div>
            )}
          </Section>
        )}

        {task.doneAt && (
          <Section title={t("Xodim natijasi")}>
            <div className="rounded-v2-md border border-v2-border bg-v2-surface-2 px-3 py-2.5 text-v2-body text-v2-text" style={{ overflowWrap: "anywhere" }}>
              {task.doneNote ? <span className="whitespace-pre-wrap">{task.doneNote}</span> : <span className="text-v2-text-3">{t("izohsiz")}</span>}
              {task.resultLink && (
                <div className="mt-2">
                  <ExtLink href={task.resultLink} />
                </div>
              )}
              {task.resultFile && (
                <div className="mt-2">
                  <FileTagsV2 taskId={task.id} files={[task.resultFile]} kind="res" />
                </div>
              )}
              <div className="mt-2 text-v2-caption font-normal text-v2-text-2">
                {t("Bajardim: {stamp}", { stamp: stamp(task.doneAt, nowMs) })}
                {task.isLate ? ` ${t("(kechikib)")}` : ""}
              </div>
            </div>
          </Section>
        )}

        {task.status === "bajarilmadi" && fine && (
          <Section title={t("Jarima")}>
            <div className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-text">
              <b className="font-semibold">{money(fine.amount)}</b> — {t("{month} oyligidan ushlanadi.", { month: fmt.monthLabel(fine.month) })}{" "}
              {fine.status === "bekor"
                ? t("Bekor qilingan: {reason} ({by}, {at}).", { reason: fine.cancelReason, by: fine.cancelledBy, at: stamp(fine.cancelledAt, nowMs) })
                : fine.held < fine.amount
                  ? t("Oylik limitdan oshdi — ushlanadi: {held}.", { held: money(fine.held) })
                  : t("Kuchda.")}
            </div>
          </Section>
        )}

        {task.status === "bekor" && (
          <Section title={t("Bekor qilish sababi")}>
            <div className="rounded-v2-md border border-v2-border bg-v2-surface-2 px-3 py-2.5 text-v2-body text-v2-text" style={{ overflowWrap: "anywhere" }}>
              {task.cancelReason}
            </div>
          </Section>
        )}

        <Section title={t("Ma'lumot")}>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-2 text-v2-small">
            <dt className="text-v2-text-2">{t("Muhimlik")}</dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-2 text-v2-text">
              <PriorityBadgeV2 p={task.priority} />
              <span className="text-v2-text-2">{t("bajarilmasa {fine}", { fine: money(task.fineAmount) })}</span>
            </dd>
            <dt className="text-v2-text-2">{t("Ko'rildi")}</dt>
            <dd className="text-v2-text">{task.seenAt ? stamp(task.seenAt, nowMs) : <span className="text-v2-text-3">{t("hali ochilmagan")}</span>}</dd>
            {task.batchSize > 1 && (
              <>
                <dt className="text-v2-text-2">{t("Guruhli")}</dt>
                <dd className="text-v2-text">{t("{n} xodimga alohida nusxa", { n: task.batchSize })}</dd>
              </>
            )}
            {task.returnCount > 0 && (
              <>
                <dt className="text-v2-text-2">{t("Qaytarishlar")}</dt>
                <dd className="text-v2-text">{t("{n} marta", { n: task.returnCount })}</dd>
              </>
            )}
          </dl>
        </Section>

        <Section title={t("Tarix")}>
          {history === null ? (
            detailError ? (
              <div className="text-v2-small text-v2-text-2">{t(detailError)}</div>
            ) : (
              <Loader2 className="size-4 animate-spin text-v2-text-3" aria-hidden />
            )
          ) : (
            <ul className="space-y-3">
              {history.map((e, i) => {
                const d = eventDetail(e, fmt, nowMs);
                return (
                  <li key={`${e.at}-${i}`} className="grid grid-cols-1 gap-0.5 sm:grid-cols-[132px_minmax(0,1fr)] sm:gap-3">
                    <time className="text-v2-caption font-normal tabular-nums text-v2-text-3">{stamp(e.at, nowMs)}</time>
                    <div className="min-w-0 text-v2-small text-v2-text" style={{ overflowWrap: "anywhere" }}>
                      <b className="font-semibold">{t(EVENT_LABEL[e.kind] ?? e.kind)}</b> <span className="text-v2-text-2">{e.by || t("Tizim")}</span>
                      {d && <div className="mt-0.5 text-v2-caption font-normal text-v2-text-2">{d}</div>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Section>
      </div>
    </V2Dialog>
  );
}
