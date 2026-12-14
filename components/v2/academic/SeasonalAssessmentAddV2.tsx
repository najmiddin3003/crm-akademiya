"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ClipboardList, Loader2 } from "lucide-react";
import Link from "@/components/ui/Link";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import { Field, TextInput } from "@/components/v2/form/fields";
import { Avatar, NoticeBar, PageHead, PageShell, TH } from "@/components/v2/students/lists/listKit";
import { ROW_TINT } from "@/components/v2/ui/table";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import type { Group } from "@/lib/groups";
import { MONTHS } from "@/lib/i18n";
import type { Pupil } from "@/lib/pupilsData";

// YANGI VERSIYA — O'QUV BO'LIMI → MAVSUMIY BAHOLASH → «BAHOLASH» (ESKI BALL TIZIMI) (/seasonal-assessment/add,
// 85-qism, 13.12.2026, rasmsiz). Eski sahifa (components/seasonalAssessment/AddSeasonalAssessmentPage.tsx)
// o'zgarmagan; versiya app/(app)/seasonal-assessment/add/page.tsx da serverda tanlanadi.
// Bu — eski `seasonal_assessments` (oyiga bitta ball + izoh). Yangi versiyadagi «Mavsumiy baholash» sahifasi
// boshqa tizim (`season_grades`, mezonli 1–5 — SeasonGradesV2); eski ball yozuvlari ro'yxati faqat
// /seasonal-assessment?view=ball da ko'rinadi (105-qismdan yangi dizaynda), shuning uchun qaytish va saqlangandan keyingi o'tish o'sha yerga.
// Saqlangan (eskisidek): bosqichma-bosqich — avval oy (1–12), keyin kurs va guruh (guruhlar tanlangan kursga
// cheklanadi), guruh tanlangach uning o'quvchilari (/api/groups/:id/students) — har biriga ball va izoh;
// «Saqlash» faqat oy, kurs, guruh tanlangan va kamida bitta ball yozilganda faol; ball yozilganlar bitta
// POST /api/seasonal-assessments bilan ketadi (month, course, groupId, groupName, teacher, entries);
// oy tozalansa kurs/guruh/ro'yxat ham tozalanadi, kurs yoki guruh o'zgarsa ro'yxat qayta yuklanadi.
// Yangi: v2 qobig'i; Enter ham saqlaydi (forma).

interface Draft {
  ball: string;
  izoh: string;
}

const BACK = "/seasonal-assessment?view=ball";

function pupilName(p: Pupil): string {
  return `${p.firstName} ${p.lastName || ""}`.trim();
}

