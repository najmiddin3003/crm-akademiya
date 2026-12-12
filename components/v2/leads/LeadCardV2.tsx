"use client";

import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CircleX,
  Copy,
  History,
  Loader2,
  MessageSquare,
  MessagesSquare,
  MoreHorizontal,
  Pencil,
  Phone,
  Plus,
  Printer,
  Repeat,
  RotateCcw,
  SearchX,
  UserRound,
} from "lucide-react";
import Link from "@/components/ui/Link";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import BranchPickerDialogV2 from "./BranchPickerDialogV2";
import { birthInfoOf } from "@/components/orders/OrderDetailPage";
import { useOrders } from "@/components/orders/OrdersContext";
import { usePupils } from "@/components/orders/PupilsContext";
import type { LeadRow } from "@/components/leads/leadsCommon";
import { useLeadsCore } from "@/components/leads/useLeadsCore";
import { PageShell } from "@/components/v2/students/lists/listKit";
import { useCanOpen } from "@/components/v2/shell/ShellContext";
import ActionMenu, { type ActionMenuEntry } from "@/components/v2/ui/ActionMenu";
import { primaryBtn, secondaryBtn, secondaryIcon } from "@/components/v2/ui/buttons";
import { FAN_DOT, fanOf } from "@/components/v2/ui/fan";
import { ROW_BAR, ROW_TINT } from "@/components/v2/ui/table";
import { findPupilForOrder } from "@/lib/enrollStudent";
import { HOLAT_STEPS, canTransition, guruhOf, sinovOf, type LeadHolat } from "@/lib/leadHolat";
import { orderNo, type Order } from "@/lib/ordersData";
import { HolatBadge } from "./leadBits";
import { initialsOf, levelShort, phoneParts, qulayVaqtText, useLeadV2Fmt } from "./leadUtils";
import { useLeadDesk } from "./useLeadDesk";

// YANGI VERSIYA — LIDNING TO'LIQ KARTASI (/orders-list/[id], 12.12.2026, 57-qism).
// Rasm yo'q — Lidlar ro'yxati va lid paneli qolipida (DESIGN.md «Tezkor panel»):
//
//   ← Lidlar;
//   sarlavha kartasi: avatar, ism (o'quvchi bo'lsa — profilga havola), holat belgisi,
//     «Lid #N · filial»; amallar — «Qo'ng'iroq», «SMS», «⋯» (raqamni nusxalash,
//     boshqa filialga yo'naltirish, eski ko'rinish), asosiy «+ Yangi lid» (shu ism va
//     telefon bilan); ostida ma'lumotlar (telefon, tug'ilgan sana, filial, manba,
//     mas'ul, qo'shilgan);
//   «Lidlari · N» — shu o'quvchining BARCHA lidlari (telefon, u yo'q bo'lsa ism bo'yicha —
//     eski kartadagidek), ochilgani belgilangan; har qatorda keyingi bosqich tugmasi
//     va «⋯»; qator bosilsa — ro'yxatdagi LID PANELI (bosqichlar, birinchi dars, izoh,
//     tarix).
//
// Holat o'tishlari, oynalar va toastlar Lidlar ro'yxati bilan BITTA (./useLeadDesk.tsx).
// Eski kartadan farqi: guruhga qo'shilgan lidlar ham ko'rinadi («Guruhda» belgisi bilan),
// guruhga qo'shish va rad etish — yangi oynalar (POST /api/orders/:id/holat). Taxminlar:
// design/v2/SAVOLLAR.md, 57-qism.

const NEXT_LABEL: Partial<Record<LeadHolat, string>> = {
  yangi: "Bog'lanildi",
  bog: "Birinchi darsga yozish",
  sinov: "Guruhga qo'shish",
};

const digitsOf = (s: string | undefined) => (s || "").replace(/\D/g, "");

