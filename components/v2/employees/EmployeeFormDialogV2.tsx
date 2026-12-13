"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CalendarClock, Loader2, Plus, Trash2, Upload, X } from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import { phoneDigits } from "@/components/auth/PhoneField";
import { useBranches } from "@/hooks/useBranches";
import { selectPlaceholder } from "@/lib/selectPlaceholder";
import { uzDateIso, isFutureIsoDay } from "@/lib/uzTime";
import { parseWorkTime } from "@/lib/workTime";
import { branchBuildingLabel } from "@/lib/branchPools";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import type { CustomFieldDraft } from "@/components/employees/CustomFieldDrawer";
import {
  EMPLOYEE_CUSTOM_FIELDS_KEY,
  readCustomFieldDefs,
  type EmployeeCustomFieldDef,
  type HrEmployeeFull,
} from "@/components/employees/employeeExtras";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker, { type PickerOption } from "@/components/v2/form/V2Picker";
import V2TimeField from "@/components/v2/form/V2TimeField";
import V2Confirm from "@/components/v2/form/V2Confirm";
import BirthDateField, { birthText } from "@/components/v2/form/BirthDateField";
import { Field, FieldError, FieldHint, FieldLabel, MoneyField, PhoneField, SectionTitle, TextInput, fieldCls } from "@/components/v2/form/fields";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import V2Switch from "@/components/v2/ui/V2Switch";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import EmployeeCustomFieldDialogV2 from "./EmployeeCustomFieldDialogV2";

// YANGI VERSIYA — «Xodim qo'shish / tahrirlash» oynasi (12.12.2026, 74-qism). Eski
// components/employees/AddEmployeeModal.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi);
// proplar BIR XIL. Ochiladigan joylar: xodimlar ro'yxati va xodim profilidagi «Tahrirlash».
//
// Saqlangani: barcha maydonlar, ro'yxatlar manbalari, vazifaga qarab o'zgaruvchi qismlar,
// «hammasiga bir xil» ish haqi, maxsus maydonlar va so'rov tanasi (BAYTMA-BAYT o'sha:
// POST /api/hr-employees yoki PATCH /api/hr-employees/:id). Yangisi: o'ngdan oyna, 4 bo'lim,
// xatolar maydon ostida, o'zgarish bor bo'lsa yopishda so'raladi, filial qatori karta.

// ── Yordamchilar (eski fayldagi bilan bir xil qoidalar) ──────────────────────────

// Bitta filial qatorining holati. Galochka qo'yilmaguncha qolgan uchtasi yashirin.
interface BranchRow {
  checked: boolean;
  roleId: string;
  scheduleId: string;
  salary: string;
}
const EMPTY_ROW: BranchRow = { checked: false, roleId: "", scheduleId: "", salary: "" };

// Grading tizimidagi bitta lavozim. `halfRate` faqat MENEJER jadvalida bor.
interface DegreeOpt {
  name: string;
  halfRate?: string;
  fullRate?: string;
}
// «Bandlik darajasi» — menejer grading jadvalidagi ikki ustun (qiymat = yorliq).
const BANDLIK_OPTS = [
  { label: "Yarim stavka", key: "halfRate" as const },
  { label: "Bir stavka", key: "fullRate" as const },
];

// «O'quv markazidagi vazifasi»: o'rnatilgan kalit yoki Rollar'dagi qo'lda qo'shilgan rol — "role:<id>".
const ROLE_PREFIX = "role:";
const BUILT_IN_TURI = ["teacher", "moderator", "admin"];
function vazifaOf(emp?: { turi?: string; centerRoleId?: number | null } | null): string {
  if (!emp) return "";
  if (emp.centerRoleId !== null && emp.centerRoleId !== undefined) return `${ROLE_PREFIX}${emp.centerRoleId}`;
  return BUILT_IN_TURI.includes(String(emp.turi)) ? String(emp.turi) : "";
}
const GENDER_MAP: Record<string, string> = { Erkak: "male", Ayol: "female" };
const GENDER_LABEL: Record<string, string> = { male: "Erkak", female: "Ayol" };

// lib/invite.ts dagi isValidPhone/normalizePhone bilan bir xil qoida (u yerdagisi klientga mos emas).
function isValidPhoneClient(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  const normalized = digits.length === 9 ? "998" + digits : digits;
  return /^998\d{9}$/.test(normalized);
}

type DayState = "empty" | "partial" | "invalid" | "ok";

/** «kk.oo.yyyy» → ISO va holat (eski DateField qoidasi: oyda bunday kun bo'lsa bo'ldi, yil cheklovi yo'q). */
function parseDay(text: string): { iso: string; state: DayState } {
  const d = text.replace(/\D/g, "");
  if (!d) return { iso: "", state: "empty" };
  if (d.length < 8) return { iso: "", state: "partial" };
  const day = Number(d.slice(0, 2));
  const month = Number(d.slice(2, 4));
  const year = Number(d.slice(4, 8));
  if (month < 1 || month > 12 || day < 1) return { iso: "", state: "invalid" };
  const dt = new Date(year, month - 1, day);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) return { iso: "", state: "invalid" };
  return { iso: `${d.slice(4, 8)}-${d.slice(2, 4)}-${d.slice(0, 2)}`, state: "ok" };
}

/** Maxsus «Sana» maydoni: qiymat ISO, ko'rinish — niqobli matn (brauzerning native sanasi ishlatilmaydi). */
function IsoDateInput({ value, onChange, id }: { value: string; onChange: (iso: string) => void; id?: string }) {
  const [text, setText] = useState(() => birthText(value));
  return (
    <BirthDateField
      id={id}
      value={text}
      onChange={(next) => {
        setText(next);
        // Chala yozuv — bo'sh (native sana maydoni ham shunday qilardi).
        onChange(parseDay(next).iso);
      }}
    />
  );
}

/** «Darajasi» tanlagichi — o'qituvchida ham, moderatorda ham bir xil, farq faqat KELADIGAN RO'YXATda. */
function DegreePicker({
  loading,
  opts,
  value,
  onChange,
  empty = "Daraja qo'shilmagan",
}: {
  loading: boolean;
  opts: DegreeOpt[];
  value: string;
  onChange: (v: string) => void;
  empty?: string;
}) {
  const { t } = useT();
  const options: PickerOption[] = [
    ...(value && !opts.some((d) => d.name === value) ? [{ value, label: t("{value} — ro'yxatda yo'q (eski qiymat)", { value }) }] : []),
    ...opts.map((d) => ({ value: d.name, label: t(d.name) })),
  ];
  return (
    <V2Picker
      id="emp-f-daraja"
      value={value}
      onChange={onChange}
      options={options}
      label={t("Darajasi")}
      placeholder={t(selectPlaceholder(loading, opts.length, empty, "Darajani tanlang"))}
      loading={loading}
      clearable
    />
  );
}

