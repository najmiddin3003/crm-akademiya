"use client";

import { useEffect, useState } from "react";
import { CalendarClock } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import BirthDateField, { birthText } from "@/components/v2/form/BirthDateField";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker from "@/components/v2/form/V2Picker";
import { Field, FieldError, FieldHint, MoneyField } from "@/components/v2/form/fields";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { branchBuildingLabel } from "@/lib/branchPools";
import type { EmployeeBranchAssignment, HrEmployee } from "@/lib/hrEmployees";
import { isFutureIsoDay } from "@/lib/uzTime";

// YANGI VERSIYA — xodim profili → «Ish haqi» oynasi (12.12.2026, 74-qism). Eski
// components/employees/EmployeeSalaryConfigModal.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: EmployeeProfileV2 → «Ish haqi».
// MANTIQ AYNAN eskisidek: ro'yxatlar /api/branches, /api/roles, /api/work-schedules,
// /api/settings-lists?kind=monthly-percents; saqlash PATCH /api/hr-employees/:id
// { branchAssignments, percent, plastikSalary (bo'sh → null, 0 EMAS), salaryStartDate, salaryEndDate (bo'sh → null) }.
// Standart summa TAKLIF QILINMAYDI — raqamlarni faqat admin kiritadi. Ishdan ketgan sana kelajakda bo'lsa —
// tasdiq («Yo'q» — oldingi qiymatga qaytadi). Ketgan sana kirgan sanadan oldin bo'lsa saqlab bo'lmaydi.
// Yangi: sanalar «kk.oo.yyyy» niqobli maydonda (xodim formasidagidek) — chala yoki noto'g'ri sana bilan saqlab
// bo'lmaydi (eskisida chala yozuv jimgina e'tiborsiz qolardi); belgilanmagan filialning maydonlari yashirin.

interface Row {
  checked: boolean;
  roleId: string;
  scheduleId: string;
  salary: string;
}
const EMPTY_ROW: Row = { checked: false, roleId: "", scheduleId: "", salary: "" };

interface NamedId {
  id: number;
  name: string;
}

type DayState = "empty" | "partial" | "invalid" | "ok";

/** «kk.oo.yyyy» → ISO va holat. Kelajak sana ham to'g'ri (ishdan ketish sanasi oldindan qo'yiladi). */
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

