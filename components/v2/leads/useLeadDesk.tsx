"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import OrderMessagePanel from "@/components/orders/OrderMessagePanel";
import { useOrders } from "@/components/orders/OrdersContext";
import SmsModal from "@/components/orders/SmsModal";
import LeadReceiptModal from "@/components/leads/LeadReceipt";
import { postHolat } from "@/components/leads/LeadHolatModals";
import { useLeadFmt, type LeadRow } from "@/components/leads/leadsCommon";
import { leadReceiptRows } from "@/components/leads/leadsExport";
import type { useLeadsCore } from "@/components/leads/useLeadsCore";
import StudentPaymentModalV2 from "@/components/v2/finance/StudentPaymentModalV2";
import { useCanOpen } from "@/components/v2/shell/ShellContext";
import { useTeachers } from "@/hooks/useTeachers";
import type { Group } from "@/lib/groups";
import type { LeadHolat } from "@/lib/leadHolat";
import { orderNo, type NewOrderValues, type Order } from "@/lib/ordersData";
import { studentRowFromPupil, type StudentRow } from "@/lib/studentsData";
import LeadFormV2 from "./LeadFormV2";
import LeadGroupModalV2, { type GroupJoined } from "./LeadGroupModalV2";
import LeadPanelV2 from "./LeadPanelV2";
import LeadRadModalV2 from "./LeadRadModalV2";
import LeadSinovModalV2 from "./LeadSinovModalV2";
import { HOLAT_V2 } from "./leadUtils";

// YANGI VERSIYA — LID «STOLI»: lid paneli, holat oynalari (Birinchi dars, Guruhga
// qo'shish, Rad etdi), lid qo'shish/tahrirlash, SMS, izohlar, chek va guruhga
// qo'shilgandan keyingi to'lov oynasi — bitta joyda. Lidlar ro'yxati
// (./LeadsV2.tsx) va lidning to'liq kartasi (./LeadCardV2.tsx) shu hook'dan
// foydalanadi: holat o'tishlari, toastlar va «Bekor qilish» ikkalasida bir xil
// (12.12.2026, LeadsV2 ichidan aynan ko'chirildi).
//
// Panel kompyuterda (≥1024) eng yaqin `relative` ota ichida (kontent hududi —
// yon menyu va yuqori panel ochiq), torroqda — butun ekran.

type HolatModal = { kind: "sinov" | "guruh" | "rad"; id: number };
/** «Lid qo'shish» (ism/telefon oldindan to'ldirilishi mumkin) yoki tahrirlash. */
export type OrderModal = { mode: "add"; name?: string; phone?: string } | { mode: "edit"; order: Order };

type Core = ReturnType<typeof useLeadsCore>;

interface Opts {
  core: Core;
  isAdmin: boolean;
  /**
   * Tashqaridan boshqariladigan «Lid qo'shish» oynasi (Lidlar ro'yxatida — `?add=1`):
   * true bo'lsa oyna ochiq, yopilganda `onExternalAddClose`.
   */
  externalAdd?: boolean;
  onExternalAddClose?: () => void;
  /** Yangi lid saqlandi (toast va boshqa ishlar — chaqiruvchida; `open` — lid panelini ochadi). */
  onCreated?: (order: Order, open: () => void) => void;
}

