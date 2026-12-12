"use client";

import { useState } from "react";
import { Loader2, UserPlus, X } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { useT } from "@/components/shared/Language";
import type { AddStudentModalProps } from "@/components/groups/AddStudentModal";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2DateField from "@/components/v2/form/V2DateField";
import StudentSearchField, { studentPhoneLabel } from "@/components/v2/form/StudentSearchField";
import { FieldError, FieldHint, FieldLabel, FieldWarning } from "@/components/v2/form/fields";
import { dateOfIso, isoOfDate } from "@/components/v2/leads/leadUtils";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import type { Pupil } from "@/lib/pupilsData";
import type { StudentRow } from "@/lib/studentsData";
import { uzDateIso } from "@/lib/uzTime";

// YANGI VERSIYA — GURUHGA O'QUVCHI QO'SHISH (12.12.2026, 70-qism). Eski
// components/groups/AddStudentModal.tsx o'rniga (u o'zgarmadi — eski guruh
// sahifasi ishlatadi). Ochiladigan joy: guruh sahifasi → «O'quvchilar» → «Qo'shish».
//
// Eskisidan farqi: butun o'quvchilar ro'yxati brauzerga yuklanmaydi — ism yoki
// telefon bo'yicha SERVERDA qidiriladi (StudentSearchField → /api/search/students,
// filial qamrovi o'sha yerda); guruhda turganlar ro'yxatda «guruhda» belgisi
// bilan, tanlab bo'lmaydi; tanlangan o'quvchi karta bo'lib ko'rinadi.
// Qolgani eskisidek: «Darslar boshlangan sana» (sukut — bugun, qarz shu kundan),
// POST /api/groups/:id/students { pupilId, joinedAt }.

function initialsOf(name: string): string {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return p.slice(0, 2).map((x) => x.charAt(0).toUpperCase()).join("") || "?";
}

export default function AddStudentDialogV2({
  groupId,
  existingIds,
  onClose,
  onAdded,
  groupName,
}: AddStudentModalProps & {
  /** Oyna izohi — qaysi guruhga. */
  groupName?: string;
}) {
  const { t } = useT();
  const { showSuccess } = useToast();
  const modal = useModalClose(onClose, "center");
  const [student, setStudent] = useState<StudentRow | null>(null);
  const [joinedAt, setJoinedAt] = useState(() => uzDateIso());
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [err, setErr] = useState("");

  const inGroup = (id: number) => existingIds.includes(id);

  async function save() {
    if (saving) return;
    setSubmitted(true);
    if (!student) return;
    setErr("");
    setSaving(true);
    const data = await fetch(`/api/groups/${groupId}/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pupilId: student.id, joinedAt: joinedAt || undefined }),
    })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!data?.ok) {
      setErr(data ? t(data.error || "Qo'shilmadi") : t("Serverga ulanib bo'lmadi"));
      return;
    }
    onAdded(data.student as Pupil);
    showSuccess(t("O'quvchi guruhga qo'shildi"));
    modal.close();
  }

  return (
    <V2Dialog
      title={t("Guruhga o'quvchi qo'shish")}
      subtitle={groupName}
      width={520}
      onClose={onClose}
      controller={modal}
      saving={saving}
      dirty={!!student}
      onSubmit={() => void save()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} h-10 justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving} className={`${primaryBtn} h-10 justify-center disabled:opacity-60`}>
            {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <UserPlus className="size-4" strokeWidth={2} aria-hidden />}
            {t("Guruhga qo'shish")}
          </button>
        </>
      )}
    >
      <div className="space-y-5">
        <div>
          <FieldLabel>{t("O'quvchi")}</FieldLabel>
          {student ? (
            <div className="flex items-center gap-3 rounded-v2-lg border border-v2-brand/40 bg-v2-brand-bg px-3 py-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-v2-surface text-v2-small font-semibold text-v2-brand-text shadow-v2-sm" aria-hidden>
                {initialsOf(student.name)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-v2-body font-semibold text-v2-text">{student.name}</span>
                <span className="block text-v2-small text-v2-text-2 tabular-nums">{studentPhoneLabel(student.phone) || "—"}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setStudent(null);
                  setErr("");
                }}
                aria-label={t("Boshqa o'quvchini tanlash")}
                title={t("Boshqa o'quvchini tanlash")}
                className="flex size-8 shrink-0 items-center justify-center rounded-v2-md text-v2-text-2 transition-colors hover:bg-v2-surface hover:text-v2-text focus-visible:shadow-v2-focus focus-visible:outline-none"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          ) : (
            <StudentSearchField
              autoFocus
              invalid={submitted}
              placeholder={t("Ism yoki telefon raqami")}
              onPick={(s) => {
                if (inGroup(s.id)) {
                  setErr(t("O'quvchi allaqachon shu guruhda"));
                  return;
                }
                setErr("");
                setStudent(s);
              }}
              trailing={(s) =>
                inGroup(s.id) ? (
                  <span className="rounded-v2-sm bg-v2-surface-2 px-1.5 py-px text-v2-caption text-v2-text-2">{t("guruhda")}</span>
                ) : s.status && s.status !== "Aktiv" ? (
                  <span className="rounded-v2-sm bg-v2-warning-bg px-1.5 py-px text-v2-caption text-v2-warning">{t(s.status)}</span>
                ) : null
              }
            />
          )}
          {submitted && !student && <FieldError>{t("O'quvchini tanlang")}</FieldError>}
          {student && student.status && student.status !== "Aktiv" && (
            <FieldWarning>{t("O'quvchi holati: {status}. Guruhga qo'shilsa ham holati o'zgarmaydi.", { status: t(student.status) })}</FieldWarning>
          )}
        </div>

        <div>
          <FieldLabel htmlFor="asd-v2-joined">{t("Darslar boshlangan sana")}</FieldLabel>
          <V2DateField id="asd-v2-joined" value={joinedAt ? dateOfIso(joinedAt) : null} onChange={(d) => setJoinedAt(isoOfDate(d))} />
          <FieldHint>{t("Qarz shu kundan, guruh jadvali bo'yicha hisoblanadi.")}</FieldHint>
        </div>

        {err && (
          <div className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-danger" role="alert">
            {err}
          </div>
        )}
      </div>
    </V2Dialog>
  );
}
