"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Flame, Gift, Heart, Loader2, Send, ShoppingBag, Snowflake, Tag, X } from "lucide-react";
import "@fontsource-variable/onest/wght.css";
import { useLang, useT } from "@/components/shared/Language";
import { MONTHS } from "@/lib/i18n";
import { Bar, Card, CardHead, Empty, Pill, fmtSom, type Tone } from "@/components/student-web/v2/bits";
import type { StudentGameSource } from "@/components/gamification/student/StudentGame";

// O'QUVCHI SAHIFASI — YANGI KO'RINISH (v2, 113-qism, 13.12.2026). Eski
// components/gamification/student/StudentGame.tsx o'rniga: shaxsiy havola
// (`/me/{token}`) va Telegram Mini App (`/me/tg`) shu komponentni chizadi.
// So'rovlar, sarlavha (X-Telegram-Init-Data), istak qo'shish/olib tashlash va
// matnlar eskisi bilan bir xil; faqat ko'rinish — kabinetning Tanga/Do'kon/
// Reyting tablari uslubida (components/student-web/v2/). Props ham o'sha.

interface Level {
  position: number;
  name: string;
  minEarned: number;
}
interface HistRow {
  id: number;
  date: string;
  label: string;
  note: string;
  groupLabel: string | null;
  amount: number;
  status: "active" | "cancelled";
  cancelNote: string | null;
  createdByName: string;
}
interface PageData {
  enabled: boolean;
  month?: string;
  pupil: { id: number; name: string; firstName: string; center: string; grade?: number | null; toifa?: "kids" | "older"; frozen?: boolean };
  wallet?: { balance: number; earnedTotal: number };
  levels?: Level[];
  levelIndex?: number;
  streakOn?: boolean;
  streakBonus?: number;
  bestStreak?: { run: number; next: number; group: string } | null;
  groupsCount?: number;
  discounts?: { month: string; percent: number; amountSom: number; groupLabel: string }[];
  wishlistMax?: number;
  wishes?: { itemId: number; title: string; imageUrl: string | null; emoji: string; price: number; addedAt: string; ready: boolean; noStock: boolean }[];
  orders?: { id: number; itemName: string; priceCoins: number; givenDate: string; status: "given" | "returned"; returnNote: string | null; returnedAt: string | null; awaiting?: boolean }[];
  rejections?: { id: number; itemName: string; reason: string; date: string }[];
  spentTotal?: number;
  shop?: { id: number; title: string; kind: "item" | "service" | "discount"; percent: number | null; imageUrl: string | null; emoji: string; price: number; wished: boolean; need: number }[];
  rankings?: { groupId: number; label: string; total: number; top: { rank: number; name: string; points: number; me: boolean }[]; me: { rank: number; points: number } | null; needForTop5: number }[];
  badges?: { code: string; emoji: string; name: string; desc: string; earned: boolean; times: number }[];
  history?: { rows: HistRow[]; total: number };
  students?: { id: number; name: string; center: string }[];
  telegramUrl?: string | null;
}
type Filter = "all" | "month" | "plus" | "minus" | "shop" | "cancelled";

const MEDAL: Record<number, string> = { 1: "🥇", 2: "🥈", 3: "🥉" };
const fmtDate = (iso: string) => (iso.length >= 10 ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso);
const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");
const amountCls = (n: number) => (n > 0 ? "text-v2-success" : n < 0 ? "text-v2-danger" : "text-v2-text-3");
const btnFocus = "focus-visible:outline-none focus-visible:shadow-v2-focus";

function Thumb({ imageUrl, emoji, size }: { imageUrl: string | null; emoji: string; size: number }) {
  return imageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageUrl} alt="" className="shrink-0 rounded-v2-md object-cover" style={{ width: size, height: size }} />
  ) : (
    <div className="flex shrink-0 items-center justify-center rounded-v2-md bg-v2-surface-2" style={{ width: size, height: size, fontSize: size * 0.5 }}>
      {emoji || <Gift className="size-1/2 text-v2-text-3" strokeWidth={1.75} aria-hidden />}
    </div>
  );
}

