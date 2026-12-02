"use client";

import { useMemo, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, fieldCls } from "@/components/v2/form/fields";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { eduFetch } from "./academicBits";
import type { ProgramCatalogCourse } from "./programTypes";

// «Dastur qo'shish» (Kurs dasturi, 17-qism): kurs + bosqich (kurs hujjatidagi bosqichlar; «Bosqichsiz» — umumiy) va
// ixtiyoriy mavzular ro'yxati (har qatorga bitta — tayyor dasturni nusxalab qo'yish uchun; davomiyligi 1 dars,
// keyin jadvalda o'zgartiriladi). Bir kurs+bosqichga bitta dastur — server ham tekshiradi.

/** V2Select bo'sh qiymatni «tanlanmagan» deb biladi — bosqichsiz dastur uchun alohida belgi. */
const NONE = "__none__";
const key = (s: string) => s.trim().toLowerCase();

export default function ProgramCreateDialog({
  courses,
  initial,
  onClose,
  onCreated,
}: {
  courses: ProgramCatalogCourse[];
  initial: { courseId: number; level: string } | null;
  onClose: () => void;
  onCreated: (sel: { courseId: number; level: string }) => void;
}) {
  const { t } = useT();
  const { showError, showSuccess } = useToast();
  const [courseId, setCourseId] = useState(initial ? String(initial.courseId) : "");
  const [levelVal, setLevelVal] = useState(initial ? initial.level || NONE : "");
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  const course = courses.find((c) => String(c.id) === courseId) ?? null;
  const level = levelVal === NONE ? "" : levelVal;
  const levelOptions = useMemo(() => {
    const named = (course?.levels ?? []).filter((l) => l.level);
    const none = course?.levels.find((l) => !l.level);
    return [
      ...named.map((l) => ({ value: l.level, label: l.level, hint: l.program ? t("dastur bor") : undefined })),
      { value: NONE, label: t("Bosqichsiz (umumiy)"), hint: none?.program ? t("dastur bor") : undefined },
    ];
  }, [course, t]);
  const topics = text
    .split(/\r?\n/)
    .map((x) => x.replace(/^\s*\d+[.)]\s*/, "").trim())
    .filter(Boolean);
  const taken = levelVal ? (course?.levels.find((l) => key(l.level) === key(level))?.program ?? null) : null;

  const submit = async () => {
    setErr("");
    if (!course) return setErr(t("Kursni tanlang"));
    if (!levelVal) return setErr(t("Bosqichni tanlang"));
    if (taken) return;
    setSaving(true);
    const r = await eduFetch<{ id: number }>("/api/edu-program", { method: "POST", body: { action: "create", courseId: course.id, level, topics } });
    setSaving(false);
    if (!r.ok) return showError(r.error);
    showSuccess(t("Dastur qo'shildi"));
    onCreated({ courseId: course.id, level });
  };

  return (
    <V2Dialog
      title={t("Dastur qo'shish")}
      subtitle={t("Kurs va bosqich uchun mavzular ketma-ketligi")}
      onClose={onClose}
      dirty={!!text.trim()}
      saving={saving}
      onSubmit={() => void submit()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={saving || !!taken} className={`${primaryBtn} justify-center disabled:opacity-60`}>
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Plus className="size-4" strokeWidth={2} aria-hidden />}
            {t("Dastur qo'shish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Kurs")} error={!course && err ? err : undefined}>
          <V2Select
            label={t("Kurs")}
            placeholder={t("Kursni tanlang")}
            value={courseId}
            onChange={(v) => {
              setCourseId(v);
              setLevelVal("");
              setErr("");
            }}
            options={courses.map((c) => ({ value: String(c.id), label: c.name }))}
            clearable={false}
          />
        </Field>
        <Field label={t("Bosqich")} error={taken ? t("Bu kurs va bosqich uchun dastur allaqachon bor") : course && err ? err : undefined}>
          <V2Select
            label={t("Bosqich")}
            placeholder={course ? t("Bosqichni tanlang") : t("Avval kursni tanlang")}
            value={levelVal}
            onChange={(v) => {
              setLevelVal(v);
              setErr("");
            }}
            options={course ? levelOptions : []}
            clearable={false}
          />
        </Field>
        <Field label={t("Mavzular")} optional hint={topics.length ? t("{n} ta mavzu · har biri 1 dars, keyin o'zgartiriladi", { n: topics.length }) : t("Har qatorga bitta mavzu. Keyin ham qo'shish mumkin.")}>
          <textarea value={text} onChange={(e) => setText(e.target.value)} rows={6} placeholder={t("Masalan: Alifbo va harflar talaffuzi")} className={fieldCls(undefined, "h-auto py-2")} />
        </Field>
      </div>
    </V2Dialog>
  );
}
