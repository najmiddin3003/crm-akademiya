"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentType } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Building2, GraduationCap, House, Inbox, LayoutDashboard, LayoutGrid, ListChecks, Megaphone, Users, Wallet } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT, type TFn } from "@/components/shared/Language";
import { fetchJson } from "@/lib/fetchJson";
import type { MobileTabKind } from "@/lib/mobileTabs";
import { isPathAllowed } from "@/lib/permissions";

// TELEFONDAGI PASTKI MENYU (25-qism, rasm «Telefonda pastki menyu — rolga qarab»; 02.12.2026).
//
// Faqat yangi versiya qobig'ida va 768px dan torda (`md:hidden`). Har kim faqat huquqi bor bo'limlarni ko'radi:
// tablar rol bo'yicha tanlanadi (rol — bosh sahifa bilan bir qoida, lib/mobileTabs.ts → GET /api/my-tabs), keyin bo'lim
// ruxsati (lib/permissions.ts) va direktor yashirgan menyu bo'limlari (`hide:<kalit>`) bilan kesiladi. Bosh sahifa
// (rahbarda — Panel) va Menyu hammada. «Menyu» — mavjud yon menyuni chekma oynada ochadi (AppShellV2 dagi o'sha oyna).
//
// Panel qobiq oqimining o'zida turadi (fixed emas): sahifa kontenti uning ostida qolmaydi, `main` o'z balandligida
// scroll qiladi. Pastki chekka — telefon «uy» chizig'i uchun (safe-area). Matn yozilayotganda (klaviatura) yashirinadi.
//
// ALOHIDA SAHIFASI YO'Q TABLAR (questions.md): «Oyligim» — o'qituvchi / xodim bosh sahifasidagi oylik kartochkasi,
// «Filiallar» — Rahbar paneli → «Filiallar taqqoslash». Tab o'sha sahifani ochib, bo'limga suradi: avval `id` bo'yicha
// (#oyligim, #filiallar — sahifaga qo'yilsa), bo'lmasa bo'lim sarlavhasi matni bo'yicha.

type IconType = ComponentType<{ className?: string; strokeWidth?: number; "aria-hidden"?: boolean }>;

type TabKey = "home" | "panel" | "ownerCash" | "approvals" | "branches" | "leads" | "students" | "cash" | "tasks" | "groups" | "salary";

interface Anchor {
  /** Bo'lim turgan sahifa. */
  path: string;
  /** Bo'lim ildizidagi `id` (birinchi navbatda shu qidiriladi). */
  id: string;
  /** `id` bo'lmasa — bo'lim sarlavhasining boshlanishi (joriy tilda). */
  prefixes: (t: TFn) => string[];
}

interface TabDef {
  label: string;
  icon: IconType;
  href: string;
  /** Bo'lim ruxsati kaliti (isPathAllowed); yo'q — hammaga ochiq sahifa. */
  perm?: string;
  adminOnly?: boolean;
  /** Yon menyu bo'limi — direktor uni yashirsa (Sozlamalar → Funksiyalar), tab ham chiqmaydi. */
  section?: string;
  /** Tab faol bo'ladigan manzillar (o'zi va ichki sahifalari). */
  match: string[];
  anchor?: Anchor;
}

/** Andozali sarlavhaning o'zgarmas boshi: «Oyligim · {month}» → «Oyligim · ». */
const prefixOf = (t: TFn, key: string, param: string) => t(key, { [param]: "\u0001" }).split("\u0001")[0];

