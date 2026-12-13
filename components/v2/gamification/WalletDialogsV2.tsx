"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, Info, Loader2 } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { gamApi } from "@/components/gamification/api";
import { fmtDate, signed } from "@/components/gamification/ui";
import type { ReasonDone, ReasonOption, ReasonTarget } from "@/components/gamification/lesson/ReasonModal";
import type { ReferralDone } from "@/components/gamification/profile/ReferralModal";
import { intIn } from "@/lib/gamification/rules";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { Field, FieldError, TextInput, fieldCls } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import V2Select from "@/components/v2/ui/V2Select";

// YANGI VERSIYA — «Hamyon» amal oynalari (12.12.2026, 75-qism). Eski
// components/gamification/lesson/ReasonModal.tsx, profile/CancelModal.tsx va
// profile/ReferralModal.tsx o'rniga (ular o'zgarmadi — eski dizayn ishlatadi).
// Ochiladigan joylar: components/v2/gamification/WalletDrawerV2.tsx («Sabab bo'yicha tanga»,
// «Do'st olib keldi», tarixdagi «Bekor qilish»).
// Saqlangani: props, API chaqiruvlari (POST /api/gamification/transactions, .../cancel-preview,
// .../cancel, GET .../referral-leads, POST /api/gamification/referral), tekshiruvlar va xabarlar.
// Yangisi: V2Dialog qobig'i (Enter — saqlash, telefonda pastdan), maydon ostida xato, o'zgarish
// kiritilgan oyna yopilsa so'raydi.

/** Drawer (110) ustida turishi uchun — eski oynalar ham 130 da edi. */
const Z = 130;

/** Xavfli amal tugmasi (Ayirish / Yozuvni bekor qilish). */
const dangerBtn =
  "inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-v2-md bg-v2-danger px-4 text-v2-body font-semibold text-v2-on-danger transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:shadow-v2-focus disabled:opacity-60";
const primaryCls = `${primaryBtn} justify-center disabled:opacity-60`;

/** Rangli izoh qutisi: warning — to'xtatadi/ogohlantiradi, info — oqibatni aytadi. */
function Note({ tone, children }: { tone: "warning" | "info" | "danger"; children: ReactNode }) {
  const cls = tone === "warning" ? "bg-v2-warning-bg" : tone === "danger" ? "bg-v2-danger-bg" : "bg-v2-info-bg";
  const Icon = tone === "info" ? Info : AlertTriangle;
  const ic = tone === "warning" ? "text-v2-warning" : tone === "danger" ? "text-v2-danger" : "text-v2-info";
  return (
    <div className={`flex gap-2 rounded-v2-md px-3 py-2.5 text-v2-small text-v2-text ${cls}`}>
      <Icon className={`mt-0.5 size-4 shrink-0 ${ic}`} strokeWidth={1.75} aria-hidden />
      <div className="min-w-0 leading-relaxed">{children}</div>
    </div>
  );
}

const coinDot = <span className="inline-block size-2.5 rounded-full bg-v2-warning align-baseline" aria-hidden />;

// ── Sabab bo'yicha tanga ───────────────────────────────────────────────

const amtLabel = (r: ReasonOption) => {
  const s = r.direction > 0 ? "+" : "−";
  return r.amountMin === r.amountMax ? `${s}${r.amountMin}` : `${s}${r.amountMin}…${s}${r.amountMax}`;
};