export default function SeasonalAssessmentAddV2() {
  const { t, lang } = useT();
  const router = useRouter();
  const { showSuccess, showError } = useToast();

  const [month, setMonth] = useState<number | null>(null);
  const [course, setCourse] = useState("");
  const [groupId, setGroupId] = useState<number | null>(null);

  const [groups, setGroups] = useState<Group[]>([]);
  // null — hali so'ralmagan yoki yuklanmoqda; massiv — natija keldi (bo'sh bo'lishi ham mumkin).
  const [students, setStudents] = useState<Pupil[] | null>(null);
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/groups")
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && d.ok) setGroups(d.groups);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!groupId) return;
    let cancelled = false;
    fetch(`/api/groups/${groupId}/students`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d.ok) return;
        setStudents(d.students);
        setDrafts(Object.fromEntries((d.students as Pupil[]).map((s) => [s.id, { ball: "", izoh: "" }])));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [groupId]);

  const monthOptions = useMemo(() => (MONTHS[lang] ?? MONTHS.uz).map((name, i) => ({ value: String(i + 1), label: name })), [lang]);
  const courseOptions = useMemo(() => Array.from(new Set(groups.map((g) => g.course).filter(Boolean))).sort().map((c) => ({ value: c, label: c })), [groups]);
  const groupOptions = useMemo(() => groups.filter((g) => g.course === course).map((g) => ({ value: String(g.id), label: `${g.name}—${g.teacher}` })), [groups, course]);
  const selectedGroup = useMemo(() => groups.find((g) => g.id === groupId) || null, [groups, groupId]);

  const setDraft = (studentId: number, patch: Partial<Draft>) => setDrafts((prev) => ({ ...prev, [studentId]: { ...prev[studentId], ...patch } }));
  const resetList = () => {
    setStudents(null);
    setDrafts({});
  };

  const filledCount = (students ?? []).filter((s) => drafts[s.id]?.ball.trim()).length;
  const canSave = !!month && !!course && !!groupId && filledCount > 0;

  async function save() {
    if (!canSave || saving || !month || !groupId || !selectedGroup || !students) return;
    const entries = students
      .filter((s) => drafts[s.id]?.ball.trim())
      .map((s) => ({ studentId: s.id, studentName: pupilName(s), ball: Number(drafts[s.id].ball) || 0, izoh: drafts[s.id].izoh }));
    if (entries.length === 0) {
      showError(t("Kamida bitta o'quvchiga ball qo'ying"));
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/seasonal-assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ month, course, groupId, groupName: selectedGroup.name, teacher: selectedGroup.teacher, entries }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      showSuccess(t("Baholandi — {entries} ta o'quvchi", { entries: entries.length }));
      router.push(BACK);
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  const emptyText = !groupId ? t("Avval oy, kurs va guruhni tanlang") : t("Bu guruhda o'quvchi yo'q");

  return (
    <PageShell flow>
      <PageHead
        title={t("Baholash")}
        subtitle={`${t("Mavsumiy baholash")} · ${t("oyiga bitta ball va izoh")}`}
        actions={
          <Link href={BACK} className={secondaryBtn}>
            <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Baholashlar ro'yxati")}
          </Link>
        }
      />

      <NoticeBar icon={ClipboardList}>
        {t("Bu eski ball tizimi. Kurs mezonlari bo'yicha chorak baholash — «Mavsumiy baholash» sahifasida.")}
      </NoticeBar>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-end gap-3">
          <Field label={t("Oy")} className="w-full sm:w-44">
            <V2Select
              label={t("Oy")}
              placeholder={t("Oyni tanlang")}
              value={month ? String(month) : ""}
              onChange={(v) => {
                if (v) {
                  setMonth(Number(v));
                  return;
                }
                setMonth(null);
                setCourse("");
                setGroupId(null);
                resetList();
              }}
              options={monthOptions}
              searchable={false}
            />
          </Field>
          {month && (
            <>
              <Field label={<>{t("Kurs")}<span className="text-v2-danger"> *</span></>} className="w-full sm:w-56">
                <V2Select
                  label={t("Kurs")}
                  placeholder={t("Kursni tanlang")}
                  value={course}
                  onChange={(v) => {
                    setCourse(v);
                    setGroupId(null);
                    resetList();
                  }}
                  options={courseOptions}
                />
              </Field>
              <Field label={<>{t("Guruh")}<span className="text-v2-danger"> *</span></>} className="w-full sm:w-72">
                <V2Select
                  label={t("Guruh")}
                  placeholder={course ? t("Guruhni tanlang") : t("Avval kursni tanlang")}
                  value={String(groupId ?? "")}
                  onChange={(v) => {
                    setGroupId(v ? Number(v) : null);
                    resetList();
                  }}
                  options={groupOptions}
                />
              </Field>
              <button type="submit" disabled={!canSave || saving} className={`${primaryBtn} disabled:cursor-not-allowed`}>
                {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {saving ? t("Saqlanmoqda…") : t("Saqlash")}
              </button>
            </>
          )}
        </div>

        <div className="flex flex-col overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
          <div className="flex items-center justify-between gap-3 border-b border-v2-border px-4 py-3">
            <h2 className="text-v2-section text-v2-text">{t("O'quvchilar ro'yxati")}</h2>
            {students && students.length > 0 && (
              <span className="text-v2-small tabular-nums text-v2-text-2">{t("Baholangan: {n} / {total}", { n: filledCount, total: students.length })}</span>
            )}
          </div>
          {/* `relative` — `sr-only` sarlavha aylantirish qutisidan chiqib, ortiqcha aylantirish bermasin. */}
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-v2-body">
              <caption className="sr-only">{t("O'quvchilar ro'yxati")}</caption>
              <thead>
                <tr>
                  <th scope="col" className={`${TH} w-12 pl-4`}>
                    №
                  </th>
                  <th scope="col" className={TH}>
                    {t("O'quvchi")}
                  </th>
                  <th scope="col" className={`${TH} w-40`}>
                    {t("Bal")}
                  </th>
                  <th scope="col" className={`${TH} pr-4`}>
                    {t("Izoh")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {groupId && students === null ? (
                  Array.from({ length: 4 }, (_, i) => (
                    <tr key={`sk${i}`} className="border-b border-v2-border" aria-hidden>
                      <td className="py-3 pl-4 pr-2.5">
                        <div className="h-3 w-5 rounded bg-v2-skeleton" />
                      </td>
                      <td className="px-2.5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="size-8 rounded-v2-full bg-v2-skeleton" />
                          <div className="h-3 w-36 rounded bg-v2-skeleton" />
                        </div>
                      </td>
                      <td className="px-2.5 py-3">
                        <div className="h-9 w-full rounded-v2-md bg-v2-skeleton" />
                      </td>
                      <td className="py-3 pl-2.5 pr-4">
                        <div className="h-9 w-full rounded-v2-md bg-v2-skeleton" />
                      </td>
                    </tr>
                  ))
                ) : !students || students.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-6">
                      <div className="flex flex-col items-center gap-2 rounded-v2-lg bg-v2-surface-2 px-6 py-10 text-center">
                        <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
                          <ClipboardList className="size-5" strokeWidth={1.75} aria-hidden />
                        </span>
                        <div className="text-v2-small text-v2-text-2">{emptyText}</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  students.map((s, i) => (
                    <tr key={s.id} className={`border-b border-v2-border ${ROW_TINT.hover}`}>
                      <td className="py-2 pl-4 pr-2.5 tabular-nums text-v2-text-3">{i + 1}</td>
                      <td className="px-2.5 py-2">
                        <div className="flex min-w-[180px] items-center gap-3">
                          <Avatar name={pupilName(s)} />
                          <span className="min-w-0 truncate font-semibold text-v2-text">{pupilName(s)}</span>
                        </div>
                      </td>
                      <td className="px-2.5 py-2">
                        <TextInput
                          type="number"
                          min="0"
                          inputMode="numeric"
                          aria-label={t("{name} — ball", { name: pupilName(s) })}
                          placeholder={t("Ball")}
                          value={drafts[s.id]?.ball ?? ""}
                          onChange={(e) => setDraft(s.id, { ball: e.target.value })}
                          className="tabular-nums"
                        />
                      </td>
                      <td className="py-2 pl-2.5 pr-4">
                        <TextInput
                          type="text"
                          aria-label={t("{name} — izoh", { name: pupilName(s) })}
                          placeholder={t("Izoh")}
                          value={drafts[s.id]?.izoh ?? ""}
                          onChange={(e) => setDraft(s.id, { izoh: e.target.value })}
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </form>
    </PageShell>
  );
}