function Coin({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap font-semibold tabular-nums text-v2-text ${className}`}>
      <span aria-hidden className="size-3 shrink-0 rounded-full bg-v2-warning" />
      {children}
    </span>
  );
}

/** Ichki ko'rinish ildizi: `data-ui="v2"` + shrift; sahifa sifatida — to'liq balandlik. */
function Root({ embedded, children }: { embedded: boolean; children: ReactNode }) {
  return (
    <div data-ui="v2" className={`font-v2 text-v2-body text-v2-text ${embedded ? "" : "min-h-dvh bg-v2-bg"}`}>
      {children}
    </div>
  );
}

export default function StudentGameV2({
  source,
  pupilId: initialPupil = null,
  fallback,
  embedded = false,
  initialTab = "me",
}: {
  source: StudentGameSource;
  /** Mini App/kabinet: qaysi farzand (bo'lmasa server birinchisini oladi). */
  pupilId?: number | null;
  /** Modul yoqilmagan bo'lsa ko'rsatiladigan narsa. */
  fallback?: ReactNode;
  embedded?: boolean;
  initialTab?: "me" | "shop";
}) {
  const { t } = useT();
  const [lang] = useLang();
  const [pupilId, setPupilId] = useState<number | null>(initialPupil);
  const [data, setData] = useState<PageData | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"me" | "shop">(initialTab);
  const [filter, setFilter] = useState<Filter>("all");
  const [hist, setHist] = useState<{ rows: HistRow[]; total: number } | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [toastMsg, setToastMsg] = useState<{ text: string; error: boolean } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((text: string, opts?: { error?: boolean }) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMsg({ text, error: !!opts?.error });
    toastTimer.current = setTimeout(() => setToastMsg(null), 4000);
  }, []);
  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const monthName = (m: string) => (MONTHS[lang] ?? MONTHS.uz)[Number(m.slice(5, 7)) - 1] ?? m;

  // So'rov manzili va sarlavhalari — manbaga qarab (token yoki initData); eskisi bilan bir xil.
  const kind = source.kind;
  const secret = source.kind === "token" ? source.token : source.initData;
  const call = useCallback(
    async (path: string, init?: { method?: string; query?: Record<string, string> }) => {
      const base = kind === "token" ? `/api/me/${secret}` : "/api/me/tg";
      const q = new URLSearchParams(init?.query ?? {});
      if (kind === "tg" && pupilId !== null) q.set("pupilId", String(pupilId));
      const qs = q.toString();
      const res = await fetch(`${base}${path}${qs ? `?${qs}` : ""}`, {
        method: init?.method ?? "GET",
        headers: kind === "tg" ? { "X-Telegram-Init-Data": secret } : undefined,
      });
      const json = await res.json().catch(() => ({ ok: false, error: "Aloqa uzildi — internetni tekshiring" }));
      return json as { ok: boolean; error?: string } & Record<string, unknown>;
    },
    [kind, secret, pupilId],
  );

  const load = useCallback(
    () =>
      call("").then((res) => {
        if (!res.ok) {
          setError(String(res.error || "Ma'lumot olinmadi"));
          return;
        }
        setError("");
        setData(res as unknown as PageData);
        setHist((res as unknown as PageData).history ?? null);
        setFilter("all");
      }),
    [call],
  );
  useEffect(() => {
    void load();
  }, [load]);

  const loadHistory = (f: Filter, offset: number) =>
    call("", { query: { part: "history", filter: f, offset: String(offset) } }).then((res) => {
      if (!res.ok) return;
      const h = res.history as { rows: HistRow[]; total: number };
      setHist((cur) => (offset > 0 && cur ? { rows: [...cur.rows, ...h.rows], total: h.total } : h));
    });

  async function toggleWish(itemId: number, on: boolean, title: string) {
    if (busy !== null) return;
    setBusy(itemId);
    const res = await call(`/wishlist/${itemId}`, { method: on ? "POST" : "DELETE" });
    setBusy(null);
    if (!res.ok) {
      toast(t(String(res.error)), { error: true });
      return;
    }
    toast(on ? t("♥ «{title}» istaklarga qo'shildi", { title: t(title) }) : t("«{title}» istaklardan olib tashlandi", { title: t(title) }));
    void load();
  }

  const wrap = embedded ? "space-y-4" : "mx-auto max-w-3xl space-y-4 px-4 pb-12 pt-5 sm:px-6 sm:pt-7";

  if (error && !data) {
    return (
      <Root embedded={embedded}>
        <div className={embedded ? "" : "mx-auto max-w-3xl px-4 pt-5 sm:px-6"}>
          <Card className="text-center text-v2-body font-semibold">{t(error)}</Card>
        </div>
      </Root>
    );
  }
  if (!data) {
    return (
      <Root embedded={embedded}>
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="size-6 animate-spin text-v2-text-3" aria-hidden />
        </div>
      </Root>
    );
  }

  const students = data.students ?? [];
  const selector =
    students.length > 1 ? (
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t("Farzandni tanlang")}>
        {students.map((s) => {
          const on = s.id === data.pupil.id;
          return (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setPupilId(s.id)}
              className={`inline-flex h-9 items-center rounded-v2-full border px-3.5 text-v2-small font-medium transition-colors ${btnFocus} ${
                on ? "border-v2-brand bg-v2-brand text-v2-on-brand" : "border-v2-border bg-v2-surface text-v2-text-2 hover:bg-v2-surface-2"
              }`}
            >
              {s.name}
            </button>
          );
        })}
      </div>
    ) : null;

  if (!data.enabled) {
    return (
      <Root embedded={embedded}>
        <div className={wrap}>
          {selector}
          {fallback ?? (
            <Card className="text-center">
              <div className="mx-auto size-10 rounded-full bg-v2-warning" aria-hidden />
              <p className="mt-3 text-v2-body font-semibold text-v2-text">{t("Tangalar tizimi hali ishga tushirilmagan")}</p>
              <p className="mt-1 text-v2-small text-v2-text-3">{t("Markaz uni yoqqach, shu yerda tangalaring, darajang va istaklaring ko'rinadi.")}</p>
            </Card>
          )}
        </div>
      </Root>
    );
  }

  const balance = data.wallet?.balance ?? 0;
  const earned = data.wallet?.earnedTotal ?? 0;
  const L = data.levels ?? [];
  const li = data.levelIndex ?? 0;
  const nx = L[li + 1];
  const pct = nx ? Math.max(0, Math.min(100, Math.round(((earned - L[li].minEarned) / (nx.minEarned - L[li].minEarned)) * 100))) : 100;
  const frozen = !!data.pupil.frozen;
  const wishes = data.wishes ?? [];
  const max = data.wishlistMax ?? 5;
  const full = wishes.length >= max;
  const curMonth = data.month ?? "";
  const orders = data.orders ?? [];
  const filters: [Filter, string][] = [
    ["all", t("Hammasi")],
    ["month", curMonth ? monthName(curMonth) : t("Shu oy")],
    ["plus", t("Berilgan")],
    ["minus", t("Ayirilgan")],
    ["shop", t("Do'kon")],
    ["cancelled", t("Bekor qilingan")],
  ];

  return (
    <Root embedded={embedded}>
      {toastMsg && (
        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[300] flex justify-center px-4">
          <div
            role={toastMsg.error ? "alert" : "status"}
            className={`pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-v2-md border bg-v2-surface px-4 py-2.5 text-v2-small shadow-v2-md ${toastMsg.error ? "border-v2-danger" : "border-v2-border"}`}
          >
            <span className={`min-w-0 flex-1 ${toastMsg.error ? "text-v2-danger" : "text-v2-text"}`}>{toastMsg.text}</span>
            <button type="button" aria-label={t("Yopish")} onClick={() => setToastMsg(null)} className={`shrink-0 rounded-v2-sm p-1 text-v2-text-3 hover:bg-v2-surface-2 ${btnFocus}`}>
              <X className="size-4" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>
      )}

      <div className={wrap}>
        {selector}
        <div>
          <h1 className="text-[22px] font-semibold leading-tight text-v2-text">{t("Salom, {name}!", { name: data.pupil.firstName })}</h1>
          <p className="mt-1 text-v2-small text-v2-text-3">
            {t("Tangalaring, darajang, istaklaring va guruhdagi o'rning shu yerda.")}
            {data.pupil.center && <span className="ml-1 whitespace-nowrap">· {data.pupil.center}</span>}
          </p>
        </div>
        {frozen && (
          <div className="flex items-start gap-2 rounded-v2-md border border-v2-warning bg-v2-warning-bg px-3.5 py-2.5 text-v2-small font-medium text-v2-text">
            <Snowflake className="mt-0.5 size-4 shrink-0 text-v2-warning" strokeWidth={1.75} aria-hidden />
            {t("Hamyoning muzlatilgan — markazga qaytsang tangalaring tiklanadi")}
          </div>
        )}

        <div className="grid grid-cols-2 gap-1 rounded-v2-md border border-v2-border bg-v2-surface-2 p-1" role="tablist">
          {(["me", "shop"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`h-9 rounded-v2-sm text-v2-body font-medium transition-colors ${btnFocus} ${tab === k ? "bg-v2-surface text-v2-text shadow-v2-sm" : "text-v2-text-3 hover:text-v2-text"}`}
            >
              {k === "me" ? t("Mening sahifam") : t("Do'kon")}
            </button>
          ))}
        </div>

        {tab === "me" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-3">
              <section className="rounded-v2-lg border border-v2-border bg-v2-warning-bg p-4 sm:bg-v2-surface">
                <span className="text-v2-small text-v2-text-2">{t("Tangalaring")}</span>
                <div className="mt-2 flex items-center gap-2.5">
                  <span className="size-8 shrink-0 rounded-full bg-v2-warning" aria-hidden />
                  <b className="text-[32px] font-semibold leading-none tabular-nums text-v2-text">{fmtSom(balance)}</b>
                </div>
              </section>
              <Card>
                <span className="text-v2-small text-v2-text-2">{t("Daraja · {n}/{total}", { n: li + 1, total: L.length })}</span>
                <div className="mt-1 text-v2-section font-semibold text-v2-text">{t(L[li]?.name ?? "")}</div>
                <div className="mt-2 flex gap-1" aria-hidden>
                  {L.map((l, k) => (
                    <i key={l.position} className={`h-1.5 flex-1 rounded-full ${k <= li ? "bg-v2-brand" : "bg-v2-track"}`} />
                  ))}
                </div>
                <div className="mt-2">
                  <Bar value={pct} tone="warning" />
                </div>
                <p className="mt-1.5 text-v2-caption text-v2-text-3">
                  {nx ? t("«{level}» darajasigacha {n} tanga", { level: t(nx.name), n: nx.minEarned - earned }) : t("Eng yuqori daraja")} · {t("jami topilgan {n}", { n: earned })}
                </p>
              </Card>
              <Card>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-v2-small text-v2-text-2">
                    {t("Uzluksiz davomat")}
                    {(data.groupsCount ?? 0) > 1 && data.bestStreak ? ` · ${data.bestStreak.group}` : ""}
                  </span>
                  <Flame className="size-5 shrink-0 text-v2-danger" strokeWidth={1.75} aria-hidden />
                </div>
                <b className="mt-1 block text-v2-section font-semibold text-v2-text">{t("{n} dars", { n: data.bestStreak?.run ?? 0 })}</b>
                {data.streakOn && data.bestStreak && (
                  <p className="mt-1 text-v2-caption text-v2-text-3">{t("yana {n} dars kelsang +{bonus}", { n: data.bestStreak.next, bonus: data.streakBonus ?? 0 })}</p>
                )}
              </Card>
            </div>

            {(data.discounts ?? []).map((d) => (
              <div key={d.month + d.groupLabel} className="flex items-start gap-2 rounded-v2-md border border-v2-brand bg-v2-brand-bg px-3.5 py-2.5 text-v2-small text-v2-brand-text">
                <Tag className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden />
                <span>
                  {t("{month} oyi to'lovingga {pct}% chegirma qo'llanadi", { month: monthName(d.month), pct: d.percent })} — {d.groupLabel} (−{fmtSom(d.amountSom)} {t("so'm")}).
                </span>
              </div>
            ))}

            <Card>
              <CardHead
                title={
                  <>
                    {t("Istaklarim")} <span className="ml-1 text-v2-small font-normal text-v2-text-3">{wishes.length}/{max}</span>
                  </>
                }
                icon={<Heart className="size-4 text-v2-text-3" strokeWidth={1.75} aria-hidden />}
                action={t("Do'konga →")}
                onAction={() => setTab("shop")}
              />
              {wishes.length === 0 ? (
                <Empty>{t("Hali istak yo'q. Do'konga o'tib, yoqqan sovg'a ostidagi ♡ tugmasini bos.")}</Empty>
              ) : (
                <div className="space-y-2">
                  {wishes.map((w) => {
                    const p = Math.min(100, Math.round((balance / Math.max(1, w.price)) * 100));
                    return (
                      <div key={w.itemId} className="flex items-center gap-3 rounded-v2-md border border-v2-border px-3 py-2.5">
                        <Thumb imageUrl={w.imageUrl} emoji={w.emoji} size={44} />
                        <div className="min-w-0 flex-1">
                          <b className="block truncate text-v2-body font-semibold text-v2-text">{t(w.title)}</b>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-v2-caption">
                            <Coin className="text-v2-caption">
                              {balance} / {w.price}
                            </Coin>
                            {w.ready ? (
                              <span className="font-medium text-v2-success">✓ {t("Tanga yetadi — so'rovingiz adminga yuborildi")}</span>
                            ) : (
                              <span className="text-v2-text-3">{t("yana {n} tanga kerak", { n: w.price - balance })}</span>
                            )}
                            {w.noStock && <Pill tone="danger">{t("omborda yo'q")}</Pill>}
                          </div>
                          <div className="mt-1.5">
                            <Bar value={p} tone={w.ready ? "success" : "warning"} />
                          </div>
                          {w.addedAt && <div className="mt-1 text-v2-caption text-v2-text-3">{t("{date} da qo'shilgan", { date: fmtDate(w.addedAt) })}</div>}
                        </div>
                        {!frozen && (
                          <button
                            type="button"
                            className={`inline-flex size-9 shrink-0 items-center justify-center rounded-v2-md border border-v2-border text-v2-text-3 hover:bg-v2-surface-2 disabled:opacity-40 ${btnFocus}`}
                            title={t("Istaklardan olib tashlash")}
                            aria-label={t("Istaklardan olib tashlash")}
                            disabled={busy !== null}
                            onClick={() => void toggleWish(w.itemId, false, w.title)}
                          >
                            <X className="size-4" strokeWidth={1.75} aria-hidden />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>

            {(data.rejections ?? []).length > 0 && (
              <div className="space-y-1.5 rounded-v2-md border border-v2-danger bg-v2-danger-bg px-3.5 py-2.5 text-v2-small text-v2-text">
                {(data.rejections ?? []).map((r) => (
                  <div key={r.id}>
                    ✕ <b className="font-semibold">{t(r.itemName)}</b> — {t("so'rov rad etildi: {reason}", { reason: r.reason })}
                    <span className="ml-1 text-v2-caption text-v2-text-3">· {fmtDate(r.date)}</span>
                  </div>
                ))}
              </div>
            )}

            <Card>
              <CardHead
                title={
                  <>
                    {t("Sotib olganlarim")} <span className="ml-1 text-v2-small font-normal text-v2-text-3">{orders.length}</span>
                  </>
                }
                icon={<ShoppingBag className="size-4 text-v2-text-3" strokeWidth={1.75} aria-hidden />}
                sub={
                  orders.length > 0 ? (
                    <>
                      {t("jami sarflangan:")} <Coin className="text-v2-small">{data.spentTotal ?? 0}</Coin>
                    </>
                  ) : undefined
                }
              />
              {orders.length === 0 ? (
                <Empty>{t("Hali do'kondan hech narsa olmading.")}</Empty>
              ) : (
                <div className="divide-y divide-v2-border">
                  {orders.map((o) => (
                    <div key={o.id} className={`flex items-start gap-3 py-2 text-v2-small ${o.status === "returned" ? "opacity-70" : ""}`}>
                      <span className="w-20 shrink-0 tabular-nums text-v2-text-3">{fmtDate(o.givenDate)}</span>
                      <div className="min-w-0 flex-1">
                        <span className="font-medium text-v2-text">{t(o.itemName)}</span>
                        {o.status === "given" && o.awaiting && <div className="text-v2-caption text-v2-warning">{t("Tasdiqlandi — markazdan olib ketishingiz mumkin")}</div>}
                        {o.status === "returned" && (
                          <div className="text-v2-caption text-v2-danger">{t("Qaytarildi: {note} · {date}", { note: t(o.returnNote ?? ""), date: o.returnedAt ? fmtDate(o.returnedAt) : "" })}</div>
                        )}
                      </div>
                      <span className={`font-semibold tabular-nums ${o.status === "returned" ? "text-v2-text-3 line-through" : "text-v2-danger"}`}>−{o.priceCoins}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {(data.rankings ?? []).map((g) => (
              <Card key={g.groupId}>
                <CardHead
                  title={curMonth ? `${g.label} · ${monthName(curMonth).toLowerCase()}` : g.label}
                  sub={g.me ? <Pill tone="brand">{t("{rank}-o'rin · {n} tadan", { rank: g.me.rank, n: g.total })}</Pill> : undefined}
                />
                <div className="divide-y divide-v2-border">
                  {g.top.map((r, i) => (
                    <div key={`${r.rank}-${r.name}`} className={`flex items-center gap-3 py-2 text-v2-body ${r.me ? "rounded-v2-md bg-v2-brand-bg px-2 font-semibold" : ""}`}>
                      <span className="w-8 text-center text-v2-text-3">{MEDAL[i + 1]}</span>
                      <span className="min-w-0 flex-1 truncate">{r.me ? t("Sen") : r.name}</span>
                      <Coin>{r.points}</Coin>
                    </div>
                  ))}
                  {g.me && g.me.rank > 5 && (
                    <div className="flex items-center gap-3 rounded-v2-md bg-v2-brand-bg px-2 py-2 text-v2-body font-semibold">
                      <span className="w-8 text-center">{g.me.rank}</span>
                      <span className="min-w-0 flex-1">{t("Sen")}</span>
                      <Coin>{g.me.points}</Coin>
                    </div>
                  )}
                </div>
                {g.me && g.me.rank > 5 && (
                  <p className="mt-2 text-v2-caption text-v2-text-3">{t("Top-5 ga chiqish uchun yana {n} tanga kerak. Sendan pastdagilar ko'rsatilmaydi.", { n: g.needForTop5 })}</p>
                )}
              </Card>
            ))}

            <Card>
              <CardHead title={t("Nishonlaring")} />
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {(data.badges ?? []).map((b) => (
                  <div
                    key={b.code}
                    title={b.earned ? t("Olingan") : t("Hali olinmagan")}
                    className={`rounded-v2-md border px-3 py-2.5 text-center ${b.earned ? "border-v2-warning bg-v2-warning-bg" : "border-v2-border opacity-50 grayscale"}`}
                  >
                    <div className="text-[24px] leading-none">{b.emoji}</div>
                    <div className="mt-1 text-v2-small font-semibold text-v2-text">
                      {t(b.name)}
                      {b.times > 1 && <span className="ml-1 text-v2-caption font-normal text-v2-text-3">×{b.times}</span>}
                    </div>
                    <div className="text-v2-caption leading-snug text-v2-text-3">{t(b.desc)}</div>
                  </div>
                ))}
              </div>
            </Card>

            <Card>
              <CardHead title={t("Tanga tarixi")} />
              <div className="mb-2 flex flex-wrap gap-1.5" role="group" aria-label={t("Tarix filtri")}>
                {filters.map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setFilter(k);
                      void loadHistory(k, 0);
                    }}
                    className={`h-8 rounded-v2-full border px-3 text-v2-small font-medium transition-colors ${btnFocus} ${
                      filter === k ? "border-v2-brand bg-v2-brand text-v2-on-brand" : "border-v2-border bg-v2-surface text-v2-text-2 hover:bg-v2-surface-2"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {!hist || hist.rows.length === 0 ? (
                <Empty>{t("Bu filtr bo'yicha yozuv yo'q.")}</Empty>
              ) : (
                <div className="divide-y divide-v2-border">
                  {hist.rows.map((r) => {
                    const cx = r.status === "cancelled";
                    return (
                      <div key={r.id} className="flex items-start gap-3 py-2 text-v2-small">
                        <span className="w-20 shrink-0 tabular-nums text-v2-text-3">{fmtDate(r.date)}</span>
                        <div className="min-w-0 flex-1">
                          <span className={`font-medium text-v2-text ${cx ? "line-through opacity-60" : ""}`}>{t(r.label)}</span>
                          {r.note && <div className="text-v2-caption text-v2-text-3">{t(r.note)}</div>}
                          {r.groupLabel && <div className="text-v2-caption text-v2-text-3">{r.groupLabel}</div>}
                          {cx && <div className="text-v2-caption text-v2-danger">{t("Bekor qilindi: {note}", { note: t(r.cancelNote ?? "") })}</div>}
                        </div>
                        <span className={`font-semibold tabular-nums ${cx ? "text-v2-text-3 line-through" : amountCls(r.amount)}`}>{signed(r.amount)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
              {hist && hist.total > hist.rows.length && (
                <div className="mt-2 text-center">
                  <button
                    type="button"
                    className={`h-9 rounded-v2-md border border-v2-border px-3 text-v2-small font-medium text-v2-text hover:bg-v2-surface-2 ${btnFocus}`}
                    onClick={() => void loadHistory(filter, hist.rows.length)}
                  >
                    {t("Yana ko'rsatish ({n} ta qoldi)", { n: hist.total - hist.rows.length })}
                  </button>
                </div>
              )}
            </Card>
          </>
        ) : (
          <>
            <p className="text-v2-small text-v2-text-3">{t("Tangalaringni sovg'aga almashtir: yoqqan sovg'ani ♡ bilan istaklaringga qo'sh, tanga yetganda filial adminiga murojaat qil.")}</p>
            <div className="rounded-v2-md bg-v2-surface-2 px-3.5 py-2.5 text-v2-small text-v2-text-2">
              {t("Balansing:")} <Coin className="text-v2-small">{balance}</Coin> · {t("istaklaring:")}{" "}
              <b className="font-semibold text-v2-text">
                {wishes.length}/{max}
              </b>
              {full && <> — {t("ro'yxat to'ldi")}</>} ·{" "}
              <button type="button" className={`rounded-v2-sm font-semibold text-v2-brand-text hover:underline ${btnFocus}`} onClick={() => setTab("me")}>
                {t("Istaklarim →")}
              </button>
            </div>
            {(data.shop ?? []).length === 0 ? (
              <Card>
                <Empty>{t("Bu toifada sovg'a yo'q.")}</Empty>
              </Card>
            ) : (
              <div className="grid gap-3 sm:grid-cols-2">
                {(data.shop ?? []).map((i) => {
                  const title = i.kind === "discount" ? t("Keyingi oy to'loviga {n}% chegirma", { n: i.percent ?? 5 }) : t(i.title);
                  const tone: Tone | null = i.kind === "discount" ? "success" : i.kind === "service" ? "neutral" : null;
                  return (
                    <Card key={i.id} className="flex flex-col gap-2">
                      <div className="flex items-start gap-3">
                        <Thumb imageUrl={i.imageUrl} emoji={i.emoji} size={60} />
                        <div className="min-w-0 flex-1">
                          <b className="block text-v2-body font-semibold leading-snug text-v2-text">{title}</b>
                          {tone && (
                            <div className="mt-1">
                              <Pill tone={tone}>{i.kind === "discount" ? t("Oyiga 1 marta") : t("Xizmat")}</Pill>
                            </div>
                          )}
                        </div>
                      </div>
                      {i.need > 0 ? (
                        <span className="text-v2-small text-v2-text-3">{t("yana {n} tanga kerak", { n: i.need })}</span>
                      ) : (
                        <span className="text-v2-small font-medium text-v2-success">✓ {t("Tangang yetadi")}</span>
                      )}
                      <div className="mt-auto flex items-center justify-between gap-2 pt-1">
                        <Coin className="text-v2-section">{i.price}</Coin>
                        {!frozen && (
                          <button
                            type="button"
                            className={`inline-flex h-9 items-center gap-1.5 rounded-v2-md border px-3 text-v2-small font-semibold transition-colors disabled:opacity-40 ${btnFocus} ${
                              i.wished ? "border-v2-danger bg-v2-danger-bg text-v2-danger" : "border-v2-border text-v2-text hover:bg-v2-surface-2"
                            }`}
                            disabled={busy !== null || (!i.wished && full)}
                            title={!i.wished && full ? t("Istaklar to'ldi ({n}/{n})", { n: max }) : undefined}
                            onClick={() => void toggleWish(i.id, !i.wished, i.kind === "discount" ? `Keyingi oy to'loviga ${i.percent ?? 5}% chegirma` : i.title)}
                          >
                            <Heart className="size-4" strokeWidth={1.75} fill={i.wished ? "currentColor" : "none"} aria-hidden />
                            {i.wished ? t("Istakda") : t("Istakka")}
                          </button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </>
        )}

        {data.telegramUrl && (
          <a
            href={data.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex h-11 items-center justify-center gap-2 rounded-v2-md bg-v2-brand px-4 text-v2-body font-semibold text-v2-on-brand hover:opacity-90 ${btnFocus}`}
          >
            <Send className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Telegramda ochish")}
          </a>
        )}
      </div>
    </Root>
  );
}