export function ReasonDialogV2({
  target,
  reasons,
  dailyLimit,
  objectionDays,
  onClose,
  onDone,
}: {
  target: ReasonTarget;
  reasons: ReasonOption[];
  dailyLimit: number;
  objectionDays: number;
  onClose: () => void;
  onDone: (res: ReasonDone) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const fromProfile = !!target.groups;
  // Profildan — ro'yxat to'liq; darsda yo'qlik tanlangan guruhga qarab tekshiriladi.
  const list = useMemo(() => (!fromProfile && target.absent ? reasons.filter((r) => r.direction > 0) : reasons), [reasons, target.absent, fromProfile]);
  const firstId = String(list[0]?.id ?? "");
  const firstGroup = String(target.groups?.[0]?.id ?? "");
  const [groupSel, setGroupSel] = useState(firstGroup);
  const [reasonId, setReasonId] = useState(firstId);
  const r = list.find((x) => String(x.id) === reasonId) ?? list[0];
  const [amount, setAmount] = useState(String(r?.amountMin ?? ""));
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ amount?: string; note?: string; group?: string; server?: string }>({});
  const [busy, setBusy] = useState(false);

  if (!r) return null;
  const hi = r.direction < 0 ? Math.min(r.amountMax, dailyLimit - target.deducted) : r.amountMax;
  const used = target.reasonUse[r.id] ?? 0;
  const blocked =
    r.perDayLimit > 0 && used >= r.perDayLimit
      ? t("Bugun bu sabab bo'yicha limit tugagan ({used}/{limit})", { used, limit: r.perDayLimit })
      : r.direction < 0 && hi < r.amountMin
        ? t("Bugungi ayirish limiti tugagan ({used}/{limit})", { used: target.deducted, limit: dailyLimit })
        : "";
  const info: string[] = [];
  if (r.perDayLimit > 0) info.push(t("Bu sabab bo'yicha bugun: {used} / {limit} marta", { used, limit: r.perDayLimit }));
  if (r.direction < 0) {
    info.push(
      t(
        "Kunlik ayirish: {used} / {limit} ishlatilgan. Balans 0 dan pastga tushmaydi, daraja pasaymaydi; e'tiroz bo'lsa admin {days} kun ichida bekor qiladi",
        { used: target.deducted, limit: dailyLimit, days: objectionDays },
      ),
    );
  }
  const fixed = r.amountMin === r.amountMax;
  const maxAmt = Math.max(r.amountMin, hi);
  const dirty = reasonId !== firstId || groupSel !== firstGroup || !!note.trim() || (!fixed && amount !== String(r.amountMin));

  async function submit() {
    if (blocked || busy) return;
    const errs: typeof errors = {};
    const v = r.amountMin === r.amountMax ? r.amountMin : intIn(amount, r.amountMin, Math.max(r.amountMin, hi));
    if (v === null) errs.amount = t("Miqdor {min}–{max} oralig'ida butun son bo'lsin", { min: r.amountMin, max: Math.max(r.amountMin, hi) });
    if (r.noteRequired && !note.trim()) errs.note = t("Izoh yozish majburiy");
    const chosen = fromProfile ? (target.groups!.find((g) => String(g.id) === groupSel) ?? null) : null;
    if (fromProfile && r.direction < 0 && chosen?.absentToday) {
      errs.group = t("{name} bugun «{group}» darsida yo'q — bu guruh bo'yicha tanga ayirilmaydi", { name: target.name, group: chosen.label });
    }
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const groupId = fromProfile ? (chosen?.id ?? null) : target.groupId;
    const res = await gamApi<Omit<ReasonDone, "reasonName" | "direction"> & { reasonName: string; direction: 1 | -1 }>("/api/gamification/transactions", {
      method: "POST",
      body: { pupilId: target.pupilId, groupId, reasonId: r.id, amount: v, note: note.trim(), from: fromProfile ? "profile" : "lesson" },
    });
    setBusy(false);
    if (!res.ok) {
      setErrors({ server: t(res.error) });
      return;
    }
    onDone(res);
    modal.close();
  }

  return (
    <V2Dialog
      title={t("Sabab bo'yicha tanga")}
      subtitle={
        <>
          {target.name} · {fromProfile ? t("o'quvchi profili") : `${target.groupLabel} · ${t("bugungi dars")}`} · {t("balans")}:{" "}
          <b className="font-semibold tabular-nums text-v2-text">
            {coinDot} {target.balance}
          </b>
        </>
      }
      onClose={onClose}
      controller={modal}
      saving={busy}
      dirty={dirty}
      zIndex={Z}
      width={560}
      onSubmit={() => void submit()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Bekor qilish")}
          </button>
          <button
            type="button"
            onClick={() => void submit()}
            disabled={busy || !!blocked}
            className={`${r.direction < 0 ? dangerBtn : primaryCls} max-sm:flex-1`}
          >
            {busy ? t("Saqlanmoqda…") : r.direction < 0 ? t("Ayirish") : t("Berish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        {target.absent && <Note tone="warning">{t("{name} bugun darsda yo'q — faqat tanga beriladigan sabablar ko'rsatildi.", { name: target.name })}</Note>}

        <Field label={t("Sabab")}>
          <V2Select
            label={t("Sabab")}
            value={String(r.id)}
            clearable={false}
            searchable={false}
            options={list.map((x) => ({ value: String(x.id), label: `${amtLabel(x)} · ${x.name}` }))}
            onChange={(v) => {
              const nx = list.find((x) => String(x.id) === v);
              setReasonId(v);
              setAmount(String(nx?.amountMin ?? ""));
              setErrors({});
            }}
          />
        </Field>

        {fromProfile && (
          <Field label={t("Qaysi guruh reytingiga yoziladi")} error={errors.group}>
            <V2Select
              label={t("Qaysi guruh reytingiga yoziladi")}
              value={groupSel}
              clearable={false}
              options={[
                ...target.groups!.map((g) => ({ value: String(g.id), label: g.label })),
                { value: "", label: t("Guruhsiz — reytingga kirmaydi") },
              ]}
              onChange={(v) => {
                setGroupSel(v);
                setErrors((x) => ({ ...x, group: undefined, server: undefined }));
              }}
            />
          </Field>
        )}

        {fixed ? (
          <Field label={t("Miqdor")}>
            <div className={`text-[20px] font-semibold tabular-nums ${r.direction > 0 ? "text-v2-success" : "text-v2-danger"}`}>
              {r.direction > 0 ? "+" : "−"}
              {r.amountMin} {t("tanga")}
            </div>
          </Field>
        ) : (
          <Field label={t("Miqdor ({min}–{max} oralig'ida)", { min: r.amountMin, max: maxAmt })} htmlFor="wdAmt" error={errors.amount}>
            <TextInput
              id="wdAmt"
              inputMode="numeric"
              autoComplete="off"
              value={amount}
              state={errors.amount ? "error" : "default"}
              aria-invalid={!!errors.amount}
              onChange={(e) => {
                setAmount(e.target.value.replace(/\D/g, ""));
                setErrors((x) => ({ ...x, amount: undefined, server: undefined }));
              }}
            />
          </Field>
        )}

        <Field
          label={r.noteRequired ? t("Izoh (majburiy — admin va ota-ona ko'radi)") : t("Izoh (ixtiyoriy)")}
          htmlFor="wdNote"
          error={errors.note}
        >
          <textarea
            id="wdNote"
            rows={2}
            value={note}
            maxLength={500}
            aria-invalid={!!errors.note}
            placeholder={r.direction > 0 ? t("Masalan: tuman olimpiadasi, 2-o'rin") : t("Masalan: darsda ikki marta xalaqit berdi")}
            onChange={(e) => {
              setNote(e.target.value);
              setErrors((x) => ({ ...x, note: undefined, server: undefined }));
            }}
            className={fieldCls(errors.note ? "error" : "default", "h-auto! py-2 leading-5")}
          />
        </Field>

        {blocked ? <Note tone="warning">{blocked}.</Note> : info.length ? <Note tone="info">{info.join(". ")}.</Note> : null}
        {errors.server && <FieldError>{errors.server}</FieldError>}
      </div>
    </V2Dialog>
  );
}

// ── Yozuvni bekor qilish (storno) ──────────────────────────────────────

interface Preview {
  pupilName: string;
  tx: { id: number; date: string; label: string; amount: number; applied: number };
  allowed: boolean;
  spent: boolean;
  message: string | null;
  balanceBefore?: number;
  balanceAfter?: number;
  notRecovered?: number;
  levelBefore?: string;
  levelAfter?: string;
}

export function CancelDialogV2({ txId, onClose, onDone }: { txId: number; onClose: () => void; onDone: (balance: number) => void }) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const [pv, setPv] = useState<Preview | null>(null);
  const [loadErr, setLoadErr] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    gamApi<Preview>(`/api/gamification/transactions/${txId}/cancel-preview`).then((res) => {
      if (!alive) return;
      if (res.ok) setPv(res);
      else setLoadErr(res.error);
    });
    return () => {
      alive = false;
    };
  }, [txId]);

  async function submit() {
    if (!pv?.allowed || busy) return;
    if (!note.trim()) {
      setErr(t("Izoh yozish majburiy"));
      return;
    }
    setBusy(true);
    const res = await gamApi<{ balance: number }>(`/api/gamification/transactions/${txId}/cancel`, { method: "POST", body: { note: note.trim() } });
    setBusy(false);
    if (!res.ok) {
      setErr(t(res.error));
      return;
    }
    onDone(res.balance);
    modal.close();
  }

  const blocked = !!pv && !pv.allowed;
  const levelDown = !!pv && pv.levelBefore !== undefined && pv.levelBefore !== pv.levelAfter;

  return (
    <V2Dialog
      title={t("Yozuvni bekor qilish")}
      subtitle={
        pv ? (
          <>
            {pv.pupilName} · {t(pv.tx.label)} · {fmtDate(pv.tx.date)} · <b className="font-semibold text-v2-text">{signed(pv.tx.amount)}</b>
          </>
        ) : undefined
      }
      onClose={onClose}
      controller={modal}
      saving={busy}
      dirty={!!note.trim()}
      zIndex={Z}
      onSubmit={() => void submit()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Yopish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={busy || !pv?.allowed} className={`${dangerBtn} max-sm:flex-1`}>
            {busy ? t("Saqlanmoqda…") : t("Yozuvni bekor qilish")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        {!pv && !loadErr && (
          <div className="flex items-center gap-2 py-6 text-v2-small text-v2-text-3">
            <Loader2 className="size-4 animate-spin" aria-hidden />
          </div>
        )}
        {loadErr && <Note tone="danger">{t(loadErr)}</Note>}
        {pv && (
          <>
            {pv.spent && !pv.allowed ? (
              <Note tone="warning">
                {t("O'quvchi bu tangalarni sarflagan (balans {balance}, bekor qilinadigan {applied}) — bekor qilish uchun direktorga murojaat qiling.", {
                  balance: pv.balanceBefore ?? 0,
                  applied: pv.tx.applied,
                })}
              </Note>
            ) : blocked ? (
              <Note tone="warning">{t(pv.message ?? "")}</Note>
            ) : (
              <Note tone={pv.notRecovered || levelDown ? "warning" : "info"}>
                {t("Balans")}:{" "}
                <b className="font-semibold tabular-nums">
                  {pv.balanceBefore} → {pv.balanceAfter}
                </b>
                .{" "}
                {!!pv.notRecovered &&
                  t(
                    "O'quvchi bu tangalarning bir qismini sarflab bo'lgan — balans 0 dan pastga tushmaydi, {n} tanga kechiriladi. Diqqat: sovg'a keyin qaytarilsa, narxi to'liq qaytadi. Avval sovg'ani qaytarsangiz, kechirish kerak bo'lmaydi.",
                    { n: pv.notRecovered },
                  )}
                {levelDown && <> {t("Daraja: «{from}» → «{to}».", { from: t(pv.levelBefore ?? ""), to: t(pv.levelAfter ?? "") })}</>}
              </Note>
            )}
            <Field label={t("Bekor qilish izohi (majburiy)")} htmlFor="wdCNote" error={err || undefined} hint={t("Yozuv o'chmaydi — tarixda chizilgan holda «bekor qilindi» belgisi bilan qoladi.")}>
              <textarea
                id="wdCNote"
                rows={3}
                value={note}
                maxLength={500}
                disabled={blocked}
                aria-invalid={!!err}
                placeholder={t("Masalan: ota-ona e'tirozi, ustoz xato bosgan")}
                onChange={(e) => {
                  setNote(e.target.value);
                  setErr("");
                }}
                className={fieldCls(err ? "error" : "default", "h-auto! py-2 leading-5")}
              />
            </Field>
          </>
        )}
      </div>
    </V2Dialog>
  );
}

// ── Do'st olib keldi (referal) ─────────────────────────────────────────

type LeadState = "ok" | "given" | "no_payment" | "not_in_group";
interface Lead {
  id: number;
  name: string;
  course: string;
  holat: string;
  state: LeadState;
}

const PILL = "inline-flex shrink-0 items-center rounded-v2-full px-2.5 py-0.5 text-v2-caption font-semibold";

export function ReferralDialogV2({
  pupilId,
  pupilName,
  bonus,
  onClose,
  onDone,
}: {
  pupilId: number;
  pupilName: string;
  bonus: number;
  onClose: () => void;
  onDone: (res: ReferralDone) => void;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose);
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  // Bitta mosi o'zi tanlanadi — shuni «o'zgarish» deb hisoblamaymiz.
  const [autoPick, setAutoPick] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    gamApi<{ leads: Lead[] }>(`/api/gamification/students/${pupilId}/referral-leads`).then((res) => {
      if (!alive) return;
      if (!res.ok) {
        setErr(t(res.error));
        setLeads([]);
        return;
      }
      setLeads(res.leads);
      const ok = res.leads.filter((l) => l.state === "ok");
      if (ok.length === 1) {
        setPick(ok[0].id);
        setAutoPick(ok[0].id);
      }
    });
    return () => {
      alive = false;
    };
  }, [pupilId, t]);

  async function submit() {
    if (pick === null || busy) return;
    setBusy(true);
    const res = await gamApi<{ txId: number; amount: number; levelUp: { name: string } | null; badges: { name: string }[] }>("/api/gamification/referral", {
      method: "POST",
      body: { pupilId, leadId: pick },
    });
    setBusy(false);
    if (!res.ok) {
      setErr(t(res.error));
      return;
    }
    onDone({ txId: res.txId, amount: res.amount, leadName: leads?.find((l) => l.id === pick)?.name ?? "", levelUp: res.levelUp, badges: res.badges ?? [] });
    modal.close();
  }

  const chip = (l: Lead) =>
    l.state === "given" ? (
      <span className={`${PILL} bg-v2-success-bg text-v2-success`}>{t("bonus berilgan")}</span>
    ) : l.state === "no_payment" ? (
      <span className={`${PILL} bg-v2-warning-bg text-v2-warning`}>{t("to'lov yo'q")}</span>
    ) : l.state === "not_in_group" ? (
      <span className={`${PILL} bg-v2-surface-2 text-v2-text-2`}>{t("hali guruhda emas")}</span>
    ) : (
      <span className={`${PILL} bg-v2-info-bg text-v2-info`}>{t("bonus berish mumkin")}</span>
    );

  return (
    <V2Dialog
      title={t("Do'st olib keldi")}
      subtitle={t(
        "{name} tavsiya qilgan lidlar — Lidlar bo'limidagi «Referal bergan o'quvchi» maydoni bo'yicha. +{bonus} tanga faqat do'st to'lov qilib guruhga qo'shilgandan keyin, har bir lid uchun bir marta beriladi.",
        { name: pupilName, bonus },
      )}
      onClose={onClose}
      controller={modal}
      saving={busy}
      dirty={pick !== null && pick !== autoPick}
      zIndex={Z}
      onSubmit={() => void submit()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} max-sm:hidden`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={busy || pick === null} className={`${primaryCls} max-sm:flex-1`}>
            {busy ? t("Saqlanmoqda…") : t("+{n} yozish", { n: bonus })}
          </button>
        </>
      )}
    >
      <div className="space-y-3">
        {leads === null ? (
          <div className="flex items-center gap-2 py-6 text-v2-small text-v2-text-3">
            <Loader2 className="size-4 animate-spin" aria-hidden />
          </div>
        ) : leads.length === 0 ? (
          <Note tone="warning">{t("Bu o'quvchi tavsiya qilgan lid yo'q. Lid qo'shilayotganda «Referal bergan o'quvchi» maydonida shu o'quvchi tanlanishi kerak.")}</Note>
        ) : (
          <div role="radiogroup" aria-label={t("Lidlar")} className="space-y-2">
            {leads.map((l) => {
              const ok = l.state === "ok";
              const on = pick === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  disabled={!ok}
                  onClick={() => {
                    setPick(l.id);
                    setErr("");
                  }}
                  className={`flex w-full items-center gap-3 rounded-v2-md border px-4 py-3 text-left transition-colors focus-visible:shadow-v2-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                    on ? "border-v2-brand bg-v2-brand-bg" : "border-v2-border bg-v2-surface enabled:hover:bg-v2-hover"
                  }`}
                >
                  <span className={`grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-v2-brand" : "border-v2-border-strong"}`} aria-hidden>
                    {on && <span className="size-2.5 rounded-full bg-v2-brand" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <b className="block truncate font-semibold text-v2-text">{l.name}</b>
                    <span className="block truncate text-v2-small text-v2-text-2">
                      {l.course ? `${l.course} · ` : ""}
                      {t(l.holat)}
                    </span>
                  </span>
                  {chip(l)}
                </button>
              );
            })}
          </div>
        )}
        {err && <FieldError>{err}</FieldError>}
      </div>
    </V2Dialog>
  );
}
