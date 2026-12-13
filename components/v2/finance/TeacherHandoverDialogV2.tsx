"use client";

import { useEffect, useMemo, useState } from "react";
import { useT } from "@/components/shared/Language";
import { useModalClose } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import V2DateField from "@/components/v2/form/V2DateField";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker from "@/components/v2/form/V2Picker";
import { Field, FieldError, FieldHint, Segmented } from "@/components/v2/form/fields";
import { dateOfIso, isoOfDate } from "@/components/v2/leads/leadUtils";
import { TH } from "@/components/v2/students/lists/listKit";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { groupWeekdays } from "@/lib/attendance";
import { WEEKDAY_PRESETS, handoverRatio, lessonCounts, type TeacherHandover } from "@/lib/teacherHandover";

// YANGI VERSIYA — «Ustoz almashuvi» oynasi (12.12.2026, 83-qism). Eski components/finance/TeacherHandoverModal.tsx
// o'rniga (u o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy: Moliya → Oylik hisob-kitob (PayrollV2), foizli
// o'qituvchi qatori.
// MANTIQ AYNAN eskisidek (lib/teacherHandover.ts): oy o'rtasida o'quvchilar boshqa ustozga o'tgan bo'lsa, eski ustoz
// nomidagi shu oy to'lovlari bo'linadi — oxirgi dars kunigacha eski ustozga, qolgani yangisiga. Sukut — dars kunlari
// bo'yicha, xohlasa kalendar kunlari. Kassa va jurnalga tegilmaydi. So'rovlar:
//   GET    /api/teacher-handovers?month=&teacher=
//   POST   /api/teacher-handovers { month, teacher, lastDay, mode, weekdays?, pupils[{pupilId,name,toTeacher}] }
//   POST   /api/teacher-handovers { action: "dismiss", month, teacher }   — «almashuv yo'q», eslatma yashiriladi
//   DELETE /api/teacher-handovers?month=&teacher=                         — almashuvni / belgini olib tashlash
// Yangi: faqat ko'rinish (V2Dialog, Segmented, V2Picker, V2DateField). Enter saqlamaydi (eskisidagidek).

interface PupilRow {
  pupilId: number | null;
  name: string;
  total: number;
  count: number;
  currentTeacher: string | null;
  currentDays?: string | null;
}

interface Loaded {
  teacher: string;
  teacherPercent: number | null;
  daysIn: number;
  handover: TeacherHandover | null;
  pupils: PupilRow[];
  teachers: { name: string; percent: number | null }[];
}

/** Hafta kunlari ro'yxatiga mos tayyor jadval kaliti; mos kelmasa null. */
function presetOf(days: number[] | undefined): string | null {
  if (!days?.length) return null;
  const s = [...days].sort((a, b) => a - b).join(",");
  return WEEKDAY_PRESETS.find((p) => p.days.join(",") === s)?.key ?? null;
}

function fmtNum(n: number): string {
  return Math.round(n).toLocaleString("ru-RU");
}

const rowKey = (p: { pupilId: number | null; name: string }) => (p.pupilId != null ? `p:${p.pupilId}` : `n:${p.name.trim().toLowerCase()}`);

