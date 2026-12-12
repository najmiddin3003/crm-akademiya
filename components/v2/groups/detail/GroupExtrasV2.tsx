"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowRight, CalendarPlus, ClipboardList, History, Paperclip, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import type { GroupLesson } from "@/components/groups/AddLessonModal";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, Segmented, TextInput, fieldCls } from "@/components/v2/form/fields";
import TaskDialogV2, { TYPE_LABEL, TYPE_TONE, isoOf } from "@/components/v2/groups/TaskDialogV2";
import { useCanOpen } from "@/components/v2/shell/ShellContext";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useStaff } from "@/hooks/useStaff";
import { ATTENDANCE_OPTIONS, type AttendanceHistoryEntry, type AttendanceStatus } from "@/lib/attendance";
import type { GroupTask } from "@/lib/groupTasks";
import { daysBetweenIso, memberName, type Member } from "./groupDetailBits";

// YANGI VERSIYA — GURUH SAHIFASI → «⋯» dagi eski tablar (60-qism, 12.12.2026; rasm yo'q — SAVOLLAR 759–764).
//
// Ilgari «Topshiriqlar», «Mashg'ulot qo'shish», «Guruh tarixi» guruhni eski ko'rinishda
// (`?classic=1&tab=…`) ochardi. Endi — guruh sahifasining o'zida o'ngdan chiqadigan panel
// (O'quvchi sahifasidagi «⋯ → Vazifalar» kabi, 58-qism). Manbalar eski tablar bilan bir xil:
//   • Topshiriqlar — GET/POST /api/groups/:id/tasks (`group_tasks`, Barcha vazifalar bilan bitta
//     ro'yxat). «Joriy» — muddati bugun yoki keyin (yoki muddatsiz), eng yaqini tepada;
//     «Muddati o'tgan» — oxirgisi tepada. Tahrirlash / o'chirish — faqat Barcha vazifalar ruxsati
//     bilan (/api/group-tasks/:id shu ruxsatda). Eskisidagi «Fayl tanlang» olib tashlandi: fayl
//     yuklanmasdi, faqat nomi yozilardi — eski yozuvdagi nom 📎 bilan ko'rsatiladi.
//   • Mashg'ulotlar — GET/POST/DELETE /api/groups/:id/lessons (`group_lessons`): nom va yordamchi
//     o'qituvchilar (faol xodimlar, useStaff).
//   • Guruh tarixi — GET /api/groups/:id/attendance/history (`attendance_history`, eng ko'pi 2000):
//     kim, qachon, qaysi dars belgisini nimaga o'zgartirgani. «Oldin → keyin» — shu katakning
//     oldingi yozuvidan (ro'yxat to'liq kelganda). Eskisidagi «Eski o'qituvchi» / «O'qituvchi»
//     ustunlari doim «—» edi (bazada yo'q) — olib tashlandi.

export type GroupExtra = "tasks" | "lesson" | "history";

type GroupRef = { id: number; name: string };

const PAGE = 30;
const iconBtn =
  "inline-flex size-8 items-center justify-center rounded-v2-md text-v2-text-2 hover:bg-v2-surface-2 hover:text-v2-text focus-visible:outline-none focus-visible:shadow-v2-focus";

/* ── Umumiy bo'laklar ─────────────────────────────────────────────── */

function useList<T>(url: string, pick: (d: Record<string, unknown>) => T[] | undefined) {
  const [items, setItems] = useState<T[] | null>(null);
  const [extra, setExtra] = useState<Record<string, unknown>>({});
  const [failed, setFailed] = useState(false);
  const load = useCallback(
    () =>
      fetch(url, { cache: "no-store" })
        .then((r) => r.json())
        .then((d) => {
          const list = d?.ok ? pick(d) : undefined;
          if (!list) {
            setFailed(true);
            return;
          }
          setItems(list);
          setExtra(d);
          setFailed(false);
        })
        .catch(() => setFailed(true)),
    // `pick` — har chaqiruvda yangi funksiya; manzil o'zgarmasa qayta yuklash shart emas.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [url],
  );
  useEffect(() => {
    void load();
  }, [load]);
  return { items, setItems, extra, failed, reload: load };
}

function ListSkeleton() {
  return (
    <ul className="flex flex-col gap-2" aria-busy="true">
      {[0, 1, 2].map((i) => (
        <li key={i} className="h-20 animate-pulse rounded-v2-md bg-v2-surface-2" />
      ))}
    </ul>
  );
}

