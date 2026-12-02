"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from "react";
import { ArrowDown, ArrowRight, ArrowUp, BookOpen, Check, ChevronDown, ChevronRight, GripVertical, Info, Loader2, MoreHorizontal, Pencil, Plus, Trash2, X } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import V2Confirm from "@/components/v2/form/V2Confirm";
import { fieldCls } from "@/components/v2/form/fields";
import { PageShell, TH } from "@/components/v2/students/lists/listKit";
import ActionMenu from "@/components/v2/ui/ActionMenu";
import V2Select from "@/components/v2/ui/V2Select";
import { primaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import { AcademicHead, EmptyNote, FanDot, FootNote, LoadError, Pill, eduFetch, useShortDate } from "./academicBits";
import ProgramCreateDialog from "./ProgramCreateDialog";
import type { CourseProgramT, ProgramCatalogCourse, ProgramDetail, ProgramTopicT } from "./programTypes";

// YANGI VERSIYA — O'QUV BO'LIMI → «KURS DASTURI» (17-qism, /edu-program, 02.12.2026).
//   • chapda — kurslar va bosqichlar (bosqich — `offline_courses.levels`, memory «kurs-bosqichlari»): har birida
//     mavzular soni va joriy filialdagi faol guruhlar soni; telefonda — tanlov ro'yxati;
//   • o'ngda — tanlangan kurs+bosqich dasturi: tartib (⠿ surish yoki menyudan yuqori/past), №, mavzu, davomiyligi
//     (N dars), tanlangan guruhda holati (O'tildi · sana / Keyingi · sana / —), tahrir va o'chirish;
//   • «Shu dastur bo'yicha o'qiydi» — shu bosqich guruhlari va dasturda qayerdaligi (bosilsa — holat ustuni shu guruhniki);
//   • har o'zgarish butun ro'yxat bilan saqlanadi (POST /api/edu-program `save`, `updatedAt` bilan — boshqa oynada
//     o'zgargan bo'lsa 409 va ma'lumot qayta yuklanadi).

const PAGE = 10;
const selKey = (s: { courseId: number; level: string }) => `${s.courseId}|${s.level}`;

type Draft = { id: number | "new"; title: string; lessons: string };

export default function EduProgramV2({ initialCourseId, initialLevel }: { initialCourseId?: number; initialLevel?: string }) {
  const { t } = useT();
  const short = useShortDate();
  const { showError, showSuccess } = useToast();

  const [catalog, setCatalog] = useState<ProgramCatalogCourse[] | null>(null);
  const [catErr, setCatErr] = useState<string | null>(null);
  const [catVersion, setCatVersion] = useState(0);
  const [sel, setSel] = useState<{ courseId: number; level: string } | null>(null);
  const [detail, setDetail] = useState<ProgramDetail | null>(null);
  const [detErr, setDetErr] = useState<string | null>(null);
  const [detVersion, setDetVersion] = useState(0);
  const [groupId, setGroupId] = useState<number | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [askDel, setAskDel] = useState<ProgramTopicT | null>(null);
  const [askDelProgram, setAskDelProgram] = useState(false);
  const [createFor, setCreateFor] = useState<{ courseId: number; level: string } | null | false>(false);
  const [opened, setOpened] = useState<Set<number>>(new Set());
  const [armed, setArmed] = useState<number | null>(null);
  const [drag, setDrag] = useState<{ from: number; over: number } | null>(null);
  const initialRef = useRef({ courseId: initialCourseId, level: initialLevel });

  /* ---- Chap ro'yxat ---- */
  useEffect(() => {
    let off = false;
    eduFetch<{ courses: ProgramCatalogCourse[] }>("/api/edu-program").then((r) => {
      if (off) return;
      if (!r.ok) return setCatErr(r.error);
      setCatErr(null);
      setCatalog(r.courses);
      setSel((cur) => {
        if (cur) return cur;
        const init = initialRef.current;
        const c0 = init.courseId ? r.courses.find((c) => c.id === init.courseId) : undefined;
        if (c0) {
          const lv = c0.levels.find((l) => l.level.toLowerCase() === String(init.level ?? "").toLowerCase()) ?? c0.levels[0];
          if (lv) return { courseId: c0.id, level: lv.level };
        }
        for (const pick of [(l: ProgramCatalogCourse["levels"][number]) => !!l.program && l.groups > 0, (l: ProgramCatalogCourse["levels"][number]) => !!l.program, (l: ProgramCatalogCourse["levels"][number]) => l.groups > 0]) {
          for (const c of r.courses) {
            const lv = c.levels.find(pick);
            if (lv) return { courseId: c.id, level: lv.level };
          }
        }
        const first = r.courses.find((c) => c.levels.length);
        return first ? { courseId: first.id, level: first.levels[0].level } : null;
      });
    });
    return () => {
      off = true;
    };
  }, [catVersion]);

  /* ---- Tanlangan dastur ---- */
  useEffect(() => {
    if (!sel) return;
    let off = false;
    eduFetch<ProgramDetail>(`/api/edu-program?view=detail&courseId=${sel.courseId}&level=${encodeURIComponent(sel.level)}`).then((r) => {
      if (off) return;
      if (!r.ok) return setDetErr(r.error);
      setDetErr(null);
      setDetail({ course: r.course, level: r.level, program: r.program, groups: r.groups });
      setGroupId((g) => (g !== null && r.groups.some((x) => x.id === g) ? g : (r.groups[0]?.id ?? null)));
    });
    return () => {
      off = true;
    };
  }, [sel, detVersion]);

  const choose = useCallback((s: { courseId: number; level: string }) => {
    setSel((cur) => (cur && selKey(cur) === selKey(s) ? cur : s));
    setDetail((d) => (d && d.course.id === s.courseId && d.level === s.level ? d : null));
    setShowAll(false);
    setDraft(null);
    try {
      window.history.replaceState(null, "", `/edu-program?course=${s.courseId}${s.level ? `&level=${encodeURIComponent(s.level)}` : ""}`);
    } catch {
      /* manzil yangilanmasa ham sahifa ishlaydi */
    }
  }, []);

  const program = detail?.program ?? null;
  const topics = useMemo(() => program?.topics ?? [], [program]);
  const group = detail?.groups.find((g) => g.id === groupId) ?? null;
  const shown = showAll || draft?.id === "new" ? topics : topics.slice(0, PAGE);

  const perWeek = useMemo(() => {
    const counts = new Map<number, number>();
    for (const g of detail?.groups ?? []) if (g.perWeek > 0) counts.set(g.perWeek, (counts.get(g.perWeek) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0]?.[0] ?? 0;
  }, [detail]);
  const totalLessons = topics.reduce((a, x) => a + x.lessons, 0);

  /* ---- Saqlash (butun ro'yxat) ---- */
  const save = async (next: { id: number; title: string; lessons: number }[], okMsg?: string): Promise<boolean> => {
    if (!program) return false;
    setSaving(true);
    const r = await eduFetch<{ program: CourseProgramT }>("/api/edu-program", { method: "POST", body: { action: "save", id: program.id, updatedAt: program.updatedAt, topics: next } });
    setSaving(false);
    if (!r.ok) {
      showError(r.error);
      if (r.status === 409) setDetVersion((v) => v + 1);
      return false;
    }
    setDetail((d) => (d ? { ...d, program: r.program } : d));
    setCatalog((cat) =>
      cat
        ? cat.map((c) => (c.id !== r.program.courseId ? c : { ...c, levels: c.levels.map((l) => (l.program?.id === r.program.id ? { ...l, program: { id: r.program.id, topics: r.program.topics.length } } : l)) }))
        : cat,
    );
    if (okMsg) showSuccess(okMsg);
    return true;
  };

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= topics.length) return;
    const next = [...topics];
    const [x] = next.splice(from, 1);
    next.splice(to, 0, x);
    void save(next);
  };

  const commitDraft = async () => {
    if (!draft) return;
    const title = draft.title.trim();
    const lessons = Math.round(Number(draft.lessons));
    if (!title) return showError(t("Mavzu nomini yozing"));
    if (!Number.isFinite(lessons) || lessons < 1 || lessons > 20) return showError(t("Davomiyligi 1 dan 20 darsgacha bo'lsin"));
    const next =
      draft.id === "new" ? [...topics, { id: 0, title, lessons }] : topics.map((x) => (x.id === draft.id ? { ...x, title, lessons } : x));
    if (await save(next)) setDraft(draft.id === "new" ? { id: "new", title: "", lessons: "1" } : null);
  };

  const deleteProgram = async () => {
    if (!program) return;
    setSaving(true);
    const r = await eduFetch("/api/edu-program", { method: "POST", body: { action: "delete", id: program.id } });
    setSaving(false);
    setAskDelProgram(false);
    if (!r.ok) return showError(r.error);
    showSuccess(t("Dastur o'chirildi"));
    setCatVersion((v) => v + 1);
    setDetVersion((v) => v + 1);
  };

  /* ---- Bo'laklar ---- */
  const levelName = (lv: string) => lv || t("Umumiy (bosqichsiz)");
  const meta = (l: ProgramCatalogCourse["levels"][number]) =>
    [l.program ? t("{n} mavzu", { n: l.program.topics }) : t("dastur yo'q"), l.groups ? t("{n} guruh", { n: l.groups }) : ""].filter(Boolean).join(" · ");

  const aside = (
    <aside aria-label={t("Dasturlar")} className="hidden w-[270px] shrink-0 flex-col gap-px self-start rounded-v2-lg border border-v2-border bg-v2-surface-2 px-2.5 pb-3 pt-1.5 lg:flex lg:max-h-[calc(100vh-12rem)] lg:overflow-y-auto">
      {!catalog
        ? Array.from({ length: 8 }, (_, i) => <span key={i} className="mx-2.5 my-2 h-4 rounded bg-v2-skeleton" aria-hidden />)
        : catalog.map((c) => {
            const busy = c.levels.some((l) => l.program || l.groups) || sel?.courseId === c.id;
            const open = busy !== opened.has(c.id);
            return (
              <div key={c.id} className="flex flex-col gap-px">
                <button
                  type="button"
                  onClick={() => setOpened((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })}
                  aria-expanded={open}
                  className="mt-3 flex items-center gap-1 rounded-v2-sm px-2.5 pb-1 text-left text-v2-caption font-medium text-v2-text-3 hover:text-v2-text-2"
                >
                  {open ? <ChevronDown className="size-3.5" strokeWidth={1.75} aria-hidden /> : <ChevronRight className="size-3.5" strokeWidth={1.75} aria-hidden />}
                  <span className="truncate">{c.name}</span>
                  {!open && <span className="ml-auto shrink-0 text-v2-text-3">{c.levels.length}</span>}
                </button>
                {open &&
                  c.levels.map((l) => {
                    const on = sel?.courseId === c.id && sel.level === l.level;
                    return (
                      <button
                        key={l.level || "-"}
                        type="button"
                        aria-current={on ? "page" : undefined}
                        onClick={() => choose({ courseId: c.id, level: l.level })}
                        className={`flex min-h-[34px] items-center justify-between gap-2 rounded-[7px] px-2.5 py-1 text-left text-v2-body ${
                          on ? "bg-v2-surface font-semibold text-v2-text shadow-[0_0_0_1px_var(--v2-border)]" : "text-v2-text-2 hover:bg-v2-surface/60"
                        }`}
                      >
                        <span className="min-w-0 truncate">{levelName(l.level)}</span>
                        <span className={`shrink-0 text-v2-caption font-normal ${l.program ? "text-v2-text-3" : "text-v2-text-3 opacity-70"}`}>{meta(l)}</span>
                      </button>
                    );
                  })}
              </div>
            );
          })}
    </aside>
  );

  const phonePicker = catalog ? (
    <div className="lg:hidden">
      <V2Select
        variant="value"
        label={t("Dastur")}
        value={sel ? selKey(sel) : ""}
        onChange={(v) => {
          const [cid, ...rest] = v.split("|");
          choose({ courseId: Number(cid), level: rest.join("|") });
        }}
        options={catalog.flatMap((c) => c.levels.map((l) => ({ value: selKey({ courseId: c.id, level: l.level }), label: `${c.name} · ${levelName(l.level)}`, hint: meta(l) })))}
        clearable={false}
        searchable
      />
    </div>
  ) : null;

  const statusCell = (x: ProgramTopicT) => {
    if (!group) return null;
    const d = group.passed[String(x.id)];
    if (d)
      return (
        <Pill tone="success" icon={Check}>
          {t("O'tildi")} · {short(d)}
        </Pill>
      );
    if (group.nextTopicId === x.id)
      return (
        <Pill tone="info" icon={ArrowRight}>
          {group.nextDate ? `${t("Keyingi")} · ${short(group.nextDate)}` : t("Keyingi")}
        </Pill>
      );
    return <span className="text-v2-text-3">—</span>;
  };

  const onDraftKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      void commitDraft();
    } else if (e.key === "Escape") {
      e.preventDefault();
      setDraft(null);
    }
  };

  const draftRow = (cols: number, no: number) =>
    draft ? (
      <tr className="border-b border-v2-border bg-v2-brand-bg/40">
        <td className="w-7 pl-2.5" />
        <td className="w-9 pl-1 font-bold tabular-nums text-v2-text-2">{no}</td>
        <td colSpan={cols - 2} className="px-3 py-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              autoFocus
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              onKeyDown={onDraftKey}
              maxLength={200}
              placeholder={t("Mavzu nomi")}
              aria-label={t("Mavzu nomi")}
              className={fieldCls(undefined, "min-w-[12rem] flex-1", "sm")}
            />
            <label className="flex items-center gap-1.5 text-v2-small text-v2-text-2">
              <input
                inputMode="numeric"
                value={draft.lessons}
                onChange={(e) => setDraft({ ...draft, lessons: e.target.value.replace(/\D/g, "").slice(0, 2) })}
                onKeyDown={onDraftKey}
                aria-label={t("Davomiyligi")}
                className={fieldCls(undefined, "w-14 text-center", "sm")}
              />
              {t("dars")}
            </label>
            <button type="button" disabled={saving} onClick={() => void commitDraft()} className={`${primaryBtn} disabled:opacity-60`}>
              {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" strokeWidth={2} aria-hidden />}
              {t("Saqlash")}
            </button>
            <button type="button" onClick={() => setDraft(null)} aria-label={t("Bekor qilish")} title={t("Bekor qilish")} className={secondaryIcon}>
              <X className="size-4" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </td>
      </tr>
    ) : null;

  const cols = group ? 6 : 5;

  const onRowDragOver = (i: number) => (e: DragEvent<HTMLTableRowElement>) => {
    if (!drag) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (drag.over !== i) setDrag({ ...drag, over: i });
  };

  const table = program ? (
    <>
      <div className="max-h-[70vh] overflow-auto">
        <table className="w-full border-collapse text-v2-body">
          <thead>
            <tr>
              <th className={`${TH} w-7 pl-2.5 pr-0`}>
                <span className="sr-only">{t("Tartib")}</span>
              </th>
              <th className={`${TH} w-9 pl-1`}>№</th>
              <th className={TH}>{t("Mavzu")}</th>
              <th className={`${TH} max-sm:hidden`}>{t("Davomiyligi")}</th>
              {group && <th className={TH}>{t("{name} guruhida", { name: group.label })}</th>}
              <th className={`${TH} w-[70px]`}>
                <span className="sr-only">{t("Amallar")}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((x, i) => {
              if (draft?.id === x.id) return <Fragment key={x.id}>{draftRow(cols, i + 1)}</Fragment>;
              const over = drag && drag.over === i && drag.from !== i ? (drag.from < i ? "shadow-[inset_0_-2px_0_var(--v2-brand)]" : "shadow-[inset_0_2px_0_var(--v2-brand)]") : "";
              return (
                <tr
                  key={x.id}
                  draggable={armed === x.id}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(x.id));
                    setDrag({ from: i, over: i });
                  }}
                  onDragOver={onRowDragOver(i)}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (drag) move(drag.from, i);
                    setDrag(null);
                    setArmed(null);
                  }}
                  onDragEnd={() => {
                    setDrag(null);
                    setArmed(null);
                  }}
                  className={`border-b border-v2-border ${drag?.from === i ? "opacity-50" : ""} ${over}`}
                >
                  <td className="w-7 pl-2.5 text-v2-text-3">
                    <button
                      type="button"
                      aria-label={t("{n}-mavzuni surish", { n: i + 1 })}
                      title={t("Ushlab suring")}
                      disabled={saving}
                      onPointerDown={() => setArmed(x.id)}
                      onPointerUp={() => !drag && setArmed(null)}
                      className="hidden cursor-grab touch-none items-center rounded-v2-sm p-0.5 hover:text-v2-text-2 active:cursor-grabbing sm:flex"
                    >
                      <GripVertical className="size-4" strokeWidth={1.75} aria-hidden />
                    </button>
                  </td>
                  <td className="w-9 pl-1 font-bold tabular-nums text-v2-text-2">{i + 1}</td>
                  <td className="h-12 px-3 py-2 font-semibold text-v2-text">
                    {x.title}
                    <span className="block text-v2-caption font-normal text-v2-text-3 sm:hidden">{t("{n} dars", { n: x.lessons })}</span>
                  </td>
                  <td className="whitespace-nowrap px-3 text-v2-text-2 max-sm:hidden">{t("{n} dars", { n: x.lessons })}</td>
                  {group && <td className="px-3">{statusCell(x)}</td>}
                  <td className="w-[70px] pl-1 pr-2.5">
                    <span className="flex gap-0.5">
                      <button
                        type="button"
                        aria-label={t("{n}-mavzu: tahrirlash", { n: i + 1 })}
                        title={t("Tahrirlash")}
                        onClick={() => setDraft({ id: x.id, title: x.title, lessons: String(x.lessons) })}
                        className="flex size-[30px] items-center justify-center rounded-[7px] text-v2-text-3 hover:bg-v2-surface-2 hover:text-v2-text"
                      >
                        <Pencil className="size-4" strokeWidth={1.75} aria-hidden />
                      </button>
                      <ActionMenu
                        label={t("{n}-mavzu: boshqa amallar", { n: i + 1 })}
                        width={200}
                        items={[
                          { key: "up", label: t("Yuqoriga"), icon: ArrowUp, disabled: i === 0 || saving, onSelect: () => move(i, i - 1) },
                          { key: "down", label: t("Pastga"), icon: ArrowDown, disabled: i === topics.length - 1 || saving, onSelect: () => move(i, i + 1) },
                          { key: "d", divider: true },
                          { key: "del", label: t("O'chirish"), icon: Trash2, danger: true, disabled: saving, onSelect: () => setAskDel(x) },
                        ]}
                      >
                        {(trigger) => (
                          <button type="button" {...trigger} aria-label={t("{n}-mavzu: boshqa amallar", { n: i + 1 })} className="flex size-[30px] items-center justify-center rounded-[7px] text-v2-text-3 hover:bg-v2-surface-2 hover:text-v2-text">
                            <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
                          </button>
                        )}
                      </ActionMenu>
                    </span>
                  </td>
                </tr>
              );
            })}
            {!showAll && draft?.id !== "new" && topics.length > PAGE && (
              <tr>
                <td colSpan={cols} className="border-b border-v2-border px-3 py-2.5">
                  <button type="button" onClick={() => setShowAll(true)} className="inline-flex items-center gap-1 text-v2-body font-semibold text-v2-brand-text hover:underline">
                    {t("Yana {n} ta mavzuni ko'rsatish", { n: topics.length - PAGE })}
                    <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden />
                  </button>
                </td>
              </tr>
            )}
            {draft?.id === "new" ? (
              draftRow(cols, topics.length + 1)
            ) : (
              <tr>
                <td colSpan={cols} className="px-3 py-2.5">
                  <button
                    type="button"
                    disabled={saving || topics.length >= 300}
                    onClick={() => {
                      setShowAll(true);
                      setDraft({ id: "new", title: "", lessons: "1" });
                    }}
                    className="flex h-[38px] w-full items-center justify-center gap-2 rounded-v2-md border border-dashed border-v2-border-field text-v2-body font-semibold text-v2-brand-text hover:bg-v2-brand-bg disabled:opacity-50"
                  >
                    <Plus className="size-4" strokeWidth={2} aria-hidden />
                    {t("Mavzu qo'shish")}
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="border-t border-v2-border bg-v2-surface-2 px-4 py-3">
        <FootNote icon={Info}>{t("Tartibni o'zgartirish uchun mavzuni ⠿ dan ushlab suring (yoki ⋯ menyusidan). Dars jurnalida o'qituvchi mavzuni shu ro'yxatdan tanlaydi.")}</FootNote>
      </div>
    </>
  ) : null;

  const statsLine = program
    ? [
        t("{n} mavzu", { n: topics.length }),
        totalLessons !== topics.length ? t("{n} dars", { n: totalLessons }) : "",
        perWeek ? t("haftasiga {n} dars", { n: perWeek }) : "",
        perWeek && totalLessons ? t("taxminan {n} hafta", { n: Math.ceil(totalLessons / perWeek) }) : "",
      ]
        .filter(Boolean)
        .join(" · ")
    : t("Dastur hali kiritilmagan");

  const right = (
    <section aria-label={detail ? `${detail.course.name} · ${levelName(detail.level)}` : t("Dastur")} className="min-w-0 flex-1 overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface">
      {detErr && !detail ? (
        <div className="p-4">
          <LoadError text={detErr} onRetry={() => setDetVersion((v) => v + 1)} />
        </div>
      ) : !detail ? (
        <div className="space-y-3 p-4" aria-hidden>
          <div className="h-5 w-40 rounded bg-v2-skeleton" />
          <div className="h-48 rounded-v2-md bg-v2-skeleton" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-v2-border px-4 pb-3.5 pt-4">
            <span className="flex min-w-0 flex-col gap-1">
              <span className="text-v2-caption text-v2-text-3">{detail.course.name}</span>
              <h2 className="text-[18px] font-semibold leading-6 text-v2-text">{levelName(detail.level)}</h2>
              <span className="text-v2-small text-v2-text-2">{statsLine}</span>
            </span>
            <span className="flex min-w-0 flex-col items-start gap-1.5 sm:items-end">
              <span className="flex items-center gap-2">
                <span className="text-v2-caption text-v2-text-3">{t("Shu dastur bo'yicha o'qiydi")}</span>
                {program && (
                  <ActionMenu label={t("Dastur amallari")} width={220} items={[{ key: "del", label: t("Dasturni o'chirish"), icon: Trash2, danger: true, onSelect: () => setAskDelProgram(true) }]}>
                    {(trigger) => (
                      <button type="button" {...trigger} aria-label={t("Dastur amallari")} className="flex size-7 items-center justify-center rounded-v2-sm text-v2-text-3 hover:bg-v2-surface-2 hover:text-v2-text">
                        <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
                      </button>
                    )}
                  </ActionMenu>
                )}
              </span>
              {detail.groups.length ? (
                <span className="flex flex-wrap gap-1.5 sm:justify-end">
                  {detail.groups.map((g) => {
                    const on = g.id === groupId;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setGroupId(g.id)}
                        className={`inline-flex h-[30px] items-center gap-2 whitespace-nowrap rounded-v2-md border px-2.5 text-v2-small ${on ? "border-v2-brand bg-v2-brand-bg text-v2-text" : "border-v2-border bg-v2-surface-2 text-v2-text hover:border-v2-border-strong"}`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <FanDot course={g.course} />
                          {g.label}
                        </span>
                        <span className="text-v2-text-3">
                          · {g.teacherShort || t("o'qituvchisiz")}
                          {program ? ` · ${g.position ? t("{n}-mavzuda", { n: g.position }) : t("boshlanmagan")}` : ""}
                        </span>
                      </button>
                    );
                  })}
                </span>
              ) : (
                <span className="text-v2-small text-v2-text-3">{t("Bu bosqichda faol guruh yo'q")}</span>
              )}
            </span>
          </div>
          {program ? (
            topics.length || draft ? (
              table
            ) : (
              <div className="p-4">
                <EmptyNote icon={BookOpen} title={t("Dasturda hali mavzu yo'q")} hint={t("Mavzularni tartib bilan qo'shing — o'qituvchi dars oynasida shu ro'yxatdan tanlaydi.")}>
                  <button type="button" onClick={() => setDraft({ id: "new", title: "", lessons: "1" })} className={`${primaryBtn} mt-1`}>
                    <Plus className="size-4" strokeWidth={2} aria-hidden />
                    {t("Mavzu qo'shish")}
                  </button>
                </EmptyNote>
              </div>
            )
          ) : (
            <div className="p-4">
              <EmptyNote icon={BookOpen} title={t("Bu bosqich uchun dastur yo'q")} hint={t("Mavzular ketma-ketligini kiriting — o'qituvchi dars oynasida mavzuni shu ro'yxatdan tanlaydi, jurnalda esa guruh dasturda qayerdaligi ko'rinadi.")}>
                <button type="button" onClick={() => setCreateFor({ courseId: detail.course.id, level: detail.level })} className={`${primaryBtn} mt-1`}>
                  <Plus className="size-4" strokeWidth={2} aria-hidden />
                  {t("Dastur yaratish")}
                </button>
              </EmptyNote>
            </div>
          )}
        </>
      )}
    </section>
  );

  const passedCount = askDel && detail ? detail.groups.filter((g) => g.passed[String(askDel.id)]).length : 0;

  return (
    <PageShell flow>
      <AcademicHead
        page={t("Kurs dasturi")}
        title={t("Kurs dasturi")}
        subtitle={t("Har kurs va bosqich uchun mavzular ketma-ketligi · dars jurnalida mavzu shu yerdan tanlanadi")}
        actions={
          <button type="button" onClick={() => setCreateFor(sel)} disabled={!catalog} className={`${primaryBtn} disabled:opacity-60`}>
            <Plus className="size-4" strokeWidth={2} aria-hidden />
            {t("Dastur qo'shish")}
          </button>
        }
      />
      {catErr && !catalog ? (
        <LoadError text={catErr} onRetry={() => setCatVersion((v) => v + 1)} />
      ) : (
        <>
          {phonePicker}
          <div className="flex items-start gap-4">
            {aside}
            {right}
          </div>
        </>
      )}

      {createFor !== false && catalog && (
        <ProgramCreateDialog
          courses={catalog}
          initial={createFor}
          onClose={() => setCreateFor(false)}
          onCreated={(s) => {
            setCreateFor(false);
            setCatVersion((v) => v + 1);
            choose(s);
            setDetVersion((v) => v + 1);
          }}
        />
      )}
      {askDel && (
        <V2Confirm
          title={t("Mavzuni o'chirasizmi?")}
          body={[
            `«${askDel.title}»`,
            passedCount ? t("Bu mavzu {n} ta guruh jurnalida bor — jurnal yozuvi o'chmaydi, faqat dasturdan chiqadi.", { n: passedCount }) : "",
          ]
            .filter(Boolean)
            .join(" ")}
          confirmLabel={t("O'chirish")}
          onCancel={() => setAskDel(null)}
          onConfirm={() => {
            const x = askDel;
            setAskDel(null);
            void save(
              topics.filter((y) => y.id !== x.id),
              t("Mavzu o'chirildi"),
            );
          }}
        />
      )}
      {askDelProgram && program && (
        <V2Confirm
          title={t("Dasturni o'chirasizmi?")}
          body={t("{name} dasturi ({n} mavzu) o'chiriladi. Guruhlar jurnalidagi yozuvlar qoladi, lekin dastur bilan bog'lanmaydi.", { name: `${program.course} · ${levelName(program.level)}`, n: topics.length })}
          confirmLabel={t("O'chirish")}
          onCancel={() => setAskDelProgram(false)}
          onConfirm={() => void deleteProgram()}
        />
      )}
    </PageShell>
  );
}

