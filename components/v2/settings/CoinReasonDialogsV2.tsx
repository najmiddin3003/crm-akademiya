"use client";

import { useRef, useState } from "react";
import { Loader2, Lock, Trash2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useModalClose } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import V2Confirm from "@/components/v2/form/V2Confirm";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2Picker from "@/components/v2/form/V2Picker";
import { Field, FieldHint, Segmented, TextInput } from "@/components/v2/form/fields";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import V2Switch from "@/components/v2/ui/V2Switch";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { gamApi } from "@/components/gamification/api";
import { intIn } from "@/lib/gamification/rules";
import {
  ALLOWED_ROLE_LABELS,
  NUMERIC_SETTINGS,
  PER_DAY_LIMITS,
  SYSTEM_REASONS,
  type CoinReason,
  type GamSettings,
  type ReasonAllowedRoles,
} from "@/lib/gamification/types";

// YANGI VERSIYA — tanga sabablari oynalari: tizim sababi, qo'shimcha sabab (qo'shish / tahrirlash) va
// o'chirish tasdig'i (12.12.2026, 82-qism). Eski components/gamification/settings/ReasonsTab.tsx dagi
// SystemReasonModal / ReasonFormModal / DeleteReasonModal o'rniga (u o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joy: Sozlamalar → Gamifikatsiya → Tanga qoidalari (jadvaldagi qator, «+ Sabab», ✎, o'chirish).
// Saqlandi: so'rovlar, tekshiruvlar, xabarlar va chaqiruvlar tartibi AYNAN eskisidek — PUT
// /api/gamification/settings, PATCH /api/gamification/reasons/:id/active, POST /api/gamification/reasons,
// PUT /api/gamification/reasons/:id, DELETE /api/gamification/reasons/:id.
// Yangi: yangi dizayn kiti; xato maydon ostida; Enter — saqlaydi; saqlanmagan o'zgarishda yopishdan oldin so'raydi.

const SYS = new Map(SYSTEM_REASONS.map((s) => [s.code, s]));

// ── Tizim sababi oynasi: miqdor maydonlari + yoqilgan ────────────────────

