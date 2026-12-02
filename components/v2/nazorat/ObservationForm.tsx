"use client";

import { useMemo, useState, type KeyboardEvent } from "react";
import { Check, Clock, Trash2, X } from "lucide-react";
import Modal, { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import V2Confirm from "@/components/v2/form/V2Confirm";
import { Field, fieldCls } from "@/components/v2/form/fields";
import { IsoDateField, initialsOf } from "@/components/v2/students/lists/listKit";
import { useProfileFmt } from "@/components/v2/students/profile/profileBits";
import V2Select from "@/components/v2/ui/V2Select";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import { OBS_CRITERIA, OBS_TEXT_MAX, fmtScore, obsAvg, type ObsCriterionKey, type ObsGroup, type ObservationRow } from "@/lib/lessonObservationTypes";
import { FanDot } from "./ObservationBits";

// DARS KUZATUVI — «KUZATUV QO'SHISH» / TAHRIRLASH (16-qism; telefonda rasm «Telefon — Dars kuzatuvi»).
// Kompyuterda o'rtadagi oyna, telefonda (<640 px) to'liq ekran: tepada × va «Dars kuzatuvi», pastda qotib turgan
// «N ta mezon qoldi · hammasi baholangach saqlanadi» + «Saqlash». Tartib: sana va dars (guruh) → dars kartasi
// (o'qituvchi, fan · xona, vaqt, o'quvchilar, «Dars ketyapti») → «Baholash» (5 mezon × 1–5) → izohlar.
// Server: POST / PATCH / DELETE /api/lesson-observations.

type Scores = Partial<Record<ObsCriterionKey, number>>;

interface Props {
  groups: ObsGroup[];
  today: string;
  now: string;
  /** Tahrir — mavjud yozuv; yo'q bo'lsa yangi kuzatuv. */
  edit?: ObservationRow | null;
  /** Yangi kuzatuvda tanlangan o'qituvchi (sahifadagi filtr) — uning bugungi darsi oldindan tanlanadi. */
  presetTeacherKey?: string;
  onClose: () => void;
  onSaved: (id: number) => void;
  onDeleted?: (id: number) => void;
}

const weekdayOf = (iso: string) => new Date(`${iso}T00:00:00Z`).getUTCDay();
/** Dars hozir ketyaptimi (faqat bugun). */
const runningOf = (g: ObsGroup, isToday: boolean, now: string) => isToday && !!g.start && !!g.end && g.start <= now && now < g.end;

export default function ObservationForm({ groups, today, now, edit, presetTeacherKey, onClose, onSaved, onDeleted }: Props) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose);

  const [date, setDate] = useState(edit?.date ?? today);
  const [groupId, setGroupId] = useState<string>(() => {
    if (edit) return String(edit.groupId);
    if (!presetTeacherKey) return "";
    const wd = weekdayOf(today);
    const own = groups.filter((g) => g.teacherKey === presetTeacherKey);
    return String((own.find((g) => g.weekdays.includes(wd)) ?? own[0])?.id ?? "");
  });
  const [scores, setScores] = useState<Scores>(() => (edit ? { ...edit.scores } : {}));
  const [strengths, setStrengths] = useState(edit?.strengths ?? "");
  const [improve, setImprove] = useState(edit?.improve ?? "");
  const [saving, setSaving] = useState(false);
  const [askClose, setAskClose] = useState(false);
  const [askDelete, setAskDelete] = useState(false);

  const wd = weekdayOf(date);
  const isToday = date === today;
  const running = (g: ObsGroup) => runningOf(g, isToday, now);

  // Tanlov ro'yxati: hozir ketayotgan darslar, keyin shu kuni darsi borlar (vaqt bo'yicha), oxirida qolganlari.
  const options = useMemo(() => {
    const rank = (g: ObsGroup) => (runningOf(g, isToday, now) ? 0 : g.weekdays.includes(wd) ? 1 : 2);
    const list = [...groups].sort((a, b) => rank(a) - rank(b) || a.start.localeCompare(b.start) || a.teacher.localeCompare(b.teacher, "uz"));
    const out = list.map((g) => ({
      value: String(g.id),
      label: `${g.teacher} · ${g.title}`,
      hint: runningOf(g, isToday, now) ? `${t("hozir")} · ${g.lessonTime}` : g.weekdays.includes(wd) ? g.lessonTime : t("bu kuni darsi yo'q"),
    }));
    // Tahrirda guruh endi faol bo'lmasa ham tanlov yo'qolmasin.
    if (edit && !groups.some((g) => g.id === edit.groupId)) out.unshift({ value: String(edit.groupId), label: `${edit.teacher} · ${edit.groupName}`, hint: edit.lessonTime });
    return out;
  }, [groups, wd, isToday, now, edit, t]);

  const group = groups.find((g) => String(g.id) === groupId) ?? null;
  const rated = OBS_CRITERIA.filter((c) => scores[c.key]).length;
  const left = OBS_CRITERIA.length - rated;
  const avg = obsAvg(scores);
  const ready = !!groupId && left === 0 && !!strengths.trim() && date <= today;
  const dirty = edit
    ? date !== edit.date || groupId !== String(edit.groupId) || OBS_CRITERIA.some((c) => scores[c.key] !== edit.scores[c.key]) || strengths !== edit.strengths || improve !== edit.improve
    : !!groupId || rated > 0 || !!strengths.trim() || !!improve.trim();

  const status = !groupId
    ? { title: t("Darsni tanlang"), sub: t("keyin 5 ta mezonni baholaysiz") }
    : left > 0
      ? { title: t("{n} ta mezon qoldi", { n: left }), sub: t("hammasi baholangach saqlanadi") }
      : !strengths.trim()
        ? { title: t("Kuchli tomonlarini yozing"), sub: t("bitta jumla ham yetadi") }
        : { title: t("Hammasi baholandi"), sub: t("o'rtacha {avg}", { avg: fmtScore(avg) }) };

  const guard = () => {
    if (saving) return false;
    if (dirty) {
      setAskClose(true);
      return false;
    }
    return true;
  };

  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    const body = { date, groupId: Number(groupId), scores, strengths, improve };
    const res = await fetch("/api/lesson-observations", {
      method: edit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(edit ? { id: edit.id, ...body } : body),
    })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!res?.ok) return showError(t(res?.error || "Saqlab bo'lmadi"));
    showSuccess(edit ? t("Kuzatuv yangilandi") : t("Kuzatuv saqlandi"));
    onSaved(edit ? edit.id : Number(res.id));
    modal.close();
  }

  async function remove() {
    if (!edit) return;
    setAskDelete(false);
    setSaving(true);
    const res = await fetch(`/api/lesson-observations?id=${edit.id}`, { method: "DELETE" })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!res?.ok) return showError(t(res?.error || "O'chirib bo'lmadi"));
    showSuccess(t("Kuzatuv o'chirildi"));
    onDeleted?.(edit.id);
    modal.close();
  }

  const card = "mx-4 flex flex-col rounded-v2-lg border border-v2-border bg-v2-surface px-3.5 py-4 sm:mx-5";

  return (
    <>
      <Modal
        onClose={onClose}
        controller={modal}
        bare
        size="7xl"
        zIndex={110}
        locked={saving}
        beforeDismiss={guard}
        containerClassName="max-sm:p-0"
        panelStyle={{ maxWidth: 620 }}
        panelClassName="bg-transparent! border-0! shadow-none! rounded-none! overflow-hidden max-sm:h-dvh! max-sm:max-h-none! max-sm:max-w-none!"
      >
        <div data-ui="v2" role="document" className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-v2-lg border border-v2-border bg-v2-bg font-v2 text-v2-body text-v2-text shadow-v2-md max-sm:rounded-none max-sm:border-0">
          {/* Sarlavha: telefonda × chapda (rasm), kompyuterda o'ngda. */}
          <header className="flex h-[60px] shrink-0 items-center gap-0.5 border-b border-v2-border bg-v2-surface px-1.5 sm:h-auto sm:gap-3 sm:px-5 sm:py-4">
            <button
              type="button"
              onClick={() => guard() && modal.close()}
              disabled={saving}
              aria-label={t("Yopish")}
              title={t("Yopish")}
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-v2-text hover:bg-v2-surface-2 disabled:opacity-50 sm:order-last sm:-mr-1.5 sm:size-8 sm:rounded-v2-md sm:text-v2-text-2"
            >
              <X className="size-5 sm:size-4" strokeWidth={1.75} />
            </button>
            <div className="min-w-0 flex-1 px-1 sm:px-0">
              <h2 className="text-[17px] font-semibold leading-[22px] text-v2-text sm:text-v2-section">{edit ? t("Kuzatuvni tahrirlash") : t("Dars kuzatuvi")}</h2>
              <p className="mt-0.5 hidden text-v2-small text-v2-text-2 sm:block">{t("5 ta mezon bo'yicha 1–5 ball · o'qituvchi natijani o'z sahifasida ko'radi")}</p>
            </div>
          </header>

          <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-3.5 sm:py-4">
            {/* Dars */}
            <section aria-label={t("Dars")} className={`${card} gap-3`}>
              <div className="grid gap-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <Field label={t("Sana")}>
                  <IsoDateField value={date} onChange={setDate} />
                </Field>
                <Field label={t("Dars")}>
                  <V2Select label={t("Dars")} value={groupId} onChange={setGroupId} options={options} placeholder={t("O'qituvchi yoki fan")} clearable={false} searchable />
                </Field>
              </div>
              {date > today && <p className="text-v2-caption text-v2-danger">{t("Kelajakdagi darsni kuzatib bo'lmaydi")}</p>}
              {group ? (
                <div className="flex flex-col gap-2.5 rounded-v2-md bg-v2-surface-2 px-3 py-3">
                  <span className="flex items-center gap-3">
                    <span className="flex size-[42px] shrink-0 items-center justify-center rounded-full bg-v2-brand-bg text-[14px] font-bold text-v2-brand-text" aria-hidden>
                      {initialsOf(group.teacher)}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-[16px] font-semibold leading-[22px] text-v2-text">{group.teacher}</span>
                      <span className="flex items-center gap-[7px] text-v2-small text-v2-text-2">
                        <FanDot course={group.course} big />
                        <span className="truncate">{[group.title, group.room].filter(Boolean).join(" · ")}</span>
                      </span>
                    </span>
                  </span>
                  <span className="flex flex-wrap items-center justify-between gap-2 border-t border-v2-border pt-2.5 text-v2-small text-v2-text-2">
                    <span className="whitespace-nowrap tabular-nums">
                      {[isToday ? t("Bugun") : fmt.dayMonth(date), group.lessonTime, t("{n} o'quvchi", { n: group.pupils })].filter(Boolean).join(" · ")}
                    </span>
                    {isToday && group.weekdays.includes(wd) ? (
                      running(group) ? (
                        <span className="inline-flex h-6 items-center gap-1.5 whitespace-nowrap rounded-v2-full bg-v2-info-bg pl-[7px] pr-[9px] text-[12.5px] font-semibold text-v2-info">
                          <Clock className="size-3.5" strokeWidth={2} aria-hidden />
                          {t("Dars ketyapti")}
                        </span>
                      ) : (
                        <span className="text-[12.5px] font-semibold text-v2-text-3">{group.start && now < group.start ? t("{time} da boshlanadi", { time: group.start }) : t("Dars tugagan")}</span>
                      )
                    ) : !group.weekdays.includes(wd) ? (
                      <span className="text-[12.5px] font-semibold text-v2-warning">{t("bu kuni darsi yo'q")}</span>
                    ) : null}
                  </span>
                </div>
              ) : null}
            </section>

            {/* Baholash */}
            <section aria-label={t("Mezonlar")} className={`${card} pb-1 pt-3.5`}>
              <span className="flex items-center justify-between gap-2 pb-3">
                <h3 className="text-[15.5px] font-semibold leading-[22px] text-v2-text">{t("Baholash")}</h3>
                <span className="text-v2-small text-v2-text-2">
                  {rated} / {OBS_CRITERIA.length}
                  {rated > 0 && (
                    <>
                      {" · "}
                      {t("o'rtacha")} <b className="font-semibold text-v2-text">{fmtScore(avg)}</b>
                    </>
                  )}
                </span>
              </span>
              {OBS_CRITERIA.map((c) => (
                <ScoreRadios
                  key={c.key}
                  title={t(c.title)}
                  desc={t(c.desc)}
                  value={scores[c.key] ?? 0}
                  onChange={(n) => setScores((s) => ({ ...s, [c.key]: n }))}
                />
              ))}
            </section>

            {/* Izohlar */}
            <section aria-label={t("Izoh")} className={`${card} gap-3`}>
              <label className="flex flex-col gap-1.5">
                <span className="text-[14px] font-semibold text-v2-text">{t("Kuchli tomonlari")}</span>
                <textarea
                  value={strengths}
                  onChange={(e) => setStrengths(e.target.value)}
                  maxLength={OBS_TEXT_MAX}
                  rows={3}
                  placeholder={t("Masalan: dars rejasi aniq, tarqatma materiallar oldindan tayyorlangan")}
                  className={fieldCls("default", "h-auto! min-h-[76px] resize-y py-2.5 text-[14.5px] leading-[21px]")}
                />
              </label>
              <label className="flex flex-col gap-1.5">
                <span className="text-[14px] font-semibold text-v2-text">
                  {t("Yaxshilash kerak")} <span className="font-normal text-v2-text-3">({t("ixtiyoriy")})</span>
                </span>
                <textarea
                  value={improve}
                  onChange={(e) => setImprove(e.target.value)}
                  maxLength={OBS_TEXT_MAX}
                  rows={3}
                  placeholder={t("Masalan: o'quvchiga ko'proq gapirish imkonini berish")}
                  className={fieldCls("default", "h-auto! min-h-[76px] resize-y py-2.5 text-[14.5px] leading-[21px]")}
                />
              </label>
            </section>
          </div>

          {/* Pastki qator — qotib turadi. */}
          <footer className="flex shrink-0 items-center gap-3 border-t border-v2-border bg-v2-surface px-4 pb-5 pt-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] sm:px-5 sm:pb-3 sm:shadow-none">
            <span className="flex min-w-0 flex-1 flex-col text-v2-small" aria-live="polite">
              <span className="font-semibold text-v2-text">{status.title}</span>
              <span className="text-v2-text-3">{status.sub}</span>
            </span>
            {edit && (
              <button type="button" onClick={() => setAskDelete(true)} disabled={saving} aria-label={t("O'chirish")} title={t("O'chirish")} className={`${secondaryBtn} text-v2-danger max-sm:size-12 max-sm:justify-center max-sm:rounded-xl max-sm:px-0`}>
                <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
                <span className="max-sm:hidden">{t("O'chirish")}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void save()}
              disabled={!ready || saving}
              aria-disabled={!ready || saving}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-v2-brand px-[22px] text-[16px] font-bold text-v2-on-brand transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:shadow-v2-focus disabled:cursor-not-allowed disabled:bg-v2-hover disabled:text-v2-text-3 disabled:hover:brightness-100 sm:h-9 sm:rounded-v2-md sm:px-4 sm:text-v2-body sm:font-semibold"
            >
              <Check className="size-4" strokeWidth={2.25} aria-hidden />
              {saving ? t("Saqlanmoqda…") : t("Saqlash")}
            </button>
          </footer>
        </div>
      </Modal>
      {askClose && (
        <V2Confirm
          title={t("Saqlanmagan o'zgarishlar bor")}
          body={t("Kiritilgan ma'lumotlar saqlanmaydi. Oynani yopasizmi?")}
          confirmLabel={t("Yopish")}
          cancelLabel={t("Davom etish")}
          onCancel={() => setAskClose(false)}
          onConfirm={() => {
            setAskClose(false);
            modal.close();
          }}
        />
      )}
      {askDelete && edit && (
        <V2Confirm
          title={t("Kuzatuvni o'chirasizmi?")}
          body={t("Baho o'qituvchining sahifasidan ham yo'qoladi. Buni qaytarib bo'lmaydi.")}
          confirmLabel={t("O'chirish")}
          cancelLabel={t("Bekor qilish")}
          onCancel={() => setAskDelete(false)}
          onConfirm={() => void remove()}
        />
      )}
    </>
  );
}

