"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertCircle, AlertTriangle, ArrowRight, BookOpen, CalendarClock, Check, Info, NotebookPen, PenLine } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { PageShell, TH } from "@/components/v2/students/lists/listKit";
import { useProfileFmt } from "@/components/v2/students/profile/profileBits";
import V2MonthNav from "@/components/v2/ui/V2MonthNav";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn } from "@/components/v2/ui/buttons";
import { AcademicHead, EmptyNote, FanDot, FootNote, LoadError, Meter, Panel, Pill, StaffLink, StatusText, TopicNo, eduFetch, type PillTone } from "./academicBits";

// YANGI VERSIYA — O'QUV BO'LIMI → «DARS JURNALI» (17-qism, /edu-journal, 02.12.2026). Rasmsiz eski versiya yo'q —
// ikkala versiyada shu ko'rinish.
//   • manba — GET /api/edu-journal (lib/eduJournal.ts): mavzu va izoh — `lesson_topics`, uy vazifasi — `group_tasks`
//     (o'sha kuni berilgani), davomat — `attendance` (kim/qachon — `attendance_history`);
//   • guruh + oy tanlovi; guruh kartasi — kurs, o'qituvchi, xona, kunlar/vaqt, o'quvchilar, dastur progressi va reja;
//   • jadval: sana | o'tilgan mavzu (dastur raqami) | uy vazifasi | izoh | davomat; tepada «keyingi dars — Rejada»;
//   • o'ngda — joriy filial guruhlari dastur bo'yicha (rejaga mos / N mavzu orqada / «sana» yozilmagan);
//   • «Jurnalga yozish» — o'qituvchining bugungi dars oynasi (/teacher-lesson); faqat guruh o'qituvchisi va rahbarga.

type GroupStatus =
  | { kind: "missing"; date: string }
  | { kind: "behind"; n: number }
  | { kind: "ok" }
  | { kind: "notstarted" }
  | { kind: "noprogram" };

interface JGroup {
  id: number;
  label: string;
  course: string;
  courseId: number | null;
  level: string;
  teacher: string;
  teacherShort: string;
  room: string;
  day: string;
  time: string;
  program: { id: number; total: number; passed: number } | null;
  status: GroupStatus;
}

interface JRow {
  date: string;
  topic: { title: string; no: number | null; by: string; at: string } | null;
  note: string;
  homework: { name: string; note: string }[];
  attendance: { came: number; total: number; by: string; at: string } | null;
}

interface Resp {
  today: string;
  month: string;
  groups: JGroup[];
  selected: {
    group: JGroup & { teacherId: number | null; pupils: number };
    program: { id: number; course: string; level: string; total: number; passed: number; since: string | null; held: number; expected: number; behind: number } | null;
    rows: JRow[];
    next: { date: string; topic: { no: number; title: string } | null } | null;
    writeHref: string | null;
  } | null;
}

const roomShort = (room: string) => room.replace(/\s*-\s*xona\s*$/i, "").trim();
const shortName = (name: string) => {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return p.length < 2 ? (p[0] ?? "") : `${p[0]} ${p[1].charAt(0).toUpperCase()}.`;
};

