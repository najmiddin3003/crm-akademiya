"use client";

import { useState, type ReactNode } from "react";
import { Check, Loader2, Search, Users } from "lucide-react";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { FieldError, TextInput } from "@/components/v2/form/fields";
import { GroupRadioList } from "@/components/v2/leads/leadBits";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useGroups } from "@/hooks/useGroups";
import type { Group } from "@/lib/groups";

// YANGI VERSIYA — GURUH TANLASH oynasi (12.12.2026, 69-qism). Eski
// components/orders/GroupPickerModal.tsx o'rniga (u o'zgarmadi — eski dizayn
// ishlatadi). Ochiladigan joylar: O'quvchilar ro'yxati («Guruhga qo'shish»),
// o'quvchi profili (guruhga qo'shish, boshqa guruhga ko'chirish), guruh sahifasi
// va guruh o'quvchilari ro'yxati («Boshqa guruhga ko'chirish»).
//
// Eskisidan farqi: guruh bosilganda darhol amal bajarilmaydi — avval tanlanadi
// (radio kartalar, «Guruhga qo'shish» oynasidagi GroupRadioList), keyin tugma;
// arxivdagi va tugagan guruhlar ko'rsatilmaydi; o'quvchi allaqachon turgan
// guruhlar (`excludeIds`) ro'yxatda yo'q. `onSelect` va'da (Promise) qaytarsa —
// tugma kutish holatida turadi (ikki marta bosilmasin). Guruhlar — /api/groups
// (joriy filial), eskisidek.

const byName = (a: Group, b: Group) =>
  String(a.course || a.name).localeCompare(String(b.course || b.name), "uz", { numeric: true }) || a.id - b.id;

/** Qidiruv shu ro'yxatdan oshsa chiqadi (aks holda fokus ro'yxatda). */
const SEARCH_AT = 6;

export default function GroupPickerDialogV2({
  onClose,
  onSelect,
  title,
  subtitle,
  confirmLabel,
  excludeIds = [],
}: {
  onClose: () => void;
  onSelect: (group: Group) => void | Promise<unknown>;
  /** Sukut: «Guruhni tanlang». */
  title?: string;
  subtitle?: ReactNode;
  /** Asosiy tugma (sukut: «Tanlash»). */
  confirmLabel?: string;
  /** Ro'yxatga chiqmaydigan guruhlar — o'quvchi allaqachon turganlari. */
  excludeIds?: number[];
}) {
  const { t } = useT();
  const { groups, loading } = useGroups();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const open = groups.filter((g) => g.status !== "archive" && g.status !== "finished");
  const live = open.filter((g) => !excludeIds.includes(g.id)).sort(byName);
  const q = query.trim().toLowerCase();
  const filtered = q
    ? live.filter((g) => [g.id, g.name, g.course, g.level, g.teacher, g.day, g.time].filter(Boolean).join(" ").toLowerCase().includes(q))
    : live;
  const chosen = live.find((g) => g.id === picked) ?? null;
  const withSearch = live.length > SEARCH_AT;

  async function submit() {
    if (busy) return;
    setSubmitted(true);
    // Qidiruv YOZILGAN va bitta guruh qolgan bo'lsa — Enter uni tanlaydi. Qidiruvsiz
    // ro'yxatda guruh bitta bo'lsa ham o'zi tanlanmaydi: tasodifiy Enter qo'shib yubormasin.
    const g = chosen ?? (q && filtered.length === 1 ? filtered[0] : null);
    if (!g) return;
    if (!chosen) setPicked(g.id);
    const r = onSelect(g);
    if (r instanceof Promise) {
      setBusy(true);
      try {
        await r;
      } finally {
        setBusy(false);
      }
    }
  }

  return (
    <V2Dialog
      title={title ?? t("Guruhni tanlang")}
      subtitle={subtitle}
      width={540}
      onClose={onClose}
      saving={busy}
      onSubmit={() => void submit()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} h-10 justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={busy} className={`${primaryBtn} h-10 justify-center disabled:opacity-60`}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Check className="size-4" strokeWidth={2} aria-hidden />}
            {confirmLabel ?? t("Tanlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-3">
        {withSearch && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-v2-text-3" aria-hidden />
            <TextInput
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("Kurs, guruh yoki o'qituvchi")}
              aria-label={t("Guruhni qidirish")}
              className="pl-9!"
            />
          </div>
        )}

        {loading && groups.length === 0 ? (
          <div className="space-y-2" aria-hidden>
            <div className="h-[66px] rounded-v2-lg bg-v2-skeleton" />
            <div className="h-[66px] rounded-v2-lg bg-v2-skeleton" />
            <div className="h-[66px] rounded-v2-lg bg-v2-skeleton" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center gap-3 rounded-v2-lg bg-v2-surface-2 px-4 py-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-v2-md bg-v2-surface text-v2-text-3 shadow-v2-sm">
              <Users className="size-4" strokeWidth={1.75} aria-hidden />
            </span>
            <span className="text-v2-small text-v2-text-2">
              {open.length === 0
                ? t("Faol guruh topilmadi — avval Guruhlar bo'limida guruh oching.")
                : live.length === 0
                  ? t("Tanlash uchun boshqa faol guruh yo'q — o'quvchi ularning hammasida turibdi.")
                  : t("«{q}» bo'yicha guruh topilmadi", { q: query.trim() })}
            </span>
          </div>
        ) : (
          <div className="-m-0.5 max-h-[min(52vh,440px)] overflow-y-auto p-0.5">
            <GroupRadioList
              groups={filtered}
              value={picked}
              onChange={(id) => {
                setPicked(id);
                setSubmitted(false);
              }}
              label={title ?? t("Guruhni tanlang")}
              autoFocus={!withSearch}
            />
          </div>
        )}
        {submitted && !chosen && !(q && filtered.length === 1) &&<FieldError>{t("Guruhni tanlang")}</FieldError>}
      </div>
    </V2Dialog>
  );
}