function LoadError() {
  const { t } = useT();
  return <p className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-text">{t("Ma'lumotni olib bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.")}</p>;
}

function Empty({ icon: Icon, title, hint }: { icon: typeof History; title: string; hint?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
      <Icon className="size-8 text-v2-text-3" strokeWidth={1.5} aria-hidden />
      <div className="font-semibold text-v2-text">{title}</div>
      {hint && <p className="text-v2-small text-v2-text-2">{hint}</p>}
    </div>
  );
}

function MoreButton({ shown, total, onMore }: { shown: number; total: number; onMore: () => void }) {
  const { t } = useT();
  if (shown >= total) return null;
  return (
    <button type="button" onClick={onMore} className={`${secondaryBtn} w-full justify-center`}>
      {t("Yana ko'rsatish")} <span className="tabular-nums text-v2-text-3">{shown} / {total}</span>
    </button>
  );
}

/** Ko'rish paneli: o'ngdan, pastda «Yopish» va asosiy amal. */
function Panel({
  title,
  subtitle,
  onClose,
  action,
  footerStart,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  action?: ReactNode;
  footerStart?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useT();
  return (
    <V2Dialog
      variant="right"
      title={title}
      subtitle={subtitle}
      onClose={onClose}
      // Ko'rish paneli — «Enter saqlash» izohi kerak emas.
      footerStart={footerStart ?? <span aria-hidden />}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
            {t("Yopish")}
          </button>
          {action}
        </>
      )}
    >
      <div className="flex flex-col gap-3">{children}</div>
    </V2Dialog>
  );
}

const dmy = (iso: string) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");

/* ── Topshiriqlar ─────────────────────────────────────────────────── */

