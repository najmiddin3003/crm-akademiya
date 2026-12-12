"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ClipboardList, Loader2, Plus } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2DateField from "@/components/v2/form/V2DateField";
import V2Picker from "@/components/v2/form/V2Picker";
import V2TimeField from "@/components/v2/form/V2TimeField";
import { Field, Segmented, fieldCls } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { dateOfIso, isoOfDate } from "@/components/v2/leads/leadUtils";
import { useModerators } from "@/hooks/useModerators";
import { useTaskTypes } from "@/hooks/useTaskTypes";
import { KANBAN_STATES, computeTaskRisk, formatTaskDate, type Task, type TaskState } from "@/lib/tasksData";

// YANGI VERSIYA — O'QUVCHI SAHIFASI → «⋯ → Vazifalar» (58-qism, 12.12.2026; rasm yo'q — SAVOLLAR 749).
//
// O'ngdan chiqadigan panel: shu o'quvchiga biriktirilgan eslatma-vazifalar (masalan «ota-onasiga
// qo'ng'iroq qilish»). Manba va qoida — eski profil tabi (components/students/VazifaTabContent.tsx):
// /api/tasks (MongoDB `tasks`), o'quvchi ISM bo'yicha (`Task.student` — id emas, ism; o'sha cheklov),
// yangi vazifa — POST /api/tasks {targetKind: "student", staff: mas'ul, type, date, description};
// to'rt maydon (mas'ul, turi, sana, vaqt) majburiy, izoh ixtiyoriy (bo'sh bo'lsa — turi).
// Yangi: «Bajarildi» tugmasi (PATCH /api/tasks/:id {state: "bajarilgan"}) — ilgari o'quvchi vazifasini
// yopadigan joy qolmagan edi (/tasks sahifasi endi xodim topshiriqlari); muddati o'tgani qizil.
// Jarayondagilar — eng yaqin muddat tepada, bajarilganlar — oxirgisi tepada.

const STATE_PILL: Record<TaskState, string> = {
  yangi: "bg-v2-info-bg text-v2-info",
  jarayonda: "bg-v2-warning-bg text-v2-warning",
  kutilmoqda: "bg-v2-surface-2 text-v2-text-2",
  bajarilgan: "bg-v2-success-bg text-v2-success",
};
const stateLabel = (s: TaskState) => KANBAN_STATES.find((x) => x.key === s)?.label ?? s;
const time = (s: string) => {
  const n = new Date(s).getTime();
  return Number.isNaN(n) ? 0 : n;
};