export function SystemReasonDialogV2({
  reason,
  settings,
  onClose,
  onSaved,
}: {
  reason: CoinReason;
  settings: GamSettings;
  onClose: () => void;
  onSaved: (msg: string) => Promise<void>;
}) {
  const { t } = useT();
  const { showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const sys = SYS.get(reason.code!)!;
  const [initial] = useState<Record<string, string>>(() => Object.fromEntries(sys.fields.map((f) => [f.key, String(settings[f.key])])));
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [active, setActive] = useState(reason.isActive);
  const [busy, setBusy] = useState(false);

  const dirty = active !== reason.isActive || sys.fields.some((f) => values[f.key] !== initial[f.key]);

  async function save() {
    const errs: Record<string, string> = {};
    const patch: Record<string, number> = {};
    for (const f of sys.fields) {
      const [lo, hi] = NUMERIC_SETTINGS[f.key];
      const v = intIn(values[f.key], lo, hi);
      if (v === null) errs[f.key] = t("{lo}–{hi} oralig'ida butun son bo'lsin", { lo, hi });
      else if (v !== settings[f.key]) patch[f.key] = v;
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    let streakChanged = false;
    if (Object.keys(patch).length) {
      const res = await gamApi<{ streakRuleChanged: boolean }>("/api/gamification/settings", { method: "PUT", body: patch });
      if (!res.ok) {
        showError(t(res.error));
        setBusy(false);
        return;
      }
      streakChanged = res.streakRuleChanged;
    }
    if (active !== reason.isActive) {
      const res = await gamApi<{ streakRuleChanged: boolean }>(`/api/gamification/reasons/${reason.id}/active`, {
        method: "PATCH",
        body: { isActive: active },
      });
      if (!res.ok) {
        showError(t(res.error));
        setBusy(false);
        return;
      }
      streakChanged ||= res.streakRuleChanged;
    }
    await onSaved(streakChanged ? t("Saqlandi · yangi qoida bugundan qo'llanadi") : t("Saqlandi"));
    modal.close();
  }

  return (
    <V2Dialog
      controller={modal}
      title={t(reason.name)}
      subtitle={
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full bg-v2-surface-2 px-2 py-0.5 text-v2-caption font-semibold text-v2-text-2">
            <Lock className="size-3" strokeWidth={2} aria-hidden /> {t("Tizim sababi")}
          </span>
          <span>
            · {t(sys.who)} · {reason.direction > 0 ? t("tanga beriladi") : t("tanga ayiriladi")}
          </span>
        </span>
      }
      width={520}
      onClose={onClose}
      dirty={dirty}
      saving={busy}
      onSubmit={() => void save()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} justify-center`}>
            {t("Bekor")}
          </button>
          <button type="button" onClick={() => void save()} disabled={busy} className={`${primaryBtn} justify-center`}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {busy ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        {sys.fields.map((f) => (
          <Field key={f.key} label={t(f.label)} htmlFor={`sf_${f.key}`} error={errors[f.key] || undefined}>
            <TextInput
              id={`sf_${f.key}`}
              type="number"
              inputMode="numeric"
              step={1}
              value={values[f.key]}
              state={errors[f.key] ? "error" : "default"}
              aria-invalid={!!errors[f.key]}
              onChange={(e) => {
                setValues((v) => ({ ...v, [f.key]: e.target.value }));
                setErrors((er) => ({ ...er, [f.key]: "" }));
              }}
            />
          </Field>
        ))}
        {reason.code === "streak" && (
          <FieldHint>{t("Darslar sonini o'zgartirsangiz yangi qoida bugundan qo'llanadi: avval berilgan bonuslar o'zgarmaydi, o'quvchilarning joriy seriyasi uzilmaydi.")}</FieldHint>
        )}
        <V2Switch
          checked={active}
          onChange={setActive}
          label={reason.direction > 0 ? t("Yoqilgan — to'xtatilsa bu sabab bo'yicha tanga berilmaydi") : t("Yoqilgan — to'xtatilsa bu sabab bo'yicha tanga ayirilmaydi")}
        />
      </div>
    </V2Dialog>
  );
}

// ── Qo'shimcha sabab oynasi: qo'shish / tahrirlash ──────────────────────

export function ReasonFormDialogV2({
  reason,
  direction: initialDir,
  dailyLimit,
  onClose,
  onDelete,
  onSaved,
}: {
  reason: CoinReason | null;
  direction: 1 | -1;
  dailyLimit: number;
  onClose: () => void;
  onDelete: (r: CoinReason) => void;
  onSaved: (msg: string) => Promise<void>;
}) {
  const { t } = useT();
  const { showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const [dir, setDir] = useState<1 | -1>(reason?.direction ?? initialDir);
  const [name, setName] = useState(reason?.name ?? "");
  const [mode, setMode] = useState<"fix" | "range">(reason && reason.amountMin !== reason.amountMax ? "range" : "fix");
  const [min, setMin] = useState(reason?.amountMin != null ? String(reason.amountMin) : "");
  const [max, setMax] = useState(reason && reason.amountMin !== reason.amountMax && reason.amountMax != null ? String(reason.amountMax) : "");
  const [who, setWho] = useState<ReasonAllowedRoles>(reason?.allowedRoles ?? "teacher");
  const [perDay, setPerDay] = useState(String(reason?.perDayLimit ?? 0));
  const [note, setNote] = useState(reason?.noteRequired ?? initialDir < 0);
  const [active, setActive] = useState(reason?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const snap = (...a: unknown[]) => JSON.stringify(a);
  const [initialSnap] = useState(() => snap(dir, name, mode, min, max, who, perDay, note, active));
  const dirty = snap(dir, name, mode, min, max, who, perDay, note, active) !== initialSnap;

  const cap = dir < 0 ? dailyLimit : 1000;
  const noteForced = dir < 0;

  async function save() {
    const errs: Record<string, string> = {};
    const n = name.trim().replace(/\s+/g, " ");
    if (!n) errs.name = t("Sabab nomini yozing");
    const mn = intIn(min, 1, cap);
    if (mn === null) errs.min = t("Miqdor 1–{cap} oralig'ida butun son bo'lsin", { cap });
    let mx = mn;
    if (mode === "range" && mn !== null) {
      mx = intIn(max, mn + 1, cap);
      if (mx === null) errs.max = t("Maksimum {amountMin}–{cap} oralig'ida butun son bo'lsin", { amountMin: mn + 1, cap });
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const body = {
      name: n,
      direction: dir,
      amountMin: mn,
      amountMax: mx,
      allowedRoles: who,
      perDayLimit: Number(perDay),
      noteRequired: noteForced ? true : note,
      isActive: active,
    };
    const res = reason
      ? await gamApi<{ renamed: boolean }>(`/api/gamification/reasons/${reason.id}`, { method: "PUT", body })
      : await gamApi<object>("/api/gamification/reasons", { method: "POST", body });
    if (!res.ok) {
      showError(t(res.error));
      setBusy(false);
      return;
    }
    const renamed = reason && "renamed" in res && res.renamed;
    await onSaved(reason ? (renamed ? t("Saqlandi · eski yozuvlar avvalgi nomi bilan qoladi") : t("Saqlandi")) : t("Sabab qo'shildi"));
    modal.close();
  }

  const whoOptions = (Object.keys(ALLOWED_ROLE_LABELS) as ReasonAllowedRoles[]).map((k) => ({ value: k, label: t(ALLOWED_ROLE_LABELS[k]) }));
  const dayOptions = PER_DAY_LIMITS.map((d) => ({ value: String(d), label: d === 0 ? t("Cheklovsiz") : t("{n} martagacha", { n: d }) }));

  return (
    <V2Dialog
      controller={modal}
      title={reason ? t("Sababni tahrirlash") : t("Yangi sabab")}
      subtitle={t("Ustoz yoki admin shu sabab bo'yicha o'quvchiga tanga beradi yoki ayiradi.")}
      width={600}
      onClose={onClose}
      dirty={dirty}
      saving={busy}
      onSubmit={() => void save()}
      footerStart={
        reason ? (
          <button
            type="button"
            onClick={() => onDelete(reason)}
            disabled={busy}
            className="inline-flex h-9 items-center gap-1.5 rounded-v2-md px-3 text-v2-body font-semibold text-v2-danger hover:bg-v2-danger-bg focus-visible:shadow-v2-focus focus-visible:outline-none disabled:opacity-60"
          >
            <Trash2 className="size-4" strokeWidth={2} aria-hidden />
            {t("O'chirish")}
          </button>
        ) : undefined
      }
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} justify-center`}>
            {t("Bekor")}
          </button>
          <button type="button" onClick={() => void save()} disabled={busy} className={`${primaryBtn} justify-center`}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {busy ? t("Saqlanmoqda…") : reason ? t("Saqlash") : t("Qo'shish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <Field label={t("Yo'nalish")}>
          <Segmented
            label={t("Yo'nalish")}
            value={String(dir)}
            onChange={(v) => {
              const d = Number(v) as 1 | -1;
              setDir(d);
              if (d < 0) setNote(true);
            }}
            options={[
              { value: "1", label: t("➕ Tanga beriladi") },
              { value: "-1", label: t("➖ Tanga ayiriladi") },
            ]}
          />
        </Field>
        <Field label={t("Sabab nomi")} htmlFor="reName" error={errors.name || undefined}>
          <TextInput
            id="reName"
            data-autofocus=""
            value={name}
            maxLength={80}
            state={errors.name ? "error" : "default"}
            aria-invalid={!!errors.name}
            placeholder={dir > 0 ? t("Masalan: Olimpiadada g'olib bo'ldi") : t("Masalan: Darsga kechikib, xalaqit berdi")}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((er) => ({ ...er, name: "" }));
            }}
          />
        </Field>
        <Field
          label={t("Miqdor")}
          hint={
            <>
              {mode === "range" ? t("Xodim har safar shu oraliqdan o'zi tanlaydi.") : t("Har safar aynan shu miqdor yoziladi.")}
              {dir < 0 && <> {t("Ayirishda maksimum — kunlik limit ({n}).", { n: dailyLimit })}</>}
            </>
          }
        >
          <Segmented
            label={t("Miqdor")}
            value={mode}
            onChange={(v) => setMode(v as "fix" | "range")}
            options={[
              { value: "fix", label: t("Aniq") },
              { value: "range", label: t("Oraliq (min–max)") },
            ]}
          />
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Field label={mode === "range" ? t("Minimum") : t("Miqdor")} htmlFor="reMin" error={errors.min || undefined}>
              <TextInput
                id="reMin"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                value={min}
                state={errors.min ? "error" : "default"}
                aria-invalid={!!errors.min}
                onChange={(e) => {
                  setMin(e.target.value);
                  setErrors((er) => ({ ...er, min: "" }));
                }}
              />
            </Field>
            {mode === "range" && (
              <Field label={t("Maksimum")} htmlFor="reMax" error={errors.max || undefined}>
                <TextInput
                  id="reMax"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  step={1}
                  value={max}
                  state={errors.max ? "error" : "default"}
                  aria-invalid={!!errors.max}
                  onChange={(e) => {
                    setMax(e.target.value);
                    setErrors((er) => ({ ...er, max: "" }));
                  }}
                />
              </Field>
            )}
          </div>
        </Field>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label={t("Kim beradi")}>
            <V2Picker value={who} onChange={(v) => setWho(v as ReasonAllowedRoles)} options={whoOptions} label={t("Kim beradi")} />
          </Field>
          <Field label={t("Bir o'quvchiga kuniga")}>
            <V2Picker value={perDay} onChange={(v) => setPerDay(v)} options={dayOptions} label={t("Bir o'quvchiga kuniga")} />
          </Field>
        </div>
        <div className="divide-y divide-v2-border rounded-v2-md border border-v2-border">
          <label className={`flex items-center gap-3 px-3 py-2.5 ${noteForced ? "cursor-not-allowed" : "cursor-pointer hover:bg-v2-surface-2"}`}>
            <V2Checkbox
              checked={noteForced || note}
              disabled={noteForced}
              onChange={setNote}
              label={noteForced ? t("Izoh yozish majburiy (ayirishda har doim)") : t("Izoh yozish majburiy")}
            />
            <span className="text-v2-body text-v2-text">{noteForced ? t("Izoh yozish majburiy (ayirishda har doim)") : t("Izoh yozish majburiy")}</span>
          </label>
          <label className="flex cursor-pointer items-center gap-3 px-3 py-2.5 hover:bg-v2-surface-2">
            <V2Checkbox checked={active} onChange={setActive} label={t("Yoqilgan (to'xtatilsa tanlash ro'yxatida chiqmaydi, tarix saqlanadi)")} />
            <span className="text-v2-body text-v2-text">{t("Yoqilgan (to'xtatilsa tanlash ro'yxatida chiqmaydi, tarix saqlanadi)")}</span>
          </label>
        </div>
      </div>
    </V2Dialog>
  );
}

// ── O'chirish tasdig'i ───────────────────────────────────────────────────

export function DeleteReasonDialogV2({ reason, onClose, onDeleted }: { reason: CoinReason; onClose: () => void; onDeleted: () => Promise<void> }) {
  const { t } = useT();
  const { showError } = useToast();
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const used = reason.usedCount ?? 0;

  async function remove() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    const res = await gamApi<object>(`/api/gamification/reasons/${reason.id}`, { method: "DELETE" });
    if (!res.ok) {
      showError(t(res.error));
      setBusy(false);
      lock.current = false;
      return;
    }
    await onDeleted();
    onClose();
  }

  return (
    <V2Confirm
      title={t("Sababni o'chirish")}
      body={
        <div className="space-y-2">
          <p>{t("«{name}» ro'yxatdan olib tashlanadi.", { name: reason.name })}</p>
          {used > 0 && (
            <p className="rounded-v2-md bg-v2-warning-bg px-3 py-2 text-v2-text">
              {t("Bu sabab {n} marta ishlatilgan — o'quvchilar tarixidagi yozuvlar va tangalar o'zgarmaydi.", { n: used })}
            </p>
          )}
          <p className="text-v2-caption text-v2-text-3">{t("Vaqtincha to'xtatmoqchi bo'lsangiz, o'chirish o'rniga «Faol» tugmasi bilan to'xtating.")}</p>
        </div>
      }
      confirmLabel={busy ? t("O'chirilmoqda…") : t("O'chirish")}
      cancelLabel={t("Bekor")}
      onConfirm={() => void remove()}
      onCancel={onClose}
    />
  );
}