export default function EduJournalV2({ initialGroupId, initialMonth }: { initialGroupId?: number; initialMonth?: string }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const [query, setQuery] = useState({ gid: initialGroupId ?? 0, month: initialMonth ?? "" });
  const [data, setData] = useState<Resp | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  // Yuklanmoqda — oxirgi javob joriy so'rovga tegishli emas (effekt ichida setState qilinmaydi).
  const reqKey = `${query.gid}|${query.month}|${version}`;
  const [doneKey, setDoneKey] = useState("");
  const loading = doneKey !== reqKey;

  useEffect(() => {
    let off = false;
    const p = new URLSearchParams();
    if (query.gid) p.set("groupId", String(query.gid));
    if (query.month) p.set("month", query.month);
    const key = `${query.gid}|${query.month}|${version}`;
    eduFetch<Resp>(`/api/edu-journal?${p.toString()}`).then((r) => {
      if (off) return;
      setDoneKey(key);
      if (!r.ok) {
        setFailed(r.error);
        return;
      }
      setFailed(null);
      setData({ today: r.today, month: r.month, groups: r.groups, selected: r.selected });
      // Manzil satrida — ochilgan guruh va oy (havolani ulashsa shu ko'rinish ochiladi).
      const u = new URL(window.location.href);
      if (r.selected) u.searchParams.set("groupId", String(r.selected.group.id));
      u.searchParams.set("month", r.month);
      window.history.replaceState(window.history.state, "", u.toString());
    });
    return () => {
      off = true;
    };
  }, [query, version]);

  const sel = data?.selected ?? null;
  const month = data?.month ?? query.month;
  const groupOptions = useMemo(
    () => (data?.groups ?? []).map((g) => ({ value: String(g.id), label: g.teacherShort ? `${g.label} · ${g.teacherShort}` : g.label })),
    [data],
  );

  const pickGroup = (id: number) => setQuery({ gid: id, month: month ?? "" });
  const pickMonth = (m: string) => setQuery({ gid: sel?.group.id ?? query.gid, month: m });

  const writeBtn = sel?.writeHref ? (
    <Link href={sel.writeHref} className={primaryBtn} title={t("Bugungi dars — o'qituvchining dars oynasi")}>
      <PenLine className="size-4" strokeWidth={1.75} aria-hidden />
      {t("Jurnalga yozish")}
    </Link>
  ) : (
    <button type="button" disabled className={`${primaryBtn} cursor-not-allowed opacity-50`} title={t("Jurnalga guruh o'qituvchisi yoki rahbar yozadi")}>
      <PenLine className="size-4" strokeWidth={1.75} aria-hidden />
      {t("Jurnalga yozish")}
    </button>
  );

  const statusView = (s: GroupStatus) => {
    const map: Record<GroupStatus["kind"], { tone: PillTone; icon?: typeof Check; text: string }> = {
      ok: { tone: "success", icon: Check, text: t("rejaga mos") },
      behind: { tone: "warning", icon: AlertTriangle, text: s.kind === "behind" ? t("{n} mavzu orqada", { n: s.n }) : "" },
      missing: { tone: "danger", icon: AlertCircle, text: s.kind === "missing" ? t("{date} yozilmagan", { date: fmt.dayMonth(s.date) }) : "" },
      notstarted: { tone: "info", icon: Info, text: t("dastur boshlanmagan") },
      noprogram: { tone: "neutral", text: t("dastur yo'q") },
    };
    const v = map[s.kind];
    return (
      <StatusText tone={v.tone} icon={v.icon}>
        {v.text}
      </StatusText>
    );
  };

  return (
    <PageShell flow>
      <AcademicHead page={t("Dars jurnali")} title={t("Dars jurnali")} subtitle={t("Har dars uchun: dasturdan o'tilgan mavzu, uy vazifasi va o'qituvchi izohi")} actions={writeBtn} />

      <div className="flex flex-wrap items-center gap-2">
        <V2Select
          variant="value"
          label="Guruh"
          value={sel ? String(sel.group.id) : ""}
          options={groupOptions}
          onChange={(v) => v && pickGroup(Number(v))}
          clearable={false}
          emptyLabel="Tanlanmagan"
          searchable="auto"
        />
        {month && <V2MonthNav value={month} onChange={pickMonth} current={data?.today.slice(0, 7)} />}
      </div>

      {failed && !data ? (
        <LoadError onRetry={() => setVersion((v) => v + 1)} text={failed} />
      ) : !data ? (
        <div className="h-64 rounded-v2-lg bg-v2-skeleton" aria-busy="true" />
      ) : !sel ? (
        <EmptyNote icon={BookOpen} title={t("Faol guruh yo'q")} hint={t("Joriy filialda faol guruh topilmadi")} />
      ) : (
        <div className={`flex flex-col items-start gap-4 lg:flex-row ${loading ? "opacity-60 transition-opacity" : ""}`} aria-busy={loading}>
          <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
            <GroupCard sel={sel} />
            <JournalTable sel={sel} month={month} />
            <FootNote icon={Info}>{t("Jurnal o'qituvchi davomatni belgilagan joyda — guruh sahifasida yoki telefonda — to'ldiriladi.")}</FootNote>
          </div>

          <Panel title={t("Guruhlar bo'yicha")} sub={t("dastur")} label={t("Guruhlar bo'yicha dastur")} className="w-full lg:w-[300px] lg:shrink-0">
            <ul className="max-h-[70vh] divide-y divide-v2-border overflow-y-auto">
              {data.groups.map((g) => {
                const on = g.id === sel.group.id;
                return (
                  <li key={g.id}>
                    <button
                      type="button"
                      onClick={() => pickGroup(g.id)}
                      aria-current={on ? "true" : undefined}
                      className={`flex w-full flex-col gap-1.5 px-3.5 py-3 text-left transition-colors focus-visible:shadow-[inset_0_0_0_2px_var(--v2-brand)] focus-visible:outline-none ${on ? "bg-v2-brand-bg" : "hover:bg-v2-surface-2"}`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="flex min-w-0 flex-col">
                          <span className="flex min-w-0 items-center gap-[7px] text-v2-body font-semibold text-v2-text">
                            <FanDot course={g.course} />
                            <span className="truncate">{g.label}</span>
                          </span>
                          {g.teacherShort && <span className="truncate pl-[15px] text-v2-caption text-v2-text-3">{g.teacherShort}</span>}
                        </span>
                        {g.program && (
                          <span className="whitespace-nowrap text-v2-small tabular-nums text-v2-text-2">
                            <b className="font-semibold text-v2-text">{g.program.passed}</b> / {g.program.total}
                          </span>
                        )}
                      </span>
                      {g.program && <Meter value={g.program.passed} max={g.program.total} label={`${g.label}: ${g.program.passed} / ${g.program.total}`} thin />}
                      {statusView(g.status)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Panel>
        </div>
      )}
    </PageShell>
  );
}

type Sel = NonNullable<Resp["selected"]>;

function GroupCard({ sel }: { sel: Sel }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const g = sel.group;
  const p = sel.program;
  const room = roomShort(g.room);
  const levelName = p ? p.level || t("Umumiy (bosqichsiz)") : "";
  const programHref = g.courseId ? `/edu-program?course=${g.courseId}&level=${encodeURIComponent(p ? p.level : g.level)}` : "/edu-program";

  let plan: { tone: PillTone; icon: typeof Check; text: string };
  if (!p) plan = { tone: "neutral", icon: Info, text: t("Bu kurs va bosqichga dastur kiritilmagan") };
  else if (!p.since) plan = { tone: "info", icon: Info, text: t("Dastur bo'yicha hali mavzu yozilmagan") };
  else if (p.behind > 0)
    plan = {
      tone: "warning",
      icon: AlertTriangle,
      text: t("{k} mavzu orqada — {date}dan beri {n} dars, {m} mavzu", { k: p.behind, date: fmt.dayMonth(p.since), n: p.held, m: p.passed }),
    };
  else plan = { tone: "success", icon: Check, text: t("Rejaga mos — {date}dan beri {n} dars, {m} mavzu", { date: fmt.dayMonth(p.since), n: p.held, m: p.passed }) };

  const meta = [
    g.teacher ? <StaffLink key="t" id={g.teacherId} name={g.teacher} /> : <span key="t">{t("O'qituvchi biriktirilmagan")}</span>,
    room ? <span key="r">{t("{room}-xona", { room })}</span> : null,
    g.day || g.time ? <span key="d">{[g.day ? t(g.day).toLowerCase() : "", g.time].filter(Boolean).join(" ")}</span> : null,
    <span key="p">{t("{n} o'quvchi", { n: g.pupils })}</span>,
  ].filter(Boolean);

  return (
    <section aria-label={t("Guruh")} className="flex flex-wrap items-center justify-between gap-3.5 rounded-v2-lg border border-v2-border bg-v2-surface p-4">
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-[7px] text-[17px] font-semibold leading-6 text-v2-text">
          <FanDot course={g.course} size={9} />
          {g.label}
        </span>
        <span className="flex flex-wrap items-center gap-x-1.5 text-v2-small text-v2-text-2">
          {meta.map((m, i) => (
            <span key={i} className="inline-flex items-center gap-1.5">
              {i > 0 && <span aria-hidden>·</span>}
              {m}
            </span>
          ))}
        </span>
      </span>
      <span className="flex w-full flex-col gap-1.5 sm:w-[340px] sm:shrink">
        {p ? (
          <>
            <span className="flex items-center justify-between gap-2.5 text-v2-small">
              <Link href={programHref} className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-v2-brand-text hover:underline">
                {`${p.course} · ${levelName}`}
              </Link>
              <span className="whitespace-nowrap tabular-nums text-v2-text-2">
                <b className="font-semibold text-v2-text">{p.passed}</b> / {t("{n} mavzu", { n: p.total })}
              </span>
            </span>
            <Meter value={p.passed} max={p.total} label={`${g.label}: ${p.passed} / ${p.total}`} />
          </>
        ) : (
          <Link href={programHref} className="inline-flex items-center gap-1 text-v2-small font-semibold text-v2-brand-text hover:underline">
            {t("Dastur qo'shish")}
            <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden />
          </Link>
        )}
        <StatusText tone={plan.tone} icon={plan.icon}>
          {plan.text}
        </StatusText>
      </span>
    </section>
  );
}

function JournalTable({ sel, month }: { sel: Sel; month: string }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const g = sel.group;
  const written = sel.rows.filter((r) => r.topic).length;
  const nextText = sel.next
    ? sel.next.topic
      ? `${sel.next.topic.no}. ${sel.next.topic.title}`
      : sel.program
        ? t("Dastur mavzulari tugagan")
        : t("Dastur kiritilmagan — mavzu erkin yoziladi")
    : "";

  const topicCell = (r: JRow) =>
    r.topic ? (
      <span className="flex items-start gap-2">
        {r.topic.no !== null && <TopicNo course={g.course} no={r.topic.no} />}
        <span className="min-w-0 text-v2-text">{r.topic.title}</span>
      </span>
    ) : r.attendance ? (
      <StatusText tone="danger" icon={AlertCircle}>
        {t("Mavzu yozilmagan")}
      </StatusText>
    ) : (
      <span className="text-v2-text-3">—</span>
    );
  const hwCell = (r: JRow) =>
    r.homework.length ? (
      <span className="flex flex-col gap-0.5">
        {r.homework.map((h, i) => (
          <span key={i} className="text-v2-text-2">
            {h.name}
            {h.note && <span className="text-v2-text-3">{` — ${h.note}`}</span>}
          </span>
        ))}
      </span>
    ) : (
      <span className="text-v2-text-3">—</span>
    );
  const attCell = (r: JRow) =>
    r.attendance ? (
      <span className="flex flex-col">
        <span className="whitespace-nowrap tabular-nums text-v2-text-2">
          <b className="font-semibold text-v2-text">{r.attendance.came}</b> / {t("{n} keldi", { n: r.attendance.total })}
        </span>
        {(r.attendance.by || r.attendance.at) && (
          <span className="whitespace-nowrap text-v2-caption text-v2-text-3">{[shortName(r.attendance.by), r.attendance.at].filter(Boolean).join(" · ")}</span>
        )}
      </span>
    ) : (
      <span className="text-v2-text-3">{t("Belgilanmagan")}</span>
    );

  return (
    <Panel title={fmt.monthName(month)} sub={t("{n} ta dars yozilgan", { n: written })} label={t("Jurnal")}>
      {!sel.rows.length && !sel.next ? (
        <div className="p-4">
          <EmptyNote icon={NotebookPen} title={t("Bu oyda dars yozuvi yo'q")} hint={t("Davomat, mavzu yoki uy vazifasi yozilgan kunlar shu yerda chiqadi")} />
        </div>
      ) : (
        <>
          <div className="hidden max-h-[70vh] overflow-auto md:block">
            <table className="w-full border-collapse text-v2-body">
              <thead>
                <tr>
                  <th scope="col" className={`${TH} pl-4`}>
                    {t("Sana")}
                  </th>
                  <th scope="col" className={`${TH} w-[27%]`}>
                    {t("O'tilgan mavzu")}
                  </th>
                  <th scope="col" className={`${TH} w-[28%]`}>
                    {t("Uy vazifasi")}
                  </th>
                  <th scope="col" className={`${TH} w-[22%]`}>
                    {t("Izoh")}
                  </th>
                  <th scope="col" className={TH}>
                    {t("Davomat")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-v2-border">
                {sel.next && (
                  <tr className="bg-v2-surface-2">
                    <td className="h-[54px] whitespace-nowrap py-2 pl-4 pr-3 align-middle">
                      <span className="flex flex-col">
                        <span className="font-semibold text-v2-text-2">{fmt.dayMonth(sel.next.date)}</span>
                        <span className="text-v2-caption text-v2-text-3">{`${fmt.weekday(sel.next.date)} · ${t("keyingi dars")}`}</span>
                      </span>
                    </td>
                    <td colSpan={4} className="px-3 py-2 align-middle">
                      <span className="flex flex-wrap items-center gap-2 text-v2-text-2">
                        {sel.next.topic && (
                          <Pill tone="info" icon={CalendarClock}>
                            {t("Rejada")}
                          </Pill>
                        )}
                        <span>{nextText}</span>
                      </span>
                    </td>
                  </tr>
                )}
                {sel.rows.map((r) => (
                  <tr key={r.date} className="align-top">
                    <td className="whitespace-nowrap py-3 pl-4 pr-3">
                      <span className="flex flex-col">
                        <span className="font-semibold text-v2-text">{fmt.dayMonth(r.date)}</span>
                        <span className="text-v2-caption text-v2-text-3">{[fmt.weekday(r.date), g.time].filter(Boolean).join(" · ")}</span>
                      </span>
                    </td>
                    <td className="px-3 py-3">{topicCell(r)}</td>
                    <td className="px-3 py-3">{hwCell(r)}</td>
                    <td className="px-3 py-3 text-v2-text-2">{r.note || <span className="text-v2-text-3">—</span>}</td>
                    <td className="px-3 py-3">{attCell(r)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="divide-y divide-v2-border md:hidden">
            {sel.next && (
              <li className="flex flex-col gap-1.5 bg-v2-surface-2 px-4 py-3">
                <span className="text-v2-small font-semibold text-v2-text-2">{`${fmt.dayMonth(sel.next.date)} · ${t("keyingi dars")}`}</span>
                <span className="flex flex-wrap items-center gap-2 text-v2-small text-v2-text-2">
                  {sel.next.topic && (
                    <Pill tone="info" icon={CalendarClock}>
                      {t("Rejada")}
                    </Pill>
                  )}
                  <span>{nextText}</span>
                </span>
              </li>
            )}
            {sel.rows.map((r) => (
              <li key={r.date} className="flex flex-col gap-2 px-4 py-3 text-v2-small">
                <span className="flex items-start justify-between gap-3">
                  <span className="flex flex-col">
                    <span className="font-semibold text-v2-text">{fmt.dayMonth(r.date)}</span>
                    <span className="text-v2-caption text-v2-text-3">{fmt.weekday(r.date)}</span>
                  </span>
                  {attCell(r)}
                </span>
                {topicCell(r)}
                {r.homework.length > 0 && (
                  <span className="flex flex-col gap-0.5">
                    <span className="text-v2-caption text-v2-text-3">{t("Uy vazifasi")}</span>
                    {hwCell(r)}
                  </span>
                )}
                {r.note && (
                  <span className="flex flex-col gap-0.5">
                    <span className="text-v2-caption text-v2-text-3">{t("Izoh")}</span>
                    <span className="text-v2-text-2">{r.note}</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
