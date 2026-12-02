"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, ChevronUp, Loader2, Pencil, Plus, X } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useReportData } from "@/components/v2/reports/reportHooks";
import { useProfileFmt } from "@/components/v2/students/profile/profileBits";
import { NoticeBar, PageHead, PageShell, SimplePager, TH, initialsOf, todayIso } from "@/components/v2/students/lists/listKit";
import V2MonthNav from "@/components/v2/ui/V2MonthNav";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn } from "@/components/v2/ui/buttons";
import { OBS_CRITERIA, OBS_PLAN_PER_MONTH, fmtScore, shortPersonName, type ObservationPayload, type ObservationRow, type ObsTeacher } from "@/lib/lessonObservationTypes";
import { CriteriaList, FanDot, InfoNote, NotesBlocks, ScoreBox, ScoreValue, SeenPill } from "./ObservationBits";
import ObservationForm from "./ObservationForm";

// YANGI VERSIYA — NAZORAT → «DARS KUZATUVI» (16-qism, rasm «Nazorat · Dars kuzatuvi»). Rahbar darsni kuzatib
// 5 mezon bo'yicha 1–5 ball qo'yadi; o'qituvchi natijani o'z bosh sahifasida ko'radi (ochganda «Ko'rildi»).
//   • tepada oy (‹ Oktabr 2026 ›) va «O'qituvchi: Hammasi»;
//   • «Oktabr rejasi» — har o'qituvchi oyiga kamida 1 marta: bajarildi X / Y, o'qituvchilar (sana · o'rtacha ball
//     yoki «kuzatilmagan»); bosilsa — jadval shu o'qituvchiga filtrlanadi;
//   • «Kuzatuvlar» jadvali — oy oxirigacha, yangilari tepada (rasmda oktabr ostida sentabr kuzatuvi ham bor);
//     telefonda kartochkalar; qator bosilsa o'ngda tafsilot (mezonlar, kuchli tomonlari, yaxshilash kerak);
//   • «Kuzatuv qo'shish» — ObservationForm (kompyuterda oyna, telefonda to'liq ekran).
// Server: /api/lesson-observations (lib/lessonObservations.ts). Qamrov — joriy filial.

const PLAN_CAP = 12;

interface PlanItem extends ObsTeacher {
  list: ObservationRow[];
}

