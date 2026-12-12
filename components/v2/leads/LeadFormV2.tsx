"use client";

import { useMemo, useState } from "react";
import { Check, Loader2, UserPlus } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { usePupils } from "@/components/orders/PupilsContext";
import { normalizeTime } from "@/components/orders/PanelTimeField";
import V2DateField from "@/components/v2/form/V2DateField";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker, { type PickerOption } from "@/components/v2/form/V2Picker";
import V2TimeField from "@/components/v2/form/V2TimeField";
import { Chip, Field, FieldLabel, SectionTitle, fieldCls } from "@/components/v2/form/fields";
import NewStudentDrawerV2 from "@/components/v2/students/NewStudentDrawerV2";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useGroups } from "@/hooks/useGroups";
import { useOfflineCourseList } from "@/hooks/useOfflineCourseList";
import { useTeachers } from "@/hooks/useTeachers";
import { LESSON_DAYS, LESSON_DAY_PRESETS, formatLessonDays, parseLessonDays, type NewOrderValues, type Order } from "@/lib/ordersData";
import { pupilIdByName } from "@/lib/pupilsData";
import { dateOfIso, isoOfDate } from "./leadUtils";

// YANGI VERSIYA — «YANGI LID» / «LIDNI TAHRIRLASH» (12.12.2026, 57-qism). Rasm yo'q —
// DESIGN.md «Formalar»: uzun forma o'ngdan (V2Dialog `right`, telefonda pastdan),
// «Yangi o'quvchi» paneli qolipida. Maydonlar, majburiylik va saqlanadigan qiymat
// ESKI oyna bilan AYNAN bir xil (components/orders/AddOrderModal.tsx → NewOrderValues,
// POST/PUT /api/orders): O'quvchi*, Referal bergan o'quvchi, Kurs*, Dars kunlari*
// («Du,Ch,Ju»), boshlanish vaqti, O'qituvchi, Yig'ilayotgan guruh, birinchi darsga
// kelish sanasi va vaqti (vaqt sanasiz saqlanmaydi), Izoh.
//
// Farqi: kunlar — chiplar (+ «Toq kunlar» / «Juft kunlar»), xato — maydon ostida,
// «O'quvchi qo'shish» — ro'yxat ostidagi qator (yangi versiyadagi «Yangi o'quvchi» paneli).

export interface LeadFormV2Props {
  /** Tahrirlash — hamma maydon lid qiymatlari bilan. */
  initialOrder?: Order;
  /** Shu o'quvchiga yangi lid (to'liq kartadan) — o'quvchi qat'iy, almashtirilmaydi. */
  initialStudentName?: string;
  initialStudentPhone?: string;
  onClose: () => void;
  onSave: (values: NewOrderValues) => void | Promise<void>;
}

type ErrKey = "student" | "course" | "days" | "firstDate";

function parseFirstLesson(firstLesson: string): { date: string; time: string } {
  if (!firstLesson) return { date: "", time: "" };
  const [datePart, timePart] = firstLesson.split("|").map((s) => s.trim());
  const m = datePart.match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  return { date: m ? `${m[3]}-${m[2]}-${m[1]}` : "", time: normalizeTime(timePart) };
}

const fullName = (p: { firstName: string; lastName: string }) => `${p.firstName} ${p.lastName}`.trim();

