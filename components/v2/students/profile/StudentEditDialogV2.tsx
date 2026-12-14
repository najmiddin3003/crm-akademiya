"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Loader2, Plus, Trash2, X } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import { phoneDigits } from "@/components/auth/PhoneField";
import { primaryBtn, secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2DateField from "@/components/v2/form/V2DateField";
import V2Select from "@/components/v2/ui/V2Select";
import BirthDateField, { birthText, parseBirth } from "@/components/v2/form/BirthDateField";
import {
  Chip,
  Field,
  FieldError,
  FieldLabel,
  MoneyField,
  PhoneField,
  SectionTitle,
  Segmented,
  TextInput,
  fieldCls,
  formatLocalPhone,
} from "@/components/v2/form/fields";
import { useEduCategoryNames } from "@/hooks/useEduCategories";
import { useModerators } from "@/hooks/useModerators";
import { invalidateStudents } from "@/hooks/useStudents";
import type { PupilProfilePayload } from "@/lib/pupilProfile";
import { ADDRESS_TYPES } from "@/lib/pupilsData";
import { toIso } from "./profileBits";
import type { EditFocus } from "./profileTypes";

// YANGI VERSIYA — O'QUVCHI MA'LUMOTLARINI TAHRIRLASH (rasmi yo'q; «Yangi o'quvchi»
// paneli qolipida, SAVOLLAR 150). O'quvchi sahifasidagi «Tahrirlash», «Tug'ilgan sana ·
// Qo'shish» va «+ Ota-ona qo'shish» shu oynani ochadi (oxirgi ikkisi — o'sha maydonga fokus bilan).
//
// Bo'limlar:
//   • Shaxsiy ma'lumotlar — ism, familiya, telefonlar, tug'ilgan sana, elektron pochta, kategoriya;
//   • O'qish — sinf, dars vaqti, o'qish tili, o'qish joyi, maqsadidagi universitet, to'lov sanasi;
//   • Ota-ona — ismi, telefoni, ish joyi;
//   • Manzil — mahalla, uy manzili, mo'ljal, yashash turi («O'quvchilar manzillari» sahifasidagi
//     oyna bilan bir xil maydonlar) va eski «Manzil» tabining ro'yxati (o'quvchi kabinetida ko'rinadi);
//   • CRM — moderator, qarzdorlik limiti, marketing so'rovnomasi, teglar, izoh.
// 95–96-qismlar (13.12.2026): ilgari bu maydonlar eski profilning «Tahrirlash», «Moderatorni
// tahrirlash», «Qarzdorlik limiti» va «Manzil» tablarida edi — endi hammasi shu yerda.
//
// Yozish — eski profil formasi bilan BITTA so'rov (PATCH /api/pupils/:id), lekin faqat
// O'ZGARGAN maydonlar yuboriladi: tegilmagan telefon bazadagi shaklida qoladi.

type Pupil = PupilProfilePayload["pupil"];
type Key = "firstName" | "phone" | "extraPhone" | "birth" | "email" | "fatherPhone" | "motherPhone";
type Address = Pupil["addresses"][number];

/** Eski profildagi ro'yxatlar (StudentEditPage.tsx) — sozlamada alohida ro'yxat yo'q. */
const LESSON_TIMES = ["Ertalabki", "Kunduzgi", "Kechki", "Dam olish kunlari"];
const LANGUAGES = ["O'zbek", "Rus", "Ingliz"];

/** Matn sifatida taqqoslanib, o'zgargani yuboriladigan maydonlar. */
const TEXT_KEYS = [
  "email",
  "lessonTime",
  "language",
  "studyPlace",
  "targetUniversity",
  "fatherWork",
  "motherWork",
  "mahalla",
  "address",
  "addressLandmark",
  "housing",
  "moderator",
  "survey",
  "tags",
  "note",
] as const;

/** Joriy qiymat ro'yxatda bo'lmasa ham variant bo'lib turadi — saqlanganda jimgina o'chmasin. */
function withCurrent(list: string[], current: string): { value: string; label: string }[] {
  const all = current && !list.includes(current) ? [...list, current] : list;
  return all.map((v) => ({ value: v, label: v }));
}
const isoOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
function dateOf(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

export default function StudentEditDialogV2({
  pupil,
  focus,
  onClose,
  onSaved,
}: {
  pupil: Pupil;
  focus?: EditFocus;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose, "drawer");
  const rootRef = useRef<HTMLDivElement>(null);
  const { names: moderatorNames } = useModerators();

  const init = {
    firstName: pupil.firstName,
    lastName: pupil.lastName,
    phone: phoneDigits(pupil.phone),
    extraPhone: phoneDigits(pupil.extraPhone),
    birth: birthText(toIso(pupil.birthDate)),
    category: pupil.category,
    email: pupil.email,
    grade: pupil.grade ? String(pupil.grade) : "",
    lessonTime: pupil.lessonTime,
    language: pupil.language,
    studyPlace: pupil.studyPlace,
    targetUniversity: pupil.targetUniversity,
    paymentDate: pupil.paymentDate,
    fatherName: pupil.fatherName,
    fatherPhone: phoneDigits(pupil.fatherPhone),
    fatherWork: pupil.fatherWork,
    motherName: pupil.motherName,
    motherPhone: phoneDigits(pupil.motherPhone),
    motherWork: pupil.motherWork,
    mahalla: pupil.mahalla,
    address: pupil.address,
    addressLandmark: pupil.addressLandmark,
    housing: pupil.housing,
    moderator: pupil.moderator,
    debtLimit: pupil.debtLimit > 0 ? String(pupil.debtLimit) : "",
    survey: pupil.survey,
    tags: pupil.tags,
    note: pupil.note,
  };
  const [f, setF] = useState(init);
  const set = <K extends keyof typeof init>(k: K, v: (typeof init)[K]) => setF((cur) => ({ ...cur, [k]: v }));
  const [addresses, setAddresses] = useState<Address[]>(pupil.addresses);
  const [newAddr, setNewAddr] = useState({ name: "", type: "" });
  const [newAddrErr, setNewAddrErr] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const touch = (k: Key) => setTouched((cur) => (cur[k] ? cur : { ...cur, [k]: true }));
  const { names: categoryNames, loading: categoriesLoading } = useEduCategoryNames(f.category);

  // «Qo'shish» havolalaridan va eski tab havolalaridan ochilganda — o'sha maydonga.
  useEffect(() => {
    if (!focus) return;
    const sel = {
      birth: '[data-field="birth"] input',
      parents: '[data-field="fatherName"] input',
      crm: '[data-field="moderator"] button',
      address: '[data-field="mahalla"] input',
    }[focus];
    const id = requestAnimationFrame(() => {
      const el = rootRef.current?.querySelector<HTMLElement>(sel);
      el?.scrollIntoView({ block: "center" });
      el?.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [focus]);

  const birth = parseBirth(f.birth);
  const phoneErr = (v: string, required: boolean) =>
    v.length === 0 ? (required ? t("Telefon raqamini kiriting") : "") : v.length < 9 ? t("Raqam to'liq emas — 9 ta raqam kerak") : "";
  const errors: Record<Key, string> = {
    firstName: !f.firstName.trim() ? t("Ismni kiriting") : "",
    // Bazada telefoni bor o'quvchida raqamni o'chirib bo'lmaydi; yo'g'ida — ixtiyoriy.
    phone: phoneErr(f.phone, init.phone.length > 0),
    extraPhone: phoneErr(f.extraPhone, false),
    birth: birth.state === "partial" || birth.state === "invalid" ? t("Sana noto'g'ri — kk.oo.yyyy") : "",
    email: f.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim()) ? t("Elektron pochta noto'g'ri") : "",
    fatherPhone: phoneErr(f.fatherPhone, false),
    motherPhone: phoneErr(f.motherPhone, false),
  };
  const shown = (k: Key) => ((submitted || touched[k]) && errors[k] ? errors[k] : "");
  const ORDER: Key[] = ["firstName", "phone", "extraPhone", "birth", "email", "fatherPhone", "motherPhone"];

  // Faqat o'zgargan maydonlar.
  const diff: Record<string, unknown> = {};
  if (f.firstName.trim() !== init.firstName.trim()) diff.firstName = f.firstName.trim();
  if (f.lastName.trim() !== init.lastName.trim()) diff.lastName = f.lastName.trim();
  if (f.phone !== init.phone) diff.phone = formatLocalPhone(f.phone);
  if (f.extraPhone !== init.extraPhone) diff.extraPhone = formatLocalPhone(f.extraPhone);
  if (f.birth !== init.birth) diff.birthDate = birth.iso;
  if (f.category !== init.category) diff.category = f.category;
  if (f.fatherName.trim() !== init.fatherName.trim()) diff.fatherName = f.fatherName.trim();
  if (f.fatherPhone !== init.fatherPhone) diff.fatherPhone = formatLocalPhone(f.fatherPhone);
  if (f.motherName.trim() !== init.motherName.trim()) diff.motherName = f.motherName.trim();
  if (f.motherPhone !== init.motherPhone) diff.motherPhone = formatLocalPhone(f.motherPhone);
  for (const k of TEXT_KEYS) if (f[k].trim() !== init[k].trim()) diff[k] = f[k].trim();
  // Sinf: bo'sh — server null qiladi (katta toifa).
  if (f.grade !== init.grade) diff.grade = f.grade;
  if (f.paymentDate !== init.paymentDate) diff.paymentDate = f.paymentDate;
  // Limit: bo'sh — 0 (eski «Qarzdorlik limiti» tabi bilan bir xil).
  if (f.debtLimit !== init.debtLimit) diff.debtLimit = f.debtLimit === "" ? 0 : Number(f.debtLimit);
  if (JSON.stringify(addresses) !== JSON.stringify(pupil.addresses)) diff.addresses = addresses;
  const dirty = Object.keys(diff).length > 0;

  function addAddress() {
    const name = newAddr.name.trim();
    if (!name) {
      setNewAddrErr(t("Manzil nomini kiriting"));
      return;
    }
    const nextId = addresses.reduce((mx, a) => Math.max(mx, a.id), 0) + 1;
    setAddresses((cur) => [...cur, { id: nextId, name, type: newAddr.type }]);
    setNewAddr({ name: "", type: "" });
    setNewAddrErr("");
  }

  async function save() {
    if (saving) return;
    const first = ORDER.find((k) => errors[k]);
    if (first) {
      setSubmitted(true);
      rootRef.current?.querySelector<HTMLElement>(`[data-field="${first}"] input`)?.focus();
      return;
    }
    if (!dirty) {
      modal.close();
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/pupils/${pupil.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(diff),
      });
      const data = await res.json().catch(() => null);
      if (!data?.ok) {
        showError(t(data?.error || "Saqlashda xatolik yuz berdi"));
        setSaving(false);
        return;
      }
      invalidateStudents();
      const removed = Number(data.removedWishes) || 0;
      showSuccess(
        removed
          ? `${t("O'quvchi ma'lumotlari saqlandi")} · ${t("toifa o'zgargani uchun {n} ta istak olib tashlandi", { n: removed })}`
          : t("O'quvchi ma'lumotlari saqlandi"),
      );
      onSaved();
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  const name = `${pupil.firstName} ${pupil.lastName}`.trim();
  const payDate = dateOf(f.paymentDate);
  const gradeOptions = Array.from({ length: 11 }, (_, i) => ({ value: String(i + 1), label: t("{n}-sinf", { n: i + 1 }) }));
  return (
    <V2Dialog
      variant="right"
      controller={modal}
      title={t("Ma'lumotlarni tahrirlash")}
      subtitle={name || undefined}
      onClose={onClose}
      dirty={dirty}
      saving={saving}
      onSubmit={save}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={save} disabled={saving} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
            {saving ? <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden /> : <Check className="size-4" strokeWidth={2.25} aria-hidden />}
            {saving ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div ref={rootRef} className="space-y-6">
        <section>
          <SectionTitle>{t("Shaxsiy ma'lumotlar")}</SectionTitle>
          <div className="grid gap-4 min-[30rem]:grid-cols-2">
            <div data-field="firstName">
              <Field label={t("Ism")} error={shown("firstName")}>
                <TextInput value={f.firstName} onChange={(e) => set("firstName", e.target.value)} onBlur={() => touch("firstName")} maxLength={60} autoComplete="off" state={shown("firstName") ? "error" : "default"} />
              </Field>
            </div>
            <Field label={t("Familiya")}>
              <TextInput value={f.lastName} onChange={(e) => set("lastName", e.target.value)} maxLength={60} autoComplete="off" />
            </Field>
            <div data-field="phone">
              <Field label={t("Telefon")} error={shown("phone")}>
                <PhoneField value={f.phone} onChange={(v) => set("phone", v)} onBlur={() => touch("phone")} state={shown("phone") ? "error" : "default"} />
              </Field>
            </div>
            <div data-field="extraPhone">
              <Field label={t("Qo'shimcha telefon")} optional error={shown("extraPhone")}>
                <PhoneField value={f.extraPhone} onChange={(v) => set("extraPhone", v)} onBlur={() => touch("extraPhone")} state={shown("extraPhone") ? "error" : "default"} />
              </Field>
            </div>
            <div data-field="birth">
              <Field label={t("Tug'ilgan sana")} optional error={shown("birth")}>
                <BirthDateField value={f.birth} onChange={(v) => set("birth", v)} onBlur={() => touch("birth")} state={shown("birth") ? "error" : "default"} />
              </Field>
            </div>
            <div data-field="email">
              <Field label={t("Elektron pochta")} optional error={shown("email")}>
                <TextInput
                  type="email"
                  value={f.email}
                  onChange={(e) => set("email", e.target.value)}
                  onBlur={() => touch("email")}
                  placeholder="example@gmail.com"
                  maxLength={120}
                  autoComplete="off"
                  state={shown("email") ? "error" : "default"}
                />
              </Field>
            </div>
          </div>
          <div className="mt-4">
            <FieldLabel>{t("Kategoriya")}</FieldLabel>
            {categoriesLoading ? (
              <div className="flex gap-2" aria-hidden>
                <span className="h-8 w-20 rounded-v2-full bg-v2-skeleton" />
                <span className="h-8 w-16 rounded-v2-full bg-v2-skeleton" />
                <span className="h-8 w-24 rounded-v2-full bg-v2-skeleton" />
              </div>
            ) : categoryNames.length === 0 ? (
              <p className="text-v2-small text-v2-text-3">{t("Kategoriya qo'shilmagan — O'quv bo'limi → Kategoriya")}</p>
            ) : (
              <div className="flex flex-wrap gap-2" role="group" aria-label={t("Kategoriya")}>
                {categoryNames.map((c) => (
                  <Chip key={c} on={f.category === c} onClick={() => set("category", f.category === c ? "" : c)}>
                    {t(c)}
                  </Chip>
                ))}
              </div>
            )}
          </div>
        </section>

        <div className="border-t border-v2-border" aria-hidden />

        <section>
          <SectionTitle>{t("O'qish")}</SectionTitle>
          <div className="grid gap-4 min-[30rem]:grid-cols-2">
            <Field label={t("Sinfi")} optional hint={t("Gamifikatsiyada toifa shundan aniqlanadi")} htmlFor="edit-grade">
              <V2Select id="edit-grade" label={t("Sinfi")} value={f.grade} onChange={(v) => set("grade", v)} options={gradeOptions} placeholder={t("Ko'rsatilmagan")} searchable={false} />
            </Field>
            <Field label={t("Dars vaqti")} optional htmlFor="edit-lesson-time">
              <V2Select
                id="edit-lesson-time"
                label={t("Dars vaqti")}
                value={f.lessonTime}
                onChange={(v) => set("lessonTime", v)}
                options={withCurrent(LESSON_TIMES, init.lessonTime)}
                placeholder={t("Ko'rsatilmagan")}
                searchable={false}
              />
            </Field>
            <Field label={t("O'qish tili")} optional htmlFor="edit-language">
              <V2Select
                id="edit-language"
                label={t("O'qish tili")}
                value={f.language}
                onChange={(v) => set("language", v)}
                options={withCurrent(LANGUAGES, init.language)}
                placeholder={t("Ko'rsatilmagan")}
                searchable={false}
              />
            </Field>
            <Field label={t("O'quvchining pul to'lash sanasi")} optional>
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <V2DateField value={payDate} onChange={(d) => set("paymentDate", isoOf(d))} />
                </div>
                {f.paymentDate && (
                  <button type="button" onClick={() => set("paymentDate", "")} className={secondaryIcon} aria-label={t("Sanani tozalash")} title={t("Sanani tozalash")}>
                    <X className="size-4" strokeWidth={1.75} aria-hidden />
                  </button>
                )}
              </div>
            </Field>
            <Field label={t("O'qish joyi")} optional>
              <TextInput value={f.studyPlace} onChange={(e) => set("studyPlace", e.target.value)} placeholder={t("Masalan: 21-maktab")} maxLength={120} autoComplete="off" />
            </Field>
            <Field label={t("Maqsadidagi universiteti")} optional>
              <TextInput value={f.targetUniversity} onChange={(e) => set("targetUniversity", e.target.value)} maxLength={120} autoComplete="off" />
            </Field>
          </div>
        </section>

        <div className="border-t border-v2-border" aria-hidden />

        <section>
          <SectionTitle>{t("Ota-ona")}</SectionTitle>
          <p className="-mt-1 mb-3 text-v2-small text-v2-text-2">{t("Qarzdorlik va davomat haqida kimga xabar berishni shu yerdan bilasiz.")}</p>
          <div className="grid gap-4 min-[30rem]:grid-cols-2">
            <div data-field="fatherName">
              <Field label={t("Otasining ismi")} optional>
                <TextInput value={f.fatherName} onChange={(e) => set("fatherName", e.target.value)} maxLength={80} autoComplete="off" />
              </Field>
            </div>
            <div data-field="fatherPhone">
              <Field label={t("Otasining telefoni")} optional error={shown("fatherPhone")}>
                <PhoneField value={f.fatherPhone} onChange={(v) => set("fatherPhone", v)} onBlur={() => touch("fatherPhone")} state={shown("fatherPhone") ? "error" : "default"} />
              </Field>
            </div>
            <Field label={t("Otasining ish joyi")} optional className="min-[30rem]:col-span-2">
              <TextInput value={f.fatherWork} onChange={(e) => set("fatherWork", e.target.value)} maxLength={120} autoComplete="off" />
            </Field>
            <Field label={t("Onasining ismi")} optional>
              <TextInput value={f.motherName} onChange={(e) => set("motherName", e.target.value)} maxLength={80} autoComplete="off" />
            </Field>
            <div data-field="motherPhone">
              <Field label={t("Onasining telefoni")} optional error={shown("motherPhone")}>
                <PhoneField value={f.motherPhone} onChange={(v) => set("motherPhone", v)} onBlur={() => touch("motherPhone")} state={shown("motherPhone") ? "error" : "default"} />
              </Field>
            </div>
            <Field label={t("Onasining ish joyi")} optional className="min-[30rem]:col-span-2">
              <TextInput value={f.motherWork} onChange={(e) => set("motherWork", e.target.value)} maxLength={120} autoComplete="off" />
            </Field>
          </div>
        </section>

        <div className="border-t border-v2-border" aria-hidden />

        <section>
          <SectionTitle>{t("Manzil")}</SectionTitle>
          <div className="grid gap-4 min-[30rem]:grid-cols-2">
            <div data-field="mahalla">
              <Field label={t("Mahalla")} optional>
                <TextInput value={f.mahalla} onChange={(e) => set("mahalla", e.target.value)} placeholder={t("Masalan: Navbahor")} maxLength={80} autoComplete="off" />
              </Field>
            </div>
            <Field label={t("Uy manzili")} optional>
              <TextInput value={f.address} onChange={(e) => set("address", e.target.value)} placeholder={t("Ko'cha, uy")} maxLength={160} autoComplete="off" />
            </Field>
            <Field label={t("Mo'ljal")} optional>
              <TextInput value={f.addressLandmark} onChange={(e) => set("addressLandmark", e.target.value)} maxLength={120} autoComplete="off" />
            </Field>
            <Field label={t("Yashash turi")} optional>
              <Segmented
                label={t("Yashash turi")}
                value={f.housing}
                onChange={(v) => set("housing", v)}
                options={[
                  { value: "", label: t("Ko'rsatilmagan") },
                  { value: "Doimiy", label: t("Doimiy") },
                  { value: "Ijara", label: t("Ijara") },
                ]}
              />
            </Field>
          </div>

          <div className="mt-4">
            <FieldLabel optional>{t("Boshqa manzillar")}</FieldLabel>
            <p className="-mt-0.5 mb-2 text-v2-caption text-v2-text-3">{t("Ish, maktab va boshqa manzillar — o'quvchi kabinetida ham ko'rinadi.")}</p>
            {addresses.length > 0 && (
              <ul className="mb-2 divide-y divide-v2-border rounded-v2-md border border-v2-border">
                {addresses.map((a) => (
                  <li key={a.id} className="flex items-center gap-2 px-3 py-2">
                    <div className="min-w-0 flex-1">
                      <div className="break-words text-v2-body text-v2-text">{a.name}</div>
                      {a.type && <div className="text-v2-caption text-v2-text-3">{t(a.type)}</div>}
                    </div>
                    <button
                      type="button"
                      onClick={() => setAddresses((cur) => cur.filter((x) => x.id !== a.id))}
                      className={`${secondaryIcon} hover:text-v2-danger`}
                      aria-label={t("«{name}» manzilini o'chirish", { name: a.name })}
                      title={t("O'chirish")}
                    >
                      <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap items-start gap-2">
              <div className="min-w-0 flex-[2_1_12rem]">
                <TextInput
                  value={newAddr.name}
                  onChange={(e) => {
                    setNewAddr((cur) => ({ ...cur, name: e.target.value }));
                    if (newAddrErr) setNewAddrErr("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter") return;
                    e.preventDefault();
                    addAddress();
                  }}
                  placeholder={t("Masalan: Chilonzor 12-uy")}
                  aria-label={t("Manzil nomi")}
                  maxLength={160}
                  autoComplete="off"
                  state={newAddrErr ? "error" : "default"}
                />
                {newAddrErr && <FieldError>{newAddrErr}</FieldError>}
              </div>
              <div className="min-w-0 flex-[1_1_8rem]">
                <V2Select
                  label={t("Manzil turi")}
                  value={newAddr.type}
                  onChange={(v) => setNewAddr((cur) => ({ ...cur, type: v }))}
                  options={ADDRESS_TYPES.map((x) => ({ value: x, label: x }))}
                  placeholder={t("Turi")}
                  searchable={false}
                />
              </div>
              <button type="button" onClick={addAddress} className={secondaryBtn}>
                <Plus className="size-4" strokeWidth={1.75} aria-hidden />
                {t("Qo'shish")}
              </button>
            </div>
          </div>
        </section>

        <div className="border-t border-v2-border" aria-hidden />

        <section>
          <SectionTitle>{t("CRM")}</SectionTitle>
          <div className="grid gap-4 min-[30rem]:grid-cols-2">
            <div data-field="moderator">
              <Field label={t("Moderator")} optional htmlFor="edit-moderator">
                <V2Select
                  id="edit-moderator"
                  label={t("Moderator")}
                  value={f.moderator}
                  onChange={(v) => set("moderator", v)}
                  options={withCurrent(moderatorNames, init.moderator)}
                  placeholder={t("Tanlanmagan")}
                />
              </Field>
            </div>
            <Field label={t("Qarzdorlik limiti")} optional hint={t("Qarz shu summadan oshsa, «Qarzdorlar» hisobotida va o'quvchi sahifasida ajratib ko'rsatiladi. To'lov va davomatga ta'sir qilmaydi.")}>
              <MoneyField value={f.debtLimit} onChange={(v) => set("debtLimit", v)} compact ariaLabel={t("Qarzdorlik limiti")} />
            </Field>
            <Field label={t("Marketing so'rovnomasi")} optional>
              <TextInput value={f.survey} onChange={(e) => set("survey", e.target.value)} maxLength={120} autoComplete="off" />
            </Field>
            <Field label={t("Teglar")} optional>
              <TextInput value={f.tags} onChange={(e) => set("tags", e.target.value)} maxLength={160} autoComplete="off" />
            </Field>
            <Field label={t("Izoh")} optional className="min-[30rem]:col-span-2">
              <textarea
                value={f.note}
                onChange={(e) => set("note", e.target.value)}
                rows={3}
                maxLength={1000}
                aria-label={t("Izoh")}
                className={fieldCls("default", "h-auto! min-h-20 resize-y py-2")}
              />
            </Field>
          </div>
          {submitted && Object.values(errors).some(Boolean) && <FieldError>{t("Xato maydonlarni to'g'rilang")}</FieldError>}
        </section>
      </div>
    </V2Dialog>
  );
}