const TABS: Record<TabKey, TabDef> = {
  home: { label: "Bosh sahifa", icon: House, href: "/home", match: ["/home"] },
  panel: { label: "Panel", icon: LayoutDashboard, href: "/owner", adminOnly: true, match: ["/owner"] },
  ownerCash: { label: "Kassa", icon: Wallet, href: "/owner-cash", adminOnly: true, match: ["/owner-cash", "/owner-transfers"] },
  approvals: { label: "Tasdiqlar", icon: Inbox, href: "/owner-approvals", adminOnly: true, match: ["/owner-approvals"] },
  branches: {
    label: "Filiallar",
    icon: Building2,
    href: "/owner",
    adminOnly: true,
    match: ["/management-filiallar", "/nazorat-branches"],
    anchor: { path: "/owner", id: "filiallar", prefixes: (t) => [t("Filiallar taqqoslash")] },
  },
  leads: { label: "Lidlar", icon: Megaphone, href: "/orders-list", perm: "/orders-list", section: "leads", match: ["/orders-list", "/first-lessons"] },
  students: {
    label: "O'quvchilar",
    icon: GraduationCap,
    href: "/students-list",
    perm: "/students-list",
    section: "students",
    match: ["/students-list", "/new-students", "/active-students", "/archive-students", "/parents", "/expiring-subs", "/student-addresses", "/student-edit"],
  },
  cash: { label: "Kassa", icon: Wallet, href: "/finance-cash", perm: "/finance-cash", section: "finance", match: ["/finance-cash", "/finance-handover"] },
  tasks: { label: "Topshiriqlar", icon: ListChecks, href: "/tasks", section: "tasks", match: ["/tasks"] },
  groups: { label: "Guruhlarim", icon: Users, href: "/teacher-groups", match: ["/teacher-groups", "/teacher-lesson", "/teacher-check"] },
  salary: {
    label: "Oyligim",
    icon: Wallet,
    href: "/home",
    match: [],
    // O'qituvchi bosh sahifasida «Oyligim · {oy}» (TeacherHomeV2), IT / xizmat xodimida «Qolgan oylik · {oy}» (WorkerHomeV2).
    anchor: { path: "/home", id: "oyligim", prefixes: (t) => [prefixOf(t, "Oyligim · {month}", "month"), prefixOf(t, "Qolgan oylik · {m}", "m")] },
  },
};

/** Rasmdagi tartib (Menyu — har doim oxirida, alohida chiziladi). */
const KIND_TABS: Record<MobileTabKind, TabKey[]> = {
  admin: ["panel", "ownerCash", "approvals", "branches"],
  manager: ["home", "leads", "students", "cash"],
  front: ["home", "leads", "students", "cash"],
  moderator: ["home", "leads", "students", "tasks"],
  teacher: ["home", "groups", "tasks", "salary"],
  it: ["home", "tasks", "salary"],
  service: ["home", "tasks", "salary"],
  other: ["home", "tasks"],
};

const KINDS = new Set<string>(Object.keys(KIND_TABS));
const CACHE_PREFIX = "v2-tabbar:";

/** Oxirgi aniqlangan rol (qurilmada) — keyingi yuklanishda tablar kutmasdan chizilsin. */
function readCache(key: string): MobileTabKind | null {
  try {
    const v = window.localStorage.getItem(CACHE_PREFIX + key);
    return v && KINDS.has(v) ? (v as MobileTabKind) : null;
  } catch {
    return null;
  }
}

function writeCache(key: string, kind: MobileTabKind) {
  try {
    window.localStorage.setItem(CACHE_PREFIX + key, kind);
  } catch {
    /* saqlanmasa ham ishlaydi — keyingi yuklanishda yana so'raladi */
  }
}

const noSubscribe = () => () => {};

const matches = (pathname: string, list: string[]) => list.some((m) => pathname === m || pathname.startsWith(`${m}/`));

/** Matn kiritiladigan maydon — klaviatura ochiladi, panel joy egallamasin. */
function isTextField(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable || el.tagName === "TEXTAREA") return true;
  if (el.tagName !== "INPUT") return false;
  const type = (el as HTMLInputElement).type;
  return !["checkbox", "radio", "button", "submit", "reset", "range", "color", "file", "image"].includes(type);
}

/** Bo'lim: `id` bo'yicha, bo'lmasa `main` ichidagi sarlavha matni bo'yicha. */
function findSection(anchor: Anchor, t: TFn): HTMLElement | null {
  const byId = document.getElementById(anchor.id);
  if (byId) return byId;
  const main = document.querySelector("main");
  if (!main) return null;
  const prefixes = anchor.prefixes(t).map((p) => p.trim()).filter(Boolean);
  for (const el of main.querySelectorAll<HTMLElement>("h1, h2, h3, span")) {
    const text = (el.textContent ?? "").trim();
    if (prefixes.some((p) => text.startsWith(p))) {
      // Kartochkaning o'zi (faqat sarlavha emas) tepaga chiqsin.
      return el.closest<HTMLElement>("section, [class*='rounded-v2-lg']") ?? el;
    }
  }
  return null;
}

