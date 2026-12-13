"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, Info, Loader2, Search } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useLang, useT } from "@/components/shared/Language";
import { gamApi } from "@/components/gamification/api";
import { fmtDate } from "@/components/gamification/ui";
import { KIND_LABEL, nfSom, type Audience, type GiveDone, type ReturnTarget, type ShopItemView } from "@/components/gamification/shop/ShopModals";
import { intIn } from "@/lib/gamification/rules";
import { MONTHS } from "@/lib/i18n";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, FieldError, MoneyField, TextInput, fieldCls } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import V2Select from "@/components/v2/ui/V2Select";
import { GiftThumb } from "./gamBits";

// YANGI VERSIYA — «Do'kon» amal oynalari (12.12.2026, 75-qism). Eski
// components/gamification/shop/ShopModals.tsx dagi GiveModal, ReturnModal, ProductModal,
// DiscountModal va DeleteItemModal o'rniga (u o'zgarmadi — eski dizayn ishlatadi; turlar
// ShopItemView / ReturnTarget / GiveDone o'sha yerdan olinadi).
// Ochiladigan joylar: components/v2/gamification/ShopV2.tsx, WalletDrawerV2.tsx.
// Saqlangani: props, API chaqiruvlari (eligible, discount-options, orders, return, items, image),
// tekshiruvlar (intIn chegaralari), xabarlar va ruxsatlar. Yangisi: V2Dialog qobig'i (Enter —
// saqlash, telefonda pastdan chiqadi), maydon ostida xato, o'zgarish bor oyna yopilsa so'raydi.

/** Drawer (110) ustida turishi uchun — eski oynalar ham 130 da edi. */
const Z = 130;
/** O'chirish tasdig'i — tahrirlash oynasi (130) ustida. */
const Z_TOP = 140;

const dangerBtn =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-v2-md bg-v2-danger px-4 text-v2-body font-semibold text-v2-on-danger transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:shadow-v2-focus disabled:opacity-60";
const primaryCls = `${primaryBtn} justify-center disabled:opacity-60`;
const PILL = "inline-flex shrink-0 items-center rounded-v2-full px-2.5 py-0.5 text-v2-caption font-semibold";

function Note({ tone, children }: { tone: "warning" | "info"; children: ReactNode }) {
  const Icon = tone === "info" ? Info : AlertTriangle;
  return (
    <div className={`flex gap-2 rounded-v2-md px-3 py-2.5 text-v2-small text-v2-text ${tone === "warning" ? "bg-v2-warning-bg" : "bg-v2-info-bg"}`}>
      <Icon className={`mt-0.5 size-4 shrink-0 ${tone === "warning" ? "text-v2-warning" : "text-v2-info"}`} strokeWidth={1.75} aria-hidden />
      <div className="min-w-0 leading-relaxed">{children}</div>
    </div>
  );
}

const coinDot = <span className="inline-block size-2.5 rounded-full bg-v2-warning" aria-hidden />;

const digits = (s: string) => s.replace(/\D/g, "");

// ── Sovg'a berish ──────────────────────────────────────────────────────

interface Eligible {
  pupilId: number;
  name: string;
  grade: number | null;
  branchName: string;
  balance: number;
  wished: boolean;
  error: string | null;
}

/** Chegirma uchun kurs tanlovi (TZ 4.16.2): o'quvchining faol guruhlari. */
interface DiscountOption {
  groupId: number;
  label: string;
  monthlyPrice: number;
  amount: number;
  /** Shu kursga berib bo'lmasa — sababi (masalan, M+1 to'lovi allaqachon bor). */
  error: string | null;
}

