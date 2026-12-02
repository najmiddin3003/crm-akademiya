"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, CalendarDays, Check, Clock, Lightbulb, Users, X } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { SegmentSwitch } from "@/components/v2/imtihon/examBits";
import { PageShell, TH } from "@/components/v2/students/lists/listKit";
import V2Select from "@/components/v2/ui/V2Select";
import { ROW_BAR } from "@/components/v2/ui/table";
import { FAN_BG, FAN_BORDER, FAN_TEXT, fanOf } from "@/components/v2/ui/fan";
import { SCHEDULE_DAY_LONG } from "@/constants/groupsSchedule";
import { hhmm, type DayIndex } from "@/components/v2/employees/scheduleUtils";
import { AcademicHead, CourseChip, EmptyNote, FootNote, Initials, KpiRow, LoadError, Panel, Pill, StaffLink, eduFetch } from "./academicBits";
import { computeWorkload, fmtRange, hoursOf, teacherDayLayout, type TeacherLoad, type WGroup } from "./workloadCalc";

// YANGI VERSIYA — O'QUV BO'LIMI → «O'QITUVCHILAR YUKLAMASI» (17-qism, /edu-workload, 02.12.2026). Rasmsiz sahifa
// bo'lmagani uchun eski versiyada ham shu ko'rinish.
//   • manba — GET /api/edu-workload: joriy filialning faol guruhlari (kun, vaqt, xona, o'qituvchi) va a'zolari;
//   • filtr: kurs, o'qituvchi (ikkalasi kartalar, jadval va haftalik chiziqqa birga ta'sir qiladi);
//   • kartalar: o'qituvchilar (nechta guruhda), o'quvchilar (takrorsiz; o'rtacha bir o'qituvchiga), haftalik dars
//     vaqti (har o'qituvchida ustma-ust vaqt bir marta sanaladi), ustma-ust darslar (bir o'qituvchining bir vaqtga
//     tushgan guruhlari; bir xil bo'lak bir necha kunda — bitta);
//   • jadval: o'qituvchi | guruhlar va xona | o'quvchilar | dars kunlari | band vaqt | haftasiga | holat;
//   • haftalik chiziq 08:00–22:00: jadvali AYNAN bir xil kunlar bitta ko'rinishda (Toq kunlar — Du/Chor/Ju),
//     pastda — darssiz kunlar va hamma o'qituvchi bo'sh oraliq.

interface Resp {
  branch: string;
  groups: WGroup[];
}