export default function ObservationV2() {
  const { t } = useT();
  const fmt = useProfileFmt();
  const cur = todayIso().slice(0, 7);
  const [month, setMonth] = useState(cur);
  const [teacher, setTeacher] = useState("");
  const { data: d, error, stale, reload } = useReportData<ObservationPayload>(`/api/lesson-observations?month=${month}`);
  const [openId, setOpenId] = useState<number | null>(null);
  const [form, setForm] = useState<{ edit: ObservationRow | null } | null>(null);
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [allPlan, setAllPlan] = useState(false);

  const all = useMemo(() => d?.observations ?? [], [d]);
  const plan = useMemo<PlanItem[]>(() => {
    if (!d) return [];
    const from = `${d.month}-01`;
    const by = new Map<string, ObservationRow[]>();
    for (const o of d.observations) if (o.date >= from) by.set(o.teacherKey, [...(by.get(o.teacherKey) ?? []), o]);
    const items = d.teachers.map((x) => ({ ...x, list: by.get(x.key) ?? [] }));
    // Kuzatilmaganlar tepada (rahbarning qiladigan ishi), keyin oxirgi kuzatilganlar.
    return items.sort((a, b) => Number(a.list.length > 0) - Number(b.list.length > 0) || (b.list[0]?.date ?? "").localeCompare(a.list[0]?.date ?? "") || a.name.localeCompare(b.name, "uz"));
  }, [d]);
  const done = plan.filter((p) => p.list.length >= OBS_PLAN_PER_MONTH).length;
  const rows = useMemo(() => (teacher ? all.filter((o) => o.teacherKey === teacher) : all), [all, teacher]);
  const shown = rows.slice((page - 1) * size, page * size);
  const open = all.find((o) => o.id === openId) ?? null;

  // Esc — tafsilot panelini yopadi (forma ochiq bo'lsa, u o'zi ushlaydi).
  useEffect(() => {
    if (!open || form) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, form]);

  const pickTeacher = (k: string) => {
    setTeacher(k);
    setPage(1);
  };

  return (
    <PageShell flow>
      <PageHead
        title={t("Dars kuzatuvi")}
        subtitle={t("Rahbar darsni kuzatib, 5 ta mezon bo'yicha 1–5 ball qo'yadi · o'qituvchi natijani o'z sahifasida ko'radi")}
        actions={
          <button type="button" onClick={() => setForm({ edit: null })} disabled={!d} className={`${primaryBtn} disabled:opacity-50`}>
            <Plus className="size-4" strokeWidth={2} aria-hidden />
            {t("Kuzatuv qo'shish")}
          </button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <V2MonthNav
          value={month}
          current={cur}
          onChange={(k) => {
            setMonth(k > cur ? cur : k);
            setPage(1);
            setOpenId(null);
          }}
        />
        <div className="w-full sm:w-64">
          <V2Select
            variant="value"
            label={t("O'qituvchi")}
            value={teacher}
            onChange={pickTeacher}
            emptyLabel={t("Hammasi")}
            clearable
            options={(d?.teachers ?? []).map((x) => ({ value: x.key, label: x.name }))}
          />
        </div>
        {stale && <Loader2 className="size-4 animate-spin text-v2-text-3" aria-label={t("Yuklanmoqda…")} />}
      </div>

      {error && <NoticeBar>{t("Ma'lumot yuklanmadi")}</NoticeBar>}
      {!d && !error && (
        <div className="flex items-center gap-2 text-v2-small text-v2-text-3">
          <Loader2 className="size-4 animate-spin" aria-hidden /> {t("Yuklanmoqda…")}
        </div>
      )}

      {d && (
        <>
          {/* Oy rejasi */}
          <section aria-label={t("{month} rejasi", { month: fmt.monthName(d.month) })} className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-v2-border px-4 py-3">
              <span className="flex flex-wrap items-baseline gap-x-2">
                <h2 className="text-[15px] font-semibold leading-[22px] text-v2-text">{t("{month} rejasi", { month: fmt.monthName(d.month) })}</h2>
                <span className="text-v2-small text-v2-text-3">{t("har o'qituvchi oyiga kamida 1 marta")}</span>
              </span>
              <span className="flex items-center gap-2.5 whitespace-nowrap text-v2-small font-semibold tabular-nums text-v2-text">
                {done} / {plan.length}
                <span
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={plan.length ? Math.round((done / plan.length) * 100) : 0}
                  aria-label={t("Reja {p}%", { p: plan.length ? Math.round((done / plan.length) * 100) : 0 })}
                  className="block h-1.5 w-[120px] overflow-hidden rounded-[3px] bg-v2-brand-bg"
                >
                  <span className="block h-full rounded-[3px] bg-v2-brand" style={{ width: `${plan.length ? (done / plan.length) * 100 : 0}%` }} />
                </span>
              </span>
            </div>
            {plan.length === 0 ? (
              <p className="px-4 py-5 text-v2-small text-v2-text-3">{t("Bu oyda faol guruhi bor o'qituvchi yo'q")}</p>
            ) : (
              <>
                <div className="overflow-hidden">
                  <div className="-mb-px -mr-px grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
                    {(allPlan ? plan : plan.slice(0, PLAN_CAP)).map((p) => {
                      const last = p.list[0];
                      const on = teacher === p.key;
                      return (
                        <button
                          key={p.key}
                          type="button"
                          aria-pressed={on}
                          onClick={() => pickTeacher(on ? "" : p.key)}
                          title={on ? t("Filtrni olib tashlash") : t("Shu o'qituvchining kuzatuvlari")}
                          className={`flex min-w-0 items-center gap-2.5 border-b border-r border-v2-border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--v2-brand)] ${on ? "bg-v2-brand-bg" : "hover:bg-v2-surface-2"}`}
                        >
                          <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-v2-border bg-v2-surface-2 text-[11px] font-bold text-v2-text-2" aria-hidden>
                            {initialsOf(p.name)}
                          </span>
                          <span className="flex min-w-0 flex-1 flex-col">
                            <span className="truncate text-[13.5px] font-semibold text-v2-text">{p.name}</span>
                            <span className={`truncate text-v2-caption ${last ? "text-v2-text-3" : "text-v2-warning"}`}>
                              {last ? [fmt.dayMonth(last.date), fmtScore(last.avg), p.list.length > 1 ? t("{n} marta", { n: p.list.length }) : ""].filter(Boolean).join(" · ") : t("kuzatilmagan")}
                            </span>
                          </span>
                          {last ? (
                            <span role="img" aria-label={t("Kuzatildi")} className="inline-flex size-[22px] shrink-0 items-center justify-center rounded-full bg-v2-success-bg text-v2-success">
                              <Check className="size-3.5" strokeWidth={2.25} />
                            </span>
                          ) : (
                            <span role="img" aria-label={t("Kuzatilmagan")} className="size-[22px] shrink-0 rounded-full border border-dashed border-v2-border-strong" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {plan.length > PLAN_CAP && (
                  <button type="button" onClick={() => setAllPlan((v) => !v)} className="flex w-full items-center justify-center gap-1.5 border-t border-v2-border py-2 text-v2-small font-medium text-v2-brand-text hover:bg-v2-surface-2">
                    {allPlan ? t("Yig'ish") : t("Yana {n} ta o'qituvchi", { n: plan.length - PLAN_CAP })}
                    {allPlan ? <ChevronUp className="size-4" strokeWidth={1.75} aria-hidden /> : <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden />}
                  </button>
                )}
              </>
            )}
          </section>

          {/* Kuzatuvlar */}
          <section aria-label={t("Kuzatuvlar")} className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
            <div className="flex items-center justify-between gap-3 border-b border-v2-border px-4 py-3.5">
              <span className="flex items-baseline gap-2">
                <h2 className="text-[15px] font-semibold leading-[22px] text-v2-text">{t("Kuzatuvlar")}</h2>
                <span className="text-v2-small text-v2-text-3">{t("{n} ta", { n: rows.length })}</span>
              </span>
            </div>

            {rows.length === 0 ? (
              <p className="px-4 py-10 text-center text-v2-small text-v2-text-3">
                {all.length ? t("Bu o'qituvchi hali kuzatilmagan") : t("Hali kuzatuv yo'q — «Kuzatuv qo'shish» bilan birinchisini yozing")}
              </p>
            ) : (
              <>
                {/* Kompyuter: jadval (sarlavha qotadi) */}
                <div className="table-box hidden md:block">
                  <table className="w-full min-w-[760px] border-collapse text-[13.5px] leading-5">
                    <thead>
                      <tr>
                        <th className={`${TH} w-[110px] pl-4`}>{t("Sana")}</th>
                        <th className={TH}>{t("O'qituvchi va guruh")}</th>
                        <th className={TH}>{t("O'rtacha ball")}</th>
                        <th className={TH}>{t("O'qituvchi ko'rdimi")}</th>
                        <th className={`${TH} pr-4`}>{t("Kuzatuvchi")}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((o) => {
                        const sel = o.id === openId;
                        return (
                          <tr
                            key={o.id}
                            onClick={() => setOpenId(sel ? null : o.id)}
                            aria-selected={sel}
                            className={`cursor-pointer border-b border-v2-border last:border-b-0 ${sel ? "bg-v2-brand-bg" : "hover:bg-v2-hover"}`}
                          >
                            <td className={`h-[58px] whitespace-nowrap py-2 pl-4 pr-3 ${sel ? "shadow-[inset_3px_0_0_var(--v2-brand)]" : ""}`}>
                              <span className="flex flex-col">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setOpenId(sel ? null : o.id);
                                  }}
                                  className="text-left font-semibold text-v2-text focus-visible:outline-none focus-visible:underline"
                                >
                                  {fmt.dayMonth(o.date)}
                                </button>
                                <span className="text-v2-caption tabular-nums text-v2-text-3">{o.time}</span>
                              </span>
                            </td>
                            <td className="px-3 py-2">
                              <span className="flex items-center gap-2.5">
                                <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full border border-v2-border bg-v2-surface-2 text-[11px] font-bold text-v2-text-2" aria-hidden>
                                  {initialsOf(o.teacher)}
                                </span>
                                <span className="flex min-w-0 flex-col">
                                  <span className="whitespace-nowrap font-semibold text-v2-text">{o.teacher}</span>
                                  <span className="flex items-center gap-1.5 whitespace-nowrap text-v2-caption text-v2-text-3" title={o.groupName}>
                                    <FanDot course={o.course} />
                                    {[o.course || o.groupName, o.room].filter(Boolean).join(" · ")}
                                  </span>
                                </span>
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2">
                              <ScoreValue avg={o.avg} />
                            </td>
                            <td className="px-3 py-2">
                              <SeenPill seen={!!o.seenDay} title={o.seenDay ? t("{when} da ochdi", { when: `${fmt.dayMonth(o.seenDay)} | ${o.seenHm}` }) : undefined} />
                            </td>
                            <td className="whitespace-nowrap py-2 pl-3 pr-4 text-v2-text-2" title={o.observer}>
                              {shortPersonName(o.observer)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Telefon: kartochkalar */}
                <ul className="divide-y divide-v2-border md:hidden">
                  {shown.map((o) => (
                    <li key={o.id}>
                      <button type="button" onClick={() => setOpenId(o.id)} className={`flex w-full items-start gap-3 px-4 py-3 text-left ${o.id === openId ? "bg-v2-brand-bg" : "active:bg-v2-hover"}`}>
                        <span className="mt-0.5 flex size-[30px] shrink-0 items-center justify-center rounded-full border border-v2-border bg-v2-surface-2 text-[11px] font-bold text-v2-text-2" aria-hidden>
                          {initialsOf(o.teacher)}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="flex items-baseline justify-between gap-2">
                            <span className="truncate font-semibold text-v2-text">{o.teacher}</span>
                            <ScoreValue avg={o.avg} />
                          </span>
                          <span className="flex items-center gap-1.5 text-v2-caption text-v2-text-3">
                            <FanDot course={o.course} />
                            <span className="truncate">{[o.course || o.groupName, o.room].filter(Boolean).join(" · ")}</span>
                          </span>
                          <span className="mt-1 flex items-center justify-between gap-2">
                            <span className="truncate text-v2-caption tabular-nums text-v2-text-2">{[`${fmt.dayMonth(o.date)} | ${o.time}`, shortPersonName(o.observer)].filter(Boolean).join(" · ")}</span>
                            <SeenPill seen={!!o.seenDay} />
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
            <SimplePager
              total={rows.length}
              page={page}
              pageSize={size}
              onPage={setPage}
              onPageSize={(n) => {
                setSize(n);
                setPage(1);
              }}
              note={t("yangilari tepada")}
            />
          </section>
        </>
      )}

      {open && <DetailPanel o={open} onClose={() => setOpenId(null)} onEdit={() => setForm({ edit: open })} />}

      {form && d && (
        <ObservationForm
          groups={d.groups}
          today={d.today}
          now={d.now}
          edit={form.edit}
          presetTeacherKey={form.edit ? undefined : teacher || undefined}
          onClose={() => setForm(null)}
          onSaved={(id) => {
            reload();
            setOpenId(id);
          }}
          onDeleted={() => {
            reload();
            setOpenId(null);
          }}
        />
      )}
    </PageShell>
  );
}

/**
 * O'ngdagi tafsilot paneli (rasmdagi «Kuzatuv · 12-oktabr | 14:00»). Kompyuterda yuqori panel ostida, o'ng chetda
 * (orqa xiralashmaydi — tanlangan qator ko'rinib turadi); torroq ekranda — orqa fon bilan, telefonda to'liq ekran.
 */
function DetailPanel({ o, onClose, onEdit }: { o: ObservationRow; onClose: () => void; onEdit: () => void }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const when = o.savedDay === o.date ? o.savedHm : `${fmt.dayMonth(o.savedDay)} | ${o.savedHm}`;
  const iconBtn =
    "inline-flex size-8 items-center justify-center rounded-v2-md text-v2-text-3 transition-colors hover:bg-v2-surface-2 hover:text-v2-text focus-visible:outline-none focus-visible:shadow-v2-focus";
  return (
    <>
      <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={onClose} aria-hidden />
      <aside
        role="dialog"
        aria-label={t("Kuzatuv tafsiloti")}
        className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-v2-border bg-v2-surface text-v2-text shadow-v2-md sm:w-[440px] lg:top-16 lg:z-[25]"
      >
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-v2-border py-3 pl-[22px] pr-3.5">
          <span className="text-v2-small text-v2-text-2">
            {t("Kuzatuv")} · {fmt.dayMonth(o.date)} | {o.time}
          </span>
          <span className="flex gap-0.5">
            {o.canEdit && (
              <button type="button" onClick={onEdit} aria-label={t("Tahrirlash")} title={t("Tahrirlash")} className={iconBtn}>
                <Pencil className="size-4" strokeWidth={1.75} />
              </button>
            )}
            <button type="button" onClick={onClose} aria-label={t("Panelni yopish")} title={t("Panelni yopish")} className={iconBtn}>
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </span>
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-[22px] pb-[22px] pt-[18px]">
          <div className="flex items-center gap-3.5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-v2-brand-bg text-[16px] font-bold text-v2-brand-text" aria-hidden>
              {initialsOf(o.teacher)}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[18px] font-semibold leading-6 text-v2-text">{o.teacher}</span>
              <span className="flex items-center gap-2 text-v2-small text-v2-text-2">
                <FanDot course={o.course} big />
                <span className="min-w-0">{[o.groupName, o.room, o.lessonTime].filter(Boolean).join(" · ")}</span>
              </span>
            </span>
          </div>

          <ScoreBox avg={o.avg}>
            <span>{t("o'rtacha ball · {n} ta mezon", { n: OBS_CRITERIA.length })}</span>
            <span>
              {shortPersonName(o.observer)} · {o.edited ? t("{when} da tahrirlandi", { when }) : t("{when} da saqlandi", { when })}
            </span>
            <SeenPill seen={!!o.seenDay} title={o.seenDay ? t("{when} da ochdi", { when: `${fmt.dayMonth(o.seenDay)} | ${o.seenHm}` }) : undefined} />
          </ScoreBox>

          <CriteriaList scores={o.scores} />
          <NotesBlocks strengths={o.strengths} improve={o.improve} />
          <InfoNote>{t("O'qituvchi bahoni o'z sahifasida ko'radi; ochganida «Ko'rildi» bo'ladi.")}</InfoNote>
        </div>
      </aside>
    </>
  );
}
