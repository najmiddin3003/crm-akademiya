"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ArrowRight, Cake, CalendarDays, ChevronLeft, ChevronRight, MessageSquareText, Phone, TriangleAlert } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { formatPhoneDisplay } from "@/components/auth/PhoneField";
import type { HrEmployeeFull } from "@/components/employees/employeeExtras";
import { employeeRoleLabel, useRoleNames } from "@/components/employees/useRoleNames";
import { ROLE_LABELS } from "@/constants/employees";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Segmented } from "@/components/v2/form/fields";
import { useShell } from "@/components/v2/shell/ShellContext";
import { SMS_PAGES, initialsOf, profileHref } from "@/components/v2/shell/BirthdaysPopoverV2";
import { PageHead, PageShell } from "@/components/v2/students/lists/listKit";
import { secondaryBtn } from "@/components/v2/ui/buttons";
import V2MonthNav from "@/components/v2/ui/V2MonthNav";
import { useStaff } from "@/hooks/useStaff";
import { useStudents } from "@/hooks/useStudents";
import { buildBirthdays, celebrationDay, daysInMonth, firstWeekdayOffset, type BirthdayPerson, type PersonKind } from "@/lib/birthdays";
import { MONTHS, WEEKDAYS_FULL, WEEKDAYS_SHORT, type Lang } from "@/lib/i18n";
import { hasSectionPermission, isPathAllowed } from "@/lib/permissions";
import { pupilFullName } from "@/lib/pupilsData";
import { toUz } from "@/lib/uzTime";

// YANGI VERSIYA — TUG'ILGAN KUNLAR SAHIFASI (/birthdays, 61-qism, rasmsiz — yuqori paneldagi
// tort oynasi uslubida). Eski versiya — components/birthdays/BirthdaysPage.tsx (o'zgarmadi).
//
// MA'LUMOT tort oynasi va eski sahifa bilan BITTA: o'quvchilar /api/pupils dan (sanasi
// kiritilganlar, joriy filial), xodimlar /api/hr-employees/ref dan (arxivdagilarsiz).
//
// • Oylik — dushanbadan boshlanadigan kalendar (katakda 3 tagacha ism, qolgani «+N ta yana»);
//   telefonda kalendar sig'maydi — o'rniga shu oyning kunma-kun ro'yxati.
// • Yillik — 12 oy kartasi; karta bosilsa o'sha oy ochiladi.
// • Kun bosilsa — o'ngdan panel: ism (profilga), kim ekani, telefon; BUGUNGI o'quvchiga
//   «Tabriklash» (SMS — tort oynasidagidek, SMS yuborish ruxsati borlarga).
// • 29-fevralda tug'ilganlar kabisa bo'lmagan yilda 28-fevralda (lib/birthdays.ts).

const SmsDialogV2 = dynamic(() => import("@/components/v2/students/SmsDialogV2"), { ssr: false });

type Kind = PersonKind | "all";
type View = "month" | "year";

const ROLE_LABEL_MAP = ROLE_LABELS as Record<string, string>;
/** Kalendar katagida ko'rinadigan ism soni. */
const PER_CELL = 3;
/** Yillik kartada ko'rinadigan ism soni. */
const PER_MONTH_CARD = 6;
/** Dushanbadan boshlab — WEEKDAYS_SHORT yakshanbadan boshlanadi. */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

/** 6733 → «6 733». */
const fmtInt = (n: number) => Math.round(n).toLocaleString("ru-RU").replace(/[  ,]/g, " ");

/** «12-dekabr, shanba» (inglizchada «Saturday, December 12»). */
function dayTitle(lang: Lang, year: number, month: number, day: number): string {
  const name = MONTHS[lang][month - 1] ?? "";
  const weekday = WEEKDAYS_FULL[lang][(new Date(year, month - 1, day).getDay() + 6) % 7] ?? "";
  if (lang === "en") return `${weekday}, ${name} ${day}`;
  return `${day}-${name.toLowerCase()}, ${weekday.toLowerCase()}`;
}