export default function ProfileRemindersDialogV2({ name, moderator, onClose }: { name: string; moderator: string; onClose: () => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const [tasks, setTasks] = useState<Task[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [seg, setSeg] = useState<"open" | "done">("open");
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState(0);

  useEffect(() => {
    let alive = true;
    fetch("/api/tasks", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d?.ok) setTasks(d.tasks as Task[]);
        else setFailed(true);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, []);

  const { open, done } = useMemo(() => {
    const key = name.trim().toLowerCase();
    const mine = key ? (tasks ?? []).filter((x) => (x.student || "").trim().toLowerCase() === key) : [];
    return {
      open: mine.filter((x) => x.state !== "bajarilgan").sort((a, b) => time(a.date) - time(b.date)),
      done: mine.filter((x) => x.state === "bajarilgan").sort((a, b) => time(b.date) - time(a.date)),
    };
  }, [tasks, name]);
  const list = seg === "open" ? open : done;

  async function markDone(task: Task) {
    if (busy) return;
    setBusy(task.id);
    const res = await fetch(`/api/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ state: "bajarilgan" }),
    })
      .then((r) => r.json())
      .catch(() => null);
    setBusy(0);
    if (!res?.ok) {
      showError(t(res?.error || "Saqlashda xatolik yuz berdi"));
      return;
    }
    setTasks((prev) => (prev ?? []).map((x) => (x.id === task.id ? { ...x, state: "bajarilgan" } : x)));
    showSuccess(t("Vazifa bajarildi"));
  }

  return (
    <>
      <V2Dialog
        variant="right"
        title={t("Vazifalar")}
        subtitle={name}
        onClose={onClose}
        // Ko'rish paneli — «Enter saqlash» izohi kerak emas.
        footerStart={<span aria-hidden />}
        footer={(api) => (
          <>
            <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
              {t("Yopish")}
            </button>
            <button type="button" onClick={() => setAdding(true)} disabled={!tasks} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
              <Plus className="size-4" strokeWidth={2.25} aria-hidden />
              {t("Vazifa qo'shish")}
            </button>
          </>
        )}
      >
        <div className="flex flex-col gap-3">
          <Segmented
            label={t("Holat")}
            value={seg}
            onChange={(v) => setSeg(v as "open" | "done")}
            options={[
              { value: "open", label: tasks ? `${t("Jarayonda")} · ${open.length}` : t("Jarayonda") },
              { value: "done", label: tasks ? `${t("Tugatilgan")} · ${done.length}` : t("Tugatilgan") },
            ]}
          />

          {failed ? (
            <p className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-text">{t("Ma'lumotni olib bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.")}</p>
          ) : !tasks ? (
            <ul className="flex flex-col gap-2" aria-busy="true">
              {[0, 1, 2].map((i) => (
                <li key={i} className="h-20 animate-pulse rounded-v2-md bg-v2-surface-2" />
              ))}
            </ul>
          ) : list.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
              <ClipboardList className="size-8 text-v2-text-3" strokeWidth={1.5} aria-hidden />
              <div className="font-semibold text-v2-text">{seg === "open" ? t("Jarayondagi vazifa yo'q") : t("Bajarilgan vazifa yo'q")}</div>
              {seg === "open" && <p className="text-v2-small text-v2-text-2">{t("Eslatma kerak bo'lsa — «Vazifa qo'shish».")}</p>}
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {list.map((x) => {
                const overdue = computeTaskRisk(x) === "overdue";
                return (
                  <li key={x.id} className="rounded-v2-md border border-v2-border px-3.5 py-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="font-semibold text-v2-text">{x.type ? t(x.type) : t("Vazifa")}</div>
                        <div className={`mt-0.5 text-v2-small tabular-nums ${overdue ? "font-semibold text-v2-danger" : "text-v2-text-2"}`}>
                          {formatTaskDate(x.date)}
                          {overdue && ` · ${t("muddati o'tgan")}`}
                        </div>
                      </div>
                      <span className={`inline-flex shrink-0 whitespace-nowrap rounded-full px-2.5 py-0.5 text-v2-caption font-semibold ${STATE_PILL[x.state]}`}>{t(stateLabel(x.state))}</span>
                    </div>
                    {x.description && x.description !== x.type && <p className="mt-1.5 whitespace-pre-wrap break-words text-v2-body text-v2-text">{x.description}</p>}
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-v2-caption text-v2-text-3">
                        {t("Mas'ul")}: {x.staff || "—"}
                      </span>
                      {x.state !== "bajarilgan" && (
                        <button type="button" onClick={() => void markDone(x)} disabled={busy !== 0} className={`${secondaryBtn} h-8 disabled:cursor-not-allowed disabled:opacity-60`}>
                          {busy === x.id ? <Loader2 className="size-3.5 animate-spin" strokeWidth={2} aria-hidden /> : <Check className="size-3.5" strokeWidth={2.25} aria-hidden />}
                          {t("Bajarildi")}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </V2Dialog>

      {adding && (
        <NewReminderDialog
          name={name}
          moderator={moderator}
          onClose={() => setAdding(false)}
          onSaved={(task) => {
            setTasks((prev) => [...(prev ?? []), task]);
            setSeg("open");
          }}
        />
      )}
    </>
  );
}

/* ── «Yangi vazifa» — markazdagi oyna (ro'yxat paneli ustida) ── */

function NewReminderDialog({ name, moderator, onClose, onSaved }: { name: string; moderator: string; onClose: () => void; onSaved: (task: Task) => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const { names: moderatorNames, loading: moderatorsLoading } = useModerators();
  const { types, loading: typesLoading } = useTaskTypes();
  // Mas'ul — sukut bo'yicha o'quvchining moderatori (ro'yxatda bo'lsa).
  const [staff, setStaff] = useState<string | null>(null);
  const staffValue = staff ?? (moderatorNames.includes(moderator) ? moderator : "");
  const [type, setType] = useState("");
  const [date, setDate] = useState("");
  const [hm, setHm] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Partial<Record<"staff" | "type" | "date" | "time", string>>>({});
  const [saving, setSaving] = useState(false);
  const dirty = Boolean(staff || type || date || hm || note.trim());
  const clear = (k: keyof typeof errors) => setErrors((e) => ({ ...e, [k]: undefined }));

  async function save() {
    if (saving) return;
    const next: typeof errors = {};
    if (!staffValue) next.staff = t("Mas'ulni tanlang");
    if (!type) next.type = t("Vazifa turini tanlang");
    if (!date) next.date = t("Sanani tanlang");
    if (!/^\d{2}:\d{2}$/.test(hm)) next.time = t("Vaqtni kiriting");
    if (Object.values(next).some(Boolean)) {
      setErrors(next);
      return;
    }
    setSaving(true);
    const payload: Omit<Task, "id"> = {
      student: name,
      targetKind: "student",
      date: `${date}T${hm}:00`,
      description: note.trim() || type,
      staff: staffValue,
      type,
      // Bu oynada muhimlik va takrorlanish yo'q — eski tabdagidek standart qiymatlar.
      priority: "orta",
      recurring: "none",
      state: "yangi",
    };
    const res = await fetch("/api/tasks", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      showError(t(res?.error || "Topshiriqni saqlab bo'lmadi"));
      return;
    }
    onSaved(res.task as Task);
    showSuccess(t("Vazifa qo'shildi"));
    modal.close();
  }

  return (
    <V2Dialog
      title={t("Yangi vazifa")}
      subtitle={name}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void save()}
      zIndex={120}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
            {saving ? <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden /> : <Check className="size-4" strokeWidth={2.25} aria-hidden />}
            {saving ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="grid gap-4 min-[30rem]:grid-cols-2">
        <Field label={t("Mas'ul")} error={errors.staff} hint={!moderatorsLoading && moderatorNames.length === 0 ? t("Moderatorlar yo'q — Boshqaruv → Xodimlar bo'limida qo'shiladi.") : undefined}>
          <V2Picker
            label={t("Mas'ul")}
            value={staffValue}
            onChange={(v) => {
              setStaff(v);
              clear("staff");
            }}
            options={moderatorNames.map((m) => ({ value: m, label: m }))}
            placeholder={t("Tanlang")}
            searchable="auto"
            emptyText={moderatorsLoading ? t("Yuklanmoqda…") : t("Topilmadi")}
            state={errors.staff ? "error" : "default"}
          />
        </Field>
        <Field label={t("Turi")} error={errors.type} hint={!typesLoading && types.length === 0 ? t("Topshiriq turlari yo'q — Topshiriqlar sahifasidagi \"⋮ → Topshiriq turi\" oynasida qo'shiladi.") : undefined}>
          <V2Picker
            label={t("Turi")}
            value={type}
            onChange={(v) => {
              setType(v);
              clear("type");
            }}
            options={types.map((x) => ({ value: x.name, label: t(x.name) }))}
            placeholder={t("Tanlang")}
            searchable="auto"
            emptyText={typesLoading ? t("Yuklanmoqda…") : t("Topilmadi")}
            state={errors.type ? "error" : "default"}
          />
        </Field>
        <Field label={t("Sana")} error={errors.date}>
          <V2DateField
            value={date ? dateOfIso(date) : null}
            onChange={(d) => {
              setDate(isoOfDate(d));
              clear("date");
            }}
            state={errors.date ? "error" : "default"}
          />
        </Field>
        <Field label={t("Vaqt")} error={errors.time}>
          <V2TimeField
            value={hm}
            onChange={(v) => {
              setHm(v);
              clear("time");
            }}
            ariaLabel={t("Vaqt")}
            state={errors.time ? "error" : "default"}
          />
        </Field>
        <Field label={t("Izoh")} optional className="min-[30rem]:col-span-2">
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder={t("Vazifani yozing...")} className={fieldCls("default", "h-auto! min-h-20 resize-y py-2")} />
        </Field>
      </div>
    </V2Dialog>
  );
}