export default function TeacherHandoverDialogV2({
  teacher,
  month,
  monthLabel,
  onClose,
  onSaved,
}: {
  teacher: string;
  /** "YYYY-MM" */
  month: string;
  /** "Sentyabr 2026" — sarlavha uchun. */
  monthLabel: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { showSuccess, showError } = useToast();
  const [data, setData] = useState<Loaded | null>(null);
  const [lastDay, setLastDay] = useState("");
  // O'quvchi kaliti → yangi ustoz ("" — hech kimga).
  const [targets, setTargets] = useState<Record<string, string>>({});
  const [mode, setMode] = useState<"lessons" | "days">("lessons");
  const [presetKey, setPresetKey] = useState("toq");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    // Manzil QATTIQ yozilgan — ruxsatlar jadvali (scripts/gen-api-permissions.mjs) chaqiruv manzilini matndan topadi.
    fetch(`/api/teacher-handovers?month=${month}&teacher=${encodeURIComponent(teacher)}`)
      .then((r) => r.json())
      .catch(() => null)
      .then((d) => {
        if (!alive) return;
        if (!d?.ok) {
          showError(t(d?.error || "Ma'lumot yuklanmadi"));
          return;
        }
        const loaded = d as Loaded;
        setData(loaded);
        // Saqlangan almashuv bo'lsa — o'sha; bo'lmasa HOZIRGI guruh ustozi taklif. «Eslatma yashirilgan» — bo'sh forma.
        const active = loaded.handover && !loaded.handover.dismissed ? loaded.handover : null;
        const saved = new Map((active?.pupils ?? []).map((p) => [rowKey(p), p.toTeacher ?? ""]));
        const init: Record<string, string> = {};
        for (const p of loaded.pupils) init[rowKey(p)] = saved.has(rowKey(p)) ? saved.get(rowKey(p))! : (p.currentTeacher ?? "");
        setTargets(init);
        setLastDay(active?.lastDay ?? "");
        // Usul: saqlanganiniki (eski yozuv — kalendar kunlari); yangisida — dars kunlari. Jadval: saqlangani, bo'lmasa
        // o'quvchilar hozirgi guruhlarining eng ko'p uchragan jadvali, bo'lmasa toq kunlar.
        if (active) {
          setMode(active.mode === "lessons" ? "lessons" : "days");
          setPresetKey(presetOf(active.weekdays) ?? "toq");
        } else {
          const count = new Map<string, number>();
          for (const p of loaded.pupils) {
            const k = presetOf(groupWeekdays(p.currentDays ?? ""));
            if (k) count.set(k, (count.get(k) ?? 0) + 1);
          }
          const best = [...count.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
          setMode("lessons");
          setPresetKey(best ?? "toq");
        }
      });
    return () => {
      alive = false;
    };
  }, [teacher, month, showError, t]);

  const daysIn = data?.daysIn ?? 0;
  const weekdays = WEEKDAY_PRESETS.find((p) => p.key === presetKey)?.days ?? [1, 3, 5];
  const ld = /^(\d{4}-\d{2})-(\d{2})$/.exec(lastDay);
  const oldDays = ld && ld[1] === month ? Number(ld[2]) : 0;
  const lessons = mode === "lessons" && oldDays >= 1 ? lessonCounts(month, lastDay, weekdays) : { before: 0, after: 0 };
  const dayValid = mode === "lessons" ? oldDays >= 1 && lessons.after > 0 : oldDays >= 1 && oldDays < daysIn;
  const ratio = handoverRatio({ month, lastDay, mode, weekdays });
  const oldRatio = dayValid ? ratio.old : 1;
  const newDays = dayValid ? daysIn - oldDays : 0;
  const dayErr = mode === "lessons" ? t("Oxirgi dars kunidan keyin shu oyda dars yo'q — bo'linadigan dars yo'q") : t("Oxirgi dars kunini shu oy ichidan tanlang (oy oxiri emas)");

  const teacherOptions = useMemo(() => (data?.teachers ?? []).map((x) => ({ value: x.name, label: x.percent != null ? `${x.name} (${x.percent}%)` : x.name })), [data]);
  const percentOf = (name: string) => data?.teachers.find((x) => x.name === name)?.percent ?? null;

  // Oldindan ko'rish: eski ustozda qoladigan va har yangi ustozga o'tadigan tushum.
  const previewTotal = (data?.pupils ?? []).reduce((s, p) => s + p.total, 0);
  const previewByTarget = new Map<string, number>();
  for (const p of data?.pupils ?? []) {
    const to = targets[rowKey(p)] ?? "";
    previewByTarget.set(to, (previewByTarget.get(to) ?? 0) + p.total * (1 - oldRatio));
  }
  const preview = { total: previewTotal, keep: previewTotal * oldRatio, byTarget: previewByTarget };

  function setAll(to: string) {
    setTargets((prev) => Object.fromEntries(Object.keys(prev).map((k) => [k, to])));
  }

  async function save() {
    if (!data || saving) return;
    if (!dayValid) {
      showError(dayErr);
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/teacher-handovers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month,
          teacher: data.teacher,
          lastDay,
          mode,
          weekdays: mode === "lessons" ? weekdays : undefined,
          pupils: data.pupils.map((p) => ({ pupilId: p.pupilId, name: p.name, toTeacher: targets[rowKey(p)] || null })),
        }),
      });
      const d = await res.json();
      if (!d.ok) {
        showError(t(d.error || "Saqlanmadi"));
        return;
      }
      showSuccess(t("Ustoz almashuvi saqlandi — oylik qayta hisoblandi"));
      onSaved();
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!data || saving) return;
    const wasDismissed = !!data.handover?.dismissed;
    setSaving(true);
    try {
      const res = await fetch(`/api/teacher-handovers?month=${month}&teacher=${encodeURIComponent(data.teacher)}`, { method: "DELETE" });
      const d = await res.json();
      if (!d.ok) {
        showError(t(d.error || "O'chirilmadi"));
        return;
      }
      showSuccess(wasDismissed ? t("Eslatma qaytarildi") : t("Ustoz almashuvi olib tashlandi"));
      onSaved();
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setSaving(false);
    }
  }

  /** «Almashuv yo'q» — Oylik sahifasidagi eslatmani shu oy uchun yashiradi (hisobga ta'sir qilmaydi). */
  async function dismiss() {
    if (!data || saving) return;
    setSaving(true);
    try {
      const res = await fetch("/api/teacher-handovers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "dismiss", month, teacher: data.teacher }),
      });
      const d = await res.json();
      if (!d.ok) {
        showError(t(d.error || "Saqlanmadi"));
        return;
      }
      showSuccess(t("Eslatma yashirildi — to'lovlar to'liq shu ustozda qoladi"));
      onSaved();
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setSaving(false);
    }
  }

  const activeHandover = data?.handover && !data.handover.dismissed ? data.handover : null;
  const dismissedHint = !!data?.handover?.dismissed;
  const pct = data?.teacherPercent ?? null;

  const footerStart = activeHandover ? (
    <button
      type="button"
      onClick={() => void remove()}
      disabled={saving}
      className="inline-flex h-9 items-center rounded-v2-md border border-v2-danger/30 px-3 text-v2-small font-medium text-v2-danger hover:bg-v2-danger-bg focus-visible:shadow-v2-focus focus-visible:outline-none disabled:opacity-50"
    >
      {t("Almashuvni olib tashlash")}
    </button>
  ) : dismissedHint ? (
    <button type="button" onClick={() => void remove()} disabled={saving} className={`${secondaryBtn} disabled:opacity-50`}>
      {t("Eslatmani qaytarish")}
    </button>
  ) : data ? (
    <button
      type="button"
      onClick={() => void dismiss()}
      disabled={saving}
      title={t("O'quvchilar boshqa ustozga o'tmagan bo'lsa — eslatma shu oy uchun yashiriladi, to'lovlar to'liq shu ustozda qoladi")}
      className={`${secondaryBtn} disabled:opacity-50`}
    >
      {t("Almashuv yo'q — eslatmani yashirish")}
    </button>
  ) : undefined;

  return (
    <V2Dialog
      title={t("Ustoz almashuvi")}
      subtitle={`${teacher} · ${monthLabel}`}
      width={820}
      onClose={onClose}
      controller={modal}
      saving={saving}
      footerStart={footerStart}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving || !data || data.pupils.length === 0 || !dayValid} className={`${primaryBtn} justify-center`}>
            {saving ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <p className="text-v2-small text-v2-text-2">
          {t("Har bir to'lov bo'linadi: oxirgi dars kunigacha — {teacher}ga, qolgani — yangi ustozga (o'z foizi bilan). Kassaga tegilmaydi.", { teacher })}
        </p>

        {!data ? (
          <div className="space-y-2" aria-busy="true">
            <div className="h-10 animate-pulse rounded-v2-md bg-v2-skeleton" />
            <div className="h-16 animate-pulse rounded-v2-md bg-v2-skeleton" />
            <div className="h-32 animate-pulse rounded-v2-md bg-v2-skeleton" />
          </div>
        ) : (
          <>
            {dismissedHint && (
              <p className="rounded-v2-md bg-v2-surface-2 px-3 py-2 text-v2-small text-v2-text-2">
                {t("Bu oy uchun «almashuv yo'q» deb belgilangan — eslatma yashirilgan. Almashuvni saqlasangiz, bu belgi o'chadi.")}
              </p>
            )}

            {/* Bo'lish usuli — sukut: dars kunlari (bitta dars narxi = to'lov ÷ oydagi darslar). */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="w-full sm:w-[380px]">
                <Segmented
                  label={t("Bo'lish usuli")}
                  value={mode}
                  onChange={(v) => setMode(v === "days" ? "days" : "lessons")}
                  options={[
                    { value: "lessons", label: t("Dars kunlari bo'yicha") },
                    { value: "days", label: t("Kalendar kunlari bo'yicha") },
                  ]}
                />
              </div>
              {mode === "lessons" && (
                <div className="w-full sm:w-[240px]">
                  <V2Picker
                    value={presetKey}
                    onChange={(v) => setPresetKey(v || "toq")}
                    options={WEEKDAY_PRESETS.map((p) => ({ value: p.key, label: t(p.label) }))}
                    label={t("Dars kunlari")}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label={t("Oxirgi dars kuni")} htmlFor="th-last-day">
                <V2DateField id="th-last-day" value={lastDay ? dateOfIso(lastDay) : null} onChange={(d) => setLastDay(isoOfDate(d))} state={!!lastDay && !dayValid ? "error" : "default"} />
                {dayValid ? (
                  <FieldHint>
                    {mode === "lessons"
                      ? t("{teacher}ga {old}/{total} dars, yangi ustozga {neww}/{total} dars", {
                          teacher,
                          old: lessons.before,
                          neww: lessons.after,
                          total: lessons.before + lessons.after,
                        })
                      : t("{teacher}ga {old}/{daysIn} kun, yangi ustozga {neww}/{daysIn} kun", { teacher, old: oldDays, neww: newDays, daysIn })}
                  </FieldHint>
                ) : lastDay ? (
                  <FieldError>{dayErr}</FieldError>
                ) : null}
              </Field>
              <Field label={t("Barcha o'quvchilarga bir xil yangi ustoz")} hint={t("Faqat pastdagi ro'yxatni to'ldiradi — keyin har birini alohida o'zgartirsa bo'ladi.")}>
                <V2Picker value="" onChange={setAll} options={teacherOptions} label={t("Barcha o'quvchilarga bir xil yangi ustoz")} placeholder={t("Tanlang")} />
              </Field>
            </div>

            {data.pupils.length === 0 ? (
              <p className="py-6 text-center text-v2-small text-v2-text-2">{t("Bu oyda shu ustoz nomiga to'lov yo'q — bo'linadigan narsa yo'q.")}</p>
            ) : (
              <div className="overflow-x-auto rounded-v2-md border border-v2-border">
                <table className="w-full min-w-[560px] text-v2-small">
                  <thead className="bg-v2-surface-2">
                    <tr>
                      <th className={`${TH} text-left`}>{t("O'quvchi")}</th>
                      <th className={`${TH} text-right`}>{t("To'lov")}</th>
                      <th className={`${TH} text-left`}>{dayValid ? t("Yangi ustoz ({from}–{to} kunlar)", { from: oldDays + 1, to: daysIn }) : t("Yangi ustoz")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.pupils.map((p) => {
                      const k = rowKey(p);
                      return (
                        <tr key={k} className="border-t border-v2-border align-top">
                          <td className="px-3 py-2">
                            <div className="font-medium text-v2-text">{p.name || "—"}</div>
                            {p.count > 1 && <div className="text-v2-caption text-v2-text-3">{t("{n} ta to'lov", { n: p.count })}</div>}
                          </td>
                          <td className="whitespace-nowrap px-3 py-2 text-right tabular-nums text-v2-text">
                            {fmtNum(p.total)}
                            {dayValid && (
                              <div
                                className="text-v2-caption text-v2-text-3"
                                title={t("{teacher}ga {old} · yangi ustozga {neww}", {
                                  teacher,
                                  old: fmtNum(p.total * oldRatio),
                                  neww: fmtNum(p.total - p.total * oldRatio),
                                })}
                              >
                                {`${fmtNum(p.total * oldRatio)} + ${fmtNum(p.total - p.total * oldRatio)}`}
                              </div>
                            )}
                          </td>
                          <td className="w-[46%] px-3 py-1.5">
                            <V2Picker
                              value={targets[k] ?? ""}
                              onChange={(v) => setTargets((prev) => ({ ...prev, [k]: v }))}
                              options={teacherOptions}
                              label={`${p.name || "—"} — ${t("Yangi ustoz")}`}
                              placeholder={t("— hech kimga (markazda qoladi)")}
                              clearable
                              size="sm"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Natija — saqlashdan oldin ko'rinsin. */}
            {dayValid && data.pupils.length > 0 && (
              <div className="space-y-1 rounded-v2-md bg-v2-surface-2 px-3 py-2.5 text-v2-small">
                <div className="flex justify-between gap-3 text-v2-text">
                  <span>{t("{teacher} — tushum", { teacher })}</span>
                  <span className="tabular-nums">
                    {`${fmtNum(preview.total)} → `}
                    <strong className="font-semibold">{fmtNum(preview.keep)}</strong>
                    {pct != null && <span className="text-v2-text-2">{` · ${t("oylikka")} ${fmtNum((preview.keep * pct) / 100)} (${pct}%)`}</span>}
                  </span>
                </div>
                {[...preview.byTarget.entries()]
                  .filter(([, v]) => Math.abs(v) >= 0.5)
                  .map(([to, v]) => {
                    const p2 = to ? percentOf(to) : null;
                    return (
                      <div key={to || "-"} className="flex justify-between gap-3 text-v2-text-2">
                        <span>{to ? `+ ${to}` : t("Hech kimga o'tmaydi (markazda qoladi)")}</span>
                        <span className="tabular-nums">
                          {fmtNum(v)}
                          {p2 != null && ` · ${t("oylikka")} +${fmtNum((v * p2) / 100)} (${p2}%)`}
                        </span>
                      </div>
                    );
                  })}
              </div>
            )}
          </>
        )}
      </div>
    </V2Dialog>
  );
}