const chipTone = (p: BirthdayPerson) => (p.kind === "employee" ? "bg-v2-violet-bg text-v2-violet" : "bg-v2-brand-bg text-v2-brand-text");

const navArrow =
  "inline-flex h-full w-8 items-center justify-center text-v2-text-2 transition-colors hover:bg-v2-surface-2 hover:text-v2-text focus-visible:shadow-[inset_0_0_0_2px_var(--v2-brand)] focus-visible:outline-none";

/** «‹ 2026 ›» — yillik ko'rinish uchun (V2MonthNav uslubida). */
function YearNav({ value, onChange }: { value: number; onChange: (y: number) => void }) {
  const { t } = useT();
  return (
    <div className="inline-flex h-9 shrink-0 items-stretch overflow-hidden rounded-v2-md border border-v2-border-strong bg-v2-surface">
      <button type="button" onClick={() => onChange(value - 1)} aria-label={t("Oldingi yil")} title={t("Oldingi yil")} className={navArrow}>
        <ChevronLeft className="size-4" strokeWidth={1.75} aria-hidden />
      </button>
      <span className="inline-flex items-center gap-2 px-2 text-v2-body font-semibold tabular-nums text-v2-text">
        <CalendarDays className="size-4 text-v2-text-2" strokeWidth={1.75} aria-hidden />
        {value}
      </span>
      <button type="button" onClick={() => onChange(value + 1)} aria-label={t("Keyingi yil")} title={t("Keyingi yil")} className={navArrow}>
        <ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
      </button>
    </div>
  );
}

