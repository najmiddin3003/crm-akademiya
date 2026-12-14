"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ClipboardList, GraduationCap, Link2, Moon, RotateCw, Search, SearchX, Sun } from "lucide-react";
import { useLang, useT } from "@/components/shared/Language";
import { useTheme } from "@/components/shared/Theme";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import { dayMonthLabel } from "@/components/v2/ui/V2DateRange";
import { FAN_DOT, fanOf } from "@/components/v2/ui/fan";
import { ScoreBar, examBand } from "@/components/v2/imtihon/examBits";
import { Podium, RankKpis } from "@/components/v2/imtihon/rankingBits";
import { CENTER_LOGO, CENTER_NAME } from "@/lib/center";
import { LANGS, type Lang } from "@/lib/i18n";
import { LANGS as LANG_LABELS } from "@/lib/navbar";
import type { PublicExam, PublicExamStudent, PublicGroupResults } from "@/lib/imtihon";
import { examGroupTitle, matchesQuery, podiumOf, rankRowOfPublic, type PublicCenterRanking as CenterData, type RankRow } from "@/lib/examRanking";

// OMMAVIY IMTIHON NATIJALARI — YANGI DIZAYN (111-qism, 13.12.2026). Eski
// components/imtihon/PublicResultsPage.tsx (+ PublicCenterRanking.tsx) o'rniga: o'sha props, o'sha
// ko'rinishlar (results — guruh, center — markaz reytingi, nolink, badlink, error), o'sha
// so'rovlar (`?oy=` manzilga yoziladi, markazda oy/fan serverdan `router.replace` bilan).
// Farqi — TELEFON BIRINCHI: ota-ona telefonda ochadi, shuning uchun jadval o'rniga katta
// raqamli qatorlar (o'rin · ism · katta foiz · to'g'ri javoblar), gorizontal siljish yo'q.
// Tanlangan qismlar (`data.show`) markazda eskisidek hurmat qilinadi; telefon faqat guruhda
// (serverda oxirgi 4 raqamgacha yashirilgan). Route: app/natijalar/** (`?classic=1` — eskisi).

const MONTH_RE = /^(\d{4})-(\d{2})$/;
const STEP = 100;

type LinkKind = "group" | "center";

export type PublicResultsV2Props =
  | { view: "results"; data: PublicGroupResults; month: string | null }
  | { view: "center"; data: CenterData }
  | { view: "badlink"; kind?: LinkKind }
  | { view: "nolink" | "error" };

function dateOfIso(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}

/** O'rin — teng natija teng o'rin: 90, 85, 85, 70 → 1, 2, 2, 4. */
function ranksOf(students: PublicExamStudent[]): number[] {
  return students.map((s) => 1 + students.filter((x) => x.pct > s.pct).length);
}

function Rank({ rank, pct }: { rank: number; pct: number }) {
  const top = rank <= 3 && pct > 0;
  return (
    <span
      className={`inline-flex size-9 shrink-0 items-center justify-center rounded-v2-md text-v2-body font-semibold tabular-nums ${
        top ? (rank === 1 ? "bg-v2-warning-bg text-v2-warning" : "bg-v2-brand-bg text-v2-brand-text") : "bg-v2-surface-2 text-v2-text-2"
      }`}
    >
      {rank}
    </span>
  );
}

/** Katta foiz (past natija — ogohlantirish rangida) va ostida to'g'ri javoblar. */
function Score({ pct, correct, total }: { pct: number; correct?: number; total?: number }) {
  return (
    <div className="shrink-0 text-right">
      <div className={`text-[1.375rem] font-semibold leading-7 tabular-nums ${examBand(pct) === "low" ? "text-v2-warning" : "text-v2-text"}`}>{pct}%</div>
      {correct !== undefined && total !== undefined && (
        <div className="text-v2-caption tabular-nums text-v2-text-2">
          {correct} / {total}
        </div>
      )}
    </div>
  );
}

function EmptyCard({ icon, title, text, children }: { icon: React.ReactNode; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-v2-lg border border-v2-border bg-v2-surface px-6 py-10 text-center shadow-v2-sm">
      <span className="flex size-10 items-center justify-center rounded-v2-md bg-v2-surface-2 text-v2-text-3">{icon}</span>
      <div className="text-v2-section text-v2-text">{title}</div>
      {text && <p className="max-w-sm text-v2-small text-v2-text-2">{text}</p>}
      {children}
    </div>
  );
}

