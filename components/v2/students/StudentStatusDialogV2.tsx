"use client";

import { useState } from "react";
import { AlertTriangle, Loader2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, Segmented, TextInput } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { PUPIL_STATUSES, isPupilStatus, type Pupil, type PupilStatus } from "@/lib/pupilsData";
import { invalidateStudents } from "@/hooks/useStudents";
import { useReasons } from "@/hooks/useSettingsList";

// YANGI VERSIYA — O'QUVCHI HOLATINI O'ZGARTIRISH (65-qism, rasmsiz).
// Eski versiya — components/students/StudentStatusModal.tsx (o'zgarmadi, v1 sahifalari ishlatadi).
//
// Qoidalar eskisi bilan bir xil: «Aktiv» dan boshqa holat uchun SABAB majburiy
// (API bo'sh sababni 400 bilan rad etadi — shu sababli tugma oldindan o'chiq);
// «Arxiv» o'quvchini barcha guruhlaridan chiqaradi va «Aktiv» ga qaytarish uni
// guruhlarga qayta qo'shmaydi. Holat maydoni PATCH /api/pupils/:id da yo'q —
// o'zgarish PATCH /api/pupils/:id/status orqali, sabab bilan qayd etiladi.

interface Props {
  /**
   * Jadval qatoridan keladi; `status` — qatordagi HAQIQIY holat,
   * `statusReason` — allaqachon yozilgan sabab (bo'lsa).
   */
  student: { id: number; name: string; status: string; statusReason?: string };
  onClose: () => void;
  /** Serverdan qaytgan yangilangan o'quvchi hujjati. */
  onSaved: (pupil: Pupil) => void;
}

/** Har bir holat nima qilishini bir qatorda tushuntirish. */
const STATUS_HINTS: Record<PupilStatus, string> = {
  Aktiv: "O'quvchi odatdagidek o'qiydi. Muzlatish/arxivlash sababi tozalanadi.",
  Muzlatilgan: "O'quvchi vaqtincha dars olmaydi, lekin guruhlarida qoladi.",
  Arxiv: "O'quvchi o'qishni tugatdi yoki ketdi.",
};

export default function StudentStatusDialogV2({ student, onClose, onSaved }: Props) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { showSuccess, showError } = useToast();

  const current: PupilStatus = isPupilStatus(student.status) ? student.status : "Aktiv";
  // Boshlang'ich qiymat — qatordagi holat (eski yozuvlarda holat bo'lmasligi mumkin).
  const [status, setStatus] = useState<PupilStatus>(current);
  // Mavjud sabab oldindan to'ldiriladi: aks holda allaqachon «Muzlatilgan»/«Arxiv»
  // o'quvchida oyna ochilishi bilan «Saqlash» o'chiq turardi.
  const [reason, setReason] = useState(student.statusReason ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const reasonRequired = status !== "Aktiv";
  // Sozlamalar → Sabablar → «Ketdi» (40-qism): tez tanlash uchun; matnni qo'lda to'ldirish mumkin.
  const { names: leaveReasons } = useReasons("Ketdi");
  const canSave = !saving && (!reasonRequired || reason.trim().length > 0);

  async function submit() {
    if (!canSave) return;
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/pupils/${student.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, reason: reason.trim() }),
      });
      const data = await res.json();
      invalidateStudents(); // ro'yxat o'zgardi -> umumiy kesh bekor
      if (!res.ok || !data.ok) {
        // Xato ikki joyda: oynada (kontekst bilan) va toastda.
        setError(t(data.error || "Saqlanmadi"));
        showError(t(data.error || "Holat o'zgartirilmadi"));
        return;
      }
      onSaved(data.pupil as Pupil);
      showSuccess(t("{name} — holati \"{status}\" ga o'zgartirildi", { name: student.name, status }));
      modal.close();
    } catch {
      setError(t("Serverga ulanib bo'lmadi"));
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setSaving(false);
    }
  }

  // Ism qalin ko'rsatiladi: tarjima qatori ichidan ism topilib ajratiladi.
  const currentLine = t("{name} — hozirgi holati: {status}.", { name: student.name, status: current });
  const nameAt = currentLine.indexOf(student.name);
  const subtitle =
    nameAt < 0 ? (
      currentLine
    ) : (
      <>
        {currentLine.slice(0, nameAt)}
        <span className="font-medium text-v2-text">{student.name}</span>
        {currentLine.slice(nameAt + student.name.length)}
      </>
    );

  return (
    <V2Dialog
      controller={modal}
      title={t("Holatni o'zgartirish")}
      subtitle={subtitle}
      width={520}
      onClose={onClose}
      saving={saving}
      onSubmit={() => void submit()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={!canSave} className={`${primaryBtn} justify-center disabled:opacity-60`}>
            {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Yangi holat")} hint={t(STATUS_HINTS[status])}>
          <Segmented
            label={t("Yangi holat")}
            value={status}
            onChange={(v) => {
              if (isPupilStatus(v)) setStatus(v);
            }}
            options={PUPIL_STATUSES.map((s) => ({ value: s, label: t(s), disabled: saving }))}
          />
        </Field>

        {/* «Arxiv» alohida ogohlantiriladi: route.ts arxivlashda `groups` dagi barcha
            studentIds'dan o'quvchini $pull qiladi; «Aktiv» ga qaytarsa ham guruh
            a'zoligi O'ZI tiklanmaydi. */}
        {status === "Arxiv" && (
          <div className="flex gap-2.5 rounded-v2-md border border-v2-warning/30 bg-v2-warning-bg px-3 py-2.5 text-v2-small text-v2-text">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-v2-warning" strokeWidth={2} aria-hidden />
            <span>
              {t("Diqqat: arxivga o'tkazilgan o'quvchi barcha guruhlaridan ham chiqariladi. Holatni keyinroq «Aktiv» ga qaytarsangiz, guruhlarga uni qo'lda qayta qo'shishingiz kerak bo'ladi.")}
            </span>
          </div>
        )}

        <Field
          label={
            <>
              {t("Sabab")}
              {reasonRequired && <span className="text-v2-danger"> *</span>}
            </>
          }
          htmlFor="ssdv2-reason"
          hint={reasonRequired ? t("«Muzlatilgan» va «Arxiv» uchun sabab majburiy — u o'quvchi kartasida saqlanadi.") : undefined}
        >
          <TextInput
            id="ssdv2-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={saving}
            placeholder={reasonRequired ? t("Masalan: oilaviy sabablarga ko'ra") : t("Ixtiyoriy")}
          />
          {reasonRequired && leaveReasons.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {leaveReasons.map((r) => (
                <button
                  key={r}
                  type="button"
                  disabled={saving}
                  onClick={() => setReason(r)}
                  className={`rounded-full border px-2.5 py-1 text-v2-small ${
                    reason.split(" — ")[0] === r ? "border-v2-brand bg-v2-brand-bg text-v2-brand" : "border-v2-border text-v2-text-2 hover:bg-v2-surface-2"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </Field>

        {error && (
          <p role="alert" className="rounded-v2-md bg-v2-danger-bg px-3 py-2 text-v2-small text-v2-danger">
            {error}
          </p>
        )}
      </div>
    </V2Dialog>
  );
}
