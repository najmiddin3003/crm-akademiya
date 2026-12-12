"use client";

import { useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, Check, Loader2 } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { useBranches } from "@/hooks/useBranches";
import { branchPool, collapseBranchPools } from "@/lib/branchPools";
import { MIN_MONTHLY_PRICE } from "@/lib/coursePrice";
import {
  useOfflineCourses,
  type CourseLevel,
  type CoursePatch,
  type CourseRenameInfo,
  type OfflineCourse,
} from "@/components/offline-courses/OfflineCoursesProvider";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, FieldError, FieldLabel, MoneyField, TextInput, fieldCls } from "@/components/v2/form/fields";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — KURS VA DARAJA TAHRIRI (59-qism, rasm yo'q). Eski to'liq sahifa formalari
// (components/offline-courses/CourseForm.tsx va LevelForm.tsx: /offline-courses/[id]/edit,
// /level-add, /level-edit/[levelId]) o'rniga o'rtadagi oyna. Maydonlar, saqlanadigan qiymat va
// API AYNAN o'sha (OfflineCoursesProvider → /api/offline-courses/…):
//
//   • kurs — nom, rang, har filial uchun «mavjud» + OYLIK narx (`branches[].price`);
//   • daraja — nom, rang, har filial uchun «mavjud» + OYLIK narx (`levels[].branches[].summa`).
//
// Narx qoidasi (lib/coursePrice.ts): guruh narxi avval DARAJA narxidan, u yo'q bo'lsa kursning
// asosiy narxidan. 1+2 «Akademiya Chortoq» — bitta qator, narx hovuzning hamma binosiga yoziladi.
// Farqlari (taxminlar — SAVOLLAR 752–758):
//   • 1…49 999 so'mlik narx saqlanmaydi: hisob uni «kiritilmagan» deb oladi (MIN_MONTHLY_PRICE);
//   • ro'yxatda yo'q filialning yozuvi (o'chirilgan filial) o'chirib yuborilmaydi — saqlanib qoladi;
//   • narx o'zgarsa — narx tarixi yo'qligi haqida ogohlantirish (PriceDialogV2 bilan bir xil);
//   • guruhli daraja nomi o'zgarsa — guruhlar eski nomda qolishi haqida ogohlantirish.

/** Nom o'zgarganda qayerlarda yangilangani — CoursesSettingsV2 ham shu yerdan oladi. */
export const MOVED_LABEL: Record<string, string> = {
  "groups.course": "{n} ta guruh",
  "orders.course": "{n} ta lid",
  "hr_employees.kurs": "{n} ta o'qituvchi",
  "group_exams.course": "{n} ta sarhisob",
  "monthly_exams.subject": "{n} ta oylik imtihon natijasi",
};

export function useRenamedDetail() {
  const { t } = useT();
  return (r: CourseRenameInfo | undefined): string | undefined => {
    if (!r || r.total <= 0) return undefined;
    const parts = Object.entries(r.moved).map(([k, n]) => t(MOVED_LABEL[k] ?? "{n} ta yozuv", { n }));
    return t("Yangi nom yangilandi: {parts}", { parts: parts.join(", ") });
  };
}

const norm = (s: string | undefined | null) => String(s ?? "").trim().toLowerCase();
const cleanColor = (c: string | undefined) => (/^#[0-9a-f]{6}$/i.test(c ?? "") ? (c as string) : "#000000");

/* ───────────────────────── Filial narxlari (umumiy qism) ───────────────────────── */

interface Row {
  enabled: boolean;
  price: string;
}
type Rows = Record<number, Row>;
const EMPTY: Row = { enabled: false, price: "" };

function rowsOf(list: { id: number; enabled: boolean; amount: number }[]): Rows {
  return Object.fromEntries(list.map((b) => [b.id, { enabled: !!b.enabled, price: Number(b.amount) > 0 ? String(Math.round(Number(b.amount))) : "" }]));
}
const amountOf = (r: Row | undefined) => parseInt(r?.price ?? "", 10) || 0;
const sameRow = (a: Row | undefined, b: Row | undefined) => !!a?.enabled === !!b?.enabled && amountOf(a) === amountOf(b);

/** Filial ro'yxati, qatorlar holati va tekshiruv — ikkala oyna uchun bitta. */
function useBranchPrices(initial: Rows) {
  const { branches, loading } = useBranches();
  const shown = useMemo(() => collapseBranchPools(branches), [branches]);
  const [rows, setRows] = useState<Rows>(initial);

  function setRow(id: number, patch: Partial<Row>) {
    setRows((prev) => {
      const next = { ...prev };
      const base = { ...(prev[id] ?? EMPTY), ...patch };
      for (const m of branchPool(id)) next[m] = base;
      return next;
    });
  }

  /** Filial id → xato (yoqilgan va 1…49 999 so'm). */
  const errors = useMemo(() => {
    const out: Record<number, true> = {};
    for (const b of shown) {
      const r = rows[b.id] ?? EMPTY;
      const n = amountOf(r);
      if (r.enabled && n > 0 && n < MIN_MONTHLY_PRICE) out[b.id] = true;
    }
    return out;
  }, [rows, shown]);

  const changed = branches.some((b) => !sameRow(rows[b.id], initial[b.id]));

  /** Saqlanadigan ro'yxat: joriy filiallar + ro'yxatda yo'q eski yozuvlar (o'chirib yuborilmaydi). */
  function payload<K extends "price" | "summa">(key: K, existing: { id: number }[]) {
    const known = new Set(branches.map((b) => b.id));
    const kept = existing.filter((x) => !known.has(Number(x.id)));
    return [
      ...branches.map((b) => {
        const r = rows[b.id] ?? EMPTY;
        return { id: b.id, name: b.name, enabled: r.enabled, [key]: amountOf(r) } as { id: number; name: string; enabled: boolean } & Record<K, number>;
      }),
      ...(kept as ({ id: number; name: string; enabled: boolean } & Record<K, number>)[]),
    ];
  }

  return { branches, shown, loading, rows, setRow, errors, changed, payload };
}

function BranchPriceList({
  state,
  title,
  hint,
  showErrors,
}: {
  state: ReturnType<typeof useBranchPrices>;
  title: string;
  hint: string;
  showErrors: boolean;
}) {
  const { t } = useT();
  const { shown, loading, rows, setRow, errors } = state;
  const pooled = shown.some((b) => branchPool(b.id).length > 1);
  return (
    <div>
      <FieldLabel>{title}</FieldLabel>
      <div className="overflow-hidden rounded-v2-md border border-v2-border">
        {loading && !shown.length ? (
          <div className="flex items-center justify-center gap-2 px-3 py-6 text-v2-small text-v2-text-3">
            <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
          </div>
        ) : !shown.length ? (
          <div className="px-3 py-6 text-center text-v2-small text-v2-text-3">{t("Filial topilmadi")}</div>
        ) : (
          shown.map((b) => {
            const r = rows[b.id] ?? EMPTY;
            const bad = showErrors && errors[b.id];
            return (
              <div key={b.id} className="border-b border-v2-border px-3 py-2 last:border-b-0">
                <div className="flex items-center gap-3">
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                    <V2Checkbox checked={r.enabled} onChange={(on) => setRow(b.id, { enabled: on })} label={t("{b} — mavjud", { b: b.name })} />
                    <span className={`truncate text-v2-body ${r.enabled ? "font-medium text-v2-text" : "text-v2-text-2"}`}>{b.name}</span>
                  </label>
                  <div className="w-36 shrink-0 min-[30rem]:w-44">
                    <MoneyField
                      value={r.price}
                      onChange={(v) => setRow(b.id, { price: v.slice(0, 9) })}
                      disabled={!r.enabled}
                      state={bad ? "error" : r.enabled && !amountOf(r) ? "warning" : "default"}
                      compact
                      ariaLabel={t("{b} — oylik narx", { b: b.name })}
                    />
                  </div>
                </div>
                {bad ? (
                  <FieldError>{t("Oylik narx 50 000 so'mdan kam bo'lmasin")}</FieldError>
                ) : r.enabled && !amountOf(r) ? (
                  <p className="mt-1 text-right text-v2-caption text-v2-warning">{t("narx kiritilmagan")}</p>
                ) : null}
              </div>
            );
          })
        )}
      </div>
      <p className="mt-1.5 text-v2-caption text-v2-text-3">
        {hint}
        {pooled && ` ${t("1+2 filiallarda narx bitta — ikkalasiga yoziladi.")}`}
      </p>
    </div>
  );
}

function NameColor({
  idPrefix,
  name,
  setName,
  nameLabel,
  nameError,
  nameWarning,
  nameHint,
  color,
  setColor,
}: {
  idPrefix: string;
  name: string;
  setName: (v: string) => void;
  nameLabel: string;
  nameError: string;
  nameWarning?: ReactNode;
  nameHint?: ReactNode;
  color: string;
  setColor: (v: string) => void;
}) {
  const { t } = useT();
  return (
    <div className="grid gap-3 min-[30rem]:grid-cols-[minmax(0,1fr)_9rem]">
      <Field label={nameLabel} htmlFor={`${idPrefix}-name`} error={nameError || undefined} warning={nameWarning} hint={nameHint}>
        <TextInput id={`${idPrefix}-name`} value={name} onChange={(e) => setName(e.target.value)} state={nameError ? "error" : nameWarning ? "warning" : "default"} autoComplete="off" data-autofocus="" />
      </Field>
      <Field label={t("Rang")} htmlFor={`${idPrefix}-color`}>
        <label className={fieldCls("default", "flex cursor-pointer items-center gap-2.5")}>
          <input id={`${idPrefix}-color`} type="color" value={color} onChange={(e) => setColor(e.target.value)} className="size-5 shrink-0 cursor-pointer rounded-[4px] border-0 bg-transparent p-0" />
          <span className="font-mono text-v2-small uppercase text-v2-text-2">{color}</span>
        </label>
      </Field>
    </div>
  );
}

function PriceHistoryWarning() {
  const { t } = useT();
  return (
    <div className="flex gap-2.5 rounded-v2-md border border-v2-warning/30 bg-v2-warning-bg px-3 py-2.5 text-v2-small text-v2-text">
      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-v2-warning" strokeWidth={2} aria-hidden />
      <span>{t("Narx tarixi saqlanmaydi: Qarzdorlar hisoboti va o'quvchi qarzi o'tgan oylar uchun ham yangi narxdan qayta sanaladi.")}</span>
    </div>
  );
}

function Footer({ saving, disabled, onSave, onCancel, label }: { saving: boolean; disabled: boolean; onSave: () => void; onCancel: () => void; label: string }) {
  const { t } = useT();
  return (
    <>
      <button type="button" onClick={onCancel} disabled={saving} className={secondaryBtn}>
        {t("Bekor qilish")}
      </button>
      <button type="button" onClick={onSave} disabled={saving || disabled} className={`${primaryBtn} disabled:opacity-60`}>
        {saving ? <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden /> : <Check className="size-4" strokeWidth={2} aria-hidden />}
        {label}
      </button>
    </>
  );
}

/* ───────────────────────── Kursni tahrirlash ───────────────────────── */

export function CourseEditDialogV2({ course, onClose, onSaved }: { course: OfflineCourse; onClose: () => void; onSaved?: () => void }) {
  const { t } = useT();
  const { showToast } = useToast();
  const renamedDetail = useRenamedDetail();
  const modal = useModalClose(onClose, "center");
  const { courses, patchCourse } = useOfflineCourses();
  const [initial] = useState(() => rowsOf((course.branches ?? []).map((b) => ({ id: b.id, enabled: b.enabled, amount: b.price }))));
  const prices = useBranchPrices(initial);
  const [name, setName] = useState(course.name);
  const [color, setColor] = useState(cleanColor(course.color));
  const [nameErr, setNameErr] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const renaming = name.trim() !== course.name.trim();
  const dirty = renaming || color !== cleanColor(course.color) || prices.changed;

  async function submit() {
    if (saving) return;
    const nm = name.trim();
    if (!nm) return setNameErr(t("Kurs nomini kiriting"));
    if (courses.some((c) => c.id !== course.id && norm(c.name) === norm(nm))) return setNameErr(t("Bunday nomli kurs allaqachon bor"));
    if (Object.keys(prices.errors).length) return setShowErrors(true);
    if (!dirty) return modal.close();
    // Filiallar hali kelmagan bo'lsa narxlar YUBORILMAYDI — bo'sh ro'yxat hammasini o'chirardi.
    if (prices.changed && !prices.branches.length) return setErr(t("Filiallar yuklanmadi — qayta urinib ko'ring"));
    setErr("");
    setSaving(true);
    const patch: CoursePatch = { color };
    if (renaming) patch.name = nm;
    if (prices.branches.length) patch.branches = prices.payload("price", course.branches ?? []);
    const r = await patchCourse(course.id, patch);
    setSaving(false);
    if (!r.ok) {
      if (r.error === "Bunday nomli kurs allaqachon bor" || r.error === "Kurs nomini kiriting") setNameErr(t(r.error));
      else setErr(t(r.error || "Saqlashda xatolik yuz berdi"));
      return;
    }
    showToast({ tone: "success", title: t("Kurs saqlandi"), detail: renamedDetail(r.renamed) ?? nm });
    onSaved?.();
    modal.close();
  }

  return (
    <V2Dialog
      title={t("Kursni tahrirlash")}
      subtitle={course.name}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void submit()}
      width={560}
      footer={(api) => <Footer saving={saving} disabled={prices.loading && !prices.branches.length} onSave={() => void submit()} onCancel={api.requestClose} label={t("Saqlash")} />}
    >
      <div className="space-y-4">
        <NameColor
          idPrefix="course-v2"
          name={name}
          setName={(v) => {
            setName(v);
            if (nameErr) setNameErr("");
          }}
          nameLabel={t("Kurs nomi")}
          nameError={nameErr}
          nameHint={renaming ? t("Nom o'zgarsa, shu kursdagi barcha guruh va o'quvchilarda ham yangilanadi.") : undefined}
          color={color}
          setColor={setColor}
        />
        <BranchPriceList
          state={prices}
          title={t("Filiallar va oylik narx")}
          hint={t("Asosiy narx: darajaning o'z narxi bo'lmasa, guruh shu narxdan hisoblanadi.")}
          showErrors={showErrors}
        />
        {prices.changed && <PriceHistoryWarning />}
        {err && <FieldError>{err}</FieldError>}
      </div>
    </V2Dialog>
  );
}

/* ───────────────────────── Daraja qo'shish / tahrirlash ───────────────────────── */

export function LevelDialogV2({
  course,
  level,
  presetName = "",
  groups = 0,
  onClose,
  onSaved,
}: {
  course: OfflineCourse;
  /** Yo'q bo'lsa — yangi daraja. */
  level?: CourseLevel;
  /** Yangi daraja nomi (guruhlarda bor, lekin kursda yo'q daraja uchun «Narx kiritish»). */
  presetName?: string;
  /** Joriy filialda shu darajadagi guruhlar soni (/api/course-page). */
  groups?: number;
  onClose: () => void;
  onSaved?: () => void;
}) {
  const { t } = useT();
  const { showToast } = useToast();
  const modal = useModalClose(onClose, "center");
  const { addLevel, updateLevel } = useOfflineCourses();
  const [initial] = useState(() => rowsOf((level?.branches ?? []).map((b) => ({ id: b.id, enabled: b.enabled, amount: b.summa }))));
  const prices = useBranchPrices(initial);
  const name0 = level?.name ?? presetName;
  const [name, setName] = useState(name0);
  const [color, setColor] = useState(cleanColor(level?.color));
  const [nameErr, setNameErr] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  const renaming = !!level && name.trim() !== level.name.trim();
  const dirty = name.trim() !== name0.trim() || color !== cleanColor(level?.color) || prices.changed;

  async function submit() {
    if (saving) return;
    const nm = name.trim();
    if (!nm) return setNameErr(t("Daraja nomini kiriting"));
    if ((course.levels ?? []).some((l) => l.id !== level?.id && norm(l.name) === norm(nm))) return setNameErr(t("Bu kursda shunday daraja bor"));
    if (Object.keys(prices.errors).length) return setShowErrors(true);
    if (level && !dirty) return modal.close();
    if (!prices.branches.length) return setErr(t("Filiallar yuklanmadi — qayta urinib ko'ring"));
    setErr("");
    setSaving(true);
    const data = { name: nm, color, branches: prices.payload("summa", level?.branches ?? []) };
    const ok = level ? await updateLevel(course.id, level.id, data) : await addLevel(course.id, data);
    setSaving(false);
    if (!ok) return setErr(t("Saqlashda xatolik yuz berdi"));
    showToast({ tone: "success", title: level ? t("Daraja saqlandi") : t("Daraja qo'shildi"), detail: `${course.name} · ${nm}` });
    onSaved?.();
    modal.close();
  }

  return (
    <V2Dialog
      title={level ? t("Darajani tahrirlash") : t("Yangi daraja")}
      subtitle={course.name}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void submit()}
      width={560}
      footer={(api) => <Footer saving={saving} disabled={prices.loading && !prices.branches.length} onSave={() => void submit()} onCancel={api.requestClose} label={level ? t("Saqlash") : t("Qo'shish")} />}
    >
      <div className="space-y-4">
        <NameColor
          idPrefix="level-v2"
          name={name}
          setName={(v) => {
            setName(v);
            if (nameErr) setNameErr("");
          }}
          nameLabel={t("Daraja nomi")}
          nameError={nameErr}
          nameWarning={
            renaming && groups > 0
              ? t("Joriy filialda {n} ta guruh «{old}» darajasida — ular eski nomda qoladi va narxi kursning asosiy narxidan olinadi.", { n: groups, old: level?.name ?? "" })
              : undefined
          }
          color={color}
          setColor={setColor}
        />
        <BranchPriceList
          state={prices}
          title={t("Filiallar va oylik narx")}
          hint={t("Shu darajadagi guruhlar shu narxdan hisoblanadi; filialda narx bo'lmasa — kursning asosiy narxidan.")}
          showErrors={showErrors}
        />
        {prices.changed && (level || groups > 0) && <PriceHistoryWarning />}
        {err && <FieldError>{err}</FieldError>}
      </div>
    </V2Dialog>
  );
}
