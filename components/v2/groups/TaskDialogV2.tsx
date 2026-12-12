"use client";

import { useState } from "react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { IsoDateField } from "@/components/v2/students/lists/listKit";
import V2TimeField from "@/components/v2/form/V2TimeField";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, MethodPicker, TextInput, fieldCls } from "@/components/v2/form/fields";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import type { Group } from "@/lib/groups";
import type { GroupTask } from "@/lib/groupTasks";

// YANGI VERSIYA — «Vazifa berish» / vazifani tahrirlash oynasi (31-qism; 60-qismda alohida faylga
// chiqarildi). Ikki joydan ochiladi:
//   • Guruh → Barcha vazifalar (./GroupTasksV2.tsx) — o'ngdan panel, guruh tanlanadi, so'rov
//     POST /api/group-tasks (Barcha vazifalar ruxsati);
//   • Guruh sahifasi → «⋯ → Topshiriqlar» (./detail/GroupExtrasV2.tsx) — markazdagi oyna, guruh
//     oldindan berilgan, so'rov POST /api/groups/:id/tasks (Guruhlar ruxsati; o'qituvchi va guruh nomi
//     serverda guruhdan olinadi — eski «Topshiriq qo'shish» bilan bir xil).
// Tahrirlash — ikkala joyda ham PATCH /api/group-tasks/:id. «Manba» turi — eski guruh tabidagi
// «Manba» (o'quv materiali): uy vazifasi hisoblanmaydi (dars oynasi va jurnalda chiqmaydi).

export const TYPE_LABEL: Record<string, string> = { Vazifa: "Uy vazifasi" };
export const TYPE_TONE: Record<string, string> = {
  Vazifa: "bg-v2-brand-bg text-v2-brand-text",
  Test: "bg-v2-violet-bg text-v2-violet",
  Imtihon: "bg-v2-violet-bg text-v2-violet",
};

/** "30.05.2026 | 06:03" yoki "2026-05-30…" → "2026-05-30". */
export function isoOf(v: string): string {
  const m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(v || "");
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  return /^\d{4}-\d{2}-\d{2}/.test(v || "") ? v.slice(0, 10) : "";
}

/** «Vazifa berish» / tahrirlash (rasm yo'q, «Formalar» qoidasi). */
export default function TaskDialogV2({
  task,
  groups = [],
  group,
  onClose,
  onSaved,
}: {
  task: GroupTask | null;
  /** Yangi vazifa uchun tanlanadigan guruhlar (Barcha vazifalar). */
  groups?: Group[];
  /** Guruh sahifasidan: guruh oldindan berilgan, oyna — markazda (ro'yxat paneli ustida). */
  group?: { id: number; name: string };
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useT();
  const { showError, showSuccess } = useToast();
  const initDeadline = task ? isoOf(task.deadline) : "";
  const initTime = task && /\|\s*(\d{2}:\d{2})/.exec(task.deadline)?.[1];
  const [groupId, setGroupId] = useState(task ? String(task.groupId || "") : "");
  const [type, setType] = useState(task?.type || "Vazifa");
  const [name, setName] = useState(task?.name ?? "");
  const [date, setDate] = useState(initDeadline);
  const [time, setTime] = useState(initTime || "18:00");
  const [maxScore, setMaxScore] = useState(task ? String(task.maxScore || "") : "10");
  const [note, setNote] = useState(task?.note ?? "");
  const [saving, setSaving] = useState(false);
  const dirty = !task ? Boolean(name || groupId || date) : name !== task.name || date !== initDeadline || note !== task.note || type !== task.type || maxScore !== String(task.maxScore || "");

  async function save(close: () => void) {
    if (!name.trim()) {
      showError(t("Vazifa nomini kiriting"));
      return;
    }
    if (!task && !group && !groupId) {
      showError(t("Guruhni tanlang"));
      return;
    }
    const g = groups.find((x) => String(x.id) === groupId);
    const deadline = date ? `${date}T${time || "00:00"}` : "";
    const fields = { type, name: name.trim(), deadline, maxScore, note };
    setSaving(true);
    const res = await fetch(task ? `/api/group-tasks/${task.id}` : group ? `/api/groups/${group.id}/tasks` : "/api/group-tasks", {
      method: task ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task || group ? fields : { groupId: Number(groupId), groupName: g?.name ?? "", teacher: g?.teacher ?? "", ...fields }),
    })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      showError(t(res?.error || "Saqlab bo'lmadi"));
      return;
    }
    showSuccess(task ? t("Vazifa saqlandi") : t("Vazifa berildi"));
    onSaved();
    close();
  }

  return (
    <V2Dialog
      variant={group ? "center" : "right"}
      title={task ? t("Vazifani tahrirlash") : t("Vazifa berish")}
      subtitle={task ? task.name : group ? group.name : t("Guruhga uy vazifasi yoki test")}
      onClose={onClose}
      saving={saving}
      dirty={dirty}
      zIndex={group ? 120 : undefined}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={secondaryBtn}>{t("Bekor qilish")}</button>
          <button type="button" onClick={() => void save(api.close)} disabled={saving} className={`${primaryBtn} disabled:opacity-50`}>{task ? t("Saqlash") : t("Vazifa berish")}</button>
        </>
      )}
    >
      <div className="space-y-4">
        {!task && !group && (
          <Field label={t("Guruh")}>
            <V2Select
              label={t("Guruh")}
              placeholder={t("Tanlang")}
              value={groupId}
              onChange={setGroupId}
              options={groups.map((g) => ({ value: String(g.id), label: [g.name, g.course, g.teacher].filter(Boolean).join(" · ") }))}
            />
          </Field>
        )}
        <Field label={t("Turi")}>
          {/* 5 ta tur — Segmented telefonda nomlarni kesardi; MethodPicker sig'maganini keyingi qatorga o'tkazadi. */}
          <MethodPicker
            label={t("Turi")}
            value={type}
            onChange={setType}
            options={[
              { value: "Vazifa", label: t("Uy vazifasi") },
              { value: "Test", label: t("Test") },
              { value: "Imtihon", label: t("Imtihon") },
              { value: "Loyiha", label: t("Loyiha") },
              { value: "Manba", label: t("Manba"), title: t("O'quv materiali — uy vazifasi hisoblanmaydi") },
            ]}
          />
        </Field>
        <Field label={t("Vazifa nomi")} htmlFor="task-name">
          <TextInput id="task-name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Masalan: Unit 2 — 20 ta yangi so'z")} />
        </Field>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_120px_110px]">
          <Field label={t("Muddat")} htmlFor="task-date" className="col-span-2 sm:col-span-1">
            <IsoDateField id="task-date" value={date} onChange={setDate} />
          </Field>
          <Field label={t("Vaqti")} htmlFor="task-time">
            <V2TimeField id="task-time" value={time} onChange={setTime} />
          </Field>
          <Field label={t("Maks. ball")} htmlFor="task-score">
            <TextInput id="task-score" inputMode="numeric" value={maxScore} onChange={(e) => setMaxScore(e.target.value.replace(/\D/g, ""))} />
          </Field>
        </div>
        <Field label={t("Izoh")} optional>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className={fieldCls("default", "h-auto! py-2 leading-5")} />
        </Field>
      </div>
    </V2Dialog>
  );
}