export default function EduWorkloadV2() {
  const { t, lang, weekdaysShort } = useT();
  const [data, setData] = useState<Resp | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [course, setCourse] = useState("");
  const [teacher, setTeacher] = useState("");
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    let off = false;
    eduFetch<Resp>("/api/edu-workload").then((r) => {
      if (off) return;
      if (r.ok) {
        setData({ branch: r.branch, groups: r.groups });
        setFailed(null);
      } else setFailed(r.error);
    });
    return () => {
      off = true;
    };
  }, [version]);

  const all = useMemo(() => data?.groups ?? [], [data]);
  const filtered = useMemo(() => all.filter((g) => (!course || g.course === course) && (!teacher || g.teacher === teacher)), [all, course, teacher]);
  const w = useMemo(() => computeWorkload(filtered), [filtered]);

  const courseOptions = useMemo(() => [...new Set(all.map((g) => g.course).filter(Boolean))].sort((a, b) => a.localeCompare(b, "uz")).map((x) => ({ value: x, label: x })), [all]);
  const teacherOptions = useMemo(
    () =>
      [...new Set(all.filter((g) => !course || g.course === course).map((g) => g.teacher).filter(Boolean))]
        .sort((a, b) => a.localeCompare(b, "uz"))
        .map((x) => ({ value: x, label: x })),
    [all, course],
  );

  const dayShort = useCallback((d: DayIndex) => weekdaysShort[d] ?? "", [weekdaysShort]);
  const dayLong = useCallback((d: DayIndex) => {
    const s = t(SCHEDULE_DAY_LONG[d] ?? "");
    return lang === "en" ? s : s.toLowerCase();
  }, [t, lang]);
  const joinList = useCallback((xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ${t("va")} ${xs[xs.length - 1]}`), [t]);

  const loading = !data && !failed;
  const teachersN = w.teachers.filter((x) => x.name).length;
  const firstOverlap = w.overlaps[0] ?? null;

  const clusterKey = (days: DayIndex[]) => days.join(",");
  const cluster = w.clusters.find((c) => clusterKey(c.days) === picked) ?? w.clusters[0] ?? null;

  const subtitle = (
    <>
      {t("Kim nechta guruhda va haftasiga necha soat dars beradi")}
      {data?.branch ? ` · ${data.branch}` : ""}
    </>
  );

  const kpis = [
    { key: "t", label: t("O'qituvchilar"), value: teachersN, sub: t("{n} ta guruhda dars beradi", { n: w.groups }), icon: Users },
    {
      key: "p",
      label: t("O'quvchilar"),
      value: w.pupils,
      sub: teachersN ? t("o'rtacha {n} tadan bir o'qituvchiga", { n: Math.round(w.pupils / teachersN) }) : "—",
      icon: Users,
    },
    { key: "h", label: t("Haftalik dars vaqti"), value: hoursOf(w.weeklyMin), unit: t("soat"), sub: t("ustma-ust vaqt bir marta sanaladi"), icon: Clock },
    {
      key: "o",
      label: t("Ustma-ust darslar"),
      value: w.overlaps.length,
      sub: firstOverlap
        ? `${shortOf(firstOverlap.teacher) || t("O'qituvchisiz")} · ${firstOverlap.overlap.days.map((d) => dayShort(d).toLowerCase()).join(", ")} ${fmtRange(firstOverlap.overlap.start, firstOverlap.overlap.end)}`
        : t("bir vaqtga tushgan dars yo'q"),
      icon: AlertTriangle,
      tone: w.overlaps.length ? ("warning" as const) : undefined,
    },
  ];

  const statusOf = (x: TeacherLoad) => {
    if (!x.slots.length) return <Pill tone="neutral">{t("Jadvalsiz")}</Pill>;
    if (!x.overlaps.length)
      return (
        <Pill tone="success" icon={Check}>
          {t("Me'yorda")}
        </Pill>
      );
    const o = x.overlaps[0];
    return (
      <span className="flex flex-col items-start gap-0.5">
        <Pill tone="warning" icon={AlertTriangle}>
          {t("Ustma-ust")}
        </Pill>
        <span className="whitespace-nowrap text-v2-caption text-v2-text-3">
          {t("{range} da {n} guruh", { range: fmtRange(o.start, o.end), n: o.count })}
          {x.overlaps.length > 1 ? ` · +${x.overlaps.length - 1}` : ""}
        </span>
      </span>
    );
  };

  const nameOf = (x: TeacherLoad) => x.name || t("O'qituvchi biriktirilmagan");
  // Bir xil «kurs · xona» chiplari bittaga yig'iladi («×3»): bitta o'qituvchining bir kursdagi guruhlari ko'pincha
  // bitta xonada — aks holda bir xil chip qator-qator takrorlanadi. Guruh nomlari va vaqtlari — sichqoncha ostida.
  const chips = (x: TeacherLoad) => {
    const byText = new Map<string, WGroup[]>();
    for (const g of x.groups) {
      const text = [g.course || g.label, roomShort(g.room)].filter(Boolean).join(" · ");
      byText.set(text, [...(byText.get(text) ?? []), g]);
    }
    return (
      <span className="flex flex-wrap gap-1.5">
        {[...byText].map(([text, gs]) => (
          <CourseChip key={gs[0].id} course={gs[0].course} title={gs.map((g) => `${g.label} · ${g.day} ${g.time}`).join("\n")}>
            {gs.length > 1 ? `${text} ×${gs.length}` : text}
          </CourseChip>
        ))}
      </span>
    );
  };
  const daysText = (x: TeacherLoad) => (x.days.length ? x.days.map(dayShort).join(" · ") : "—");
  const spanText = (x: TeacherLoad) => (x.span ? fmtRange(x.span.start, x.span.end) : "—");

  const table = (
    <Panel label={t("O'qituvchilar")}>
      {/* Keng ekran — jadval (sarlavha qotadi). */}
      <div className="hidden max-h-[70vh] overflow-auto md:block">
        <table className="w-full border-collapse text-v2-body">
          <thead>
            <tr>
              <th className={`${TH} pl-4`}>{t("O'qituvchi")}</th>
              <th className={TH}>{t("Guruhlar va xona")}</th>
              <th className={`${TH} text-right`}>{t("O'quvchilar")}</th>
              <th className={TH}>{t("Dars kunlari")}</th>
              <th className={TH}>{t("Band vaqt")}</th>
              <th className={TH}>{t("Haftasiga")}</th>
              <th className={`${TH} pr-4`}>{t("Holat")}</th>
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 4 }, (_, i) => (
                  <tr key={i} className="border-b border-v2-border" aria-hidden>
                    {Array.from({ length: 7 }, (_, j) => (
                      <td key={j} className="h-16 px-2.5">
                        <div className="h-3 w-20 rounded bg-v2-skeleton" />
                      </td>
                    ))}
                  </tr>
                ))
              : w.teachers.map((x) => (
                  <tr key={x.name || "-"} className={`border-b border-v2-border ${x.overlaps.length ? ROW_BAR.warning : ""}`}>
                    <td className="h-16 py-2 pl-4 pr-2.5">
                      <span className="flex items-center gap-2.5">
                        <Initials name={nameOf(x)} />
                        <span className="flex min-w-0 flex-col">
                          <StaffLink id={x.id} name={nameOf(x)} className="whitespace-nowrap font-semibold text-v2-text" />
                          <span className="text-v2-caption text-v2-text-3">{t("O'qituvchi")}</span>
                        </span>
                      </span>
                    </td>
                    <td className="px-2.5 py-2">{chips(x)}</td>
                    <td className="px-2.5 py-2 text-right tabular-nums">{x.pupils}</td>
                    <td className="whitespace-nowrap px-2.5 py-2">{daysText(x)}</td>
                    <td className="whitespace-nowrap px-2.5 py-2 tabular-nums">{spanText(x)}</td>
                    <td className="whitespace-nowrap px-2.5 py-2">
                      <b className="font-bold tabular-nums">{hoursOf(x.weeklyMin)}</b> <span className="text-v2-text-2">{t("soat")}</span>
                    </td>
                    <td className="py-2 pl-2.5 pr-4">{statusOf(x)}</td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      {/* Telefon — kartochkalar. */}
      <ul className="md:hidden">
        {loading ? (
          <li className="h-24 animate-pulse bg-v2-surface-2" aria-hidden />
        ) : (
          w.teachers.map((x) => (
            <li key={x.name || "-"} className={`flex flex-col gap-2 border-b border-v2-border px-4 py-3 last:border-b-0 ${x.overlaps.length ? ROW_BAR.warning : ""}`}>
              <span className="flex items-start justify-between gap-2">
                <span className="flex min-w-0 items-center gap-2.5">
                  <Initials name={nameOf(x)} />
                  <StaffLink id={x.id} name={nameOf(x)} className="truncate font-semibold text-v2-text" />
                </span>
                {statusOf(x)}
              </span>
              {chips(x)}
              <span className="text-v2-small text-v2-text-2">
                {[daysText(x), spanText(x), `${hoursOf(x.weeklyMin)} ${t("soat")}`, t("{n} o'quvchi", { n: x.pupils })].join(" · ")}
              </span>
            </li>
          ))
        )}
      </ul>
      {!loading && w.unplaced.length > 0 && (
        <div className="border-t border-v2-border px-4 py-2 text-v2-caption text-v2-text-2">{t("{n} ta guruhning kuni yoki vaqti kiritilmagan — haftalik soatga qo'shilmadi.", { n: w.unplaced.length })}</div>
      )}
    </Panel>
  );

  const clusterSub = (days: DayIndex[]) => {
    const names = days.map(dayLong).join(", ");
    if (days.length === 1) return names;
    const same = days.length === 2 ? t("ikkala kun bir xil") : days.length === 3 ? t("har uchala kun bir xil") : t("{n} kunning jadvali bir xil", { n: days.length });
    return `${names} — ${same}`;
  };

  const timeline = cluster ? <Timeline w={w} days={cluster.days} t={t} /> : null;
  const freeText = cluster?.free ? t("{range} oralig'ida hamma o'qituvchi bo'sh — yangi guruh uchun qulay vaqt.", { range: fmtRange(cluster.free.start, cluster.free.end) }) : "";
  const emptyText = w.emptyDays.length ? t("{days} kunlari dars yo'q.", { days: capFirst(joinList(w.emptyDays.map(dayLong))) }) : "";

  return (
    <PageShell flow>
      <AcademicHead page={t("O'qituvchilar yuklamasi")} title={t("O'qituvchilar yuklamasi")} subtitle={subtitle} />

      <div className="flex flex-wrap items-center gap-2">
        <V2Select variant="chip" label={t("Kurs")} value={course} onChange={(v) => { setCourse(v); setTeacher(""); }} options={courseOptions} searchable="auto" />
        <V2Select variant="chip" label={t("O'qituvchi")} value={teacher} onChange={setTeacher} options={teacherOptions} searchable="auto" />
        {(course || teacher) && (
          <button
            type="button"
            onClick={() => {
              setCourse("");
              setTeacher("");
            }}
            className="inline-flex h-9 items-center gap-1 rounded-v2-md px-2 text-v2-small text-v2-text-2 hover:bg-v2-surface-2 hover:text-v2-text"
          >
            <X className="size-3.5" strokeWidth={2} aria-hidden />
            {t("Tozalash")}
          </button>
        )}
      </div>

      {failed && !data ? (
        <LoadError text={failed} onRetry={() => { setFailed(null); setVersion((v) => v + 1); }} />
      ) : (
        <>
          <KpiRow items={kpis} loading={loading} />
          {!loading && w.teachers.length === 0 ? (
            <EmptyNote icon={Users} title={t("Faol guruh topilmadi")} hint={course || teacher ? t("Filtrlarni o'zgartirib ko'ring.") : t("Joriy filialda faol guruh yo'q.")} />
          ) : (
            table
          )}

          {!loading && w.teachers.length > 0 && (
            <Panel
              label={t("Haftalik jadval")}
              title={t("Haftalik jadval")}
              sub={cluster ? clusterSub(cluster.days) : t("jadvalga tushgan dars yo'q")}
              right={
                <span className="flex flex-wrap items-center gap-3">
                  {w.clusters.length > 1 && (
                    <SegmentSwitch<string>
                      label={t("Kunlar")}
                      value={cluster ? clusterKey(cluster.days) : ""}
                      onChange={setPicked}
                      options={w.clusters.map((c) => ({ value: clusterKey(c.days), label: c.days.map(dayShort).join(" · ") }))}
                    />
                  )}
                  <span className="inline-flex items-center gap-2 text-v2-caption text-v2-text-2">
                    <span className="h-2.5 w-3.5 rounded-[3px] border border-dashed border-v2-warning bg-v2-warning-bg" aria-hidden />
                    {t("ustma-ust vaqt")}
                  </span>
                </span>
              }
            >
              {timeline ?? (
                <div className="p-4">
                  <EmptyNote icon={CalendarDays} title={t("Jadvalga tushgan dars yo'q")} hint={t("Guruhlarning kuni yoki vaqti kiritilmagan.")} />
                </div>
              )}
              {(emptyText || freeText) && (
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-v2-border bg-v2-surface-2 px-4 py-3">
                  <FootNote icon={Lightbulb}>{[emptyText, freeText].filter(Boolean).join(" ")}</FootNote>
                </div>
              )}
            </Panel>
          )}
        </>
      )}
    </PageShell>
  );
}

const capFirst = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
/** «205 - xona» → «205» (xona nomi bazada ikki xil yozilgan). */
const roomShort = (room: string) => room.replace(/\s*-\s*xona$/i, "").trim();
/** «Madina Qosimjonova» → «Madina Q.» */
function shortOf(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return p.length < 2 ? (p[0] ?? "") : `${p[0]} ${p[1].charAt(0).toUpperCase()}.`;
}

/** Haftalik chiziq: har o'qituvchi — bitta qator, guruh bloklari vaqt o'qida; ustma-ust bo'lak — sariq uzuq ramka. */
function Timeline({ w, days, t }: { w: ReturnType<typeof computeWorkload>; days: DayIndex[]; t: ReturnType<typeof useT>["t"] }) {
  const day = days[0];
  const { from, to } = w.axis;
  const span = to - from;
  const pct = (m: number) => ((m - from) / span) * 100;
  const ticks: number[] = [];
  for (let m = from; m <= to; m += 120) ticks.push(m);
  if (ticks[ticks.length - 1] !== to) ticks.push(to);
  const rows = w.teachers.filter((x) => x.slots.some((s) => s.day === day));
  const idle = w.teachers.length - rows.length;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px] pb-2">
        <div className="flex pt-2.5">
          <span className="w-[150px] shrink-0 sm:w-[230px]" />
          <span className="relative mr-7 h-[18px] flex-1">
            {ticks.map((m, i) => (
              <span
                key={m}
                className="absolute text-[11.5px] tabular-nums text-v2-text-3"
                style={{ left: `${pct(m)}%`, transform: i === 0 ? "none" : i === ticks.length - 1 ? "translateX(-100%)" : "translateX(-50%)" }}
              >
                {hhmm(m)}
              </span>
            ))}
          </span>
        </div>
        <div className="relative">
          <div aria-hidden className="pointer-events-none absolute inset-y-0 left-[150px] right-7 sm:left-[230px]">
            {ticks.map((m) => (
              <span key={m} className="absolute inset-y-0 w-px bg-v2-border" style={{ left: `${pct(m)}%` }} />
            ))}
          </div>
          {rows.map((x, ri) => {
            const lay = teacherDayLayout(x, day);
            return (
              <div key={x.name || "-"} className={`relative flex items-stretch ${ri ? "border-t border-v2-border" : ""}`}>
                <span className="flex w-[150px] shrink-0 items-center gap-2.5 px-4 sm:w-[230px]">
                  <Initials name={x.name || "?"} size={28} />
                  <span className="truncate text-v2-body font-semibold">{x.name || t("O'qituvchi biriktirilmagan")}</span>
                </span>
                <span className="relative mr-7 min-w-0 flex-1" style={{ height: 10 + lay.lanes * 32 }}>
                  {lay.shade.map((o) => (
                    <span
                      key={`${o.start}-${o.end}`}
                      aria-hidden
                      className="absolute inset-y-1 rounded-v2-md border border-dashed border-v2-warning bg-v2-warning-bg"
                      style={{ left: `calc(${pct(o.start)}% - 4px)`, width: `calc(${pct(o.end) - pct(o.start)}% + 5px)` }}
                    />
                  ))}
                  {lay.blocks.map(({ slot, lane }) => {
                    const f = fanOf(slot.group.course);
                    const title = [slot.group.label, slot.group.room ? t("{room}-xona", { room: roomShort(slot.group.room) }) : "", fmtRange(slot.start, slot.end)].filter(Boolean).join(" · ");
                    return (
                      <span
                        key={slot.group.id}
                        title={title}
                        className={`absolute h-[26px] overflow-hidden whitespace-nowrap rounded-[6px] border px-[7px] text-[11.5px] font-semibold leading-6 ${FAN_BG[f]} ${FAN_BORDER[f]} ${FAN_TEXT[f]}`}
                        style={{ top: 8 + lane * 32, left: `${pct(slot.start)}%`, width: `calc(${pct(slot.end) - pct(slot.start)}% - 3px)` }}
                      >
                        {slot.group.course || slot.group.label}
                      </span>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </div>
        {idle > 0 && <p className="px-4 pt-2 text-v2-caption text-v2-text-3">{t("Bu kunlarda darsi yo'q: {n} ta o'qituvchi", { n: idle })}</p>}
      </div>
    </div>
  );
}
