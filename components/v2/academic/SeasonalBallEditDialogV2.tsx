"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, TextInput } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import type { SeasonalAssessment } from "@/lib/seasonalAssessments";

// YANGI VERSIYA — MAVSUMIY BAHOLASH (ESKI BALL TIZIMI) RO'YXATI → «TAHRIRLASH» OYNASI (105-qism, 13.12.2026).
// Eski fayl — components/seasonalAssessment/SeasonalAssessmentEditModal.tsx (o'zgarmagan).
// Eskisidek: faqat ball va izoh o'zgaradi (oy/kurs/guruh/o'quvchi — yozuvning o'zi shu kombinatsiya uchun
// yaratilgan); PATCH /api/seasonal-assessments/:id, tanasi { ball: Number(ball) || 0, izoh }; xato — serverning
// matni yoki «Saqlanmadi»; muvaffaqiyatda onSaved(yangi yozuv) va «Baho yangilandi».
// Yangi: V2Dialog qobig'i (Enter ham saqlaydi, o'zgarish kiritilgan bo'lsa yopishda so'raydi).

export default function SeasonalBallEditDialogV2({
  assessment,
  onClose,
  onSaved,
}: {
  assessment: SeasonalAssessment;
  onClose: () => void;
  onSaved: (a: SeasonalAssessment) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { showSuccess, showError } = useToast();
  const [ball, setBall] = useState(String(assessment.ball));
  const [izoh, setIzoh] = useState(assessment.izoh);
  const [saving, setSaving] = useState(false);

  const dirty = ball !== String(assessment.ball) || izoh !== assessment.izoh;

  async function save() {
    if (saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/seasonal-assessments/${assessment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ball: Number(ball) || 0, izoh }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        setSaving(false);
        return;
      }
      onSaved(data.assessment as SeasonalAssessment);
      showSuccess(t("Baho yangilandi"));
      modal.close();
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
      setSaving(false);
    }
  }

  return (
    <V2Dialog
      title={t("Bahoni tahrirlash")}
      subtitle={`${assessment.studentName} — ${assessment.course} / ${assessment.groupName}`}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void save()}
      width={460}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={secondaryBtn}>
            {t("Orqaga")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving} className={primaryBtn}>
            {saving ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Ball")}>
          <TextInput type="number" min="0" inputMode="numeric" value={ball} onChange={(e) => setBall(e.target.value)} />
        </Field>
        <Field label={t("Izoh")}>
          <TextInput type="text" value={izoh} onChange={(e) => setIzoh(e.target.value)} />
        </Field>
      </div>
    </V2Dialog>
  );
}