export function GiveDialogShopV2({
  item,
  branchId,
  preselect,
  onClose,
  onDone,
}: {
  item: Pick<ShopItemView, "id" | "title" | "priceCoins" | "audience" | "kind" | "imageUrl" | "emoji">;
  branchId: number | null;
  preselect?: number | null;
  onClose: () => void;
  onDone: (res: GiveDone) => void;
}) {
  const { t } = useT();
  const [lang] = useLang();
  const modal = useModalClose(onClose);
  const [rows, setRows] = useState<Eligible[] | null>(null);
  const [kidsMaxGrade, setKidsMaxGrade] = useState<number | null>(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<number | null>(preselect ?? null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  // To'lovga chegirma: tanlangan o'quvchining kurslari (M+1 to'lovi uchun).
  const isDisc = item.kind === "discount";
  const [disc, setDisc] = useState<{ pupilId: number; month: string; options: DiscountOption[] } | null>(null);
  const [groupId, setGroupId] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    const url = branchId ? `/api/gamification/shop/eligible?itemId=${item.id}&branchId=${branchId}` : `/api/gamification/shop/eligible?itemId=${item.id}`;
    gamApi<{ rows: Eligible[]; kidsMaxGrade: number }>(url).then((res) => {
      if (!alive) return;
      if (res.ok) {
        setRows(res.rows);
        setKidsMaxGrade(res.kidsMaxGrade);
        // Profildan ochilganda tanlangan o'quvchi ko'rinib tursin.
        requestAnimationFrame(() => listRef.current?.querySelector('[aria-checked="true"]')?.scrollIntoView({ block: "nearest" }));
      } else {
        setErr(t(res.error));
        setRows([]);
      }
    });
    return () => {
      alive = false;
    };
  }, [item.id, branchId, t]);

  useEffect(() => {
    if (!isDisc || sel === null) return;
    let alive = true;
    gamApi<{ month: string; options: DiscountOption[] }>(`/api/gamification/shop/discount-options?pupilId=${sel}`).then((res) => {
      if (!alive) return;
      if (res.ok) {
        setDisc({ pupilId: sel, month: res.month, options: res.options });
        setGroupId(res.options.find((o) => !o.error)?.groupId ?? null);
      } else {
        setDisc({ pupilId: sel, month: "", options: [] });
        setErr(t(res.error));
      }
    });
    return () => {
      alive = false;
    };
  }, [isDisc, sel, t]);

  const shown = useMemo(() => {
    const k = q.trim().toLowerCase();
    return (rows ?? []).filter((r) => !k || r.name.toLowerCase().includes(k));
  }, [rows, q]);
  const cur = rows?.find((r) => r.pupilId === sel) ?? null;
  // Chegirmada kurs tanlanmaguncha (yoki tanlangan kursga berib bo'lmasa) berilmaydi.
  const discFor = isDisc && disc && disc.pupilId === sel ? disc : null;
  // Oy (M+1) nomi — gap ichida kichik harf bilan (TZ 9-bo'lim).
  const discMonth = discFor?.month ? ((MONTHS[lang] ?? MONTHS.uz)[Number(discFor.month.slice(5, 7)) - 1] ?? discFor.month).toLowerCase() : "";
  const course = discFor?.options.find((o) => o.groupId === groupId) ?? null;
  const blocked = !cur || !!cur.error || (isDisc && (!course || !!course.error));

  async function give() {
    if (!cur || blocked || busy) return;
    setBusy(true);
    const res = await gamApi<{ order: { itemName: string }; wished: boolean; levelUp: { name: string } | null; badges: { name: string }[] }>("/api/gamification/shop/orders", {
      method: "POST",
      body: { pupilId: cur.pupilId, itemId: item.id, ...(isDisc ? { groupId } : {}) },
    });
    setBusy(false);
    if (!res.ok) {
      setErr(t(res.error));
      return;
    }
    // Chegirmada nom oyga bog'lanadi («Oktabr to'loviga 5% chegirma»).
    onDone({ pupilName: cur.name, title: res.order.itemName, price: item.priceCoins, wished: res.wished, levelUp: res.levelUp, badges: res.badges ?? [] });
    modal.close();
  }

  const balanceLine = cur ? t("{name} · balans {from} → {to}", { name: cur.name, from: cur.balance, to: cur.balance - item.priceCoins }) : "";

  return (
    <V2Dialog
      title={t("Sovg'a berish")}
      onClose={onClose}
      controller={modal}
      saving={busy}
      dirty={sel !== (preselect ?? null)}
      zIndex={Z}
      width={620}
      onSubmit={() => void give()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void give()} disabled={busy || blocked} className={`${primaryCls} max-sm:flex-1`}>
            {busy ? t("Saqlanmoqda…") : t("Berish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-v2-lg border border-v2-border bg-v2-surface-2 p-3">
          <GiftThumb name={item.title} kind={item.kind} imageUrl={item.imageUrl} size="md" />
          <div className="min-w-0 flex-1">
            <div className="truncate font-semibold text-v2-text">{t(item.title)}</div>
            <div className="mt-1 flex flex-wrap gap-1">
              {kidsMaxGrade !== null && (
                <span className={`${PILL} bg-v2-surface text-v2-text-2`}>
                  {item.audience === "kids" ? t("Kichiklar (1–{n}-sinf)", { n: kidsMaxGrade }) : item.audience === "older" ? t("Kattalar") : t("Hammaga")}
                </span>
              )}
              <span className={`${PILL} bg-v2-surface text-v2-text-2`}>{t(KIND_LABEL[item.kind])}</span>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-[20px] font-semibold tabular-nums text-v2-text">
            {coinDot}
            {item.priceCoins}
          </span>
        </div>

        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-v2-text-3" strokeWidth={1.75} aria-hidden />
          <input
            aria-label={t("O'quvchi")}
            placeholder={t("Ism bo'yicha qidirish")}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            autoComplete="off"
            className={fieldCls("default", "pl-9")}
            data-enter-ignore
          />
        </label>

        <div ref={listRef} role="radiogroup" aria-label={t("O'quvchilar")} className="max-h-[40vh] overflow-y-auto rounded-v2-lg border border-v2-border">
          {rows === null ? (
            <div className="flex items-center gap-2 px-4 py-6 text-v2-small text-v2-text-3">
              <Loader2 className="size-4 animate-spin" aria-hidden />
            </div>
          ) : shown.length === 0 ? (
            <p className="px-4 py-6 text-center text-v2-small text-v2-text-3">{t("Faol o'quvchi topilmadi")}</p>
          ) : (
            shown.map((r) => {
              const on = sel === r.pupilId;
              return (
                <button
                  key={r.pupilId}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setSel(r.pupilId);
                    setErr("");
                    if (r.pupilId !== sel) setGroupId(null);
                  }}
                  className={`flex w-full items-center gap-3 border-b border-v2-border px-4 py-3 text-left last:border-b-0 focus-visible:shadow-v2-focus focus-visible:outline-none ${on ? "bg-v2-brand-bg" : "hover:bg-v2-hover"} ${r.error ? "opacity-60" : ""}`}
                >
                  <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-v2-brand" : "border-v2-border-strong"}`} aria-hidden>
                    {on && <span className="size-2.5 rounded-full bg-v2-brand" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-semibold text-v2-text">
                      <span className="truncate">{r.name}</span>
                      {r.wished && <span className={`${PILL} bg-v2-danger-bg text-v2-danger`}>♥ {t("istagan")}</span>}
                    </span>
                    <span className="block truncate text-v2-small text-v2-text-2">
                      {r.grade !== null ? `${t("{n}-sinf", { n: r.grade })} · ` : ""}
                      {r.branchName}
                      {r.error ? ` · ${t(r.error)}` : ""}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold tabular-nums text-v2-text">
                    {coinDot}
                    {r.balance}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {isDisc && (
          <Field label={discMonth ? t("Qaysi kurs to'loviga ({month})", { month: discMonth }) : t("Qaysi kurs to'loviga")}>
            {!cur || !discFor || !discFor.options.length ? (
              <TextInput
                disabled
                readOnly
                value=""
                aria-label={t("Qaysi kurs to'loviga")}
                placeholder={!cur ? t("Avval o'quvchini tanlang") : !discFor ? t("Yuklanmoqda…") : t("Faol kursi yo'q")}
              />
            ) : (
              <V2Select
                label={t("Qaysi kurs to'loviga")}
                value={groupId !== null ? String(groupId) : ""}
                clearable={false}
                placeholder={t("Kursni tanlang")}
                options={discFor.options.map((o) => ({
                  value: String(o.groupId),
                  label: `${o.label} — ${nfSom(o.monthlyPrice)} → −${nfSom(o.amount)}${o.error ? ` (${t(o.error)})` : ""}`,
                }))}
                onChange={(v) => {
                  setGroupId(v ? Number(v) : null);
                  setErr("");
                }}
              />
            )}
          </Field>
        )}

        {!cur ? (
          <p className="text-v2-small text-v2-text-2">{t("Ro'yxatdan o'quvchini tanlang — sovg'a berish mumkin bo'lganlar yuqorida.")}</p>
        ) : cur.error || course?.error ? (
          <Note tone="warning">
            {cur.name}: {t(cur.error ?? course?.error ?? "")}.
          </Note>
        ) : (
          <Note tone="info">
            {balanceLine}
            {isDisc && discMonth && <>. {t("Chegirma {month} to'loviga Moliya bo'limida avtomatik qo'llanadi", { month: discMonth })}</>}
            {cur.wished && <>{isDisc ? ". " : " · "}{t("♥ Istaklar ro'yxatida — berilgach ro'yxatdan olinadi")}</>}.
          </Note>
        )}
        {err && <FieldError>{err}</FieldError>}
      </div>
    </V2Dialog>
  );
}

// ── Qaytarish ──────────────────────────────────────────────────────────

export function ReturnDialogV2({ order, onClose, onDone }: { order: ReturnTarget; onClose: () => void; onDone: () => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function go() {
    if (busy) return;
    if (!note.trim()) {
      setErr(t("Izoh yozish majburiy"));
      return;
    }
    setBusy(true);
    const res = await gamApi<object>(`/api/gamification/shop/orders/${order.id}/return`, { method: "POST", body: { note: note.trim() } });
    setBusy(false);
    if (!res.ok) {
      setErr(t(res.error));
      return;
    }
    onDone();
    modal.close();
  }

  return (
    <V2Dialog
      title={t("Sovg'ani qaytarish")}
      subtitle={
        <>
          {order.pupilName} · {t(order.itemName)} · {fmtDate(order.givenDate)}
        </>
      }
      onClose={onClose}
      controller={modal}
      saving={busy}
      dirty={!!note.trim()}
      zIndex={Z}
      onSubmit={() => void go()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void go()} disabled={busy} className={`${dangerBtn} max-sm:flex-1`}>
            {busy ? t("Saqlanmoqda…") : t("Qaytarish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Note tone="info">
          {t("+{n} tanga qaytadi", { n: order.priceCoins })}
          {order.kind === "item" && <> · {t("filial omboriga +1 qaytadi, byudjet sarfidan chiqariladi")}</>}
          {order.kind === "discount" && <> · {t("chegirma bekor qilinadi, Moliyada qo'llanmaydi")}</>}.
        </Note>
        <Field label={t("Izoh (majburiy)")} htmlFor="sdRetN" error={err || undefined}>
          <textarea
            id="sdRetN"
            rows={2}
            value={note}
            maxLength={500}
            placeholder={t("Masalan: boshqa o'quvchiga berilib qo'yildi")}
            aria-invalid={!!err}
            onChange={(e) => {
              setNote(e.target.value);
              setErr("");
            }}
            className={fieldCls(err ? "error" : "default", "h-auto! py-2 leading-5")}
          />
        </Field>
      </div>
    </V2Dialog>
  );
}

// ── Katalog: sovg'a qo'shish / tahrirlash (faqat direktor) ─────────────

/** Rasmni uzun tomoni 480 px gacha kichraytiradi (TZ 4.13.1) va JPEG qiladi. */
async function shrink(file: File): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const im = new Image();
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = url;
    });
    const k = Math.min(1, 480 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * k);
    c.height = Math.round(img.height * k);
    const x = c.getContext("2d")!;
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    x.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res) => c.toBlob((b) => res(b ?? file), "image/jpeg", 0.85));
  } finally {
    URL.revokeObjectURL(url);
  }
}

function Thumb({ imageUrl, emoji, size }: { imageUrl: string | null; emoji: string; size: number }) {
  return imageUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageUrl} alt="" className="shrink-0 rounded-v2-md border border-v2-border object-cover" style={{ width: size, height: size }} />
  ) : (
    <div
      className="flex shrink-0 items-center justify-center rounded-v2-md border border-v2-border bg-v2-surface-2"
      style={{ width: size, height: size, fontSize: size * 0.5 }}
      aria-hidden
    >
      {emoji || "🎁"}
    </div>
  );
}

function audienceOptions(t: (k: string, p?: Record<string, string | number>) => string, kidsMaxGrade: number) {
  return [
    { value: "all", label: t("Hammaga") },
    { value: "kids", label: t("Kichiklar (1–{n}-sinf)", { n: kidsMaxGrade }) },
    { value: "older", label: t("Kattalar") },
  ];
}

export function ProductDialogV2({
  item,
  branches,
  kidsMaxGrade,
  onClose,
  onSaved,
  onDelete,
}: {
  item: ShopItemView | null;
  branches: { id: number; name: string }[];
  kidsMaxGrade: number;
  onClose: () => void;
  onSaved: (msg: string) => void;
  onDelete?: (item: ShopItemView) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const [name, setName] = useState(item?.name ?? "");
  const [emoji, setEmoji] = useState(item?.emoji ?? "🎁");
  const [imageUrl, setImageUrl] = useState<string | null>(item?.imageUrl ?? null);
  const [price, setPrice] = useState(item ? String(item.priceCoins) : "");
  const [audience, setAudience] = useState<Audience>(item?.audience ?? "all");
  const [kind, setKind] = useState<"item" | "service">(item?.kind === "service" ? "service" : "item");
  const [cost, setCost] = useState(item?.costPriceSom != null ? String(item.costPriceSom) : "");
  const initStock = useMemo(
    () => Object.fromEntries(branches.map((b) => [String(b.id), String(item?.stockAll?.[String(b.id)] ?? 0)])) as Record<string, string>,
    [branches, item],
  );
  const [stock, setStock] = useState<Record<string, string>>(initStock);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  // Maydon o'zgarsa — o'sha maydonning va server xatosi o'chadi.
  const edited = (field: string) => setErrors((e) => (e[field] || e.server ? { ...e, [field]: "", server: "" } : e));

  const dirty =
    name !== (item?.name ?? "") ||
    emoji !== (item?.emoji ?? "🎁") ||
    imageUrl !== (item?.imageUrl ?? null) ||
    price !== (item ? String(item.priceCoins) : "") ||
    audience !== (item?.audience ?? "all") ||
    kind !== (item?.kind === "service" ? "service" : "item") ||
    cost !== (item?.costPriceSom != null ? String(item.costPriceSom) : "") ||
    JSON.stringify(stock) !== JSON.stringify(initStock);

  async function pick(f: File | undefined) {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setErrors((e) => ({ ...e, image: t("Faqat rasm fayli") }));
      return;
    }
    if (f.size > 5 * 1024 * 1024) {
      setErrors((e) => ({ ...e, image: t("Rasm 5 MB dan katta") }));
      return;
    }
    setUploading(true);
    const blob = await shrink(f).catch(() => f);
    const fd = new FormData();
    fd.append("file", new File([blob], "gift.jpg", { type: "image/jpeg" }));
    const res = await fetch("/api/gamification/shop/image", { method: "POST", body: fd })
      .then((r) => r.json())
      .catch(() => null);
    setUploading(false);
    if (!res?.ok) {
      setErrors((e) => ({ ...e, image: t(res?.error || "Rasmni yuklab bo'lmadi") }));
      return;
    }
    setImageUrl(String(res.url));
    setErrors((e) => ({ ...e, image: "" }));
  }

  async function save() {
    if (busy || uploading) return;
    const errs: Record<string, string> = {};
    const n = name.trim().replace(/\s+/g, " ");
    if (!n) errs.name = t("Nomini yozing");
    if (intIn(price, 1, 100_000) === null) errs.price = t("Narx 1–100 000 tanga oralig'ida butun son bo'lsin");
    if (kind === "item" && intIn(cost || "0", 0, 100_000_000) === null) errs.cost = t("Tannarx 0 yoki musbat butun son bo'lsin (so'm)");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const body = { name: n, emoji, imageUrl, priceCoins: price, audience, kind, costPriceSom: cost || "0", stock };
    const res = item
      ? await gamApi<{ removedWishes: number }>(`/api/gamification/shop/items/${item.id}`, { method: "PUT", body })
      : await gamApi<{ removedWishes: number }>("/api/gamification/shop/items", { method: "POST", body });
    setBusy(false);
    if (!res.ok) {
      setErrors({ server: t(res.error) });
      return;
    }
    const base = item ? t("Saqlandi") : t("Sovg'a qo'shildi");
    onSaved(res.removedWishes ? `${base} · ${t("toifa mos kelmagani uchun {n} ta istak olib tashlandi", { n: res.removedWishes })}` : base);
    modal.close();
  }

  return (
    <V2Dialog
      title={item ? t("Sovg'ani tahrirlash") : t("Yangi sovg'a")}
      subtitle={t("Do'konda o'quvchilar tangaga almashtiradigan buyum yoki xizmat.")}
      onClose={onClose}
      controller={modal}
      saving={busy}
      dirty={dirty}
      zIndex={Z}
      width={620}
      onSubmit={() => void save()}
      footerStart={
        item && onDelete ? (
          <button
            type="button"
            onClick={() => onDelete(item)}
            disabled={busy}
            className="inline-flex h-9 items-center rounded-v2-md px-2 text-v2-body font-medium text-v2-danger hover:bg-v2-danger-bg focus-visible:shadow-v2-focus focus-visible:outline-none disabled:opacity-60"
          >
            {t("O'chirish")}
          </button>
        ) : undefined
      }
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={busy || uploading} className={`${primaryCls} max-sm:flex-1`}>
            {busy ? t("Saqlanmoqda…") : item ? t("Saqlash") : t("Qo'shish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Rasm")} error={errors.image || undefined} hint={t("JPG/PNG, 5 MB gacha. Rasm bo'lmasa belgi ko'rsatiladi.")}>
          <div className="flex flex-wrap items-center gap-3">
            <Thumb imageUrl={imageUrl} emoji={emoji} size={64} />
            <label className={`${secondaryBtn} cursor-pointer focus-within:shadow-v2-focus`}>
              {uploading ? t("Yuklanmoqda…") : t("Rasm tanlash")}
              <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => void pick(e.target.files?.[0])} />
            </label>
            <button type="button" className={`${secondaryBtn} disabled:opacity-60`} disabled={!imageUrl} onClick={() => setImageUrl(null)}>
              {t("Rasmni olib tashlash")}
            </button>
            <label className="flex items-center gap-2 text-v2-small text-v2-text-2">
              {t("Belgi")}
              <TextInput aria-label={t("Belgi")} value={emoji} maxLength={4} onChange={(e) => setEmoji(e.target.value)} className="w-16! text-center" />
            </label>
          </div>
        </Field>

        <Field label={`${t("Nomi")} *`} htmlFor="sdPN" error={errors.name || undefined}>
          <TextInput
            id="sdPN"
            value={name}
            maxLength={60}
            placeholder={t("Masalan: brendli ruchka")}
            state={errors.name ? "error" : "default"}
            onChange={(e) => {
              setName(e.target.value);
              edited("name");
            }}
          />
        </Field>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={`${t("Narx (tanga)")} *`} htmlFor="sdPP" error={errors.price || undefined}>
            <TextInput
              id="sdPP"
              inputMode="numeric"
              autoComplete="off"
              value={price}
              state={errors.price ? "error" : "default"}
              onChange={(e) => {
                setPrice(digits(e.target.value));
                edited("price");
              }}
            />
          </Field>
          <Field label={t("Kimlar uchun")}>
            <V2Select label={t("Kimlar uchun")} value={audience} clearable={false} searchable={false} options={audienceOptions(t, kidsMaxGrade)} onChange={(v) => setAudience(v as Audience)} />
          </Field>
        </div>

        <Field label={t("Turi")}>
          <V2Select
            label={t("Turi")}
            value={kind}
            clearable={false}
            searchable={false}
            options={[
              { value: "item", label: t("Buyum — omborda sanaladi") },
              { value: "service", label: t("Xizmat — ombor kerak emas (mock test, poster…)") },
            ]}
            onChange={(v) => setKind(v as "item" | "service")}
          />
        </Field>

        {kind === "item" && (
          <>
            <Field label={t("Tannarx (so'm) — oylik sovg'a byudjetidan shu summa hisoblanadi")} htmlFor="sdPC" error={errors.cost || undefined}>
              <MoneyField
                id="sdPC"
                compact
                value={cost}
                state={errors.cost ? "error" : "default"}
                onChange={(d) => {
                  setCost(d);
                  edited("cost");
                }}
              />
            </Field>
            <Field label={t("Ombordagi soni (filial bo'yicha)")}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {branches.map((b) => (
                  <label key={b.id} className="min-w-0 text-v2-small text-v2-text-2">
                    <span className="mb-1 block truncate">{b.name}</span>
                    <TextInput
                      inputMode="numeric"
                      autoComplete="off"
                      value={stock[String(b.id)] ?? "0"}
                      onChange={(e) => setStock((s) => ({ ...s, [String(b.id)]: digits(e.target.value) }))}
                    />
                  </label>
                ))}
              </div>
            </Field>
          </>
        )}
        {errors.server && <FieldError>{errors.server}</FieldError>}
      </div>
    </V2Dialog>
  );
}

