"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import TaskTypeIcon from "@/components/tasks/TaskTypeIcon";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Confirm from "@/components/v2/form/V2Confirm";
import { Field, FieldError, TextInput } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useTaskTypes } from "@/hooks/useTaskTypes";
import {
  DEFAULT_TASK_TYPE_COLOR,
  DEFAULT_TASK_TYPE_ICON,
  TASK_TYPE_COLORS,
  TASK_TYPE_ICON_KEYS,
  type TaskType,
} from "@/lib/taskTypes";

// YANGI VERSIYA — «TOPSHIRIQ TURLARI» OYNASI (12.12.2026, 78-qism). Eski
// components/staff-tasks/StaffTasksPage.tsx dagi TaskTypesManager (components/tasks/
// TaskTypesDrawer.tsx + TaskTypeModal.tsx) o'rniga (ular o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: Topshiriqlar (TasksV2) → «⋯» → «O'quvchi vazifalari turlari».
// Eski bilan bir xil: ma'lumot hooks/useTaskTypes.ts (GET/POST/PATCH/DELETE /api/task-types),
// ro'yxat, qo'shish/tahrirlash (nom, rang, belgi), o'chirishdan oldin tasdiq, xabarlar.
// Yangi: V2Dialog (o'ngdan panel — eski chapdan edi), ichki oyna va tasdiq ham v2.