function PersonRow({ p, sub, linked, action }: { p: BirthdayPerson; sub: string; linked: boolean; action?: ReactNode }) {
  return (
    <li className="flex items-center gap-3 py-2.5">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-v2-full text-v2-caption font-semibold ${chipTone(p)}`} aria-hidden>
        {initialsOf(p.name)}
      </span>
      <span className="min-w-0 flex-1">
        {linked ? (
          <Link href={profileHref(p)} className="block truncate text-v2-body font-semibold text-v2-text hover:underline">
            {p.name}
          </Link>
        ) : (
          <span className="block truncate text-v2-body font-semibold text-v2-text">{p.name}</span>
        )}
        <span className="block text-v2-caption text-v2-text-3">{sub}</span>
        {p.phone && (
          <a
            href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}
            className="mt-0.5 inline-flex items-center gap-1 text-v2-caption tabular-nums text-v2-text-2 hover:text-v2-text"
          >
            <Phone className="size-3" strokeWidth={1.75} aria-hidden />
            {formatPhoneDisplay(p.phone)}
          </a>
        )}
      </span>
      {action}
    </li>
  );
}

export default function BirthdaysV2() {
  const { t, lang, months } = useT();
  const { permissions } = useShell();
  const { showSuccess, showError } = useToast();

  // Toshkent taqvimi bo'yicha bugun (sahifa ochilgan lahza).
  const [today] = useState(() => {
    const u = toUz(new Date());
    return { year: u.getFullYear(), month: u.getMonth() + 1, day: u.getDate() };
  });
  const [kind, setKind] = useState<Kind>("all");
  const [view, setView] = useState<View>("month");
  const [year, setYear] = useState(today.year);
  const [month, setMonth] = useState(today.month);
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [smsFor, setSmsFor] = useState<{ name: string; phone: string } | null>(null);

  // `birthDate` standart to'plamda yo'q — ataylab so'raladi; serverda faqat sanasi kiritilganlar
  // (tort oynasi bilan bir xil so'rov — bitta kesh).
  const { pupils, loading: pupilsLoading } = useStudents({ extra: ["birthDate"] as const, hasBirthDate: true });
  const { employees, loading: staffLoading } = useStaff();
  const roleNames = useRoleNames();

  // Sanasi kiritilmagan o'quvchilar soni — ikkita `countOnly` (tort oynasidagidek).
  const [pupilsMissing, setPupilsMissing] = useState<number | null>(null);
  useEffect(() => {
    let alive = true;
    const count = (extra: string) =>
      fetch(`/api/pupils?countOnly=1${extra}`)
        .then((r) => r.json())
        .then((d: { ok?: boolean; count?: number }) => (d?.ok && typeof d.count === "number" ? d.count : null))
        .catch(() => null);
    Promise.all([count(""), count("&hasBirthDate=1")]).then(([all, withDate]) => {
      if (alive && all !== null && withDate !== null) setPupilsMissing(Math.max(0, all - withDate));
    });
    return () => {
      alive = false;
    };
  }, []);

  const activeStaff = useMemo(() => (employees as HrEmployeeFull[]).filter((e) => !e.archReason), [employees]);
  const people = useMemo(
    () =>
      buildBirthdays(
        pupils.map((p) => ({ id: p.id, name: pupilFullName(p), phone: p.phone, birthDate: p.birthDate })),
        activeStaff.map((e) => ({ id: e.id, name: e.name, phone: e.phone, birthDate: e.birthDate })),
      ),
    [pupils, activeStaff],
  );
  const counts = useMemo(() => {
    const student = people.filter((p) => p.kind === "student").length;
    return { all: people.length, student, employee: people.length - student };
  }, [people]);
  const staffMissing = staffLoading ? 0 : Math.max(0, activeStaff.length - counts.employee);

  const shown = useMemo(() => (kind === "all" ? people : people.filter((p) => p.kind === kind)), [people, kind]);
  /** [oy 0..11] → kun → odamlar (KO'RILAYOTGAN yilda nishonlanadigan kun bo'yicha). */
  const calendar = useMemo(() => {
    const out = Array.from({ length: 12 }, () => new Map<number, BirthdayPerson[]>());
    for (const p of shown) {
      const c = celebrationDay(p, year);
      const m = out[c.month - 1];
      const list = m.get(c.day);
      if (list) list.push(p);
      else m.set(c.day, [p]);
    }
    for (const m of out) for (const list of m.values()) list.sort((a, b) => a.name.localeCompare(b.name, "uz"));
    return out;
  }, [shown, year]);

  const staffById = useMemo(() => new Map(activeStaff.map((e) => [e.id, e])), [activeStaff]);
  const categoryById = useMemo(() => new Map(pupils.map((p) => [p.id, (p.category ?? "").trim()])), [pupils]);
  const subtitle = (p: BirthdayPerson): string => {
    if (p.kind === "employee") {
      const e = staffById.get(p.id);
      const role = e ? employeeRoleLabel(e, roleNames, ROLE_LABEL_MAP) : null;
      return [t("Xodim"), role && role !== ROLE_LABEL_MAP.staff ? t(role) : ""].filter(Boolean).join(" · ");
    }
    const age = year - p.year;
    const course = categoryById.get(p.id) ?? "";
    return [t("O'quvchi"), course ? t(course) : "", age > 0 && age < 120 ? t("{n} yoshga to'ladi", { n: age }) : ""]
      .filter(Boolean)
      .join(" · ");
  };

  const canSms = SMS_PAGES.some((p) => hasSectionPermission(p, permissions));
  const isToday = (d: number) => year === today.year && month === today.month && d === today.day;
  const congratulate = (p: BirthdayPerson, d: number) =>
    p.kind === "student" && canSms && isToday(d) ? (
      <button
        type="button"
        onClick={() => {
          setOpenDay(null);
          setSmsFor({ name: p.name, phone: p.phone });
        }}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-v2-md bg-v2-brand-bg px-2.5 text-v2-small font-medium text-v2-brand-text transition-[filter] hover:brightness-95"
      >
        <MessageSquareText className="size-4" strokeWidth={1.75} aria-hidden />
        {t("Tabriklash")}
      </button>
    ) : null;
  const row = (p: BirthdayPerson, d: number) => (
    <PersonRow key={`${p.kind}:${p.id}`} p={p} sub={subtitle(p)} linked={isPathAllowed(profileHref(p), permissions)} action={congratulate(p, d)} />
  );

  const monthMap = calendar[month - 1];
  const monthTotal = [...monthMap.values()].reduce((s, l) => s + l.length, 0);
  const yearTotal = calendar.reduce((s, m) => s + [...m.values()].reduce((a, l) => a + l.length, 0), 0);
  const loading = (pupilsLoading || staffLoading) && people.length === 0;

  const missingText =
    kind === "all" && pupilsMissing && staffMissing
      ? t("{a} ta o'quvchi va {b} ta xodimda tug'ilgan sana kiritilmagan — ular kalendarda ko'rinmaydi", { a: fmtInt(pupilsMissing), b: staffMissing })
      : kind !== "employee" && pupilsMissing
        ? t("{n} ta o'quvchida tug'ilgan sana kiritilmagan — ular kalendarda ko'rinmaydi", { n: fmtInt(pupilsMissing) })
        : kind !== "student" && staffMissing
          ? t("{n} ta xodimda tug'ilgan sana kiritilmagan — ular kalendarda ko'rinmaydi", { n: staffMissing })
          : null;

  // ── Oylik: kalendar (planshet va kompyuter) ──
  const offset = firstWeekdayOffset(year, month);
  const total = daysInMonth(year, month);
  const cells: (number | null)[] = [...Array.from({ length: offset }, () => null), ...Array.from({ length: total }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);

  const monthGrid = (
    <div className="hidden overflow-hidden rounded-v2-lg border border-v2-border md:block">
      <div className="grid grid-cols-7 gap-px bg-v2-border">
        {WEEK_ORDER.map((i) => (
          <div key={i} className="bg-v2-surface-2 px-2 py-2 text-v2-caption font-semibold text-v2-text-2">
            {WEEKDAYS_SHORT[lang][i]}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) return <div key={`b${i}`} className="min-h-28 bg-v2-surface-2" />;
          const list = monthMap.get(day) ?? [];
          const rest = list.length - PER_CELL;
          const body = (
            <>
              <span
                className={`inline-flex size-7 items-center justify-center rounded-v2-full text-v2-small tabular-nums ${
                  isToday(day) ? "bg-v2-brand font-semibold text-v2-on-brand" : "text-v2-text-2"
                }`}
              >
                {day}
              </span>
              <span className="mt-1 block space-y-0.5">
                {list.slice(0, PER_CELL).map((p) => (
                  <span key={`${p.kind}:${p.id}`} className={`block truncate rounded-v2-sm px-1.5 py-0.5 text-v2-caption font-medium ${chipTone(p)}`}>
                    {p.name}
                  </span>
                ))}
                {rest > 0 && <span className="block px-1.5 text-v2-caption text-v2-text-3">{t("+{n} ta yana", { n: rest })}</span>}
              </span>
            </>
          );
          return list.length > 0 ? (
            <button
              key={day}
              type="button"
              onClick={() => setOpenDay(day)}
              aria-label={t("{date}: {n} ta tug'ilgan kun", { date: dayTitle(lang, year, month, day), n: list.length })}
              className="flex min-h-28 min-w-0 flex-col items-stretch justify-start bg-v2-surface p-1.5 text-left transition-colors hover:bg-v2-surface-2 focus-visible:relative focus-visible:shadow-[inset_0_0_0_2px_var(--v2-brand)] focus-visible:outline-none"
            >
              {body}
            </button>
          ) : (
            <div key={day} className="min-h-28 min-w-0 bg-v2-surface p-1.5">
              {body}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ── Oylik: telefonda kunma-kun ro'yxat ──
  const monthDays = [...monthMap.entries()].sort((a, b) => a[0] - b[0]);
  const monthAgenda = (
    <div className="space-y-3 md:hidden">
      {monthDays.length === 0 ? (
        <p className="rounded-v2-lg border border-v2-border px-4 py-6 text-center text-v2-small text-v2-text-3">{t("Bu oyda tug'ilgan kun yo'q")}</p>
      ) : (
        monthDays.map(([day, list]) => (
          <section key={day} className="rounded-v2-lg border border-v2-border">
            <h2 className="flex items-center gap-2 border-b border-v2-border px-3 py-2 text-v2-small font-semibold text-v2-text">
              {dayTitle(lang, year, month, day)}
              {isToday(day) && <span className="rounded-v2-full bg-v2-brand-bg px-2 text-v2-caption font-medium text-v2-brand-text">{t("Bugun")}</span>}
            </h2>
            <ul className="divide-y divide-v2-border px-3">{list.map((p) => row(p, day))}</ul>
          </section>
        ))
      )}
    </div>
  );

  // ── Yillik: 12 oy kartasi ──
  const yearCards = (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {months.map((name, i) => {
        const entries = [...calendar[i].entries()].sort((a, b) => a[0] - b[0]).flatMap(([d, list]) => list.map((p) => ({ d, p })));
        const current = year === today.year && i + 1 === today.month;
        const more = entries.length - PER_MONTH_CARD;
        return (
          <section key={name} className={`flex flex-col rounded-v2-lg border p-4 ${current ? "border-v2-brand" : "border-v2-border"}`}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="text-v2-section text-v2-text">{name}</h2>
              <span className="text-v2-caption tabular-nums text-v2-text-3">{t("{n} ta", { n: entries.length })}</span>
            </div>
            {entries.length === 0 ? (
              <p className="text-v2-small text-v2-text-3">{t("Tug'ilgan kun yo'q")}</p>
            ) : (
              <ul className="space-y-1">
                {entries.slice(0, PER_MONTH_CARD).map(({ d, p }) => (
                  <li key={`${p.kind}:${p.id}`} className="flex items-center gap-2 text-v2-small">
                    <span className="w-5 shrink-0 text-right tabular-nums text-v2-text-3">{d}</span>
                    <span className={`size-1.5 shrink-0 rounded-v2-full ${p.kind === "employee" ? "bg-v2-violet" : "bg-v2-brand"}`} aria-hidden />
                    <span className="truncate text-v2-text">{p.name}</span>
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={() => {
                setMonth(i + 1);
                setView("month");
              }}
              className="mt-auto inline-flex items-center gap-1 self-start pt-3 text-v2-small font-medium text-v2-brand-text hover:underline"
            >
              {more > 0 ? t("Yana {n} ta — oyni ochish", { n: more }) : t("Oyni ochish")}
              <ArrowRight className="size-3.5" strokeWidth={1.75} aria-hidden />
            </button>
          </section>
        );
      })}
    </div>
  );

  const skeleton = (
    <div aria-busy="true" className="grid grid-cols-7 gap-px overflow-hidden rounded-v2-lg border border-v2-border bg-v2-border motion-safe:animate-pulse">
      {Array.from({ length: 35 }, (_, i) => (
        <div key={i} className="h-24 bg-v2-surface p-2">
          <span className="block size-6 rounded-v2-full bg-v2-skeleton" />
        </div>
      ))}
    </div>
  );

  const empty = (
    <div className="flex flex-col items-center rounded-v2-lg border border-v2-border px-6 py-12 text-center">
      <span className="mb-3 flex size-11 items-center justify-center rounded-v2-full bg-v2-surface-2 text-v2-text-3">
        <Cake className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <div className="text-v2-body font-semibold text-v2-text">{t("Hali hech kimga tug'ilgan sana kiritilmagan")}</div>
      <p className="mt-1 max-w-md text-v2-small text-v2-text-2">
        {t("Sana o'quvchi yoki xodim profilidagi «Tahrirlash» oynasida kiritiladi.")}
      </p>
    </div>
  );

  const dayList = openDay !== null ? (monthMap.get(openDay) ?? []) : [];

  return (
    <PageShell flow>
      <PageHead
        title={t("Tug'ilgan kunlar")}
        subtitle={
          view === "month"
            ? `${months[month - 1]} ${year} · ${t("{n} ta tug'ilgan kun", { n: monthTotal })}`
            : `${year} · ${t("{n} ta tug'ilgan kun", { n: yearTotal })}`
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Segmented tugmalari teng bo'linadi — eni berilmasa yozuvlar kesiladi. */}
        <div className="w-full sm:w-[400px]">
          <Segmented
            label={t("Kimlar")}
            value={kind}
            onChange={(v) => setKind(v as Kind)}
            options={[
              { value: "all", label: `${t("Hammasi")} · ${counts.all}` },
              { value: "student", label: `${t("O'quvchilar")} · ${counts.student}` },
              { value: "employee", label: `${t("Xodimlar")} · ${counts.employee}` },
            ]}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="w-[180px]">
            <Segmented
              label={t("Ko'rinish")}
              value={view}
              onChange={(v) => setView(v as View)}
              options={[
                { value: "month", label: t("Oylik") },
                { value: "year", label: t("Yillik") },
              ]}
            />
          </div>
          {view === "month" ? (
            <V2MonthNav
              value={`${year}-${String(month).padStart(2, "0")}`}
              current={`${today.year}-${String(today.month).padStart(2, "0")}`}
              onChange={(key) => {
                const [y, m] = key.split("-").map(Number);
                setYear(y);
                setMonth(m);
              }}
            />
          ) : (
            <YearNav value={year} onChange={setYear} />
          )}
        </div>
      </div>

      {missingText && (
        <div className="flex items-start gap-2 rounded-v2-md bg-v2-warning-bg px-3 py-2 text-v2-small text-v2-warning">
          <TriangleAlert className="mt-px size-4 shrink-0" strokeWidth={1.75} aria-hidden />
          <span>{missingText}</span>
        </div>
      )}

      {loading ? skeleton : people.length === 0 ? empty : view === "month" ? (
        <>
          {monthGrid}
          {monthAgenda}
          <div className="hidden items-center gap-4 text-v2-caption text-v2-text-3 md:flex">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-v2-full bg-v2-brand" aria-hidden />
              {t("O'quvchi")}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-v2-full bg-v2-violet" aria-hidden />
              {t("Xodim")}
            </span>
          </div>
        </>
      ) : (
        yearCards
      )}

      {openDay !== null && (
        <V2Dialog
          variant="right"
          title={dayTitle(lang, year, month, openDay)}
          subtitle={t("{n} ta tug'ilgan kun", { n: dayList.length })}
          onClose={() => setOpenDay(null)}
          // Ko'rish paneli — «Enter saqlash» izohi kerak emas.
          footerStart={<span aria-hidden />}
          footer={(api) => (
            <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
              {t("Yopish")}
            </button>
          )}
        >
          <ul className="divide-y divide-v2-border">{dayList.map((p) => row(p, openDay))}</ul>
        </V2Dialog>
      )}

      {smsFor && (
        <SmsDialogV2
          studentName={smsFor.name}
          phone={smsFor.phone}
          onClose={() => setSmsFor(null)}
          onSent={({ simulated }) => {
            // Toast matnni o'zi tarjima qiladi (O'quvchilar ro'yxatidagidek).
            if (simulated) showError("SMS jo'natilmadi: Eskiz sozlanmagan (jurnalga yozildi)");
            else showSuccess("SMS yuborildi");
            setSmsFor(null);
          }}
          onError={showError}
        />
      )}
    </PageShell>
  );
}