export function useLeadDesk({ core, isAdmin, externalAdd = false, onExternalAddClose, onCreated }: Opts) {
  const { t } = useT();
  const lf = useLeadFmt();
  const router = useRouter();
  const { showToast, showSuccess, showError } = useToast();
  const { createOrder, updateOrder, patchOrder, messagesByOrder, addMessage, replaceOrder, reload } = useOrders();
  const { teachers } = useTeachers();
  const { settings, groups, loadGroups, reloadGroups, nowMs, setClock, rows, branchById } = core;
  const canPay = useCanOpen("/finance-cash");
  const canStudents = useCanOpen("/students-list");
  const canGroups = useCanOpen("/groups");
  const groupList: Group[] = groups ?? [];

  const [openId, setOpenId] = useState<number | null>(null);
  const [modal, setModal] = useState<HolatModal | null>(null);
  const [busy, setBusy] = useState(false);
  const [orderModal, setOrderModal] = useState<OrderModal | null>(null);
  const [smsFor, setSmsFor] = useState<Order | null>(null);
  const [receiptFor, setReceiptFor] = useState<Order | null>(null);
  const [messageFor, setMessageFor] = useState<Order | null>(null);
  const [payFor, setPayFor] = useState<{ student: StudentRow; groups: Group[] } | null>(null);

  const activeOrderModal: OrderModal | null = externalAdd ? { mode: "add" } : orderModal;
  const closeOrderModal = () => {
    setOrderModal(null);
    if (externalAdd) onExternalAddClose?.();
  };

  const openRow = openId !== null ? (rows.find((r) => r.o.id === openId) ?? null) : null;
  const modalRow = modal ? (rows.find((r) => r.o.id === modal.id) ?? null) : null;
  const branchName = (r: LeadRow | null) => (r ? (branchById.get(r.o.branchId ?? 1)?.name ?? "") : "");
  const anyModal = !!(modal || activeOrderModal || smsFor || receiptFor || messageFor || payFor);

  // Esc — panelni yopadi; ustida oyna ochiq bo'lsa avval o'sha yopiladi.
  useEffect(() => {
    if (openId === null || anyModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openId, anyModal]);

  const onConflict = () => void reload();

  /** Holat saqlandi: ro'yxatda yangilash, soat (bekor qilish muddati), toast + «Bekor qilish». */
  function holatDone(order: Order, title: string, withUndo = true) {
    replaceOrder(order);
    setClock(Date.now());
    showToast({
      tone: "success",
      title,
      detail: order.name,
      action: withUndo ? { label: t("Bekor qilish"), onClick: () => void undo(order.id) } : undefined,
    });
  }

  async function undo(id: number) {
    setBusy(true);
    const r = await postHolat(id, { action: "undo" });
    setBusy(false);
    if (!r.ok) {
      showToast({ tone: "error", title: t("Bekor qilib bo'lmadi"), detail: t(r.error) });
      if (/o'zgargan/.test(r.error)) onConflict();
      return;
    }
    replaceOrder(r.order);
    setClock(Date.now());
    showToast({ tone: "success", title: t("Oldingi holatga qaytarildi"), detail: r.order.name });
  }

  /** Bog'lanildi — darhol; Birinchi dars / Guruh / Rad — oyna ochiladi. */
  async function go(row: LeadRow, to: LeadHolat) {
    if (to === "sinov" || to === "rad") return setModal({ kind: to, id: row.o.id });
    if (to === "guruh") {
      loadGroups();
      return setModal({ kind: "guruh", id: row.o.id });
    }
    setBusy(true);
    const r = await postHolat(row.o.id, { to });
    setBusy(false);
    if (!r.ok) {
      showToast({ tone: "error", title: t("Saqlab bo'lmadi"), detail: t(r.error) });
      if (/o'zgargan/.test(r.error)) onConflict();
      return;
    }
    holatDone(r.order, t("Holat: {holat}", { holat: t(HOLAT_V2[to].card) }));
  }

  function joined(order: Order, info: GroupJoined) {
    replaceOrder(order);
    setClock(Date.now());
    reloadGroups();
    const pupil = info.pupil;
    showToast({
      tone: "success",
      title: t("Guruhga qo'shildi — o'quvchi O'quvchilar bo'limiga o'tdi"),
      detail: [order.name, [info.group.course || info.group.name, info.group.teacher].filter(Boolean).join(" · ")].filter(Boolean),
      action: pupil && canStudents ? { label: t("Profilni ochish"), onClick: () => router.push(`/student-edit/${pupil.id}`) } : undefined,
    });
    if (info.openPay && pupil) {
      // To'lov oynasi o'quvchini shu guruh bilan ko'rsin (guruh va o'qituvchi tanlangan holda).
      const withPupil = groupList.map((g) => (g.id === info.group.id ? { ...g, studentIds: [...new Set([...(g.studentIds ?? []), pupil.id])] } : g));
      setPayFor({ student: studentRowFromPupil(pupil), groups: withPupil });
    }
  }

  async function saveNote(row: LeadRow, note: string): Promise<boolean> {
    const updated = await patchOrder(row.o.id, { note });
    if (!updated) {
      showError(t("Izohni saqlab bo'lmadi"));
      return false;
    }
    showSuccess(t("Izoh saqlandi"));
    return true;
  }

  async function saveOrder(values: NewOrderValues) {
    if (!activeOrderModal) return;
    if (activeOrderModal.mode === "edit") {
      const updated = await updateOrder(activeOrderModal.order.id, values);
      if (!updated) return showError(t("Lidni yangilab bo'lmadi. Qaytadan urinib ko'ring"));
      showSuccess(t("Lid yangilandi"));
    } else {
      const created = await createOrder(values);
      if (!created) return showError(t("Lidni qo'shib bo'lmadi. Qaytadan urinib ko'ring"));
      if (onCreated) onCreated(created, () => setOpenId(created.id));
      else showToast({ tone: "success", title: t("Lid qo'shildi"), detail: created.name, action: { label: t("Ochish"), onClick: () => setOpenId(created.id) } });
    }
    closeOrderModal();
  }

  const desk: ReactNode = (
    <>
      {openRow && (
        <>
          <div className="fixed inset-0 z-40 bg-black/30 lg:absolute" onClick={() => setOpenId(null)} aria-hidden />
          <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[440px] lg:absolute">
            <LeadPanelV2
              key={openRow.o.id}
              row={openRow}
              settings={settings}
              branchName={branchName(openRow)}
              groups={groupList}
              isAdmin={isAdmin}
              nowMs={nowMs}
              busy={busy}
              commentsCount={messagesByOrder[openRow.o.id]?.length ?? 0}
              canStudents={canStudents}
              canGroups={canGroups}
              onClose={() => setOpenId(null)}
              onGo={(to) => void go(openRow, to)}
              onReschedule={() => setModal({ kind: "sinov", id: openRow.o.id })}
              onUndo={() => void undo(openRow.o.id)}
              onSaveNote={(note) => saveNote(openRow, note)}
              onEdit={() => setOrderModal({ mode: "edit", order: openRow.o })}
              onReceipt={() => setReceiptFor(openRow.o)}
              onComments={() => setMessageFor(openRow.o)}
              onSms={() => setSmsFor(openRow.o)}
            />
          </div>
        </>
      )}

      {/* Holat oynalari (yangi ko'rinish) */}
      {modal && modalRow && modal.kind === "sinov" && (
        <LeadSinovModalV2
          order={modalRow.o}
          branchName={branchName(modalRow)}
          nowMs={nowMs}
          groups={groups}
          teachers={teachers}
          onClose={() => setModal(null)}
          onDone={(order, title) => holatDone(order, title)}
          onConflict={onConflict}
        />
      )}
      {modal && modalRow && modal.kind === "guruh" && (
        <LeadGroupModalV2
          order={modalRow.o}
          branchName={branchName(modalRow)}
          nowMs={nowMs}
          groups={groups}
          canPay={canPay}
          onClose={() => setModal(null)}
          onDone={joined}
          onConflict={onConflict}
        />
      )}
      {modal && modalRow && modal.kind === "rad" && (
        <LeadRadModalV2
          order={modalRow.o}
          reasons={settings?.radSabablar ?? []}
          onClose={() => setModal(null)}
          onDone={(order, title) => holatDone(order, title)}
          onConflict={onConflict}
        />
      )}

      {/* Lid qo'shish / tahrirlash — yangi panel (./LeadFormV2.tsx); SMS, izohlar, chek — hozircha eski oynalar */}
      {activeOrderModal && (
        <LeadFormV2
          initialOrder={activeOrderModal.mode === "edit" ? activeOrderModal.order : undefined}
          initialStudentName={activeOrderModal.mode === "add" ? activeOrderModal.name : undefined}
          initialStudentPhone={activeOrderModal.mode === "add" ? activeOrderModal.phone : undefined}
          onClose={closeOrderModal}
          onSave={saveOrder}
        />
      )}
      {smsFor && (
        <SmsModal
          studentName={smsFor.name}
          phone={smsFor.phone}
          onClose={() => setSmsFor(null)}
          onSent={({ simulated }) => {
            setSmsFor(null);
            if (simulated) showError(t("SMS jo'natilmadi: Eskiz sozlanmagan (jurnalga yozildi)"));
            else showSuccess(t("SMS yuborildi"));
          }}
          onError={(m) => showError(m)}
        />
      )}
      {messageFor && (
        <OrderMessagePanel
          title={messageFor.name}
          messages={messagesByOrder[messageFor.id] ?? []}
          onClose={() => setMessageFor(null)}
          onSend={async (text) => {
            if (await addMessage(messageFor.id, text)) showSuccess(t("Izoh qo'shildi"));
          }}
        />
      )}
      {receiptFor && (
        <LeadReceiptModal
          receipt={{
            docTitle: t("Lid #{n}", { n: orderNo(receiptFor) }),
            heading: t("LID"),
            rows: leadReceiptRows(receiptFor, rows.find((x) => x.o.id === receiptFor.id) ?? null, settings, lf, branchById.get(receiptFor.branchId ?? -1)?.name ?? ""),
          }}
          onClose={() => setReceiptFor(null)}
        />
      )}
      {payFor && <StudentPaymentModalV2 student={payFor.student} groups={payFor.groups} onClose={() => setPayFor(null)} />}
    </>
  );

  return {
    openId,
    setOpenId,
    busy,
    anyModal,
    go,
    openAdd: (prefill?: { name?: string; phone?: string }) => setOrderModal({ mode: "add", ...prefill }),
    openEdit: (order: Order) => setOrderModal({ mode: "edit", order }),
    openReceipt: setReceiptFor,
    openComments: setMessageFor,
    openSms: setSmsFor,
    desk,
  };
}
