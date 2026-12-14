"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useT, type TFn } from "@/components/shared/Language";
import { ITEMS } from "@/components/shared/sidebarModel";
import { buildPages, type PageEntry } from "@/components/v2/shell/pageIndex";
import type { AiPageInput } from "@/lib/ai/pageNote";
import { REPORT_BY_SLUG } from "@/lib/reportsCatalog";

// MOHIRA VA OCHIQ SAHIFA (515 javobi, 135-qism, 14.12.2026; egasi: «Sahifa + hisobot filtrlari»,
// almashtirgich boshida yoqiq). Mohira oynasidagi «Sahifa: …» tugmasi (./PageChip.tsx) yoqiq
// bo'lsa, har savolga xodim turgan sahifa qo'shiladi (./useAiChat.ts → `page`):
//   • nomi — yon menyu ro'yxatidan (components/v2/shell/pageIndex.ts), hisobotda — katalogdan,
//     o'quvchi / guruh / xodim sahifasida — «… profili»;
//   • hisobot filtrlari — ReportShell eksport hujjatidagi «filtrlar» qatori (reportUi.tsx);
//   • profil egasi — profil sahifasining o'zi beradi (`useAiPageNote("detail", …)`).
// Raqam yuborilmaydi. Server tekshiruvi va modelga izoh — lib/ai/pageNote.ts.
// Almashtirgich shu brauzerda eslab qolinadi (`tizimli_ai_page` = "off" — o'chiq).

type NoteKind = "filters" | "detail";
interface Note {
  /** Qaysi sahifa berdi — boshqa sahifada eskisi ko'rinmasin. */
  path: string;
  text: string;
  token: symbol;
}
type Notes = Readonly<Record<NoteKind, Note | null>>;

const EMPTY: Notes = { filters: null, detail: null };
let notes: Notes = EMPTY;
const noteListeners = new Set<() => void>();

function setNote(kind: NoteKind, next: Note | null) {
  notes = { ...notes, [kind]: next };
  for (const l of noteListeners) l();
}

function subscribeNotes(l: () => void) {
  noteListeners.add(l);
  return () => {
    noteListeners.delete(l);
  };
}

/**
 * Sahifa Mohiraga qo'shimcha ma'lumot beradi: `filters` — hisobot filtrlari, `detail` — profil
 * egasi. Bo'sh qiymat avvalgisini o'zgartirmaydi; sahifa yopilganda o'zinikini o'chiradi.
 */
export function useAiPageNote(kind: NoteKind, text: string | null | undefined): void {
  const value = text?.trim() || null;
  useEffect(() => {
    if (!value) return;
    const token = Symbol(kind);
    setNote(kind, { path: window.location.pathname, text: value, token });
    return () => {
      if (notes[kind]?.token === token) setNote(kind, null);
    };
  }, [kind, value]);
}

/* ── Almashtirgich ── */

const TOGGLE_KEY = "tizimli_ai_page";
let toggleOn: boolean | null = null;
const toggleListeners = new Set<() => void>();

function readToggle(): boolean {
  if (toggleOn === null) {
    try {
      toggleOn = localStorage.getItem(TOGGLE_KEY) !== "off";
    } catch {
      toggleOn = true;
    }
  }
  return toggleOn;
}

function subscribeToggle(l: () => void) {
  toggleListeners.add(l);
  return () => {
    toggleListeners.delete(l);
  };
}

/** «Sahifa: …» yoqiqmi (sukut — yoqiq). */
export function useAiPageToggle(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(subscribeToggle, readToggle, () => true);
  const set = useCallback((next: boolean) => {
    toggleOn = next;
    try {
      if (next) localStorage.removeItem(TOGGLE_KEY);
      else localStorage.setItem(TOGGLE_KEY, "off");
    } catch {
      // eslab qolinmasa ham shu oynada ishlaydi
    }
    for (const l of toggleListeners) l();
  }, []);
  return [on, set];
}

/* ── Sahifa nomi ── */

/** Menyu ro'yxatida yo'q yoki yozuv sahifalari (bosh sahifa «qurilganlar» ro'yxatida emas). */
const FIXED_TITLES: { re: RegExp; title: string }[] = [
  { re: /^\/home$/, title: "Bosh sahifa" },
  { re: /^\/student-edit\/\d+(?:\/|$)/, title: "O'quvchi profili" },
  { re: /^\/groups\/\d+(?:\/|$)/, title: "Guruh" },
  { re: /^\/management-xodimlar\/\d+(?:\/|$)/, title: "Xodim profili" },
];

const pagesByT = new WeakMap<TFn, PageEntry[]>();

/** Ochiq sahifaning nomi; topilmasa — `null` (almashtirgich chiqmaydi). */
export function pageTitleOf(pathname: string, search: string, t: TFn): string | null {
  const slug = /^\/reports\/([^/]+)$/.exec(pathname)?.[1];
  const report = slug ? REPORT_BY_SLUG[slug] : undefined;
  if (report) return t(report.title);
  const rec = FIXED_TITLES.find((r) => r.re.test(pathname));
  if (rec) return t(rec.title);

  let pages = pagesByT.get(t);
  if (!pages) {
    pages = buildPages(ITEMS, t);
    pagesByT.set(t, pages);
  }
  // Aniq manzil (so'rovidagi `tab` ham mos) — eng yaxshisi; aks holda eng uzun ota manzil.
  const params = new URLSearchParams(search);
  let best: { title: string; score: number } | null = null;
  for (const p of pages) {
    const [hp, hq = ""] = p.href.split("?");
    const want = [...new URLSearchParams(hq)];
    if (!want.every(([k, v]) => params.get(k) === v)) continue;
    const score = hp === pathname ? 1000 + want.length : hp !== "/" && pathname.startsWith(`${hp}/`) ? hp.length : -1;
    if (score >= 0 && score > (best?.score ?? -1)) best = { title: p.title, score };
  }
  return best?.title ?? null;
}

export interface AiPage {
  title: string;
  filters: string | null;
  detail: string | null;
  /** «Sotuv voronkasi · 1–14 dekabr · Barcha filiallar». */
  label: string;
}

/** Xodim turgan sahifa (Mohira oynasi sahifa ustida ochiladi — manzil o'sha sahifaniki). */
export function useAiPage(): AiPage | null {
  const { t } = useT();
  const pathname = usePathname();
  const n = useSyncExternalStore(subscribeNotes, () => notes, () => EMPTY);
  const search = typeof window === "undefined" ? "" : window.location.search;
  const title = useMemo(() => (pathname ? pageTitleOf(pathname, search, t) : null), [pathname, search, t]);
  if (!title) return null;
  const filters = n.filters?.path === pathname ? n.filters.text : null;
  const detail = n.detail?.path === pathname ? n.detail.text : null;
  return { title, filters, detail, label: [title, detail, filters].filter(Boolean).join(" · ") };
}

/** Yuborish paytidagi shakl: faqat yo'l va `tab` (qidiruv matni, telefon va h.k. ketmaydi). */
export function aiPagePayload(page: AiPage): AiPageInput {
  const tab = new URLSearchParams(window.location.search).get("tab");
  const path = `${window.location.pathname}${tab && /^[A-Za-z0-9_-]{1,40}$/.test(tab) ? `?tab=${tab}` : ""}`;
  return { path, title: page.title, filters: page.filters, detail: page.detail };
}