function scrollToEl(el: HTMLElement) {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

export interface MobileTabBarV2Props {
  permissions: string[] | null;
  isAdmin: boolean;
  features: Record<string, boolean>;
  /** Rol keshi kaliti (foydalanuvchi telefoni) — bitta qurilmada bir necha xodim ishlaydi. */
  cacheKey?: string;
  /** Chekma menyu ochiqmi — «Menyu» tabi faol ko'rinadi. */
  menuOpen: boolean;
  onOpenMenu: () => void;
}

export default function MobileTabBarV2({ permissions, isAdmin, features, cacheKey, menuOpen, onOpenMenu }: MobileTabBarV2Props) {
  const { t } = useT();
  const pathname = usePathname();
  const router = useRouter();
  const storeKey = cacheKey || "_";

  // Rol: rahbar darhol ma'lum; qolganlar — serverdan (bosh sahifa bilan bir qoida). Server render va birinchi
  // chizishda kesh o'qilmaydi (getServerSnapshot = null) — gidratsiya mos keladi.
  const cached = useSyncExternalStore(noSubscribe, () => (isAdmin ? null : readCache(storeKey)), () => null);
  const [fetched, setFetched] = useState<MobileTabKind | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    if (isAdmin) return;
    let alive = true;
    fetchJson<{ ok: true; kind: MobileTabKind }>("/api/my-tabs")
      .then((d) => {
        if (!alive || !KINDS.has(d.kind)) return;
        setFetched(d.kind);
        writeCache(storeKey, d.kind);
      })
      .catch(() => {
        if (alive) setFailed(true);
      });
    return () => {
      alive = false;
    };
  }, [isAdmin, storeKey]);
  // Aniqlab bo'lmasa (tarmoq) — kesh, u ham bo'lmasa eng tor to'plam: Bosh sahifa, Topshiriqlar, Menyu.
  const kind: MobileTabKind | null = isAdmin ? "admin" : (fetched ?? cached ?? (failed ? "other" : null));

  // Matn yozilayotganda (klaviatura ochiq) panel yashiriladi — telefonda kontentga joy qolsin.
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const onIn = (e: FocusEvent) => setTyping(isTextField(e.target));
    const onOut = () => setTyping(false);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);

  // Bo'limga suriladigan tab (Oyligim, Filiallar) bosilgan bo'lsa — o'sha sahifada u faol; boshqa sahifaga
  // o'tilganda unutiladi (render paytida, effektsiz — SidebarV2 dagi naqsh).
  const [anchored, setAnchored] = useState<{ key: TabKey; path: string } | null>(null);
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (anchored && anchored.path !== pathname) setAnchored(null);
  }

  // Bo'limni topib surish. Ma'lumot keyin keladi (kartochka so'rovdan keyin chiziladi) — `main` o'zgarishini
  // 8 soniyagacha kuzatadi; foydalanuvchi o'zi surishni boshlasa yoki sahifadan chiqsa — to'xtaydi.
  const stopSeek = useRef<(() => void) | null>(null);
  const seek = useCallback(
    (a: Anchor) => {
      stopSeek.current?.();
      const now = findSection(a, t);
      if (now) {
        scrollToEl(now);
        return;
      }
      const main = document.querySelector("main");
      if (!main) return;
      let raf = 0;
      const stop = () => {
        obs.disconnect();
        clearTimeout(timer);
        cancelAnimationFrame(raf);
        main.removeEventListener("touchstart", stop);
        main.removeEventListener("wheel", stop);
        if (stopSeek.current === stop) stopSeek.current = null;
      };
      const obs = new MutationObserver(() => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          if (window.location.pathname !== a.path) return stop();
          const el = findSection(a, t);
          if (el) {
            stop();
            scrollToEl(el);
          }
        });
      });
      obs.observe(main, { childList: true, subtree: true });
      const timer = setTimeout(stop, 8000);
      main.addEventListener("touchstart", stop, { passive: true });
      main.addEventListener("wheel", stop, { passive: true });
      stopSeek.current = stop;
    },
    [t],
  );
  useEffect(() => () => stopSeek.current?.(), []);

  // Boshqa sahifadan bosilgan bo'lim-tab: sahifa almashgach qidiriladi.
  const pending = useRef<Anchor | null>(null);
  useEffect(() => {
    const a = pending.current;
    if (!a || a.path !== pathname) return;
    pending.current = null;
    seek(a);
  }, [pathname, seek]);

  const allowed = (k: TabKey) => {
    const d = TABS[k];
    if (d.adminOnly && !isAdmin) return false;
    if (d.section && features[`hide:${d.section}`]) return false;
    return !d.perm || isPathAllowed(d.perm, permissions);
  };
  const keys = kind ? KIND_TABS[kind].filter(allowed) : [];

  const anchoredKey = anchored && anchored.path === pathname ? anchored.key : null;
  const activeKey: TabKey | "menu" | null = menuOpen
    ? "menu"
    : (anchoredKey ??
      keys.find((k) => !TABS[k].anchor && matches(pathname, TABS[k].match)) ??
      keys.find((k) => !!TABS[k].anchor && matches(pathname, TABS[k].match)) ??
      null);

  const onAnchorTab = (k: TabKey, a: Anchor) => {
    setAnchored({ key: k, path: a.path });
    if (pathname === a.path) {
      seek(a);
      return;
    }
    pending.current = a;
    router.push(a.path);
  };

  const inner = (active: boolean, Icon: IconType, label: string) => (
    <>
      <span className={`flex h-7 w-[52px] items-center justify-center rounded-v2-full transition-colors ${active ? "bg-v2-brand-bg" : ""}`}>
        <Icon className="size-5" strokeWidth={1.75} aria-hidden />
      </span>
      <span className="max-w-full truncate px-0.5">{label}</span>
    </>
  );
  const cls = (active: boolean) =>
    `flex min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-v2-md text-[11.5px] leading-[14px] transition-colors focus-visible:outline-none focus-visible:shadow-v2-focus ${
      active ? "font-semibold text-v2-brand-text" : "font-medium text-v2-text-3 hover:text-v2-text-2"
    }`;

  return (
    <nav
      data-ui="v2"
      aria-label={t("Pastki menyu")}
      // `non-fullscreen` — dars jadvalining to'liq ekran rejimida yashirinadi (yuqori panel kabi, globals.css).
      className={`non-fullscreen ${typing ? "hidden" : "flex"} min-h-[76px] shrink-0 border-t border-v2-border bg-v2-surface px-1 pt-1.5 pb-[max(14px,env(safe-area-inset-bottom))] font-v2 md:hidden`}
    >
      {keys.map((k) => {
        const d = TABS[k];
        const active = activeKey === k;
        const label = t(d.label);
        if (d.anchor) {
          const a = d.anchor;
          return (
            <button key={k} type="button" onClick={() => onAnchorTab(k, a)} aria-current={active ? "page" : undefined} className={cls(active)}>
              {inner(active, d.icon, label)}
            </button>
          );
        }
        return (
          <Link
            key={k}
            href={d.href}
            aria-current={active ? "page" : undefined}
            onClick={(e) => {
              setAnchored(null);
              // Faol tab qayta bosilsa — sahifa tepasiga (telefon ilovalaridagi odat).
              if (active && pathname === d.href) {
                e.preventDefault();
                document.querySelector("main")?.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className={cls(active)}
          >
            {inner(active, d.icon, label)}
          </Link>
        );
      })}
      {/* Rol hali aniqlanmagan bir lahzada panel bo'sh turadi (balandligi o'sha) — kontent sakramaydi. */}
      {kind && (
        <button
          type="button"
          onClick={onOpenMenu}
          aria-haspopup="dialog"
          aria-expanded={menuOpen}
          aria-current={activeKey === "menu" ? "page" : undefined}
          className={cls(activeKey === "menu")}
        >
          {inner(activeKey === "menu", LayoutGrid, t("Menyu"))}
        </button>
      )}
    </nav>
  );
}