export function GroupTasksPanelV2({ group, today, onClose }: { group: GroupRef; today: string; onClose: () => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const canManage = useCanOpen("/groups-tasks");
  const { items: tasks, failed, reload } = useList<GroupTask>(`/api/groups/${group.id}/tasks`, (d) => d.tasks as GroupTask[] | undefined);
  const [seg, setSeg] = useState<"now" | "past">("now");
  const [limit, setLimit] = useState(PAGE);
  const [edit, setEdit] = useState<GroupTask | "new" | null>(null);
  const [delFor, setDelFor] = useState<GroupTask | null>(null);

  const { now, past } = useMemo(() => {
    const all = tasks ?? [];
    const dl = (x: GroupTask) => isoOf(x.deadline);
    return {
      now: all.filter((x) => !dl(x) || dl(x) >= today).sort((a, b) => (dl(a) || "9999").localeCompare(dl(b) || "9999") || b.id - a.id),
      past: all.filter((x) => dl(x) && dl(x) < today).sort((a, b) => dl(b).localeCompare(dl(a)) || b.id - a.id),
    };
  }, [tasks, today]);
  const list = seg === "now" ? now : past;

  async function remove(x: GroupTask) {
    setDelFor(null);
    const res = await fetch(`/api/group-tasks/${x.id}`, { method: "DELETE" })
      .then((r) => r.json())
      .catch(() => null);
    if (!res?.ok) {
      showError(t(res?.error || "O'chirib bo'lmadi"));
      return;
    }
    showSuccess(t("Vazifa o'chirildi"));
    void reload();
  }

  function deadlineBadge(iso: string) {
    if (!iso) return null;
    const left = daysBetweenIso(today, iso);
    if (left < 0) return <span className="rounded-v2-sm bg-v2-surface-2 px-1.5 py-px text-v2-caption text-v2-text-2">{t("muddati o'tdi")}</span>;
    if (left === 0) return <span className="rounded-v2-sm bg-v2-warning-bg px-1.5 py-px text-v2-caption text-v2-warning">{t("bugun")}</span>;
    return <span className="rounded-v2-sm bg-v2-info-bg px-1.5 py-px text-v2-caption text-v2-info">{t("{n} kun qoldi", { n: left })}</span>;
  }

  return (
    <>
      <Panel
        title={t("Topshiriqlar")}
        subtitle={group.name}
        onClose={onClose}
        footerStart={
          canManage ? (
            <Link href="/groups-tasks" className="inline-flex items-center gap-1 text-v2-small font-semibold text-v2-brand-text hover:underline">
              {t("Barcha vazifalar")}
              <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden />
            </Link>
          ) : undefined
        }
        action={
          <button type="button" onClick={() => setEdit("new")} disabled={!tasks} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
            <Plus className="size-4" strokeWidth={2.25} aria-hidden />
            {t("Vazifa berish")}
          </button>
        }
      >
        <Segmented
          label={t("Muddat")}
          value={seg}
          onChange={(v) => {
            setSeg(v as "now" | "past");
            setLimit(PAGE);
          }}
          options={[
            { value: "now", label: tasks ? `${t("Joriy")} · ${now.length}` : t("Joriy") },
            { value: "past", label: tasks ? `${t("Muddati o'tgan")} · ${past.length}` : t("Muddati o'tgan") },
          ]}
        />
        {failed && !tasks ? (
          <LoadError />
        ) : !tasks ? (
          <ListSkeleton />
        ) : list.length === 0 ? (
          <Empty
            icon={ClipboardList}
            title={seg === "now" ? t("Joriy vazifa yo'q") : t("Muddati o'tgan vazifa yo'q")}
            hint={seg === "now" ? t("Uy vazifasi, test yoki material — «Vazifa berish».") : undefined}
          />
        ) : (
          <>
            <ul className="flex flex-col gap-2">
              {list.slice(0, limit).map((x) => {
                const dl = isoOf(x.deadline);
                const given = isoOf(x.createdAt);
                return (
                  <li key={x.id} className="rounded-v2-md border border-v2-border px-3.5 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className={`inline-flex rounded-v2-sm px-1.5 py-px text-v2-caption ${TYPE_TONE[x.type] ?? "bg-v2-surface-2 text-v2-text-2"}`}>{t(TYPE_LABEL[x.type] ?? x.type)}</span>
                        <div className="mt-1 break-words font-semibold text-v2-text">{x.name}</div>
                      </div>
                      {canManage && (
                        <div className="flex shrink-0 gap-1">
                          <button type="button" onClick={() => setEdit(x)} title={t("Tahrirlash")} aria-label={t("Tahrirlash")} className={iconBtn}>
                            <Pencil className="size-3.5" strokeWidth={1.75} />
                          </button>
                          <button type="button" onClick={() => setDelFor(x)} title={t("O'chirish")} aria-label={t("O'chirish")} className={`${iconBtn} hover:text-v2-danger!`}>
                            <Trash2 className="size-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      )}
                    </div>
                    {x.note && <p className="mt-1.5 whitespace-pre-wrap break-words text-v2-body text-v2-text-2">{x.note}</p>}
                    <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-v2-caption text-v2-text-2">
                      {x.deadline && (
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          {t("Muddat")}: {x.deadline} {deadlineBadge(dl)}
                        </span>
                      )}
                      {x.maxScore > 0 && (
                        <span className="tabular-nums">
                          {t("Maks. ball")}: {x.maxScore}
                        </span>
                      )}
                      {given && (
                        <span className="tabular-nums">
                          {t("berilgan")} {dmy(given)}
                        </span>
                      )}
                    </div>
                    {x.fileName && (
                      <div className="mt-1.5 inline-flex max-w-full items-center gap-1 text-v2-caption text-v2-text-3" title={t("Faqat fayl nomi yozilgan — fayl yuklanmagan")}>
                        <Paperclip className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
                        <span className="truncate">{x.fileName}</span>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <MoreButton shown={Math.min(limit, list.length)} total={list.length} onMore={() => setLimit((n) => n + PAGE)} />
          </>
        )}
      </Panel>

      {edit && <TaskDialogV2 task={edit === "new" ? null : edit} group={group} onClose={() => setEdit(null)} onSaved={() => void reload()} />}
      {delFor && (
        <V2Confirm
          title={t("Vazifa o'chirilsinmi?")}
          body={t("«{name}» butunlay o'chiriladi.", { name: delFor.name })}
          confirmLabel={t("O'chirish")}
          onCancel={() => setDelFor(null)}
          onConfirm={() => void remove(delFor)}
        />
      )}
    </>
  );
}

/* ── Mashg'ulotlar ────────────────────────────────────────────────── */

export function GroupLessonsPanelV2({ group, onClose }: { group: GroupRef; onClose: () => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const { items: lessons, setItems, failed } = useList<GroupLesson>(`/api/groups/${group.id}/lessons`, (d) => d.lessons as GroupLesson[] | undefined);
  const [adding, setAdding] = useState(false);
  const [delFor, setDelFor] = useState<GroupLesson | null>(null);

  async function remove(x: GroupLesson) {
    setDelFor(null);
    const res = await fetch(`/api/groups/${group.id}/lessons?lessonId=${x.id}`, { method: "DELETE" })
      .then((r) => r.json())
      .catch(() => null);
    if (!res?.ok) {
      showError(t(res?.error || "Mashg'ulot o'chirilmadi"));
      return;
    }
    setItems((prev) => (prev ?? []).filter((l) => l.id !== x.id));
    showSuccess(t("Mashg'ulot o'chirildi"));
  }

  return (
    <>
      <Panel
        title={t("Mashg'ulotlar")}
        subtitle={group.name}
        onClose={onClose}
        action={
          <button type="button" onClick={() => setAdding(true)} disabled={!lessons} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
            <Plus className="size-4" strokeWidth={2.25} aria-hidden />
            {t("Mashg'ulot qo'shish")}
          </button>
        }
      >
        {failed && !lessons ? (
          <LoadError />
        ) : !lessons ? (
          <ListSkeleton />
        ) : lessons.length === 0 ? (
          <Empty icon={CalendarPlus} title={t("Mashg'ulot qo'shilmagan")} hint={t("Mashg'ulot nomi va yordamchi o'qituvchilarni «Mashg'ulot qo'shish» orqali kiriting.")} />
        ) : (
          <ol className="flex flex-col gap-2">
            {lessons.map((l, i) => (
              <li key={l.id} className="flex items-start gap-3 rounded-v2-md border border-v2-border px-3.5 py-3">
                <span className="mt-0.5 w-5 shrink-0 text-right text-v2-small tabular-nums text-v2-text-3">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="break-words font-semibold text-v2-text">{l.name}</div>
                  {l.assistants.length > 0 ? (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {l.assistants.map((a) => (
                        <span key={a} className="rounded-v2-sm bg-v2-surface-2 px-1.5 py-px text-v2-caption text-v2-text">
                          {a}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-0.5 text-v2-caption text-v2-text-3">{t("Yordamchi o'qituvchi yo'q")}</div>
                  )}
                  {l.createdAt && <div className="mt-1.5 text-v2-caption tabular-nums text-v2-text-3">{t("Qo'shilgan: {date}", { date: l.createdAt })}</div>}
                </div>
                <button type="button" onClick={() => setDelFor(l)} title={t("O'chirish")} aria-label={t("O'chirish")} className={`${iconBtn} shrink-0 hover:text-v2-danger!`}>
                  <Trash2 className="size-3.5" strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ol>
        )}
      </Panel>

      {adding && <NewLessonDialog group={group} onClose={() => setAdding(false)} onSaved={(l) => setItems((prev) => [...(prev ?? []), l])} />}
      {delFor && (
        <V2Confirm
          title={t("Mashg'ulot o'chirilsinmi?")}
          body={t("«{name}» mashg'uloti o'chiriladi.", { name: delFor.name })}
          confirmLabel={t("O'chirish")}
          onCancel={() => setDelFor(null)}
          onConfirm={() => void remove(delFor)}
        />
      )}
    </>
  );
}

function NewLessonDialog({ group, onClose, onSaved }: { group: GroupRef; onClose: () => void; onSaved: (l: GroupLesson) => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const { names, loading } = useStaff();
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const dirty = Boolean(name.trim() || picked.length);
  const shown = useMemo(() => {
    const key = q.trim().toLowerCase();
    return key ? names.filter((n) => n.toLowerCase().includes(key)) : names;
  }, [names, q]);

  async function save() {
    if (saving) return;
    if (!name.trim()) {
      setError(t("Mashg'ulot nomini kiriting"));
      return;
    }
    setSaving(true);
    const res = await fetch(`/api/groups/${group.id}/lessons`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim(), assistants: picked }),
    })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      showError(t(res?.error || "Mashg'ulot qo'shilmadi"));
      return;
    }
    onSaved(res.lesson as GroupLesson);
    showSuccess(t("Mashg'ulot qo'shildi"));
    modal.close();
  }

  return (
    <V2Dialog
      title={t("Mashg'ulot qo'shish")}
      subtitle={group.name}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void save()}
      zIndex={120}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={secondaryBtn}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} disabled:opacity-50`}>
            {t("Qo'shish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Mashg'ulot nomi")} htmlFor="lesson-name" error={error || undefined}>
          <TextInput
            id="lesson-name"
            value={name}
            state={error ? "error" : "default"}
            onChange={(e) => {
              setName(e.target.value);
              setError("");
            }}
            placeholder={t("Masalan: Speaking club")}
          />
        </Field>
        <Field label={t("Yordamchi o'qituvchilar")} optional>
          <div className="rounded-v2-md border border-v2-border">
            <div className="relative border-b border-v2-border">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-v2-text-3" strokeWidth={1.75} aria-hidden />
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={t("Xodim ismi")}
                aria-label={t("Xodim ismi")}
                className={fieldCls("default", "rounded-b-none border-0 pl-9 shadow-none focus:shadow-none")}
              />
            </div>
            <div className="max-h-56 overflow-y-auto py-1">
              {loading && names.length === 0 ? (
                <div className="px-3 py-2.5 text-v2-small text-v2-text-3">{t("Yuklanmoqda…")}</div>
              ) : shown.length === 0 ? (
                <div className="px-3 py-2.5 text-v2-small text-v2-text-3">{names.length === 0 ? t("Faol xodim topilmadi") : t("Mos xodim topilmadi")}</div>
              ) : (
                shown.map((person) => {
                  const on = picked.includes(person);
                  return (
                    <label key={person} className="flex cursor-pointer items-center gap-2.5 px-3 py-2 text-v2-body text-v2-text hover:bg-v2-surface-2">
                      <V2Checkbox checked={on} onChange={(c) => setPicked((prev) => (c ? [...prev, person] : prev.filter((p) => p !== person)))} label={person} />
                      <span className="truncate">{person}</span>
                    </label>
                  );
                })
              )}
            </div>
          </div>
          {picked.length > 0 && <p className="mt-1.5 text-v2-caption text-v2-text-2">{t("Tanlandi: {names}", { names: picked.join(", ") })}</p>}
        </Field>
      </div>
    </V2Dialog>
  );
}

/* ── Guruh tarixi (davomat o'zgarishlari) ─────────────────────────── */

const STATUS_TONE: Record<AttendanceStatus, string> = {
  keldi: "bg-v2-success-bg text-v2-success",
  kechikdi: "bg-v2-warning-bg text-v2-warning",
  birinchi: "bg-v2-info-bg text-v2-info",
  sababli: "bg-v2-warning-bg text-v2-warning",
  sababsiz: "bg-v2-danger-bg text-v2-danger",
};

function StatusPill({ status }: { status: AttendanceStatus | null }) {
  const { t } = useT();
  if (status === null) return <span className="inline-flex whitespace-nowrap rounded-full bg-v2-surface-2 px-2 py-0.5 text-v2-caption font-semibold text-v2-text-2">{t("Belgi olib tashlandi")}</span>;
  // «Sababsiz» — yangi versiyada «Kelmadi» (Bugungi dars tugmalari bilan bir xil).
  const label = status === "sababsiz" ? "Kelmadi" : (ATTENDANCE_OPTIONS.find((o) => o.key === status)?.label ?? status);
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-v2-caption font-semibold ${STATUS_TONE[status]}`}>{t(label)}</span>;
}

export function GroupHistoryPanelV2({ group, members, onClose }: { group: GroupRef; members: Member[] | null; onClose: () => void }) {
  const { t } = useT();
  const { items: entries, extra, failed } = useList<AttendanceHistoryEntry>(`/api/groups/${group.id}/attendance/history`, (d) => d.entries as AttendanceHistoryEntry[] | undefined);
  const truncated = extra.truncated === true;
  const [pupil, setPupil] = useState("");
  const [month, setMonth] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const known = useMemo(() => new Map((members ?? []).map((p) => [p.id, memberName(p)])), [members]);
  const nameOf = useCallback((id: number) => known.get(id) || t("O'quvchi #{id}", { id }), [known, t]);

  // Shu katakning (o'quvchi + dars kuni) oldingi yozuvi — «oldin → keyin» uchun. Ro'yxat
  // qirqilgan bo'lsa eng eski yozuvning oldingisi noma'lum — u holda faqat yangi holat.
  const prevOf = useMemo(() => {
    const last = new Map<string, AttendanceStatus | null>();
    const out = new Map<number, AttendanceStatus | null>();
    for (const e of [...(entries ?? [])].sort((a, b) => a.id - b.id)) {
      const key = `${e.pupilId}|${e.date}`;
      if (last.has(key)) out.set(e.id, last.get(key) ?? null);
      last.set(key, e.status);
    }
    return out;
  }, [entries]);

  const pupilOptions = useMemo(() => {
    const ids = [...new Set((entries ?? []).map((e) => e.pupilId))];
    // Guruhdan chiqqanlar (ismi noma'lum) — oxirida.
    return ids
      .map((id) => ({ value: String(id), label: nameOf(id), gone: !known.has(id) }))
      .sort((a, b) => Number(a.gone) - Number(b.gone) || a.label.localeCompare(b.label, "uz"))
      .map(({ value, label }) => ({ value, label }));
  }, [entries, nameOf, known]);
  const monthOptions = useMemo(() => {
    const ms = [...new Set((entries ?? []).map((e) => e.date.slice(0, 7)).filter(Boolean))].sort().reverse();
    return ms.map((m) => ({ value: m, label: `${m.slice(5, 7)}.${m.slice(0, 4)}` }));
  }, [entries]);

  const list = useMemo(
    () => (entries ?? []).filter((e) => (!pupil || String(e.pupilId) === pupil) && (!month || e.date.startsWith(month))),
    [entries, pupil, month],
  );

  return (
    <Panel title={t("Guruh tarixi")} subtitle={`${group.name} · ${t("davomat o'zgarishlari")}`} onClose={onClose}>
      <div className="flex flex-wrap items-center gap-2">
        <V2Select variant="chip" label={t("O'quvchi")} value={pupil} onChange={(v) => { setPupil(v); setLimit(PAGE); }} options={pupilOptions} />
        <V2Select variant="chip" label={t("Dars oyi")} value={month} onChange={(v) => { setMonth(v); setLimit(PAGE); }} options={monthOptions} searchable={false} />
        {entries && <span className="ml-auto text-v2-small tabular-nums text-v2-text-2">{t("{n} ta o'zgarish", { n: list.length })}</span>}
      </div>
      {truncated && <p className="rounded-v2-md bg-v2-info-bg px-3 py-2 text-v2-caption text-v2-text">{t("Eng so'nggi 2000 ta o'zgarish ko'rsatildi.")}</p>}

      {failed && !entries ? (
        <LoadError />
      ) : !entries ? (
        <ListSkeleton />
      ) : list.length === 0 ? (
        <Empty
          icon={History}
          title={entries.length === 0 ? t("Davomat hali belgilanmagan") : t("Mos yozuv topilmadi")}
          hint={entries.length === 0 ? t("Darsda davomat belgilansa yoki o'zgartirilsa — shu yerda chiqadi.") : t("O'quvchi yoki oyni o'zgartirib ko'ring.")}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {list.slice(0, limit).map((e) => {
              const had = prevOf.has(e.id);
              const details = [
                e.grade ? t("Baho: {n}", { n: e.grade }) : "",
                e.reason ? t("Sabab: {reason}", { reason: t(e.reason) }) : "",
                e.note ? t("Izoh: {note}", { note: e.note }) : "",
              ].filter(Boolean);
              return (
                <li key={e.id} className="rounded-v2-md border border-v2-border px-3.5 py-3">
                  <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1.5">
                    <div className="min-w-0">
                      <Link href={`/student-edit/${e.pupilId}?src=list`} className="break-words font-semibold text-v2-text underline-offset-2 hover:underline">
                        {nameOf(e.pupilId)}
                      </Link>
                      <div className="mt-0.5 text-v2-small tabular-nums text-v2-text-2">{t("{date} darsi", { date: dmy(e.date) })}</div>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {had && (
                        <>
                          <StatusPill status={prevOf.get(e.id) ?? null} />
                          <ArrowRight className="size-3.5 text-v2-text-3" strokeWidth={2} aria-label={t("o'zgardi")} />
                        </>
                      )}
                      <StatusPill status={e.status} />
                    </div>
                  </div>
                  {details.length > 0 && <p className="mt-1.5 break-words text-v2-small text-v2-text-2">{details.join(" · ")}</p>}
                  <div className="mt-1.5 text-v2-caption tabular-nums text-v2-text-3">
                    {e.author || t("Noma'lum xodim")} · {e.createdAt}
                  </div>
                </li>
              );
            })}
          </ul>
          <MoreButton shown={Math.min(limit, list.length)} total={list.length} onMore={() => setLimit((n) => n + PAGE)} />
        </>
      )}
    </Panel>
  );
}
