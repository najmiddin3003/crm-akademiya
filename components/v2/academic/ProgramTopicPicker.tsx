"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, Search } from "lucide-react";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { fieldCls } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { StatusText, TopicNo, useShortDate } from "./academicBits";

// «Mavzuni tanlang» (17-qism, rasm «Telefon — Mavzuni dasturdan tanlash»): o'qituvchining dars oynasida mavzu maydoni
// guruh kursi+bosqichi dasturidan tanlanadi. Qidiruv (nom yoki raqam), har qatorda — №, nom, «o'tildi · sana» yoki
// «dastur bo'yicha keyingisi», davomiyligi; ochilganda tanlangani (yo'q bo'lsa — keyingisi) belgilangan.
// Telefonda pastdan chiqadi (V2Dialog).

export interface PickerProgram {
  course: string;
  level: string;
  total: number;
  nextId: number | null;
  topics: { id: number; no: number; title: string; lessons: number; passedAt: string | null }[];
}

export default function ProgramTopicPicker({
  program,
  course,
  selectedId,
  onPick,
  onClose,
}: {
  program: PickerProgram;
  /** Fan rangi uchun — guruh kursi. */
  course: string;
  selectedId: number | null;
  onPick: (id: number) => void;
  onClose: () => void;
}) {
  const { t } = useT();
  const short = useShortDate();
  const [q, setQ] = useState("");
  const [cur, setCur] = useState<number | null>(selectedId ?? program.nextId ?? program.topics[0]?.id ?? null);
  const listRef = useRef<HTMLDivElement>(null);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return program.topics;
    return program.topics.filter((x) => String(x.no).startsWith(s) || x.title.toLowerCase().includes(s));
  }, [q, program.topics]);

  // Ochilganda tanlangan qator ko'rinsin (36 mavzuli ro'yxatda pastda qolib ketmasin).
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>("[aria-checked='true']")?.scrollIntoView({ block: "center" });
  }, []);

  const move = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    if (!list.length) return;
    const i = list.findIndex((x) => x.id === cur);
    const n = e.key === "ArrowDown" ? Math.min(list.length - 1, i + 1) : Math.max(0, i < 0 ? 0 : i - 1);
    setCur(list[n].id);
    listRef.current?.querySelectorAll<HTMLElement>("[role='radio']")[n]?.focus();
  };

  const level = program.level || t("Umumiy (bosqichsiz)");

  return (
    <V2Dialog
      title={t("Mavzuni tanlang")}
      subtitle={t("{course} · {level} · {n} mavzu", { course: program.course, level, n: program.total })}
      onClose={onClose}
      width={520}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button
            type="button"
            disabled={cur === null}
            onClick={() => {
              if (cur === null) return;
              onPick(cur);
              api.close();
            }}
            className={`${primaryBtn} justify-center disabled:opacity-50`}
          >
            <Check className="size-4" strokeWidth={2} aria-hidden />
            {t("Tanlash")}
          </button>
        </>
      )}
    >
      {(api) => (
        <div className="flex flex-col gap-3">
          <label className="relative block">
            <span className="sr-only">{t("Mavzu nomi yoki raqami")}</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-v2-text-3" strokeWidth={1.75} aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  e.stopPropagation();
                  const only = list.length === 1 ? list[0].id : null;
                  if (only !== null) setCur(only);
                }
              }}
              placeholder={t("Mavzu nomi yoki raqami")}
              className={fieldCls(undefined, "pl-9")}
            />
          </label>
          <div ref={listRef} role="radiogroup" aria-label={t("Mavzular")} onKeyDown={move} className="-mx-1 flex max-h-[52vh] flex-col overflow-y-auto px-1">
            {list.length ? (
              list.map((x) => {
                const on = x.id === cur;
                const isNext = x.id === program.nextId;
                return (
                  <button
                    key={x.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    tabIndex={on || (cur === null && x === list[0]) ? 0 : -1}
                    onClick={() => setCur(x.id)}
                    onDoubleClick={() => {
                      onPick(x.id);
                      api.close();
                    }}
                    className={`flex min-h-[52px] items-center gap-3 rounded-v2-md px-2.5 py-2 text-left transition-colors focus-visible:shadow-v2-focus focus-visible:outline-none ${
                      on ? "bg-v2-brand-bg" : "hover:bg-v2-surface-2"
                    }`}
                  >
                    <TopicNo course={course} no={x.no} size={26} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className={`truncate text-v2-body ${x.passedAt ? "text-v2-text-2" : "font-medium text-v2-text"}`}>{x.title}</span>
                      <span className="text-v2-caption text-v2-text-3">
                        {x.passedAt ? (
                          short(x.passedAt)
                        ) : isNext ? (
                          <>
                            <span className="font-semibold text-v2-brand-text">{t("dastur bo'yicha keyingisi")}</span>
                            {` · ${t("{n} dars", { n: x.lessons })}`}
                          </>
                        ) : (
                          t("{n} dars", { n: x.lessons })
                        )}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center">
                      {on ? (
                        <Check className="size-5 text-v2-brand" strokeWidth={2.25} aria-hidden />
                      ) : x.passedAt ? (
                        <StatusText tone="success" icon={Check}>
                          {t("o'tildi")}
                        </StatusText>
                      ) : null}
                    </span>
                  </button>
                );
              })
            ) : (
              <p className="px-2 py-6 text-center text-v2-small text-v2-text-3">{t("Mavzu topilmadi")}</p>
            )}
          </div>
        </div>
      )}
    </V2Dialog>
  );
}