/** Logotip, til va mavzu. */
function TopBar() {
  const { t } = useT();
  const [lang, setLang] = useLang();
  const [isDark, toggleTheme] = useTheme();
  return (
    <div className="flex items-center justify-between gap-3">
      {CENTER_LOGO ? (
        <span className="inline-flex h-9 shrink-0 items-center rounded-v2-md bg-v2-logo px-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- statik logotip, o'lchami klassda */}
          <img src={CENTER_LOGO} alt={t(CENTER_NAME)} width={382} height={95} className="h-6 w-auto" />
        </span>
      ) : (
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-v2-md bg-v2-logo text-white">
            <GraduationCap className="size-5" strokeWidth={1.75} aria-hidden />
          </span>
          <span className="truncate text-v2-section text-v2-text">{t(CENTER_NAME)}</span>
        </span>
      )}
      <div className="flex shrink-0 items-center gap-2">
        <div role="group" aria-label={t("Til")} className="flex h-9 items-center gap-0.5 rounded-v2-md border border-v2-border-strong bg-v2-surface p-0.5">
          {LANGS.map((code: Lang) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              className={`h-full rounded-v2-sm px-2.5 text-v2-small font-semibold transition-colors focus-visible:shadow-v2-focus focus-visible:outline-none ${
                lang === code ? "bg-v2-brand-bg text-v2-brand-text" : "text-v2-text-2 hover:text-v2-text"
              }`}
            >
              {LANG_LABELS[code].short}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          aria-label={isDark ? t("Kunduzgi rejim") : t("Tungi rejim")}
          title={isDark ? t("Kunduzgi rejim") : t("Tungi rejim")}
          className={secondaryIcon}
        >
          {isDark ? <Sun className="size-4" strokeWidth={1.75} aria-hidden /> : <Moon className="size-4" strokeWidth={1.75} aria-hidden />}
        </button>
      </div>
    </div>
  );
}

export default function PublicResultsPageV2(props: PublicResultsV2Props) {
  return (
    <div data-ui="v2" className="min-h-dvh bg-v2-bg font-v2 text-v2-body text-v2-text">
      <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-4 pb-10 pt-4 sm:px-6 sm:pt-6">
        <TopBar />
        {props.view === "results" ? (
          <GroupResults data={props.data} initialMonth={props.month} />
        ) : props.view === "center" ? (
          <CenterResults data={props.data} />
        ) : (
          <Notice view={props.view} kind={props.view === "badlink" ? props.kind : undefined} />
        )}
      </div>
    </div>
  );
}

/** Natija ko'rinmaydigan holatlar: kalitsiz manzil, noto'g'ri havola, baza yiqildi. */
function Notice({ view, kind = "group" }: { view: "nolink" | "badlink" | "error"; kind?: LinkKind }) {
  const { t } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <>
      <h1 className="text-v2-page text-v2-text">{kind === "center" ? t("Markaz reytingi") : t("Imtihon natijalari")}</h1>
      {view === "error" ? (
        <EmptyCard icon={<RotateCw className="size-5" strokeWidth={1.75} aria-hidden />} title={t("Natijalarni yuklab bo'lmadi")} text={t("Internet aloqasini tekshirib, qayta urinib ko'ring.")}>
          <button type="button" onClick={() => startTransition(() => router.refresh())} disabled={pending} className={`${primaryBtn} mt-2 disabled:opacity-60`}>
            {t("Qayta urinish")}
          </button>
        </EmptyCard>
      ) : view === "badlink" ? (
        <EmptyCard
          icon={<SearchX className="size-5" strokeWidth={1.75} aria-hidden />}
          title={t("Havola topilmadi")}
          text={
            kind === "center"
              ? t("Havola noto'g'ri yoki eskirgan. Administratordan reyting havolasini qayta so'rang.")
              : t("Havola noto'g'ri yoki eskirgan. O'qituvchingizdan guruh havolasini qayta so'rang.")
          }
        />
      ) : (
        <EmptyCard
          icon={<Link2 className="size-5" strokeWidth={1.75} aria-hidden />}
          title={t("Guruh havolasini oching")}
          text={t("Natijalar har bir guruh uchun alohida havola bilan ochiladi — uni o'qituvchingiz yoki administrator yuboradi.")}
        />
      )}
    </>
  );
}

function GroupResults({ data, initialMonth }: { data: PublicGroupResults; initialMonth: string | null }) {
  const { t, months } = useT();
  const [month, setMonth] = useState(initialMonth);

  const monthLabel = (m: string) => {
    const x = MONTH_RE.exec(m);
    return x ? `${months[Number(x[2]) - 1]} ${x[1]}` : m;
  };
  // Sarhisoblar serverda yangisi birinchi tartiblangan — oylar ham shu tartibda.
  const monthList = useMemo(() => [...new Set(data.exams.map((e) => e.month))], [data.exams]);
  const shown = data.exams.filter((e) => e.month === month);
  const title = /^\d+$/.test(data.groupName) ? t("{n}-guruh", { n: data.groupName }) : data.groupName || data.groupLabel;

  /** Oy shu yerda almashadi; manzil ham (`?oy=`) — havolani shu holicha ulashsa o'sha oy ochiladi. */
  function pickMonth(m: string) {
    if (!m || m === month) return;
    setMonth(m);
    const url = new URL(window.location.href);
    url.searchParams.set("oy", m);
    window.history.replaceState(window.history.state, "", url);
  }

  return (
    <>
      <header>
        <h1 className="text-v2-page text-v2-text">{t("Imtihon natijalari")}</h1>
        <p className="mt-1.5 flex min-w-0 items-center gap-2 text-v2-body">
          <span className={`size-2 shrink-0 rounded-full ${FAN_DOT[fanOf(data.course)]}`} aria-hidden />
          <span className="min-w-0">
            <span className="font-semibold text-v2-text">{data.course}</span>
            <span className="text-v2-text-2">
              {" · "}
              {title}
              {data.level ? ` · ${t(data.level)}` : ""}
            </span>
          </span>
        </p>
      </header>

      {!month ? (
        <EmptyCard icon={<ClipboardList className="size-5" strokeWidth={1.75} aria-hidden />} title={t("Hozircha natijalar yo'q")} text={t("Imtihon natijalari kiritilgach shu yerda ko'rinadi.")} />
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-v2-section text-v2-text">{t("{month} natijalari", { month: monthLabel(month) })}</h2>
            {monthList.length > 1 && (
              <V2Select
                variant="value"
                label={t("Oy")}
                value={month}
                onChange={pickMonth}
                options={monthList.map((m) => ({ value: m, label: monthLabel(m) }))}
                searchable={false}
                clearable={false}
              />
            )}
          </div>
          {/* Oyda bir nechta sarhisob (boshqa fan yoki qayta topshirish) yoki fani sarlavhadagidan
              boshqa — blok o'z fanini yozadi, aks holda ular bir-biridan ajralmaydi. */}
          {shown.map((exam) => (
            <ExamBlock key={exam.id} exam={exam} showCourse={shown.length > 1 || exam.course !== data.course} />
          ))}
        </>
      )}
    </>
  );
}

/** Bitta sarhisob: guruh o'rtachasi (katta), sana · ustoz · savollar va o'quvchilar qatorlari (o'rin bo'yicha). */
function ExamBlock({ exam, showCourse }: { exam: PublicExam; showCourse: boolean }) {
  const { t } = useT();
  const [lang] = useLang();
  const d = dateOfIso(exam.date);
  const ranks = ranksOf(exam.students);
  const stats = [
    { label: t("Sana"), value: d ? dayMonthLabel(d, lang) : exam.date },
    { label: t("Ustoz"), value: exam.teacher || "—" },
    { label: t("Savollar soni"), value: String(exam.total) },
  ];

  return (
    <section className="flex flex-col gap-3">
      {showCourse && (
        <h3 className="flex items-center gap-2 text-v2-body font-semibold text-v2-text">
          <span className={`size-2 shrink-0 rounded-full ${FAN_DOT[fanOf(exam.course)]}`} aria-hidden />
          {exam.course}
        </h3>
      )}
      <div className="rounded-v2-lg border border-v2-border bg-v2-surface p-4 shadow-v2-sm">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <div className="text-v2-small font-medium text-v2-text-2">{t("Guruh o'rtachasi")}</div>
            <div className="mt-0.5 text-[2rem] font-semibold leading-10 tabular-nums text-v2-text">{exam.avgPct}%</div>
          </div>
          <ScoreBar pct={exam.avgPct} className="mb-3 w-24 sm:w-40" />
        </div>
        <dl className="mt-3 grid grid-cols-3 gap-3 border-t border-v2-border pt-3">
          {stats.map((k) => (
            <div key={k.label} className="min-w-0">
              <dt className="truncate text-v2-caption text-v2-text-2">{k.label}</dt>
              <dd className="mt-0.5 truncate text-v2-small font-semibold tabular-nums text-v2-text" title={k.value}>
                {k.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <ul aria-label={t("O'quvchilar natijasi")} className="divide-y divide-v2-border overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
        {exam.students.map((s, i) => (
          <li key={i} className="flex items-center gap-3 px-3 py-3">
            <Rank rank={ranks[i]} pct={s.pct} />
            <div className="min-w-0 flex-1">
              <div className="break-words text-v2-body font-semibold text-v2-text">{s.name}</div>
              {s.phone && <div className="mt-0.5 text-v2-caption tabular-nums tracking-wide text-v2-text-2">{s.phone}</div>}
              <ScoreBar pct={s.pct} className="mt-2 w-full" />
            </div>
            <Score pct={s.pct} correct={s.correct} total={exam.total} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Markaz reytingi: oy/fan serverda (`?oy=`, `?fan=`), qidiruv shu yerda; faqat `data.show` qismlari. */
function CenterResults({ data }: { data: CenterData }) {
  const { t, months } = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [query, setQuery] = useState("");
  const { show } = data;

  // Qatorlar serverda o'rin tartibida (tanlangan fan ichida); jadval yashirin bo'lsa — faqat uchlik.
  const ranked = useMemo(() => data.rows.map(rankRowOfPublic), [data.rows]);
  const podium = useMemo(() => (show.podium ? podiumOf(ranked) : []), [ranked, show.podium]);
  const q = show.table ? query.trim() : "";
  const visible = useMemo(() => (q ? ranked.filter((r) => matchesQuery(r, q)) : ranked), [ranked, q]);

  // Ko'rsatilgan qatorlar soni — oy, fan yoki qidiruv almashsa boshidan (effektsiz: kalit bilan).
  const resetKey = [data.month, data.course, q].join("\u0001");
  const [shownState, setShownState] = useState({ key: resetKey, n: STEP });
  const shown = shownState.key === resetKey ? shownState.n : STEP;
  const rows = visible.slice(0, shown);

  const monthLabel = (m: string) => {
    const x = MONTH_RE.exec(m);
    return x ? `${months[Number(x[2]) - 1]} ${x[1]}` : m;
  };
  const courseOptions = data.courses.map((c) => ({ value: c.name, label: c.name, hint: String(c.n) }));

  /** Guruh qatori — guruh va/yoki bosqich (ikkalasi ham yashirin bo'lsa yo'q). */
  const groupCol = show.group || show.level;
  const groupText = (r: RankRow) => [examGroupTitle(r, t), r.level ? t(r.level) : ""].filter(Boolean).join(" · ");

  /** Oy yoki fan serverdan keladi — manzil yangilanib sahifa qayta chiziladi (qolgan parametrlar saqlanadi). */
  function go(change: { oy?: string; fan?: string }) {
    const url = new URL(window.location.href);
    if (change.oy !== undefined) url.searchParams.set("oy", change.oy);
    if (change.fan !== undefined) {
      if (change.fan) url.searchParams.set("fan", change.fan);
      else url.searchParams.delete("fan");
    }
    startTransition(() => router.replace(`${url.pathname}${url.search}`, { scroll: false }));
  }

  const toolbar = (data.months.length > 1 ? 1 : 0) + (courseOptions.length > 1 ? 1 : 0) + (show.table ? 1 : 0) > 0;
  const noResults = (
    <EmptyCard icon={<ClipboardList className="size-5" strokeWidth={1.75} aria-hidden />} title={t("Hozircha natijalar yo'q")} text={t("Imtihon natijalari kiritilgach shu yerda ko'rinadi.")} />
  );

  return (
    <>
      <header>
        <h1 className="text-v2-page text-v2-text">{t("Markaz reytingi")}</h1>
        {data.branchName && <p className="mt-1 text-v2-body text-v2-text-2">{data.branchName}</p>}
      </header>

      {!data.month ? (
        noResults
      ) : (
        <>
          {toolbar && (
            <div className="flex flex-wrap items-center gap-2">
              {data.months.length > 1 && (
                <V2Select
                  variant="value"
                  label={t("Oy")}
                  value={data.month}
                  onChange={(m) => m && m !== data.month && go({ oy: m })}
                  options={data.months.map((m) => ({ value: m, label: monthLabel(m) }))}
                  searchable={false}
                  clearable={false}
                />
              )}
              {courseOptions.length > 1 && (
                <V2Select variant="chip" label={t("Fan")} value={data.course} onChange={(c) => c !== data.course && go({ fan: c })} options={courseOptions} />
              )}
              {show.table && (
                <div className="relative w-full">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-v2-text-3" strokeWidth={1.75} aria-hidden />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t("Ism bo'yicha qidirish")}
                    aria-label={t("O'quvchini qidirish")}
                    className="h-11 w-full rounded-v2-md border border-v2-border-field bg-v2-surface! pl-9 pr-3 text-v2-body text-v2-text placeholder:text-v2-text-3 transition-[border-color,box-shadow] focus:border-v2-brand focus:shadow-v2-focus focus:outline-none"
                  />
                </div>
              )}
            </div>
          )}

          {/* Oy yoki fan almashayotganda (serverdan) — eski natija xira turadi. */}
          <div aria-busy={pending} className={`flex flex-col gap-4 transition-opacity ${pending ? "opacity-60" : ""}`}>
            {/* Ro'yxat yo'q bo'lsa oy nomi uning sarlavhasida ham yo'q — shu yerda. */}
            {!show.table && <h2 className="text-v2-section text-v2-text">{t("{month} natijalari", { month: monthLabel(data.month) })}</h2>}
            {show.kpis && data.stats && <RankKpis stats={data.stats} />}
            {podium.length > 0 && <Podium places={podium} showCorrect={show.correct} />}
            {!show.table && podium.length === 0 && noResults}

            {show.table && (
              <section className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-4 py-3">
                  <h2 className="text-v2-section text-v2-text">{t("{month} natijalari", { month: monthLabel(data.month) })}</h2>
                  <p className="text-v2-small text-v2-text-2">
                    {t("{n} natija", { n: ranked.length })} · {t("foiz bo'yicha, teng natija — teng o'rin")}
                  </p>
                </div>
                {visible.length === 0 ? (
                  <div className="border-t border-v2-border p-4">
                    {q ? (
                      <EmptyCard icon={<SearchX className="size-5" strokeWidth={1.75} aria-hidden />} title={t("Hech narsa topilmadi")} text={t("Ism to'g'ri yozilganini tekshiring.")}>
                        <button type="button" onClick={() => setQuery("")} className={`${secondaryBtn} mt-2`}>
                          {t("Qidiruvni tozalash")}
                        </button>
                      </EmptyCard>
                    ) : (
                      noResults
                    )}
                  </div>
                ) : (
                  <>
                    <ul aria-label={t("O'quvchilar natijasi")} className="divide-y divide-v2-border border-t border-v2-border">
                      {rows.map((r) => {
                        const meta = [
                          show.course ? r.course : "",
                          groupCol ? groupText(r) : "",
                          show.teacher && r.teacher ? t("Ustoz: {teacher}", { teacher: r.teacher }) : "",
                        ].filter(Boolean);
                        return (
                          <li key={r.key} className="flex items-center gap-3 px-3 py-3">
                            <Rank rank={r.rank} pct={r.pct} />
                            <div className="min-w-0 flex-1">
                              <div className="break-words text-v2-body font-semibold text-v2-text">{r.name}</div>
                              {meta.length > 0 && <div className="mt-0.5 text-v2-caption text-v2-text-2">{meta.join(" · ")}</div>}
                              <ScoreBar pct={r.pct} className="mt-2 w-full" />
                            </div>
                            <Score pct={r.pct} correct={show.correct ? r.correct : undefined} total={show.correct ? r.total : undefined} />
                          </li>
                        );
                      })}
                    </ul>
                    {visible.length > rows.length && (
                      <div className="border-t border-v2-border p-3 text-center">
                        <button type="button" onClick={() => setShownState({ key: resetKey, n: shown + STEP })} className={secondaryBtn}>
                          {t("Yana ko'rsatish ({n} ta qoldi)", { n: visible.length - rows.length })}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </section>
            )}
          </div>
        </>
      )}
    </>
  );
}