export default function LeadFormV2({ initialOrder, initialStudentName, initialStudentPhone, onClose, onSave }: LeadFormV2Props) {
  const { t } = useT();
  const { pupils, loading: pupilsLoading, phoneOf, insertPupil } = usePupils();
  // Faqat FAOL kurslar; tahrirdagi lidning kursi nofaol bo'lsa ham ro'yxatda qoladi (eskisidagidek).
  const { activeNames: courseNames, loading: coursesLoading } = useOfflineCourseList();
  const { groups, loading: groupsLoading } = useGroups();
  const { names: teacherNames, loading: teachersLoading } = useTeachers();

  const initial = useMemo(() => {
    const fl = parseFirstLesson(initialOrder?.firstLesson ?? "");
    return {
      studentName: initialOrder?.name ?? initialStudentName ?? "",
      referral: initialOrder?.referral ?? "",
      course: initialOrder?.course ?? "",
      days: formatLessonDays(parseLessonDays(initialOrder?.lessonDay)),
      start: normalizeTime(initialOrder?.lessonStartTime),
      teacher: initialOrder?.teacher ?? "",
      group: initialOrder?.group ?? "",
      firstDate: fl.date,
      firstTime: fl.time,
      note: initialOrder?.note ?? "",
    };
  }, [initialOrder, initialStudentName]);

  const [studentName, setStudentName] = useState(initial.studentName);
  const [referral, setReferral] = useState(initial.referral);
  const [course, setCourse] = useState(initial.course);
  const [days, setDays] = useState(initial.days);
  const [start, setStart] = useState(initial.start);
  const [teacher, setTeacher] = useState(initial.teacher);
  const [group, setGroup] = useState(initial.group);
  const [firstDate, setFirstDate] = useState(initial.firstDate);
  const [firstTime, setFirstTime] = useState(initial.firstTime);
  const [note, setNote] = useState(initial.note);
  const [err, setErr] = useState<ErrKey | null>(null);
  const [saving, setSaving] = useState(false);
  const [addStudent, setAddStudent] = useState(false);

  const studentLocked = Boolean(initialStudentName);
  const isEdit = Boolean(initialOrder);
  const dirty =
    studentName !== initial.studentName ||
    referral !== initial.referral ||
    course !== initial.course ||
    days !== initial.days ||
    start !== initial.start ||
    teacher !== initial.teacher ||
    group !== initial.group ||
    firstDate !== initial.firstDate ||
    firstTime !== initial.firstTime ||
    note !== initial.note;

  /* ---- Ro'yxatlar ---- */
  const studentOptions = useMemo<PickerOption[]>(() => {
    const seen = new Set<string>();
    const out: PickerOption[] = [];
    // Tahrirdagi yoki kartadan kelgan ism o'quvchilar ro'yxatida bo'lmasligi mumkin — baribir ko'rinsin.
    const preset = initialOrder?.name ?? initialStudentName;
    for (const name of [...(preset ? [preset] : []), ...pupils.map(fullName)]) {
      if (!name || seen.has(name)) continue;
      seen.add(name);
      const phone = phoneOf(name) || (preset === name ? (initialOrder?.phone ?? initialStudentPhone ?? "") : "");
      out.push({ value: name, label: name, sublabel: phone || undefined, keywords: phone.replace(/\D/g, "") });
    }
    return out;
  }, [pupils, phoneOf, initialOrder, initialStudentName, initialStudentPhone]);

  // Tahrirdagi referal o'quvchi ro'yxatda (hali yoki endi) bo'lmasa ham — tanlov jimgina bo'shab qolmasin.
  const referralOptions = useMemo<PickerOption[]>(
    () => (referral && !studentOptions.some((o) => o.value === referral) ? [{ value: referral, label: referral }, ...studentOptions] : studentOptions),
    [studentOptions, referral],
  );

  const courseOptions = useMemo<PickerOption[]>(() => {
    const list = initial.course && !courseNames.includes(initial.course) ? [initial.course, ...courseNames] : courseNames;
    return list.map((c) => ({ value: c, label: t(c) }));
  }, [courseNames, initial.course, t]);

  // Tahrirdagi o'qituvchi ro'yxatda bo'lmasa ham (arxivlangan) — tanlov jimgina bo'shab qolmasin.
  const teacherOptions = useMemo<PickerOption[]>(() => {
    const list = teacher && !teacherNames.includes(teacher) ? [teacher, ...teacherNames] : teacherNames;
    return list.map((n) => ({ value: n, label: n }));
  }, [teacherNames, teacher]);

  const groupOptions = useMemo<PickerOption[]>(() => {
    const names = [...new Set(groups.map((g) => g.name).filter(Boolean))];
    if (group && !names.includes(group)) names.unshift(group);
    return names.map((n) => ({ value: n, label: n }));
  }, [groups, group]);

  const phoneFor = (name: string): string => {
    if (initialOrder && name === initialOrder.name) return initialOrder.phone;
    if (initialStudentName && name === initialStudentName) return initialStudentPhone ?? "";
    return pupils.find((p) => fullName(p) === name)?.phone ?? "";
  };

  /* ---- Kunlar ---- */
  const dayCodes = parseLessonDays(days);
  const toggleDay = (code: string) => {
    setDays(formatLessonDays(dayCodes.includes(code) ? dayCodes.filter((c) => c !== code) : [...dayCodes, code]));
    if (err === "days") setErr(null);
  };

  /* ---- Saqlash ---- */
  const ERR_TEXT: Record<ErrKey, string> = {
    student: t("O'quvchi majburiy"),
    course: t("Kurs majburiy"),
    days: t("Dars kunini tanlang majburiy"),
    firstDate: t("Birinchi darsga kelish sanasini tanlang"),
  };
  const shown = (k: ErrKey) => (err === k ? ERR_TEXT[k] : undefined);

  async function save() {
    if (saving) return;
    const bad: ErrKey | null = !studentName ? "student" : !course ? "course" : !days ? "days" : firstTime && !firstDate ? "firstDate" : null;
    if (bad) {
      setErr(bad);
      return;
    }
    setSaving(true);
    try {
      await onSave({
        studentName,
        phone: phoneFor(studentName),
        referral,
        referralPupilId: pupilIdByName(pupils, referral),
        course,
        lessonDay: days,
        lessonStartTime: start,
        teacher,
        group,
        firstLessonDate: firstDate,
        firstLessonTime: firstTime,
        note,
      });
    } finally {
      setSaving(false);
    }
  }

  const lockedPhone = initialStudentPhone || "";

  return (
    <>
      <V2Dialog
        variant="right"
        title={isEdit ? t("Lidni tahrirlash") : t("Yangi lid")}
        subtitle={isEdit ? initialOrder?.name : studentLocked ? t("{name} uchun yangi lid", { name: initialStudentName ?? "" }) : t("Kurs va dars kunlari — majburiy")}
        onClose={onClose}
        dirty={dirty}
        saving={saving}
        onSubmit={() => void save()}
        footer={(api) => (
          <>
            <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
              {t("Bekor qilish")}
            </button>
            <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
              {saving ? <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden /> : <Check className="size-4" strokeWidth={2.25} aria-hidden />}
              {saving ? t("Saqlanmoqda…") : isEdit ? t("Saqlash") : t("Lidni saqlash")}
            </button>
          </>
        )}
      >
        <div className="space-y-6">
          {/* O'quvchi */}
          <section>
            <SectionTitle>{t("O'quvchi")}</SectionTitle>
            <div className="grid gap-4">
              {studentLocked ? (
                <Field label={t("O'quvchi")}>
                  <div className={fieldCls("default", "flex items-center justify-between gap-3 bg-v2-surface-2! text-v2-text-2")}>
                    <span className="truncate">{studentName}</span>
                    {lockedPhone && <span className="shrink-0 tabular-nums text-v2-text-3">{lockedPhone}</span>}
                  </div>
                </Field>
              ) : (
                <Field label={t("O'quvchi")} error={shown("student")}>
                  <V2Picker
                    value={studentName}
                    onChange={(v) => {
                      setStudentName(v);
                      if (err === "student") setErr(null);
                    }}
                    options={studentOptions}
                    label={t("O'quvchi")}
                    placeholder={t("Ism yoki telefon bo'yicha qidiring")}
                    searchable
                    searchPlaceholder={t("Ism yoki telefon")}
                    emptyText={pupilsLoading ? t("Yuklanmoqda…") : t("Topilmadi — yangi o'quvchi qo'shing")}
                    state={shown("student") ? "error" : "default"}
                    footer={(close) => (
                      <button
                        type="button"
                        onClick={() => {
                          close();
                          setAddStudent(true);
                        }}
                        className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-v2-body font-medium text-v2-brand-text hover:bg-v2-hover"
                      >
                        <UserPlus className="size-4" strokeWidth={1.75} aria-hidden />
                        {t("Yangi o'quvchi qo'shish")}
                      </button>
                    )}
                  />
                </Field>
              )}
              <Field label={t("Referal bergan o'quvchi")} optional>
                <V2Picker
                  value={referral}
                  onChange={setReferral}
                  options={referralOptions}
                  label={t("Referal bergan o'quvchi")}
                  placeholder={t("Tanlanmagan")}
                  searchable
                  searchPlaceholder={t("Ism yoki telefon")}
                  emptyText={pupilsLoading ? t("Yuklanmoqda…") : undefined}
                  clearable
                />
              </Field>
            </div>
          </section>

          {/* Dars */}
          <section>
            <SectionTitle>{t("Dars")}</SectionTitle>
            <div className="grid gap-4">
              <Field label={t("Kurs")} error={shown("course")}>
                <V2Picker
                  value={course}
                  onChange={(v) => {
                    setCourse(v);
                    if (err === "course") setErr(null);
                  }}
                  options={courseOptions}
                  label={t("Kurs")}
                  placeholder={t("Kursni tanlang")}
                  searchPlaceholder={t("Kursni qidirish")}
                  loading={coursesLoading}
                  state={shown("course") ? "error" : "default"}
                />
              </Field>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <FieldLabel>{t("Dars kunlari")}</FieldLabel>
                  <div className="flex gap-3 text-v2-small">
                    {LESSON_DAY_PRESETS.map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => {
                          setDays(formatLessonDays(p.codes));
                          if (err === "days") setErr(null);
                        }}
                        className="rounded-v2-sm font-medium text-v2-brand-text hover:underline focus-visible:shadow-v2-focus focus-visible:outline-none"
                      >
                        {t(p.label)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={t("Dars kunlari")}>
                  {LESSON_DAYS.map((d) => (
                    <Chip key={d.code} on={dayCodes.includes(d.code)} onClick={() => toggleDay(d.code)} title={t(d.label)}>
                      {t(d.code)}
                    </Chip>
                  ))}
                </div>
                {shown("days") && <p className="mt-1.5 text-v2-small text-v2-danger">{shown("days")}</p>}
              </div>

              <div className="grid gap-4 min-[30rem]:grid-cols-2">
                <Field label={t("Boshlanish vaqti")} optional>
                  <V2TimeField value={start} onChange={setStart} ariaLabel={t("Boshlanish vaqti")} />
                </Field>
                <Field label={t("O'qituvchi")} optional>
                  <V2Picker
                    value={teacher}
                    onChange={setTeacher}
                    options={teacherOptions}
                    label={t("O'qituvchi")}
                    placeholder={t("Tanlanmagan")}
                    searchPlaceholder={t("Ustozni qidirish")}
                    emptyText={t("Bu filialga o'qituvchi biriktirilmagan — Boshqaruv > Xodimlar bo'limidan biriktiring")}
                    loading={teachersLoading}
                    clearable
                  />
                </Field>
              </div>

              <Field label={t("Yig'ilayotgan guruh")} optional>
                <V2Picker
                  value={group}
                  onChange={setGroup}
                  options={groupOptions}
                  label={t("Yig'ilayotgan guruh")}
                  placeholder={t("Tanlanmagan")}
                  searchPlaceholder={t("Guruhni qidirish")}
                  emptyText={t("Bu filialda guruh yo'q — avval Guruh bo'limidan qo'shing")}
                  loading={groupsLoading}
                  clearable
                />
              </Field>
            </div>
          </section>

          {/* Birinchi dars */}
          <section>
            <SectionTitle>{t("Birinchi dars")}</SectionTitle>
            <div className="grid gap-4 min-[30rem]:grid-cols-2">
              <Field
                label={t("Kelish sanasi")}
                optional={!firstTime}
                error={shown("firstDate")}
                hint={
                  firstDate ? (
                    <button
                      type="button"
                      onClick={() => {
                        setFirstDate("");
                        setFirstTime("");
                      }}
                      className="font-medium text-v2-brand-text hover:underline"
                    >
                      {t("Tozalash")}
                    </button>
                  ) : undefined
                }
              >
                <V2DateField
                  value={firstDate ? dateOfIso(firstDate) : null}
                  onChange={(d) => {
                    setFirstDate(isoOfDate(d));
                    if (err === "firstDate") setErr(null);
                  }}
                  state={shown("firstDate") ? "error" : "default"}
                />
              </Field>
              <Field label={t("Kelish vaqti")} optional>
                <V2TimeField value={firstTime} onChange={setFirstTime} ariaLabel={t("Kelish vaqti")} />
              </Field>
            </div>
          </section>

          <Field label={t("Izoh")} optional>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={1000} className={fieldCls("default", "h-auto! min-h-20 resize-y py-2")} />
          </Field>
        </div>
      </V2Dialog>

      {addStudent && (
        <NewStudentDrawerV2
          onClose={() => setAddStudent(false)}
          onSaved={(pupil) => {
            insertPupil(pupil);
            setStudentName(fullName(pupil));
            if (err === "student") setErr(null);
            setAddStudent(false);
          }}
        />
      )}
    </>
  );
}