/** Bitta mezon: nomi, izohi, o'ngda ✓ yoki «baholanmagan»; ostida 1–5 tugmalar (radiogroup, ← → bilan yurish). */
function ScoreRadios({ title, desc, value, onChange }: { title: string; desc: string; value: number; onChange: (n: number) => void }) {
  const { t } = useT();
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = Math.min(5, Math.max(1, (value || (d > 0 ? 0 : 6)) + d));
    onChange(next);
    e.currentTarget.querySelector<HTMLButtonElement>(`[data-score="${next}"]`)?.focus();
  }
  return (
    <div role="radiogroup" aria-label={title} onKeyDown={onKey} className="flex flex-col gap-2.5 border-t border-v2-border py-3.5">
      <span className="flex items-start justify-between gap-2.5">
        <span className="flex min-w-0 flex-col">
          <span className="text-[15px] font-semibold leading-[21px] text-v2-text">{title}</span>
          <span className="text-v2-small text-v2-text-3">{desc}</span>
        </span>
        <span className="mt-[3px] shrink-0">
          {value ? <Check className="size-5 text-v2-success" strokeWidth={2.25} aria-label={t("baholandi")} /> : <span className="text-v2-caption font-semibold text-v2-text-3">{t("baholanmagan")}</span>}
        </span>
      </span>
      <span className="flex gap-2">
        {[1, 2, 3, 4, 5].map((n) => {
          const on = value === n;
          return (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={t("{n} ball", { n })}
              data-score={n}
              tabIndex={on || (!value && n === 1) ? 0 : -1}
              onClick={() => onChange(n)}
              className={`h-11 flex-1 rounded-[10px] text-[16px] tabular-nums transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
                on ? "border-[1.5px] border-v2-brand bg-v2-brand font-bold text-v2-on-brand" : "border border-v2-border-strong bg-v2-surface font-medium text-v2-text hover:bg-v2-surface-2"
              }`}
            >
              {n}
            </button>
          );
        })}
      </span>
    </div>
  );
}