/** Bitta o'quvchining lidlari: telefon bo'yicha, u yo'q bo'lsa — ism bo'yicha (eski karta qoidasi). */
function sameStudent(a: Order, b: Order): boolean {
  if (a.id === b.id) return true;
  const pa = digitsOf(a.phone);
  const pb = digitsOf(b.phone);
  if (pa && pb) return pa === pb;
  const na = (a.name || "").trim().toLowerCase();
  // Ismi ham, telefoni ham yo'q lidlar bir-biriga bog'lanmaydi.
  return !!na && na === (b.name || "").trim().toLowerCase();
}

export default function LeadCardV2({ orderId, isAdmin }: { orderId: number; isAdmin: boolean }) {
  const { t } = useT();
  const f = useLeadV2Fmt();
  const { showToast, showSuccess, showError } = useToast();
  const { orders, loading, patchOrder, messagesByOrder } = useOrders();
  const { pupils } = usePupils();
  const core = useLeadsCore();
  const { settings, rows, nowMs, branchById, loadGroups } = core;
  const canStudents = useCanOpen("/students-list");
  const [branchPicker, setBranchPicker] = useState(false);

  // Guruhlar — panelning «Birinchi dars» kartasi (xona, o'qituvchi) va oynalar uchun.
  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const desk = useLeadDesk({
    core,
    isAdmin,
    onCreated: (created, open) => showToast({ tone: "success", title: t("Lid qo'shildi"), detail: created.name, action: { label: t("Ochish"), onClick: open } }),
  });

  const row = rows.find((r) => r.o.id === orderId) ?? null;
  const own = useMemo(() => (row ? rows.filter((r) => sameStudent(r.o, row.o)).sort((a, b) => b.o.id - a.o.id) : []), [rows, row]);

  if (!row) {
    const pending = loading && orders.length === 0;
    return (
      <PageShell flow>
        <BackLink />
        <div className="flex flex-col items-center gap-2 rounded-v2-lg border border-v2-border bg-v2-surface px-6 py-14 text-center shadow-v2-sm">
          {pending ? (
            <Loader2 className="size-6 animate-spin text-v2-text-3" aria-label={t("Yuklanmoqda...")} />
          ) : (
            <>
              <SearchX className="size-8 text-v2-text-3" strokeWidth={1.5} aria-hidden />
              <p className="text-v2-section text-v2-text">{t("Lid topilmadi")}</p>
              <p className="max-w-sm text-v2-small text-v2-text-2">{t("U o'chirilgan yoki boshqa filialga tegishli bo'lishi mumkin.")}</p>
              <Link href="/orders-list" className={`${secondaryBtn} mt-2`}>
                {t("Lidlar ro'yxatiga qaytish")}
              </Link>
            </>
          )}
        </div>
      </PageShell>
    );
  }

  const o = row.o;
  const phone = phoneParts(o.phone);
  const pupil = findPupilForOrder(o, pupils);
  const birth = birthInfoOf(pupil?.birthDate);
  const branchName = (r: LeadRow) => branchById.get(r.o.branchId ?? 1)?.name ?? "";

  const copyPhone = () => {
    if (!phone) return;
    void navigator.clipboard?.writeText(phone.tel);
    showSuccess(t("Nusxa olindi"));
  };

  const headMenu: ActionMenuEntry[] = [
    { key: "h", heading: o.name || t("Lid #{n}", { n: orderNo(o) }) },
    ...(phone ? [{ key: "copy", label: t("Raqamni nusxalash"), icon: Copy, onSelect: copyPhone }] : []),
    { key: "branch", label: t("Boshqa filialga yo'naltirish"), icon: Repeat, onSelect: () => setBranchPicker(true) },
    ...(pupil && canStudents ? [{ key: "profile", label: t("O'quvchi profili"), icon: UserRound, href: `/student-edit/${pupil.id}` }] : []),
    { key: "d", divider: true },
    { key: "classic", label: t("Eski ko'rinishda ochish"), icon: History, href: `/orders-list/${o.id}?classic=1` },
  ];

  const info: [string, ReactNode][] = [
    [
      t("Telefon raqam"),
      phone ? (
        <span className="inline-flex items-center gap-1.5">
          <a href={`tel:${phone.tel}`} className="tabular-nums hover:text-v2-brand-text">
            {phone.show}
          </a>
          <button type="button" onClick={copyPhone} title={t("Raqamni nusxalash")} aria-label={t("Raqamni nusxalash")} className="rounded-v2-sm p-0.5 text-v2-text-3 hover:text-v2-text focus-visible:shadow-v2-focus focus-visible:outline-none">
            <Copy className="size-3.5" strokeWidth={1.75} />
          </button>
        </span>
      ) : (
        "—"
      ),
    ],
    [t("Tug'ilgan sanasi"), !birth ? "—" : birth.age === null ? birth.date : t("{age} yosh ({date})", { age: birth.age, date: birth.date })],
    [t("Filial"), branchName(row) || "—"],
    [t("Manba"), o.source ? t(o.source) : "—"],
    [t("Mas'ul"), o.moderator || "—"],
    [t("Qo'shilgan"), Number.isFinite(row.at) ? f.stamp(row.at) : o.created || "—"],
  ];
  if (o.toBranch) info.push([t("Yo'naltirilgan filial"), o.toBranch]);

  /** Qator bosilsa — panel; tugma va havolalarning o'z ishi bor. */
  const onRowClick = (e: MouseEvent<HTMLTableRowElement>, id: number) => {
    if ((e.target as HTMLElement).closest("button, a")) return;
    desk.setOpenId(id);
  };

  function rowMenu(r: LeadRow): ActionMenuEntry[] {
    const n = messagesByOrder[r.o.id]?.length ?? 0;
    return [
      { key: "h", heading: t("Lid #{n}", { n: orderNo(r.o) }) },
      { key: "open", label: t("Lidni ochish"), icon: UserRound, onSelect: () => desk.setOpenId(r.o.id) },
      { key: "edit", label: t("Tahrirlash"), icon: Pencil, onSelect: () => desk.openEdit(r.o) },
      { key: "comments", label: n > 0 ? t("Izohlar ({n})", { n }) : t("Izohlar"), icon: MessagesSquare, onSelect: () => desk.openComments(r.o) },
      { key: "receipt", label: t("Chek"), icon: Printer, onSelect: () => desk.openReceipt(r.o) },
      ...(canTransition(r.holat, "rad")
        ? [
            { key: "d", divider: true as const },
            { key: "rad", label: t("Rad etdi"), icon: CircleX, danger: true, onSelect: () => void desk.go(r, "rad") },
          ]
        : []),
    ];
  }

  function nextButton(r: LeadRow): ReactNode {
    const cls = `${secondaryBtn} h-8 px-2.5 text-v2-small`;
    if (r.holat === "rad") {
      return (
        <button type="button" disabled={desk.busy} onClick={() => void desk.go(r, "bog")} className={cls}>
          <RotateCcw className="size-3.5" strokeWidth={2} aria-hidden />
          {t("Qayta bog'lanish")}
        </button>
      );
    }
    const label = NEXT_LABEL[r.holat];
    if (!label) return null;
    const to = HOLAT_STEPS[HOLAT_STEPS.indexOf(r.holat) + 1];
    return (
      <button type="button" disabled={desk.busy} onClick={() => void desk.go(r, to)} className={cls}>
        {t(label)}
        <ArrowRight className="size-3.5" strokeWidth={2} aria-hidden />
      </button>
    );
  }

  const th = "whitespace-nowrap bg-v2-surface-2 px-3 py-2.5 text-left text-v2-small font-medium text-v2-text-2";
  const td = "px-3 py-3 align-middle";

  return (
    <PageShell flow>
      <BackLink />

      {/* Sarlavha kartasi */}
      <section className="rounded-v2-lg border border-v2-border bg-v2-surface p-5 shadow-v2-sm" aria-label={t("O'quvchi ma'lumotlari")}>
        <div className="flex flex-wrap items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-v2-full bg-v2-brand-bg text-v2-section font-semibold text-v2-brand-text" aria-hidden>
            {initialsOf(o.name || "?")}
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-v2-page text-v2-text" title={o.name}>
              {pupil && canStudents ? (
                <Link href={`/student-edit/${pupil.id}`} className="hover:text-v2-brand-text">
                  {o.name || "—"}
                </Link>
              ) : (
                o.name || "—"
              )}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-v2-small text-v2-text-2">
              <HolatBadge holat={row.holat} />
              <span className="tabular-nums">{t("Lid #{n}", { n: orderNo(o) })}</span>
              {branchName(row) && <span aria-hidden>·</span>}
              {branchName(row) && <span>{branchName(row)}</span>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {phone ? (
              <a href={`tel:${phone.tel}`} className={secondaryBtn}>
                <Phone className="size-4" strokeWidth={1.75} aria-hidden />
                {t("Qo'ng'iroq qilish")}
              </a>
            ) : null}
            <button type="button" onClick={() => desk.openSms(o)} disabled={!o.phone} title={o.phone ? undefined : t("Telefon raqam yo'q")} className={`${secondaryBtn} disabled:cursor-not-allowed disabled:opacity-50`}>
              <MessageSquare className="size-4" strokeWidth={1.75} aria-hidden />
              SMS
            </button>
            <ActionMenu items={headMenu} label={t("Qo'shimcha amallar")} width={248}>
              {(trigger) => (
                <button type="button" {...trigger} title={t("Qo'shimcha amallar")} aria-label={t("Qo'shimcha amallar")} className={secondaryIcon}>
                  <MoreHorizontal className="size-4" strokeWidth={1.75} />
                </button>
              )}
            </ActionMenu>
            <button type="button" onClick={() => desk.openAdd({ name: o.name, phone: o.phone })} className={primaryBtn}>
              <Plus className="size-4" strokeWidth={2} aria-hidden />
              {t("Yangi lid")}
            </button>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-1 gap-x-6 gap-y-3 border-t border-v2-border pt-4 min-[40rem]:grid-cols-2 min-[80rem]:grid-cols-3">
          {info.map(([label, value]) => (
            <div key={label} className="flex min-w-0 items-baseline justify-between gap-3 min-[40rem]:block">
              <dt className="text-v2-small text-v2-text-2">{label}</dt>
              <dd className="min-w-0 truncate text-right font-medium text-v2-text min-[40rem]:mt-0.5 min-[40rem]:text-left">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Shu o'quvchining lidlari */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-v2-section text-v2-text">
          {t("Lidlari")} <span className="font-normal tabular-nums text-v2-text-3">{own.length}</span>
        </h2>
        <p className="text-v2-small text-v2-text-3">{t("Lid bosilsa — bosqichlar, izoh va tarix")}</p>
      </div>

      <div className="overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface shadow-v2-sm">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-v2-body">
            <thead>
              <tr className="shadow-[inset_0_-1px_0_var(--v2-border)]">
                <th className={`${th} pl-4`}>{t("Yo'nalish")}</th>
                <th className={th}>{t("Holat")}</th>
                <th className={th}>{t("Dars kuni")}</th>
                <th className={th}>{t("Birinchi dars")}</th>
                <th className={th}>{t("Guruh")}</th>
                <th className={th}>{t("Qo'shilgan")}</th>
                <th className={`${th} pr-4 text-right`}>
                  <span className="sr-only">{t("Amallar")}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {own.map((r) => {
                const ro = r.o;
                const isThis = ro.id === orderId;
                const isOpen = desk.openId === ro.id;
                const yon = settings?.yonalishlar.find((y) => y.id === r.yon) ?? null;
                const course = ro.course ? t(ro.course) : yon ? t(yon.nom) : "";
                const lvl = levelShort(ro, settings, t);
                const sinov = sinovOf(ro);
                const guruh = guruhOf(ro);
                const dayText = [ro.lessonDay, ro.lessonStartTime].filter(Boolean).join(" · ") || (ro.qulayVaqt ? qulayVaqtText(t(ro.qulayVaqt)) : "");
                return (
                  <tr
                    key={ro.id}
                    onClick={(e) => onRowClick(e, ro.id)}
                    className={`cursor-pointer border-b border-v2-border transition-colors last:border-b-0 ${isThis || isOpen ? ROW_TINT.brand : ROW_TINT.hover}`}
                  >
                    <td className={`${td} pl-4 ${isThis ? ROW_BAR.brand : ""}`}>
                      <div className="flex min-w-[180px] items-center gap-2">
                        <span className={`size-2 shrink-0 rounded-full ${FAN_DOT[fanOf(ro.course || yon?.nom)]}`} aria-hidden />
                        <div className="min-w-0">
                          <div className="truncate font-medium text-v2-text">{course || "—"}</div>
                          <div className="truncate text-v2-small tabular-nums text-v2-text-2">{[t("Lid #{n}", { n: orderNo(ro) }), lvl].filter(Boolean).join(" · ")}</div>
                        </div>
                      </div>
                    </td>
                    <td className={td}>
                      <HolatBadge holat={r.holat} />
                      {r.holat === "rad" && ro.radSabab && (
                        <div className="mt-1 max-w-[200px] truncate text-v2-small text-v2-text-3" title={ro.radSabab}>
                          {t(ro.radSabab)}
                        </div>
                      )}
                    </td>
                    <td className={`${td} whitespace-nowrap text-v2-text-2`}>{dayText || "—"}</td>
                    <td className={`${td} whitespace-nowrap tabular-nums text-v2-text-2`}>{sinov ? `${f.lessonDay(sinov.sana, nowMs)} · ${sinov.vaqt}` : "—"}</td>
                    <td className={`${td} whitespace-nowrap text-v2-text-2`}>{guruh?.nom || "—"}</td>
                    <td className={`${td} whitespace-nowrap tabular-nums text-v2-text-2`}>{Number.isFinite(r.at) ? f.stamp(r.at) : ro.created || "—"}</td>
                    <td className={`${td} pr-4`}>
                      <div className="flex items-center justify-end gap-1.5">
                        {nextButton(r)}
                        <ActionMenu items={rowMenu(r)} label={t("Qo'shimcha amallar")} width={220}>
                          {(trigger) => (
                            <button type="button" {...trigger} title={t("Qo'shimcha amallar")} aria-label={t("Qo'shimcha amallar")} className={`${secondaryIcon} size-8 border-transparent bg-transparent`}>
                              <MoreHorizontal className="size-4" strokeWidth={1.75} />
                            </button>
                          )}
                        </ActionMenu>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {desk.desk}

      {branchPicker && (
        <BranchPickerDialogV2
          currentBranchId={o.branchId}
          directedTo={o.toBranch}
          onClose={() => setBranchPicker(false)}
          onSelect={async (branch) => {
            const updated = await patchOrder(o.id, { toBranch: branch });
            if (updated) {
              showSuccess(t("Filialga muvaffaqiyatli o'tkazildi"));
              setBranchPicker(false);
            } else {
              showError(t("Filialga o'tkazishda xatolik yuz berdi"));
            }
          }}
        />
      )}
    </PageShell>
  );
}

function BackLink() {
  const { t } = useT();
  return (
    <Link href="/orders-list" className="inline-flex w-fit items-center gap-1.5 rounded-v2-sm text-v2-small font-medium text-v2-text-2 hover:text-v2-text focus-visible:shadow-v2-focus focus-visible:outline-none">
      <ArrowLeft className="size-4" strokeWidth={1.75} aria-hidden />
      {t("Lidlar")}
    </Link>
  );
}