function Section({ title, first, children }: { title: string; first?: boolean; children: ReactNode }) {
  return (
    <section className={first ? "" : "mt-5 border-t border-v2-border pt-4"}>
      <SectionTitle>{title}</SectionTitle>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

// Forma maydonlari — bitta obyekt (o'zgarish bor-yo'qligi `init` bilan solishtiriladi).
interface FormState {
  ism: string;
  familiya: string;
  phone: string;
  vazifa: string;
  jinsi: string;
  email: string;
  birthText: string;
  salaryStartText: string;
  salaryEndText: string;
  workStart: string;
  workEnd: string;
  comment: string;
  payroll: boolean;
  twoFactor: boolean;
  sameForAll: boolean;
  customValues: Record<string, string>;
  percent: string;
  daraja: string;
  bandlik: string;
  kurs: string;
  photoUrl: string;
  branchRows: Record<number, BranchRow>;
}

function initialOf(employee: HrEmployeeFull | undefined): FormState {
  const editing = Boolean(employee);
  const seed: Record<number, BranchRow> = {};
  // Tahrirlashda mavjud biriktiruvlar bilan to'ldiriladi — aks holda sozlangan ish haqi yo'qolardi.
  for (const a of employee?.branchAssignments ?? []) {
    seed[a.branchId] = {
      checked: true,
      roleId: a.roleId == null ? "" : String(a.roleId),
      scheduleId: a.scheduleId == null ? "" : String(a.scheduleId),
      salary: a.salary ? String(a.salary) : "",
    };
  }
  return {
    ism: employee?.name ?? "",
    familiya: "",
    // FAQAT 9 RAQAM saqlanadi ("941558855"); `phoneDigits` ikkala saqlangan shaklni ham taniydi.
    phone: employee ? phoneDigits(employee.phone) : "",
    vazifa: vazifaOf(employee),
    jinsi: employee ? GENDER_LABEL[employee.gender] ?? "" : "",
    email: employee?.email ?? "",
    birthText: birthText(employee?.birthDate ?? ""),
    // Yangi xodimda ishga kirgan sana — BUGUN (oy o'rtasida qo'shilganga to'liq oy yozilmasin, 29.09.2026).
    salaryStartText: birthText(editing ? employee?.salaryStartDate ?? "" : uzDateIso()),
    salaryEndText: birthText(employee?.salaryEndDate ?? ""),
    workStart: employee?.workStart ?? "",
    workEnd: employee?.workEnd ?? "",
    comment: employee?.comment ?? "",
    payroll: employee?.payroll ?? false,
    twoFactor: employee?.twoFactor ?? false,
    // Tahrirlashda FALSE: yoqiq bo'lsa bitta filial ish haqini o'zgartirish qolganini jimgina bosib tashlardi.
    sameForAll: !editing,
    customValues: employee?.customFields ?? {},
    percent: employee?.percent ?? "",
    daraja: employee?.degree ?? "",
    bandlik: employee?.employmentRate ?? "",
    kurs: employee?.kurs ?? "",
    photoUrl: employee?.photoUrl ?? "",
    branchRows: seed,
  };
}

/**
 * Oyna IKKI ish uchun: xodim QO'SHISH va TAHRIRLASH. Rejim `employee` propining bor-yo'qligi
 * bilan aniqlanadi (eski modal bilan bir xil birlashma tipi).
 */
type EmployeeFormProps =
  | { employee?: undefined; onClose: () => void; onCreated?: (emp: HrEmployeeFull) => void; onSaved?: never }
  | { employee: HrEmployeeFull; onClose: () => void; onSaved?: (emp: HrEmployeeFull) => void; onCreated?: never };

export default function EmployeeFormDialogV2({ employee, onClose, onCreated, onSaved }: EmployeeFormProps) {
  const { t } = useT();
  const modal = useModalClose(onClose, "drawer");
  const editing = Boolean(employee);
  const { showSuccess, showError } = useToast();
  // Filial qatorlari Boshqaruv → Filiallar bilan bir xil manbadan.
  const { branches, loading: branchesLoading } = useBranches();

  const [init] = useState<FormState>(() => initialOf(employee));
  const [form, setForm] = useState<FormState>(init);
  const set = (patch: Partial<FormState>) => setForm((p) => ({ ...p, ...patch }));
  const { ism, familiya, phone, vazifa, jinsi, percent, daraja, bandlik, kurs, sameForAll } = form;

  /**
   * Jinsi QO'LDA tanlanganmi. Avtomatik taxmin faqat shu bayroq `false` bo'lganda yozadi;
   * tahrirlashda darhol `true` — saqlangan jins taxminga almashmasin.
   */
  const [genderTouched, setGenderTouched] = useState(editing);
  const [guessingGender, setGuessingGender] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tried, setTried] = useState(false);
  const [showCustomField, setShowCustomField] = useState(false);
  const [removeDef, setRemoveDef] = useState<EmployeeCustomFieldDef | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  // Ishdan ketgan sana kelajakda bo'lsa — tasdiq (13.10.2026). `endStable` — oxirgi tasdiqlangan
  // (yoki bo'sh / bugungacha) matn: «Yo'q» bosilsa shunga qaytadi.
  const [endStable, setEndStable] = useState(init.salaryEndText);
  const [askEnd, setAskEnd] = useState<{ date: string } | null>(null);

  // ── Maxsus maydonlar ────────────────────────────────────────────────────
  // Ta'riflar sozlamalarda (barcha xodimlar uchun umumiy), qiymatlar shu xodim hujjatida.
  const [customDefs, setCustomDefs] = useState<EmployeeCustomFieldDef[]>([]);
  const [savingField, setSavingField] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`/api/settings?key=${encodeURIComponent(EMPLOYEE_CUSTOM_FIELDS_KEY)}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.ok) return;
        setCustomDefs(readCustomFieldDefs(d.values));
      })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  /** Ta'riflar ro'yxatini sozlamalarga yozadi (butun ro'yxat qayta yoziladi). */
  async function persistDefs(next: EmployeeCustomFieldDef[]): Promise<boolean> {
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: EMPLOYEE_CUSTOM_FIELDS_KEY, values: { fields: next } }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Maxsus maydon saqlanmadi"));
        return false;
      }
      setCustomDefs(next);
      return true;
    } catch {
      showError(t("Serverga ulanib bo'lmadi — maxsus maydon saqlanmadi"));
      return false;
    }
  }

  async function addCustomField(draft: CustomFieldDraft) {
    if (customDefs.some((f) => f.name.toLowerCase() === draft.name.toLowerCase())) {
      showError(t("\"{name}\" nomli maydon allaqachon bor", { name: draft.name }));
      return;
    }
    setSavingField(true);
    const nextId = customDefs.reduce((max, f) => Math.max(max, f.id), 0) + 1;
    const ok = await persistDefs([...customDefs, { id: nextId, ...draft }]);
    setSavingField(false);
    if (!ok) return;
    setShowCustomField(false);
    showSuccess(t("Maxsus maydon qo'shildi — {name}", { name: draft.name }));
  }

  async function removeCustomField(def: EmployeeCustomFieldDef) {
    const ok = await persistDefs(customDefs.filter((f) => f.id !== def.id));
    if (!ok) return;
    // Kiritilgan qiymat ham qoldirilmaydi — maydonning o'zi endi yo'q.
    setForm((p) => {
      const next = { ...p.customValues };
      delete next[def.name];
      return { ...p, customValues: next };
    });
    showSuccess(t("Maxsus maydon o'chirildi — {name}", { name: def.name }));
  }

  // Vazifaga qarab pastda qo'shimcha maydonlar ochiladi:
  //   O'qituvchi → Oladigan foizi (Moliya → Oylik foizlari), Darajasi (degrees-teacher), Kurslar
  //   Moderator  → Darajasi (degrees-manager), Bandlik darajasi (yarim/bir stavka)
  // Ikkala «Darajasi» bir xil ko'rinadi, lekin MANBASI boshqa.
  const isTeacher = vazifa === "teacher";
  const isModerator = vazifa === "moderator";
  const [percentOpts, setPercentOpts] = useState<{ name: string; percent: string }[]>([]);
  const [darajaOpts, setDarajaOpts] = useState<DegreeOpt[]>([]);
  const [kursOpts, setKursOpts] = useState<string[]>([]);
  // Bayroq «yuklanmoqda» emas, «QAYSI VAZIFA uchun yuklandi» — vazifa almashsa qaytadan yuklanadi.
  const [listsFor, setListsFor] = useState("");
  const roleListsLoading = (isTeacher || isModerator) && listsFor !== vazifa;
  // Yuklab bo'lingunicha ESKI ro'yxat ko'rsatilmaydi (o'qituvchi darajalari moderatorga tegishli emas).
  const degreeOpts = roleListsLoading ? [] : darajaOpts;

  // Ro'yxatlar faqat kerak bo'lganda yuklanadi — administrator tanlansa so'rov ketmaydi.
  useEffect(() => {
    if (!isTeacher && !isModerator) return;
    let cancelled = false;
    const get = (url: string) => fetch(url).then((r) => r.json()).catch(() => null);
    Promise.all([
      isTeacher ? get("/api/settings-lists?kind=monthly-percents") : null,
      get(`/api/settings-lists?kind=${isTeacher ? "degrees-teacher" : "degrees-manager"}`),
      isTeacher ? get("/api/offline-courses") : null,
    ]).then(([p, d, c]) => {
      if (cancelled) return;
      if (p?.ok) setPercentOpts((p.items as { name: string; percent: string }[]).map((i) => ({ name: i.name, percent: i.percent })));
      if (d?.ok) {
        setDarajaOpts((d.items as DegreeOpt[]).map((i) => ({ name: i.name, halfRate: i.halfRate, fullRate: i.fullRate })));
      }
      // Faqat FAOL kurslar; tahrirdagi xodimning joriy kursi nofaol bo'lsa ham qoladi.
      if (c?.ok) {
        const names = (c.courses as { name: string; active?: boolean }[]).filter((i) => i.active !== false).map((i) => i.name);
        const cur = employee?.kurs ?? "";
        setKursOpts(cur && !names.includes(cur) ? [cur, ...names] : names);
      }
    }).finally(() => { if (!cancelled) setListsFor(vazifa); });
    return () => { cancelled = true; };
  }, [isTeacher, isModerator, vazifa, employee?.kurs]);

  // ── Jinsni ism-familiyadan taxmin qilish (/api/gender-guess) ────────────────
  // TAKLIF, majburiy emas: qo'lda tanlangan jins bosilmaydi, so'rov yiqilsa maydon bo'sh qoladi,
  // tahrirlashda umuman ishlamaydi.
  const nameForGuess = editing ? "" : `${ism.trim()} ${familiya.trim()}`.trim();
  useEffect(() => {
    if (genderTouched || nameForGuess.length < 3) return;
    let cancelled = false;
    // Har bosilgan harfda so'rov ketmasin — odam yozib bo'lguncha kutamiz.
    const timer = setTimeout(() => {
      setGuessingGender(true);
      fetch("/api/gender-guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: nameForGuess }),
      })
        .then((r) => r.json())
        .then((d) => {
          if (cancelled || !d?.ok) return;
          const label = GENDER_LABEL[d.gender as keyof typeof GENDER_LABEL];
          if (label) setForm((p) => ({ ...p, jinsi: label }));
          else if (d.reason) console.debug("[jins taxmini]", d.reason);
        })
        .catch(() => {})
        .finally(() => { if (!cancelled) setGuessingGender(false); });
    }, 700);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [nameForGuess, genderTouched]);

  // ── Filial qatorlari ────────────────────────────────────────────────────
  // Galochka QO'YILGAN filialdagina Rol / Ish jadvali / Ish haqi tanlanadi. Rollar — /api/roles,
  // ish jadvallari — /api/work-schedules (faqat faollari).
  const [roles, setRoles] = useState<{ id: number; name: string; key?: string }[]>([]);
  const [schedules, setSchedules] = useState<{ id: number; name: string }[]>([]);
  const [branchListsLoading, setBranchListsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const get = (u: string) => fetch(u).then((r) => r.json()).catch(() => null);
    Promise.all([get("/api/roles"), get("/api/work-schedules")]).then(([r, s]) => {
      if (cancelled) return;
      if (r?.ok) setRoles(r.roles as { id: number; name: string; key?: string }[]);
      if (s?.ok) {
        setSchedules((s.schedules as { id: number; name: string; active: boolean }[]).filter((x) => x.active));
      }
    }).finally(() => { if (!cancelled) setBranchListsLoading(false); });
    return () => { cancelled = true; };
  }, []);

  // «Vazifasi» variantlari — Boshqaruv → Rollar'dagi HAMMA rol va tizim administratori.
  // Saqlangan rol ro'yxatda topilmasa (o'chirilgan) — qiymat yo'qolmasin.
  const vazifaOptions: PickerOption[] = [
    ...roles.map((r) => (r.key ? { value: r.key, label: t(r.name) } : { value: `${ROLE_PREFIX}${r.id}`, label: r.name })),
    { value: "admin", label: t("Administrator") },
  ];
  if (vazifa && !branchListsLoading && !vazifaOptions.some((o) => o.value === vazifa)) {
    vazifaOptions.push({ value: vazifa, label: t("Rol topilmadi") });
  }

  function rowOf(id: number): BranchRow {
    return form.branchRows[id] ?? EMPTY_ROW;
  }
  function setRows(fn: (p: Record<number, BranchRow>) => Record<number, BranchRow>) {
    setForm((p) => ({ ...p, branchRows: fn(p.branchRows) }));
  }
  function updateRow(id: number, patch: Partial<BranchRow>) {
    setRows((p) => {
      const next: Record<number, BranchRow> = { ...p, [id]: { ...(p[id] ?? EMPTY_ROW), ...patch } };
      // «Hammasiga bir xil» — bitta qatorga yozilgan ish haqi qolgan filiallarga ham ko'chiriladi.
      if (sameForAll && patch.salary !== undefined) {
        for (const b of branches) {
          if (b.id === id) continue;
          next[b.id] = { ...(next[b.id] ?? EMPTY_ROW), salary: patch.salary };
        }
      }
      // Galochka YOQIQ turganda yangi filial yoqilsa, u ham umumiy ish haqi bilan ochilsin.
      if (sameForAll && patch.checked && !next[id].salary) {
        const src = branches.find((b) => p[b.id]?.salary);
        if (src) next[id] = { ...next[id], salary: p[src.id]!.salary };
      }
      return next;
    });
  }
  /**
   * Galochka ikkala YO'NALISHDA ishlaydi: YOQILSA — galochkali filialning ish haqi qolganlariga
   * tushadi; O'CHIRILSA — galochkasiz filiallarda qolgan NUSXA tozalanadi.
   */
  function toggleSameForAll(on: boolean) {
    setForm((prev) => {
      const p = prev.branchRows;
      const next: Record<number, BranchRow> = { ...p };
      if (on) {
        // Manba — avvalo GALOCHKALI qator.
        const src =
          branches.find((b) => p[b.id]?.checked && p[b.id]?.salary) ??
          branches.find((b) => p[b.id]?.salary);
        const shared = src ? p[src.id]!.salary : "";
        if (!shared) return { ...prev, sameForAll: on };
        for (const b of branches) next[b.id] = { ...(next[b.id] ?? EMPTY_ROW), salary: shared };
      } else {
        // Galochkasiz qatordagi raqam — faqat «hammasiga bir xil» qoldirgan nusxa; tozalanmasa
        // keyin o'sha filial yoqilganda tayyor raqam bilan ochilib, jimgina saqlanardi.
        for (const b of branches) {
          const r = next[b.id];
          if (r && !r.checked && r.salary) next[b.id] = { ...r, salary: "" };
        }
      }
      return { ...prev, sameForAll: on, branchRows: next };
    });
  }

  // ── Profil rasmi ────────────────────────────────────────────────────────
  const photoRef = useRef<HTMLInputElement>(null);
  // `file` saqlash bosilganda Cloudinary'ga yuboriladi; `url` (blob:) faqat ko'rinish uchun.
  const [photo, setPhoto] = useState<{ name: string; url: string; file: File } | null>(null);
  const photoUrl = form.photoUrl;

  function pickPhoto(file: File | undefined) {
    if (!file) return;
    if (!/^image\/(png|jpeg)$/.test(file.type)) {
      showError(t("Faqat PNG yoki JPG rasm tanlang"));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showError(t("Rasm hajmi 5 MB dan oshmasin"));
      return;
    }
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto({ name: file.name, url: URL.createObjectURL(file), file });
  }
  function clearPhoto() {
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto(null);
    // Tahrirlashda «X» — ATAYLAB o'chirish: serverga bo'sh satr ketadi.
    set({ photoUrl: "" });
    if (photoRef.current) photoRef.current.value = "";
  }

  // ── Sanalar ─────────────────────────────────────────────────────────────
  // Matn o'zgarmagan bo'lsa — bazadagi asl qiymat (yozuvi g'alati eski sana ham yo'qolmasin).
  function isoOf(text: string, initText: string, initIso: string): string {
    return text === initText ? initIso : parseDay(text).iso;
  }
  const birthDate = isoOf(form.birthText, init.birthText, employee?.birthDate ?? "");
  const salaryStart = isoOf(form.salaryStartText, init.salaryStartText, editing ? employee?.salaryStartDate ?? "" : uzDateIso());
  const salaryEnd = isoOf(form.salaryEndText, init.salaryEndText, employee?.salaryEndDate ?? "");
  const dayMsg = t("Sanani to'liq va to'g'ri kiriting (kk.oo.yyyy)");
  const dayBad = (text: string, initText: string) => {
    if (text === initText) return false;
    const s = parseDay(text).state;
    return s === "partial" || s === "invalid";
  };
  const birthBad = dayBad(form.birthText, init.birthText);
  const startBad = dayBad(form.salaryStartText, init.salaryStartText);
  const endBad = dayBad(form.salaryEndText, init.salaryEndText);
  const endBeforeStart = !!salaryStart && !!salaryEnd && salaryEnd < salaryStart;

  function onEndChange(text: string) {
    set({ salaryEndText: text });
    const p = parseDay(text);
    if (p.state === "empty" || (p.state === "ok" && !isFutureIsoDay(p.iso))) {
      setEndStable(text);
    } else if (p.state === "ok" && p.iso !== salaryEnd) {
      setAskEnd({ date: p.iso });
    }
  }

  // ── Tekshiruv (eski tartib: ism → telefon → … ) ───────────────────────────
  const name = editing ? ism.trim() : `${ism.trim()} ${familiya.trim()}`.trim();
  const workTime = parseWorkTime(form.workStart, form.workEnd);
  const missingDef = customDefs.find((f) => f.required && !(form.customValues[f.name] || "").trim());
  const nameErr = !name ? (editing ? t("F.I.SH. ni kiriting") : t("Ism va familiyani kiriting")) : "";
  // 9 ta raqam TO'LIQ terilganini tekshiramiz — yarim raqam bilan saqlab bo'lmasin.
  const phoneErr = !isValidPhoneClient(phone) ? t("Telefon raqamini to'liq kiriting — 9 ta raqam (masalan 90 123 45 67)") : "";
  const dateErr = birthBad || startBad || endBad ? dayMsg : "";
  const percentErr = isTeacher && !percent ? t("Oladigan foizini tanlang") : "";
  const kursErr = isTeacher && !kurs ? t("Kursni tanlang") : "";
  const workErr = !workTime.ok ? t(workTime.error) : "";
  const workStartErr = workTime.ok && !editing && !isTeacher && !workTime.workStart ? t("Ish vaqtini kiriting") : "";
  const customErr = missingDef ? t("\"{name}\" maydonini to'ldiring", { name: missingDef.name }) : "";

  const dirty = JSON.stringify(form) !== JSON.stringify(init) || photo !== null;

  async function save() {
    if (saving) return;
    setTried(true);
    // Filiallar ro'yxati hali kelmagan bo'lsa saqlashga yo'l qo'ymaymiz: `branchAssignments`
    // shu ro'yxatdan yig'iladi, bo'sh massiv ish haqini butunlay o'chirib yuborardi.
    const branchesErr = editing && branches.length === 0 ? t("Filiallar ro'yxati hali yuklanmadi — bir lahza kuting") : "";
    const first = nameErr || phoneErr || dateErr || branchesErr || percentErr || kursErr || workErr || workStartErr || customErr;
    if (first) {
      showError(first);
      requestAnimationFrame(() => bodyRef.current?.querySelector('[role="alert"]')?.scrollIntoView({ block: "center", behavior: "smooth" }));
      return;
    }
    if (!workTime.ok) return;
    setSaving(true);
    try {
      // Rasm avval Cloudinary'ga yuklanadi. Yuklanmasa saqlashni TO'XTATAMIZ.
      // Yangi fayl tanlanmagan bo'lsa MAVJUD havola saqlanadi.
      let finalPhotoUrl = photoUrl;
      if (photo) {
        const fd = new FormData();
        fd.append("file", photo.file);
        fd.append("folder", "xodimlar");
        const up = await fetch("/api/upload/image", { method: "POST", body: fd });
        const upData = await up.json();
        if (!up.ok || !upData.ok) {
          showError(t(upData.error || "Rasm yuklanmadi"));
          setSaving(false);
          return;
        }
        finalPhotoUrl = upData.url as string;
      }

      // Faqat galochka qo'yilgan filiallar yuboriladi.
      const branchAssignments = branches
        .filter((b) => rowOf(b.id).checked)
        .map((b) => {
          const r = rowOf(b.id);
          return {
            branchId: b.id,
            roleId: r.roleId ? Number(r.roleId) : null,
            scheduleId: r.scheduleId ? Number(r.scheduleId) : null,
            salary: Number(r.salary) || 0,
          };
        });
      // O'CHIRILGAN filialdagi biriktiruv ham saqlanadi (ish haqi jimgina yo'qolmasin).
      for (const a of employee?.branchAssignments ?? []) {
        if (!branches.some((b) => b.id === a.branchId)) branchAssignments.push(a);
      }
      // Galochka qo'yilgan filiallar — xodim SHU FILIALLARDA ishlaydi (lib/branchScope.ts → getBranchScope).
      const branchIds = branchAssignments.map((a) => a.branchId);

      const res = await fetch(editing ? `/api/hr-employees/${employee!.id}` : "/api/hr-employees", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          // 9 ta raqam ketadi ("941558855") — server `normalizePhone()` bilan "998941558855" qiladi.
          phone,
          // Rollar'dagi qo'lda qo'shilgan rol → `centerRoleId` (server turi'ni "staff" qiladi).
          turi: vazifa.startsWith(ROLE_PREFIX) ? "staff" : vazifa,
          centerRoleId: vazifa.startsWith(ROLE_PREFIX) ? Number(vazifa.slice(ROLE_PREFIX.length)) : null,
          gender: GENDER_MAP[jinsi] || "",
          email: form.email.trim(),
          birthDate,
          comment: form.comment.trim(),
          payroll: form.payroll,
          twoFactor: form.twoFactor,
          // Faqat to'ldirilgan maxsus maydonlar yuboriladi.
          customFields: Object.fromEntries(
            customDefs
              .map((f) => [f.name, (form.customValues[f.name] || "").trim()] as const)
              .filter(([, v]) => v !== ""),
          ),
          // Vazifaga qarab to'ldiriladi; tegishli bo'lmaganda bo'sh ketadi.
          kurs,
          percent,
          degree: daraja,
          employmentRate: bandlik,
          photoUrl: finalPhotoUrl,
          branchAssignments,
          branchIds,
          // Bo'sh → `null` (cheklov yo'q, oklad oy boshidan).
          salaryStartDate: salaryStart || null,
          salaryEndDate: salaryEnd || null,
          workStart: workTime.workStart,
          workEnd: workTime.workEnd,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(data.error || (editing ? t("Saqlanmadi") : t("Xodim qo'shilmadi")));
        setSaving(false);
        return;
      }
      if (editing) {
        // Tahrirlashda SMS yuborilmaydi — faollashtirish taklifi faqat yangi xodim yaratilganda ketadi.
        onSaved?.(data.employee as HrEmployeeFull);
        // Ism o'zgargan bo'lsa server eski ism yozilgan yozuvlarni yangi ismga ko'chiradi (lib/employeeRename.ts).
        const rs = data.renameSync as { total?: number; skipped?: string; namesakes?: string[] } | undefined;
        if (rs?.skipped === "ambiguous") {
          showError(t("Saqlandi, lekin bir xil ismli boshqa faol xodim bor ({names}) — eski to'lovlar yangi ismga avtomatik o'tkazilmadi.", { names: (rs.namesakes ?? []).join(", ") }));
        } else if (rs && (rs.total ?? 0) > 0) {
          showSuccess(t("Xodim ma'lumotlari saqlandi. Eski ism yozilgan {n} ta yozuv yangi ismga o'tkazildi.", { n: rs.total ?? 0 }));
        } else {
          showSuccess(t("Xodim ma'lumotlari saqlandi"));
        }
      } else {
        onCreated?.(data.employee as HrEmployeeFull);
        if (data.smsSent) {
          showSuccess(t("Xodim qo'shildi — {name}. Faollashtirish SMS'i yuborildi.", { name }));
        } else {
          showError(t("Xodim qo'shildi — {name}, lekin faollashtirish SMS'i yuborilmadi. Birozdan so'ng qayta urinib ko'ring.", { name }));
        }
      }
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  const show = (msg: string) => (tried && msg ? msg : undefined);
  const timeRequired = !editing && !isTeacher;

  /** Maxsus maydon turiga mos kiritish elementi. Qiymat HAR DOIM satr ("Ha" / bo'sh — belgi uchun). */
  function customInput(def: EmployeeCustomFieldDef, state: "error" | "default") {
    const value = form.customValues[def.name] ?? "";
    const onChange = (v: string) => setForm((p) => ({ ...p, customValues: { ...p.customValues, [def.name]: v } }));
    const id = `emp-f-cf-${def.id}`;
    if (def.type === "Belgi (checkbox)") {
      return (
        <label className="flex h-10 cursor-pointer items-center gap-2.5">
          <V2Checkbox checked={value === "Ha"} onChange={(c) => onChange(c ? "Ha" : "")} label={def.name} />
          <span className="text-v2-body text-v2-text-2">{t("Ha")}</span>
        </label>
      );
    }
    if (def.type === "Tanlov (select)") {
      return (
        <V2Picker
          id={id}
          value={value}
          onChange={onChange}
          options={def.options.map((o) => ({ value: o, label: o }))}
          label={def.name}
          placeholder={t("Tanlang")}
          clearable
          state={state}
        />
      );
    }
    if (def.type === "Sana") return <IsoDateInput id={id} value={value} onChange={onChange} />;
    return <TextInput id={id} type={def.type === "Raqam" ? "number" : "text"} value={value} onChange={(e) => onChange(e.target.value)} state={state} />;
  }

  return (
    <>
      <V2Dialog
        variant="right"
        controller={modal}
        title={editing ? t("Xodimni tahrirlash") : t("Xodim qo'shish")}
        subtitle={editing ? employee?.name : undefined}
        width={640}
        onClose={onClose}
        dirty={dirty}
        saving={saving}
        onSubmit={() => void save()}
        footer={(api) => (
          <>
            <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
              {t("Bekor qilish")}
            </button>
            <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} justify-center disabled:opacity-60`}>
              {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
              {saving ? t("Saqlanmoqda…") : t("Saqlash")}
            </button>
          </>
        )}
      >
        <div ref={bodyRef}>
          {/* 1. Asosiy ma'lumotlar */}
          <Section first title={t("Asosiy ma'lumotlar")}>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Tahrirlashda BITTA maydon — bazada yagona `name`, uni ism/familiyaga bo'lish tartibi kafolatlanmagan. */}
              {editing ? (
                <Field label={t("F.I.SH.")} htmlFor="emp-f-ism" error={show(nameErr)} className="sm:col-span-2">
                  <TextInput id="emp-f-ism" value={ism} onChange={(e) => set({ ism: e.target.value })} state={tried && nameErr ? "error" : "default"} />
                </Field>
              ) : (
                <>
                  <Field label={t("Ism")} htmlFor="emp-f-ism" error={show(nameErr)}>
                    <TextInput id="emp-f-ism" value={ism} onChange={(e) => set({ ism: e.target.value })} state={tried && nameErr ? "error" : "default"} />
                  </Field>
                  <Field label={t("Familiya")} htmlFor="emp-f-familiya">
                    <TextInput id="emp-f-familiya" value={familiya} onChange={(e) => set({ familiya: e.target.value })} state={tried && nameErr ? "error" : "default"} />
                  </Field>
                </>
              )}
              {/* Telefon — tizimga kirish logini: PATCH `users` hujjatini ham yangilaydi, raqam band bo'lsa server 409 qaytaradi. */}
              <Field
                label={t("Telefon raqam")}
                htmlFor="emp-f-phone"
                error={show(phoneErr)}
                hint={editing ? t("Bu raqam bilan xodim tizimga kiradi — o'zgartirilsa yangisi amal qiladi.") : undefined}
              >
                <PhoneField id="emp-f-phone" value={phone} onChange={(v) => set({ phone: v })} state={tried && phoneErr ? "error" : "default"} />
              </Field>
              <Field label={t("Elektron pochta")} optional htmlFor="emp-f-email">
                <TextInput id="emp-f-email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder={t("example@gmail.com")} />
              </Field>
              <div className="min-w-0">
                <FieldLabel optional htmlFor="emp-f-jinsi">
                  {t("Jinsi")}
                  {/* Taxmin ketayotgani ko'rinib tursin — aks holda maydon o'zidan o'zi to'lgandek tuyulardi. */}
                  {guessingGender && <span className="ml-2 font-normal text-v2-text-3">{t("ismdan aniqlanmoqda…")}</span>}
                </FieldLabel>
                <V2Picker
                  id="emp-f-jinsi"
                  value={jinsi}
                  onChange={(v) => {
                    // Qo'lda tanlandi — endi avtomatik taxmin bu maydonga tegmaydi.
                    setGenderTouched(true);
                    set({ jinsi: v });
                  }}
                  options={[{ value: "Erkak", label: t("Erkak") }, { value: "Ayol", label: t("Ayol") }]}
                  label={t("Jinsi")}
                  placeholder={t("Jinsini tanlang")}
                  clearable
                />
              </div>
              <Field label={t("Tug'ilgan sanasi")} optional htmlFor="emp-f-birth" error={show(birthBad ? dayMsg : "")}>
                <BirthDateField id="emp-f-birth" value={form.birthText} onChange={(v) => set({ birthText: v })} state={tried && birthBad ? "error" : "default"} />
              </Field>
            </div>

            {/* Profil rasmi: yashirin fayl maydoni + ko'rinadigan tugma */}
            <div className="min-w-0">
              <FieldLabel optional>{t("Profil rasmi")}</FieldLabel>
              <input
                ref={photoRef}
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => pickPhoto(e.target.files?.[0])}
              />
              {/* Yangi fayl BO'LMASA ham, tahrirlashda mavjud rasm ko'rinib tursin. */}
              {photo || photoUrl ? (
                <div className={fieldCls("default", "flex items-center gap-2.5 px-2")}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo ? photo.url : photoUrl} alt="" className="size-7 shrink-0 rounded-full object-cover" />
                  <span className="min-w-0 flex-1 truncate text-v2-small text-v2-text">{photo ? photo.name : t("Mavjud rasm")}</span>
                  <button
                    type="button"
                    onClick={clearPhoto}
                    title={t("Rasmni olib tashlash")}
                    aria-label={t("Rasmni olib tashlash")}
                    className="inline-flex size-7 shrink-0 items-center justify-center rounded-v2-md text-v2-text-2 hover:bg-v2-surface-2 hover:text-v2-text focus-visible:shadow-v2-focus focus-visible:outline-none"
                  >
                    <X className="size-4" strokeWidth={1.75} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => photoRef.current?.click()}
                  className={fieldCls("default", "flex items-center justify-between gap-2 text-left hover:bg-v2-surface-2!")}
                >
                  <span className="inline-flex items-center gap-2 text-v2-text-2">
                    <Upload className="size-4" strokeWidth={1.75} aria-hidden />
                    {t("Rasm tanlash")}
                  </span>
                  <span className="text-v2-caption font-semibold text-v2-text-3">{t("PNG, JPG")}</span>
                </button>
              )}
            </div>
          </Section>

          {/* 2. Ish */}
          <Section title={t("Ish ma'lumotlari")}>
            <Field label={t("O'quv markazidagi vazifasi")} htmlFor="emp-f-vazifa" hint={t("Ko'rinadigan bo'limlar ham shu vazifadan olinadi (Boshqaruv → Rollar).")}>
              <V2Picker
                id="emp-f-vazifa"
                value={vazifa}
                onChange={(v) => {
                  // Vazifaga tegishli bo'lmay qolgan maydonlar tozalanadi.
                  // Daraja HAR SAFAR tozalanadi: o'qituvchi va moderator darajalari boshqa-boshqa ro'yxatdan keladi.
                  set({
                    vazifa: v,
                    daraja: "",
                    ...(v !== "teacher" ? { percent: "", kurs: "" } : {}),
                    ...(v !== "moderator" ? { bandlik: "" } : {}),
                  });
                }}
                options={vazifaOptions}
                label={t("O'quv markazidagi vazifasi")}
                placeholder={t(selectPlaceholder(branchListsLoading, roles.length, "Rol qo'shilmagan", "Tanlang"))}
                loading={branchListsLoading}
                clearable
              />
            </Field>

            {/* FAQAT o'qituvchi uchun */}
            {isTeacher && (
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label={t("Oladigan foizi")} htmlFor="emp-f-percent" error={show(percentErr)}>
                  <V2Picker
                    id="emp-f-percent"
                    value={percent}
                    onChange={(v) => set({ percent: v })}
                    options={[
                      ...(percent && !percentOpts.some((p) => p.name === percent) ? [{ value: percent, label: t("{percent} — ro'yxatda yo'q (eski qiymat)", { percent }) }] : []),
                      ...percentOpts.map((p) => ({ value: p.name, label: `${p.name} (${p.percent}%)` })),
                    ]}
                    label={t("Oladigan foizi")}
                    placeholder={t(selectPlaceholder(roleListsLoading, percentOpts.length, "Foiz qo'shilmagan", "Foizni tanlang"))}
                    loading={roleListsLoading}
                    clearable
                    state={tried && percentErr ? "error" : "default"}
                  />
                </Field>
                <Field label={t("Darajasi")} optional htmlFor="emp-f-daraja">
                  <DegreePicker loading={roleListsLoading} opts={degreeOpts} value={daraja} onChange={(v) => set({ daraja: v })} />
                </Field>
                <Field label={t("Kurslar")} htmlFor="emp-f-kurs" error={show(kursErr)}>
                  <V2Picker
                    id="emp-f-kurs"
                    value={kurs}
                    onChange={(v) => set({ kurs: v })}
                    options={kursOpts.map((k) => ({ value: k, label: k }))}
                    label={t("Kurslar")}
                    placeholder={t(selectPlaceholder(roleListsLoading, kursOpts.length, "Kurs qo'shilmagan"))}
                    loading={roleListsLoading}
                    clearable
                    state={tried && kursErr ? "error" : "default"}
                  />
                </Field>
              </div>
            )}

            {/* MODERATOR uchun: daraja menejer grading tizimidan, bandlik — o'sha jadvaldagi yarim/bir stavka */}
            {isModerator && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("Darajasi")} optional htmlFor="emp-f-daraja">
                  <DegreePicker loading={roleListsLoading} opts={degreeOpts} value={daraja} onChange={(v) => set({ daraja: v })} empty="Menejer qo'shilmagan" />
                </Field>
                <Field label={t("Bandlik darajasi")} optional htmlFor="emp-f-bandlik">
                  <V2Picker
                    id="emp-f-bandlik"
                    value={bandlik}
                    onChange={(v) => set({ bandlik: v })}
                    options={BANDLIK_OPTS.map(({ label, key }) => {
                      const rate = degreeOpts.find((d) => d.name === daraja)?.[key];
                      return { value: label, label: rate ? t("{label} ({rate} UZS)", { label, rate }) : t(label) };
                    })}
                    label={t("Bandlik darajasi")}
                    placeholder={t("Tanlang")}
                    clearable
                  />
                </Field>
              </div>
            )}

            <V2Switch checked={form.payroll} onChange={(v) => set({ payroll: v })} label={t("Ish haqi chiqarish")} />

            {/* Ishga kirgan va ishdan ketgan sana — oklad shu kunlar orasida hisoblanadi (lib/salary.ts → payrollOkladDays). */}
            <div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("Ishga kirgan sana")} optional htmlFor="emp-f-start" error={show(startBad ? dayMsg : "")}>
                  <BirthDateField id="emp-f-start" value={form.salaryStartText} onChange={(v) => set({ salaryStartText: v })} state={tried && startBad ? "error" : endBeforeStart ? "error" : "default"} />
                </Field>
                <Field label={t("Ishdan ketgan sana")} optional htmlFor="emp-f-end" error={show(endBad ? dayMsg : "")}>
                  <BirthDateField id="emp-f-end" value={form.salaryEndText} onChange={onEndChange} state={(tried && endBad) || endBeforeStart ? "error" : "default"} />
                </Field>
              </div>
              {endBeforeStart ? (
                <FieldError>{t("Ishdan ketgan sana ishga kirgan sanadan oldin bo'lishi mumkin emas")}</FieldError>
              ) : (
                <FieldHint>{t("Oklad faqat shu kunlar orasida hisoblanadi. Ishdan ketgan sana bo'sh — hali ishlayapti.")}</FieldHint>
              )}
            </div>

            {/* Ish vaqti — o'qituvchidan boshqa xodimning kechikishi shundan o'lchanadi (lib/attendanceCheck.ts → expectationFor). */}
            <div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("Ish boshlanishi")} optional={!timeRequired} htmlFor="emp-f-wstart">
                  <V2TimeField id="emp-f-wstart" value={form.workStart} onChange={(v) => set({ workStart: v })} placeholder="09:00" state={tried && (workErr || workStartErr) ? "error" : "default"} />
                </Field>
                <Field label={t("Ish tugashi")} optional={!timeRequired} htmlFor="emp-f-wend">
                  <V2TimeField id="emp-f-wend" value={form.workEnd} onChange={(v) => set({ workEnd: v })} placeholder="18:00" state={tried && workErr ? "error" : "default"} />
                </Field>
              </div>
              {show(workErr || workStartErr) ? (
                <FieldError>{workErr || workStartErr}</FieldError>
              ) : (
                <FieldHint>{t("O'qituvchi kechikishi darsidan, boshqa xodimniki shu vaqtdan o'lchanadi.")}</FieldHint>
              )}
            </div>
          </Section>

          {/* 3. Filiallar / Rollar / Ish jadvali / Ish haqi */}
          <Section title={t("Filiallar")}>
            <label className="flex w-fit cursor-pointer items-center gap-2.5">
              <V2Checkbox checked={sameForAll} onChange={toggleSameForAll} label={t("Hammasiga bir xil")} />
              <span className="text-v2-small text-v2-text">{t("Hammasiga bir xil")}</span>
              <span className="text-v2-caption text-v2-text-3">({t("Ish haqi")})</span>
            </label>
            {/* Filiallar KELAYOTGANDA bo'sh joy «filial yo'q» degan taassurot bermasin. */}
            {branchesLoading ? (
              <div className="flex items-center gap-2 py-3 text-v2-small text-v2-text-2">
                <Loader2 className="size-4 animate-spin" aria-hidden />
                {t("Yuklanmoqda…")}
              </div>
            ) : (
              <ul className="space-y-2">
                {branches.map((branch) => {
                  const row = rowOf(branch.id);
                  const label = branchBuildingLabel(branch, (n) => t("{n}-bino", { n }));
                  return (
                    <li key={branch.id} className={`rounded-v2-md border ${row.checked ? "border-v2-brand/40" : "border-v2-border"}`}>
                      <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5">
                        <V2Checkbox checked={row.checked} onChange={(c) => updateRow(branch.id, { checked: c })} label={label} />
                        <span className="min-w-0 truncate text-v2-body font-medium text-v2-text">{label}</span>
                      </label>
                      {row.checked && (
                        <div className="grid gap-3 border-t border-v2-border px-3 py-3 sm:grid-cols-3">
                          <Field label={t("Rollar")}>
                            <V2Picker
                              value={row.roleId}
                              onChange={(v) => updateRow(branch.id, { roleId: v })}
                              options={roles.map((r) => ({ value: String(r.id), label: t(r.name) }))}
                              label={`${label} — ${t("Rollar")}`}
                              placeholder={t(selectPlaceholder(branchListsLoading, roles.length, "Rol qo'shilmagan", "Rolni tanlang"))}
                              loading={branchListsLoading}
                              clearable
                            />
                          </Field>
                          <Field label={t("Ish jadvali")}>
                            <V2Picker
                              value={row.scheduleId}
                              onChange={(v) => updateRow(branch.id, { scheduleId: v })}
                              options={schedules.map((s) => ({ value: String(s.id), label: t(s.name) }))}
                              label={`${label} — ${t("Ish jadvali")}`}
                              placeholder={t(selectPlaceholder(branchListsLoading, schedules.length, "Faol ish jadvali yo'q", "Ish jadvali"))}
                              loading={branchListsLoading}
                              clearable
                            />
                          </Field>
                          <Field label={t("Ish haqi")}>
                            <MoneyField
                              compact
                              value={row.salary}
                              onChange={(v) => updateRow(branch.id, { salary: v })}
                              ariaLabel={`${label} — ${t("Ish haqi")}`}
                              placeholder={t("Ish haqini kiriting")}
                            />
                          </Field>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </Section>

          {/* 4. Qo'shimcha */}
          <Section title={t("Qo'shimcha")}>
            <Field label={t("Izoh")} optional htmlFor="emp-f-comment">
              <textarea
                id="emp-f-comment"
                rows={2}
                value={form.comment}
                onChange={(e) => set({ comment: e.target.value })}
                className={fieldCls("default", "h-auto! py-2 leading-5")}
              />
            </Field>

            <div>
              <V2Switch checked={form.twoFactor} onChange={(v) => set({ twoFactor: v })} label={t("Ikki bosqichli tasdiqlash")} />
              {/* Qiymat bazaga rost yoziladi, lekin uni O'QIYDIGAN kod yo'q (app/api/auth/login/route.ts faqat
                  telefon + parolni tekshiradi) — «ishlaydigan xavfsizlik» deb ko'rsatish yolg'on va'da bo'lardi. */}
              <FieldHint>{t("Belgi xodim kartasiga saqlanadi, lekin hozircha amal qilmaydi — tizimga kirishda faqat telefon raqam va parol tekshiriladi.")}</FieldHint>
            </div>

            {/* Maxsus maydonlar — sozlamalarda saqlangan ta'riflar bo'yicha. */}
            {customDefs.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {customDefs.map((f) => {
                  const missing = tried && f.required && !(form.customValues[f.name] || "").trim();
                  return (
                    <div key={f.id} className="min-w-0">
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <label htmlFor={`emp-f-cf-${f.id}`} className="min-w-0 truncate text-v2-small font-medium text-v2-text">
                          {f.name}
                          {!f.required && <span className="font-normal text-v2-text-3"> ({t("ixtiyoriy")})</span>}
                        </label>
                        <button
                          type="button"
                          onClick={() => setRemoveDef(f)}
                          title={t("Maydonni o'chirish")}
                          aria-label={t("Maydonni o'chirish")}
                          className="inline-flex size-6 shrink-0 items-center justify-center rounded-v2-md text-v2-text-3 hover:bg-v2-surface-2 hover:text-v2-danger focus-visible:shadow-v2-focus focus-visible:outline-none"
                        >
                          <Trash2 className="size-3.5" strokeWidth={1.75} />
                        </button>
                      </div>
                      {customInput(f, missing ? "error" : "default")}
                      {missing && <FieldError>{t("\"{name}\" maydonini to'ldiring", { name: f.name })}</FieldError>}
                    </div>
                  );
                })}
              </div>
            )}

            <button type="button" onClick={() => setShowCustomField(true)} className={secondaryBtn}>
              <Plus className="size-4" strokeWidth={1.75} aria-hidden />
              {t("Maxsus maydon qo'shish")}
            </button>
          </Section>
        </div>
      </V2Dialog>

      {showCustomField && (
        <EmployeeCustomFieldDialogV2 onClose={() => setShowCustomField(false)} onSave={addCustomField} saving={savingField} />
      )}

      {removeDef && (
        <V2Confirm
          title={t("Maydonni o'chirish")}
          body={t("\"{name}\" maydoni sozlamalardan o'chiriladi — boshqa xodimlarda ham ko'rinmaydi.", { name: removeDef.name })}
          confirmLabel={t("O'chirish")}
          onCancel={() => setRemoveDef(null)}
          onConfirm={() => {
            const def = removeDef;
            setRemoveDef(null);
            void removeCustomField(def);
          }}
        />
      )}

      {askEnd && (
        <V2Confirm
          tone="brand"
          icon={CalendarClock}
          title={t("Ishdan ketish sanasi kelajakda")}
          body={t("{date} hali kelmagan. Xodim shu kungacha ishlaydi va oklad shu kungacha hisoblanadi. Oylik sahifasida «ishdan ketadigan sana» deb ko'rinadi. Tasdiqlaysizmi?", {
            date: askEnd.date.split("-").reverse().join("."),
          })}
          confirmLabel={t("Ha")}
          cancelLabel={t("Yo'q")}
          onCancel={() => {
            // «Yo'q» / Esc / fon — tanlovdan OLDINGI qiymatga qaytadi.
            set({ salaryEndText: endStable });
            setAskEnd(null);
          }}
          onConfirm={() => {
            setEndStable(form.salaryEndText);
            setAskEnd(null);
          }}
        />
      )}
    </>
  );
}
