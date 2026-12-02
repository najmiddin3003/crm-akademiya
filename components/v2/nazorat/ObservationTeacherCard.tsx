"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { useReportData } from "@/components/v2/reports/reportHooks";
import { useProfileFmt } from "@/components/v2/students/profile/profileBits";
import { Card, CardTitle } from "@/components/v2/teacher/teacherBits";
import { OBS_CRITERIA, fmtScore, shortPersonName, type MyObservation, type MyObservationsPayload } from "@/lib/lessonObservationTypes";
import { CriteriaList, FanDot, NotesBlocks, ScoreBox, SeenPill } from "./ObservationBits";

// O'QITUVCHI BOSH SAHIFASI — «DARS KUZATUVI» KARTASI (16-qism: «O'qituvchi bahoni o'z sahifasida ko'radi; ochganida
// «Ko'rildi» bo'ladi»). Oxirgi kuzatuvlar: o'rtacha ball, sana, dars, «Yangi» belgisi; bosilsa — mezonlar va izohlar
// oynasi ochiladi va server `seenAt` yozadi (rahbar sahifasida «Ko'rildi»). Rahbar o'qituvchi ko'rinishini ochgan bo'lsa
// (`?teacher=`) — faqat ko'rish, «Ko'rildi» yozilmaydi. Kuzatuv bo'lmasa karta chiqmaydi.
// Server: /api/lesson-observations/mine (faqat o'z yozuvlari).

const SHOW = 3;

export default function ObservationTeacherCard({ teacher }: { teacher?: string }) {
  const { t } = useT();
  const fmt = useProfileFmt();
  const { data } = useReportData<MyObservationsPayload>(`/api/lesson-observations/mine${teacher ? `?teacher=${encodeURIComponent(teacher)}` : ""}`);
  const [seen, setSeen] = useState<Set<number>>(() => new Set());
  const [open, setOpen] = useState<MyObservation | null>(null);
  const [all, setAll] = useState(false);

  if (!data || data.items.length === 0) return null;
  const isSeen = (o: MyObservation) => o.seen || seen.has(o.id);
  const unseen = Math.max(0, data.unseen - data.items.filter((o) => !o.seen && seen.has(o.id)).length);
  const list = all ? data.items : data.items.slice(0, SHOW);

  function openItem(o: MyObservation) {
    setOpen(o);
    if (data?.preview || isSeen(o)) return;
    setSeen((s) => new Set(s).add(o.id));
    void fetch("/api/lesson-observations/mine", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: o.id }) }).catch(() => {});
  }

  return (
    <Card>
      <CardTitle
        title={t("Dars kuzatuvi")}
        sub={unseen > 0 ? t("{n} ta yangi baho", { n: unseen }) : t("rahbar darsingizni 5 mezon bo'yicha baholaydi")}
        right={unseen > 0 ? <span className="grid h-6 min-w-6 place-items-center rounded-full bg-v2-brand px-1.5 text-v2-caption font-semibold tabular-nums text-v2-on-brand">{unseen}</span> : undefined}
      />
      <ul className="-mx-2 flex flex-col">
        {list.map((o) => {
          const fresh = !isSeen(o);
          return (
            <li key={o.id}>
              <button
                type="button"
                onClick={() => openItem(o)}
                className="flex w-full items-center gap-3 rounded-v2-md px-2 py-2 text-left transition-colors hover:bg-v2-surface-2 focus-visible:outline-none focus-visible:shadow-v2-focus"
              >
                <span className={`grid size-10 shrink-0 place-items-center rounded-v2-md text-[15px] font-bold tabular-nums ${fresh ? "bg-v2-brand-bg text-v2-brand-text" : "bg-v2-surface-2 text-v2-text"}`}>{fmtScore(o.avg)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate text-v2-body font-semibold text-v2-text">{o.groupName}</span>
                    {fresh && <span className="shrink-0 rounded-v2-sm bg-v2-brand px-1.5 py-px text-[11px] font-semibold text-v2-on-brand">{t("Yangi")}</span>}
                  </span>
                  <span className="block truncate text-v2-caption text-v2-text-3">{[fmt.dayMonth(o.date), o.lessonTime, shortPersonName(o.observer)].filter(Boolean).join(" · ")}</span>
                </span>
                <ChevronRight className="size-4 shrink-0 text-v2-text-3" strokeWidth={1.75} aria-hidden />
              </button>
            </li>
          );
        })}
      </ul>
      {data.items.length > SHOW && (
        <button type="button" onClick={() => setAll((v) => !v)} className="mt-2 text-v2-small font-medium text-v2-brand-text hover:underline">
          {all ? t("Yig'ish") : t("Yana {n} ta", { n: data.items.length - SHOW })}
        </button>
      )}

      {open && (
        <V2Dialog
          title={t("Dars kuzatuvi · {date}", { date: fmt.dayMonth(open.date) })}
          subtitle={
            <span className="inline-flex items-center gap-2">
              <FanDot course={open.course} big />
              {[open.groupName, open.room, open.lessonTime].filter(Boolean).join(" · ")}
            </span>
          }
          onClose={() => setOpen(null)}
          width={480}
        >
          <div className="flex flex-col gap-[18px]">
            <ScoreBox avg={open.avg}>
              <span>{t("o'rtacha ball · {n} ta mezon", { n: OBS_CRITERIA.length })}</span>
              <span>{t("Kuzatdi: {name}", { name: open.observer })}</span>
              {data.preview && <SeenPill seen={open.seen} />}
            </ScoreBox>
            <CriteriaList scores={open.scores} />
            <NotesBlocks strengths={open.strengths} improve={open.improve} />
          </div>
        </V2Dialog>
      )}
    </Card>
  );
}