/** Qo'shish / tahrirlash oynasi (ichki). `type` null — yangi tur. */
function TypeEditorV2({
  type,
  onCreate,
  onUpdate,
  onClose,
}: {
  type: TaskType | null;
  onCreate: (values: Omit<TaskType, "id">) => Promise<string | null>;
  onUpdate: (id: number, values: Omit<TaskType, "id">) => Promise<string | null>;
  onClose: () => void;
}) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const [name, setName] = useState(type?.name ?? "");
  const [color, setColor] = useState(type?.color ?? DEFAULT_TASK_TYPE_COLOR);
  const [icon, setIcon] = useState(type?.icon ?? DEFAULT_TASK_TYPE_ICON);
  const [nameError, setNameError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const dirty = type ? name !== type.name || color !== type.color || icon !== type.icon : !!name.trim() || color !== DEFAULT_TASK_TYPE_COLOR || icon !== DEFAULT_TASK_TYPE_ICON;

  async function save(close: () => void) {
    if (saving) return;
    if (!name.trim()) {
      setNameError(true);
      return;
    }
    const values = { name: name.trim(), color, icon };
    setSaving(true);
    setError(null);
    const err = type ? await onUpdate(type.id, values) : await onCreate(values);
    setSaving(false);
    if (err) {
      setError(err);
      showError(err);
      return;
    }
    showSuccess(type ? t("Tur yangilandi") : t("Yangi tur qo'shildi"));
    close();
  }

  return (
    <V2Dialog
      width={480}
      zIndex={1200}
      title={type ? t("Turni tahrirlash") : t("Yangi tur")}
      onClose={onClose}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void save(onClose)}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save(api.close)} disabled={saving} className={`${primaryBtn} justify-center disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {saving ? t("Saqlanmoqda...") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        {/* Jonli ko'rinish */}
        <div className="flex items-center gap-3 rounded-v2-md bg-v2-surface-2 p-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-v2-md text-white" style={{ backgroundColor: color }}>
            <TaskTypeIcon icon={icon} className="size-5" />
          </span>
          <span className="min-w-0">
            <span className="block text-v2-caption font-normal text-v2-text-3">{t("Ko'rinishi")}</span>
            <span className={`block truncate text-v2-body font-semibold ${name ? "text-v2-text" : "text-v2-text-3"}`}>{name || t("Tur nomi...")}</span>
          </span>
        </div>

        <Field label={t("Nomi")} htmlFor="ttv2-name" error={nameError ? t("Tur nomini kiriting") : undefined}>
          <TextInput
            id="ttv2-name"
            data-autofocus=""
            value={name}
            maxLength={100}
            onChange={(e) => {
              setName(e.target.value);
              setNameError(false);
            }}
            placeholder={t("Masalan: Konsultatsiya")}
            state={nameError ? "error" : "default"}
          />
        </Field>

        <div>
          <div className="mb-2 text-v2-small font-medium text-v2-text">{t("Rangi")}</div>
          <div className="flex flex-wrap gap-2">
            {TASK_TYPE_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                title={c}
                aria-label={c}
                aria-pressed={color === c}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`size-7 rounded-full transition-transform hover:scale-110 focus-visible:shadow-v2-focus focus-visible:outline-none ${
                  color === c ? "ring-2 ring-v2-brand ring-offset-2 ring-offset-v2-surface" : ""
                }`}
              />
            ))}
          </div>
        </div>

        <div>
          <div className="mb-2 text-v2-small font-medium text-v2-text">{t("Belgisi")}</div>
          <div className="flex flex-wrap gap-2">
            {TASK_TYPE_ICON_KEYS.map((k) => (
              <button
                key={k}
                type="button"
                aria-label={k}
                title={k}
                aria-pressed={icon === k}
                onClick={() => setIcon(k)}
                className={`flex size-9 items-center justify-center rounded-v2-md border transition-colors focus-visible:shadow-v2-focus focus-visible:outline-none ${
                  icon === k ? "border-v2-brand bg-v2-brand-bg text-v2-brand-text" : "border-v2-border-strong bg-v2-surface text-v2-text-2 hover:bg-v2-surface-2"
                }`}
              >
                <TaskTypeIcon icon={k} className="size-4" />
              </button>
            ))}
          </div>
        </div>

        {error && <FieldError>{error}</FieldError>}
      </div>
    </V2Dialog>
  );
}

export default function TaskTypesDialogV2({ onClose }: { onClose: () => void }) {
  const { t } = useT();
  const { types, loading, create, update, remove } = useTaskTypes();
  // null — oyna yopiq, undefined — yangi tur, TaskType — tahrirlash.
  const [editing, setEditing] = useState<TaskType | null | undefined>(null);
  const [deleting, setDeleting] = useState<TaskType | null>(null);
  const { showSuccess, showError } = useToast();

  const handleDelete = async () => {
    if (!deleting) return;
    const err = await remove(deleting.id);
    if (err) showError(err);
    else showSuccess(t("Tur o'chirildi"));
    setDeleting(null);
  };

  return (
    <>
      <V2Dialog
        variant="right"
        width={480}
        title={t("Topshiriq turlari")}
        subtitle={t("Topshiriqlar uchun maxsus turlarni boshqarish")}
        onClose={onClose}
        footerStart={<span />}
        footer={(api) => (
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
            {t("Yopish")}
          </button>
        )}
      >
        <button type="button" onClick={() => setEditing(undefined)} className={`${primaryBtn} w-full justify-center`}>
          <Plus className="size-4" strokeWidth={2} aria-hidden />
          {t("Topshiriq turi qo'shish")}
        </button>

        <div className="mb-2 mt-5 flex items-center justify-between">
          <span className="text-v2-caption text-v2-text-3">{t("Mavjud turlar")}</span>
          <span className="text-v2-small font-semibold tabular-nums text-v2-text-2">{types.length}</span>
        </div>

        {types.length === 0 ? (
          <p className="rounded-v2-md border border-dashed border-v2-border-strong px-4 py-8 text-center text-v2-small text-v2-text-2">
            {loading ? t("Yuklanmoqda…") : t("Hozircha tur yo'q. Yuqoridagi tugma orqali qo'shing.")}
          </p>
        ) : (
          <ul className="space-y-2">
            {types.map((tv, i) => (
              <li key={tv.id} className="flex items-center gap-3 rounded-v2-md border border-v2-border bg-v2-surface px-3 py-2.5 shadow-v2-sm">
                <span className="w-4 shrink-0 text-v2-small tabular-nums text-v2-text-3">{i + 1}</span>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-v2-md text-white" style={{ backgroundColor: tv.color }}>
                  <TaskTypeIcon icon={tv.icon} className="size-4" />
                </span>
                <span className="min-w-0 flex-1 truncate text-v2-body font-medium text-v2-text">{tv.name}</span>
                <button
                  type="button"
                  title={t("Tahrirlash")}
                  aria-label={t("Tahrirlash")}
                  onClick={() => setEditing(tv)}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-v2-md text-v2-text-2 transition-colors hover:bg-v2-surface-2 hover:text-v2-text focus-visible:shadow-v2-focus focus-visible:outline-none"
                >
                  <Pencil className="size-4" strokeWidth={1.75} />
                </button>
                <button
                  type="button"
                  title={t("O'chirish")}
                  aria-label={t("O'chirish")}
                  onClick={() => setDeleting(tv)}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-v2-md text-v2-text-2 transition-colors hover:bg-v2-danger-bg hover:text-v2-danger focus-visible:shadow-v2-focus focus-visible:outline-none"
                >
                  <Trash2 className="size-4" strokeWidth={1.75} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </V2Dialog>

      {editing !== null && <TypeEditorV2 key={editing?.id ?? "new"} type={editing ?? null} onCreate={create} onUpdate={update} onClose={() => setEditing(null)} />}

      {deleting && (
        <V2Confirm
          title={t("Turni o'chirish")}
          body={
            <>
              {t("Ushbu topshiriq turini o'chirmoqchimisiz:")} <span className="font-semibold text-v2-text">{deleting.name}</span>?
            </>
          }
          confirmLabel={t("O'chirish")}
          cancelLabel={t("Orqaga")}
          icon={Trash2}
          zIndex={1300}
          onCancel={() => setDeleting(null)}
          onConfirm={handleDelete}
        />
      )}
    </>
  );
}