// ── To'lovga chegirma sovg'asi ─────────────────────────────────────────

export function DiscountDialogV2({
  item,
  kidsMaxGrade,
  onClose,
  onSaved,
}: {
  item: ShopItemView;
  kidsMaxGrade: number;
  onClose: () => void;
  onSaved: (msg: string) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const [price, setPrice] = useState(String(item.priceCoins));
  const [pct, setPct] = useState(String(item.discountPercent ?? 5));
  const [audience, setAudience] = useState<Audience>(item.audience);
  const [errors, setErrors] = useState<{ price?: string; pct?: string; server?: string }>({});
  const [busy, setBusy] = useState(false);
  const dirty = price !== String(item.priceCoins) || pct !== String(item.discountPercent ?? 5) || audience !== item.audience;

  async function save() {
    if (busy) return;
    const errs: typeof errors = {};
    if (intIn(price, 1, 100_000) === null) errs.price = t("Narx 1–100 000 tanga oralig'ida butun son bo'lsin");
    if (intIn(pct, 1, 5) === null) errs.pct = t("Chegirma foizi 1 dan 5 gacha butun son bo'lsin (qaror: maksimum 5%)");
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const res = await gamApi<{ removedWishes: number }>(`/api/gamification/shop/items/${item.id}`, {
      method: "PUT",
      body: { priceCoins: price, discountPercent: pct, audience },
    });
    setBusy(false);
    if (!res.ok) {
      setErrors({ server: t(res.error) });
      return;
    }
    onSaved(res.removedWishes ? `${t("Saqlandi")} · ${t("toifa mos kelmagani uchun {n} ta istak olib tashlandi", { n: res.removedWishes })}` : t("Saqlandi"));
    modal.close();
  }

  return (
    <V2Dialog
      title={`🏷️ ${t("To'lovga chegirma")}`}
      subtitle={t("Maxsus sovg'a — o'chirilmaydi. Chegirma bir o'quvchiga oyiga ko'pi bilan 5%, keyingi oy to'loviga qo'llanadi.")}
      onClose={onClose}
      controller={modal}
      saving={busy}
      dirty={dirty}
      zIndex={Z}
      onSubmit={() => void save()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={busy} className={`${primaryCls} max-sm:flex-1`}>
            {busy ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t("Narx (tanga)")} htmlFor="sdDP" error={errors.price}>
            <TextInput
              id="sdDP"
              inputMode="numeric"
              autoComplete="off"
              value={price}
              state={errors.price ? "error" : "default"}
              onChange={(e) => {
                setPrice(digits(e.target.value));
                setErrors((x) => ({ ...x, price: undefined, server: undefined }));
              }}
            />
          </Field>
          <Field label={t("Chegirma foizi (1–5)")} htmlFor="sdDF" error={errors.pct}>
            <TextInput
              id="sdDF"
              inputMode="numeric"
              autoComplete="off"
              value={pct}
              state={errors.pct ? "error" : "default"}
              onChange={(e) => {
                setPct(digits(e.target.value));
                setErrors((x) => ({ ...x, pct: undefined, server: undefined }));
              }}
            />
          </Field>
        </div>
        <Field label={t("Kimlar uchun")}>
          <V2Select label={t("Kimlar uchun")} value={audience} clearable={false} searchable={false} options={audienceOptions(t, kidsMaxGrade)} onChange={(v) => setAudience(v as Audience)} />
        </Field>
        {errors.server && <FieldError>{errors.server}</FieldError>}
      </div>
    </V2Dialog>
  );
}

// ── Sovg'ani o'chirish ─────────────────────────────────────────────────

export function DeleteItemDialogV2({ item, onClose, onDone }: { item: ShopItemView; onClose: () => void; onDone: (msg: string) => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function go() {
    if (busy) return;
    setBusy(true);
    const res = await gamApi<{ removedWishes: number }>(`/api/gamification/shop/items/${item.id}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      setErr(t(res.error));
      return;
    }
    const base = t("«{name}» o'chirildi", { name: item.name });
    onDone(res.removedWishes ? `${base} · ${t("{n} ta istak olib tashlandi", { n: res.removedWishes })}` : base);
    modal.close();
  }

  return (
    <V2Dialog
      title={t("Sovg'ani o'chirish")}
      onClose={onClose}
      controller={modal}
      saving={busy}
      zIndex={Z_TOP}
      width={460}
      onSubmit={() => void go()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void go()} disabled={busy} className={`${dangerBtn} max-sm:flex-1`}>
            {busy ? t("Saqlanmoqda…") : t("O'chirish")}
          </button>
        </>
      )}
    >
      <div className="space-y-3">
        <p className="text-v2-body text-v2-text-2">{t("«{name}» do'kondan olib tashlanadi. Berilganlar tarixi saqlanadi, istaklar ro'yxatidan olinadi.", { name: item.name })}</p>
        {err && <FieldError>{err}</FieldError>}
      </div>
    </V2Dialog>
  );
}
