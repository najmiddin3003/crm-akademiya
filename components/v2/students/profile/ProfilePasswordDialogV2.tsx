"use client";

import { useEffect, useState } from "react";
import { Check, CheckCircle2, Loader2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import { useModalClose } from "@/components/ui/Modal";
import V2Dialog from "@/components/v2/form/V2Dialog";
import PasswordInput from "@/components/v2/form/PasswordInput";
import { Field, Segmented, TextInput } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { phoneParts } from "./profileBits";

// YANGI VERSIYA — O'QUVCHI SAHIFASI → «⋯ → Parol o'rnatish» (58-qism, 12.12.2026; rasm yo'q — SAVOLLAR 747).
//
// Eski profil tabi (components/students/ParolTabContent.tsx) bilan BIR XIL so'rovlar:
// GET/POST /api/pupils/:id/password. Ikki rol — O'quvchi va Ota-ona, har biriga alohida login
// va parol. Parolning o'zi emas, xeshi saqlanadi va hech qachon qaytarilmaydi — shu bois maydon
// bo'sh ochiladi, «o'rnatilgan» belgisi alohida. Parol bo'sh qolsa — faqat login yangilanadi
// (server ham shunday). O'quvchida login hali yo'q bo'lsa — uning telefoni (+998…), eski tabdagidek.

type Role = "student" | "parent";
interface RoleState {
  login: string;
  hasPassword: boolean;
}
interface Draft {
  login: string;
  password: string;
}

export default function ProfilePasswordDialogV2({ pupilId, name, phone, onClose }: { pupilId: number; name: string; phone: string; onClose: () => void }) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const [role, setRole] = useState<Role>("student");
  const [saved, setSaved] = useState<Record<Role, RoleState> | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  // Har rolning qoralamasi alohida: rol almashganda yozilgan matn yo'qolmaydi.
  const [drafts, setDrafts] = useState<Partial<Record<Role, Draft>>>({});
  const [errors, setErrors] = useState<{ login?: string; password?: string }>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch(`/api/pupils/${pupilId}/password`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (!alive) return;
        if (d?.ok) setSaved({ student: d.student, parent: d.parent });
        else setLoadFailed(true);
      })
      .catch(() => alive && setLoadFailed(true));
    return () => {
      alive = false;
    };
  }, [pupilId]);

  const current = saved?.[role];
  const draft: Draft = drafts[role] ?? { login: current?.login || (role === "student" ? (phoneParts(phone)?.tel ?? "") : ""), password: "" };
  const patch = (p: Partial<Draft>) => {
    setDrafts((d) => ({ ...d, [role]: { ...draft, ...p } }));
    setErrors((e) => ({ ...e, ...(p.login !== undefined ? { login: undefined } : {}), ...(p.password !== undefined ? { password: undefined } : {}) }));
  };
  const dirty = Object.entries(drafts).some(([r, d]) => d && (d.password !== "" || d.login !== (saved?.[r as Role].login ?? "")));

  async function save() {
    if (saving || !saved) return;
    const login = draft.login.trim();
    const next: typeof errors = {};
    if (!login) next.login = t("Login majburiy");
    if (draft.password && draft.password.length < 6) next.password = t("Parol kamida 6 belgidan iborat bo'lsin");
    if (next.login || next.password) {
      setErrors(next);
      return;
    }
    setSaving(true);
    const res = await fetch(`/api/pupils/${pupilId}/password`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role, login, password: draft.password }),
    })
      .then((r) => r.json())
      .catch(() => null);
    setSaving(false);
    if (!res?.ok) {
      showError(t(res?.error || "Saqlashda xatolik yuz berdi"));
      return;
    }
    showSuccess(res.passwordChanged ? t("Login va parol saqlandi") : t("Login saqlandi"));
    modal.close();
  }


  return (
    <V2Dialog
      title={t("Parol o'rnatish")}
      subtitle={name}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void save()}
      width={480}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving || !saved} className={`${primaryBtn} justify-center disabled:cursor-not-allowed disabled:opacity-70`}>
            {saving ? <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden /> : <Check className="size-4" strokeWidth={2.25} aria-hidden />}
            {saving ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="flex flex-col gap-4">
        <Segmented
          label={t("Kim uchun")}
          value={role}
          onChange={(v) => {
            setRole(v as Role);
            setErrors({});
          }}
          options={[
            { value: "student", label: t("O'quvchi") },
            { value: "parent", label: t("Ota-ona") },
          ]}
        />

        {loadFailed ? (
          <p className="rounded-v2-md bg-v2-danger-bg px-3 py-2.5 text-v2-small text-v2-text">{t("Ma'lumotni olib bo'lmadi. Internet aloqasini tekshirib, qayta urinib ko'ring.")}</p>
        ) : !saved ? (
          <div className="flex flex-col gap-4" aria-busy="true">
            <div className="h-[4.25rem] animate-pulse rounded-v2-md bg-v2-surface-2" />
            <div className="h-[4.25rem] animate-pulse rounded-v2-md bg-v2-surface-2" />
          </div>
        ) : (
          <>
            <Field label={t("Login")} htmlFor="pw-login" error={errors.login}>
              <TextInput id="pw-login" value={draft.login} onChange={(e) => patch({ login: e.target.value })} autoComplete="off" state={errors.login ? "error" : "default"} />
            </Field>
            <Field
              label={
                <span className="inline-flex items-center gap-2">
                  {t("Parol")}
                  {current?.hasPassword && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-v2-success-bg px-2 py-px text-v2-caption font-semibold text-v2-success">
                      <CheckCircle2 className="size-3" strokeWidth={2.25} aria-hidden />
                      {t("o'rnatilgan")}
                    </span>
                  )}
                </span>
              }
              htmlFor="pw-new"
              error={errors.password}
              hint={t("Parol shifrlangan holda saqlanadi va qayta ko'rsatilmaydi. Bo'sh qoldirsangiz faqat login yangilanadi.")}
            >
              <PasswordInput
                id="pw-new"
                value={draft.password}
                onChange={(v) => patch({ password: v })}
                autoComplete="new-password"
                state={errors.password ? "error" : "default"}
                placeholder={current?.hasPassword ? t("O'zgartirish uchun yangi parol") : t("Kamida 6 belgi")}
              />
            </Field>
          </>
        )}
      </div>
    </V2Dialog>
  );
}