export default function EmployeeSalaryConfigDialogV2({
  employee,
  onClose,
  onSaved,
}: {
  employee: HrEmployee;
  onClose: () => void;
  onSaved: (updated: HrEmployee) => void;
}) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const [branches, setBranches] = useState<NamedId[]>([]);
  const [roles, setRoles] = useState<NamedId[]>([]);
  const [schedules, setSchedules] = useState<NamedId[]>([]);
  const [percentOpts, setPercentOpts] = useState<{ name: string; percent: string }[]>([]);
  const [rows, setRows] = useState<Record<number, Row>>({});
  const [percent, setPercent] = useState(employee.percent ?? "");
  // Plastik oylik — faqat raqamlar. Bo'sh = biriktirilmagan (0 EMAS).
  const [plastik, setPlastik] = useState<string>("");
  const [startText, setStartText] = useState(() => birthText(employee.salaryStartDate ?? ""));
  const [endText, setEndText] = useState(() => birthText(employee.salaryEndDate ?? ""));
  // Kelajakdagi ishdan ketish sanasi — tasdiq; «Yo'q» bosilsa `endStable` ga qaytadi.
  const [endStable, setEndStable] = useState(endText);
  const [askEnd, setAskEnd] = useState<{ date: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  // Oyna ochilgandagi holat — «o'zgarish bor» belgisi shu bilan solishtiriladi.
  const [initialSnap, setInitialSnap] = useState<string | null>(null);

  const isTeacher = employee.turi === "teacher";

  useEffect(() => {
    let alive = true;
    const get = (u: string) =>
      fetch(u)
        .then((r) => r.json())
        .catch(() => null);
    Promise.all([get("/api/branches"), get("/api/roles"), get("/api/work-schedules"), get("/api/settings-lists?kind=monthly-percents")]).then(([b, r, s, p]) => {
      if (!alive) return;
      if (b?.ok) setBranches(b.branches ?? []);
      if (r?.ok) setRoles(r.roles ?? []);
      if (s?.ok) setSchedules(s.schedules ?? []);
      if (p?.ok) setPercentOpts((p.items ?? []).map((x: { name: string; percent?: string }) => ({ name: x.name, percent: x.percent ?? "" })));
      // Mavjud biriktiruvlar.
      const init: Record<number, Row> = {};
      for (const a of employee.branchAssignments ?? []) {
        init[a.branchId] = {
          checked: true,
          roleId: a.roleId ? String(a.roleId) : "",
          scheduleId: a.scheduleId ? String(a.scheduleId) : "",
          salary: a.salary ? String(a.salary) : "",
        };
      }
      setRows(init);
      // DIQQAT: `plastikSalary ? … : ""` YOZILMAYDI — bu yerda 0 va «yo'q» farqli.
      const pl = employee.plastikSalary == null ? "" : String(employee.plastikSalary);
      setPlastik(pl);
      setInitialSnap(JSON.stringify({ rows: init, percent: employee.percent ?? "", plastik: pl, s: birthText(employee.salaryStartDate ?? ""), e: birthText(employee.salaryEndDate ?? "") }));
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [employee]);

  const rowOf = (id: number): Row => rows[id] ?? EMPTY_ROW;
  const update = (id: number, patch: Partial<Row>) => setRows((prev) => ({ ...prev, [id]: { ...(prev[id] ?? EMPTY_ROW), ...patch } }));

  const assignments: EmployeeBranchAssignment[] = branches
    .filter((b) => rowOf(b.id).checked)
    .map((b) => {
      const r = rowOf(b.id);
      return {
        branchId: b.id,
        roleId: r.roleId ? Number(r.roleId) : null,
        scheduleId: r.scheduleId ? Number(r.scheduleId) : null,
        salary: Number(String(r.salary).replace(/\D/g, "")) || 0,
      };
    });
  const total = assignments.reduce((s, a) => s + a.salary, 0);
  // Tanlangan daraja necha foiz — misol uchun.
  const selectedPercentNum = (() => {
    const opt = percentOpts.find((o) => o.name === percent);
    if (!opt) return null;
    const n = Number(String(opt.percent).replace(/[^\d.]/g, ""));
    return Number.isFinite(n) ? n : null;
  })();

  const start = parseDay(startText);
  const end = parseDay(endText);
  const startBad = start.state === "partial" || start.state === "invalid";
  const endBad = end.state === "partial" || end.state === "invalid";
  const startDate = start.iso;
  const endDate = end.iso;
  const endBeforeStart = !!startDate && !!endDate && endDate < startDate;
  const blocked = loading || startBad || endBad || endBeforeStart;
  const dayMsg = t("Sanani to'liq va to'g'ri kiriting (kk.oo.yyyy)");

  const dirty = initialSnap !== null && JSON.stringify({ rows, percent, plastik, s: startText, e: endText }) !== initialSnap;

  function onEndChange(text: string) {
    setEndText(text);
    const p = parseDay(text);
    if (p.state === "empty" || (p.state === "ok" && !isFutureIsoDay(p.iso))) setEndStable(text);
    else if (p.state === "ok" && p.iso !== parseDay(endStable).iso) setAskEnd({ date: p.iso });
  }

  async function save() {
    if (saving || blocked) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/hr-employees/${employee.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        // `plastikSalary`: bo'sh → `null` (biriktirilmagan), 0 EMAS. Sanalar: bo'sh → `null` (cheklov yo'q).
        body: JSON.stringify({
          branchAssignments: assignments,
          percent,
          plastikSalary: plastik === "" ? null : Number(plastik),
          salaryStartDate: startDate || null,
          salaryEndDate: endDate || null,
        }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        return;
      }
      showSuccess(total > 0 ? t("Ish haqi saqlandi") : t("Saqlandi — ish haqi kiritilmagani uchun xodim \"sozlanmagan\" bo'lib qoladi"));
      onSaved(data.employee as HrEmployee);
    } catch {
      showError(t("Tarmoq xatosi — saqlanmadi"));
    } finally {
      setSaving(false);
    }
  }

  const percentOptions = [
    // Ro'yxatdan o'chirilgan eski qiymat ham ko'rinsin (saqlashda o'zgarmay ketadi).
    ...(percent && !percentOpts.some((p) => p.name === percent) ? [{ value: percent, label: t("{percent} — ro'yxatda yo'q (eski qiymat)", { percent }) }] : []),
    ...percentOpts.map((p) => ({ value: p.name, label: `${p.name} (${p.percent}%)` })),
  ];

  return (
    <>
      <V2Dialog
        title={t("Ish haqi — {name}", { name: employee.name })}
        subtitle={t("Filial bo'yicha oklad kiriting. Oylik hisobi va kassadagi chiqim chegarasi shu qiymatlarga tayanadi.")}
        width={760}
        onClose={onClose}
        dirty={dirty}
        saving={saving}
        onSubmit={() => void save()}
        footer={(api) => (
          <>
            <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
              {t("Bekor qilish")}
            </button>
            <button type="button" onClick={() => void save()} disabled={saving || blocked} className={`${primaryBtn} justify-center`}>
              {saving ? t("Saqlanmoqda…") : t("Saqlash")}
            </button>
          </>
        )}
      >
        {loading ? (
          <div className="space-y-3" aria-busy="true">
            <div className="h-24 animate-pulse rounded-v2-md bg-v2-skeleton" />
            <div className="h-14 animate-pulse rounded-v2-md bg-v2-skeleton" />
            <div className="h-14 animate-pulse rounded-v2-md bg-v2-skeleton" />
          </div>
        ) : (
          <div className="space-y-5">
            {isTeacher && (
              <div className="space-y-2 rounded-v2-md border border-v2-success/30 bg-v2-success-bg px-3 py-3">
                <Field
                  label={
                    <>
                      {t("Oladigan foizi")} <span className="font-normal text-v2-text-3">{t("— o'qituvchi uchun asosiy")}</span>
                    </>
                  }
                >
                  <V2Picker value={percent} onChange={setPercent} options={percentOptions} label={t("Oladigan foizi")} placeholder={t("Tanlanmagan")} clearable />
                </Field>
                <p className="text-v2-caption text-v2-text-2">
                  {t("O'qituvchi yaxlit oklad emas, o'quvchilari to'lagan puldan")} <strong className="font-semibold text-v2-text">{t("shu foizni")}</strong>{" "}
                  {t("oladi. Oylik har oy tushumdan avtomatik hisoblanadi. Ro'yxat Sozlamalar → Moliya → Oylik foizlari dan.")}
                </p>
                <p className="text-v2-caption text-v2-text-2">{t("Pastda oklad ham kiritilsa — oklad + foiz: ikkalasi qo'shiladi (masalan 1 000 000 + 30%).")}</p>
                {selectedPercentNum !== null && (
                  <p className="text-v2-small text-v2-text">
                    {t("Masalan o'quvchi")} <strong className="tabular-nums">100 000</strong> {t("so'm to'lasa — o'qituvchiga")}{" "}
                    <strong className="tabular-nums text-v2-success">{Math.round((100000 * selectedPercentNum) / 100).toLocaleString("ru-RU")}</strong> {t("so'm qo'shiladi.")}
                  </p>
                )}
              </div>
            )}

            {/* Oklad — filial bo'yicha */}
            <div className="space-y-2">
              <p className="text-v2-small font-medium text-v2-text">
                {t("Oklad (filial bo'yicha)")}
                {isTeacher && <span className="font-normal text-v2-text-3"> {t("— ixtiyoriy: qat'iy maosh yoki foiz bilan birga (oklad + foiz)")}</span>}
              </p>
              {branches.length === 0 ? (
                <p className="py-3 text-v2-small text-v2-text-2">{t("Filial topilmadi — avval Boshqaruv → Filiallar da qo'shing.")}</p>
              ) : (
                <ul className="space-y-2">
                  {branches.map((branch) => {
                    const row = rowOf(branch.id);
                    const label = branchBuildingLabel(branch, (n) => t("{n}-bino", { n }));
                    return (
                      <li key={branch.id} className={`rounded-v2-md border ${row.checked ? "border-v2-brand/40" : "border-v2-border"}`}>
                        <label className="flex cursor-pointer items-center gap-2.5 px-3 py-2.5">
                          <V2Checkbox checked={row.checked} onChange={(c) => update(branch.id, { checked: c })} label={label} />
                          <span className="min-w-0 flex-1 truncate text-v2-body font-medium text-v2-text">{label}</span>
                          {row.checked && row.salary && (
                            <span className="shrink-0 text-v2-small tabular-nums text-v2-text-2">
                              {(Number(row.salary) || 0).toLocaleString("ru-RU")} {t("so'm")}
                            </span>
                          )}
                        </label>
                        {row.checked && (
                          <div className="grid gap-3 border-t border-v2-border px-3 py-3 sm:grid-cols-3">
                            <Field label={t("Rol")}>
                              <V2Picker
                                value={row.roleId}
                                onChange={(v) => update(branch.id, { roleId: v })}
                                options={roles.map((r) => ({ value: String(r.id), label: r.name }))}
                                label={`${label} — ${t("Rol")}`}
                                placeholder={t("Rolni tanlang")}
                                clearable
                              />
                            </Field>
                            <Field label={t("Ish jadvali")}>
                              <V2Picker
                                value={row.scheduleId}
                                onChange={(v) => update(branch.id, { scheduleId: v })}
                                options={schedules.map((s) => ({ value: String(s.id), label: s.name }))}
                                label={`${label} — ${t("Ish jadvali")}`}
                                placeholder={t("Ish jadvali")}
                                clearable
                              />
                            </Field>
                            <Field label={t("Ish haqi")}>
                              <MoneyField compact value={row.salary} onChange={(v) => update(branch.id, { salary: v })} ariaLabel={`${label} — ${t("Ish haqi")}`} placeholder={t("Ish haqini kiriting")} />
                            </Field>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Ishga kirgan va ishdan ketgan sana — oklad shu kunlar orasida hisoblanadi (lib/salary.ts → payrollOkladDays). */}
            <div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t("Ishga kirgan sana")} optional htmlFor="sal-cfg-start" error={startBad ? dayMsg : undefined}>
                  <BirthDateField id="sal-cfg-start" value={startText} onChange={setStartText} state={startBad || endBeforeStart ? "error" : "default"} />
                </Field>
                <Field label={t("Ishdan ketgan sana")} optional htmlFor="sal-cfg-end" error={endBad ? dayMsg : undefined}>
                  <BirthDateField id="sal-cfg-end" value={endText} onChange={onEndChange} state={endBad || endBeforeStart ? "error" : "default"} />
                </Field>
              </div>
              {endBeforeStart ? (
                <FieldError>{t("Ishdan ketgan sana ishga kirgan sanadan oldin bo'lishi mumkin emas")}</FieldError>
              ) : (
                <FieldHint>
                  {t("Oklad faqat shu kunlar orasida hisoblanadi (oklad × ishlagan kun / oy kunlari). Ishga kirgan sana bo'sh — oy boshidan, ishdan ketgan sana bo'sh — hali ishlayapti. Ketgan xodim arxivlansa ham o'sha oy oylik ro'yxatida qoladi.")}
                </FieldHint>
              )}
            </div>

            {/* Plastik oylik — oklad yonida, chunki bu ham ish haqi sozlamasi. */}
            <Field label={t("Plastik orqali beriladigan oylik")} optional htmlFor="sal-cfg-plastik">
              <MoneyField compact id="sal-cfg-plastik" value={plastik} onChange={setPlastik} placeholder={t("Masalan 2 000 000")} />
              <FieldHint>{t("Har oy shu summa kartaga o'tkaziladi, qolgani naqd beriladi. «Plastik qismidan» asosli soliq aynan shu summadan hisoblanadi. Bo'sh qoldirilsa xodim butun oyligini bitta kanal bilan oladi.")}</FieldHint>
            </Field>

            <div className="rounded-v2-md bg-v2-surface-2 px-3 py-2.5 text-v2-small text-v2-text">
              {t("Jami oklad:")} <strong className="font-semibold tabular-nums">{total.toLocaleString("ru-RU")} {t("so'm")}</strong>
              {total === 0 && !(isTeacher && percent) && <span className="text-v2-text-2"> {t("— kiritilmaguncha xodimning oylik hisobi ko'rsatilmaydi")}</span>}
              {total === 0 && isTeacher && percent && <span className="text-v2-success"> {t("— o'qituvchi foiz bo'yicha ishlaydi, oklad shart emas")}</span>}
              {/* OKLAD + FOIZ — ikkalasi ham kiritilgan (lib/payrollSources.ts). */}
              {total > 0 && isTeacher && percent && (
                <span className="text-v2-brand-text"> {t("— oklad + foiz: okladga o'quvchilar to'lovidan {percent}% qo'shiladi", { percent: selectedPercentNum ?? percent })}</span>
              )}
            </div>
          </div>
        )}
      </V2Dialog>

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
            setEndText(endStable);
            setAskEnd(null);
          }}
          onConfirm={() => {
            setEndStable(endText);
            setAskEnd(null);
          }}
        />
      )}
    </>
  );
}
