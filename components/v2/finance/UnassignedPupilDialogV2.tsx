"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2, X } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import StudentSearchField from "@/components/v2/form/StudentSearchField";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { FieldLabel } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { invalidateBalances, invalidateTransactions } from "@/lib/cacheKeys";
import type { UnassignedEntry } from "@/lib/pupilEntries";
import type { StudentRow } from "@/lib/studentsData";

// YANGI VERSIYA — «O'quvchisi aniqlanmagan to'lovlar» oynasi (12.12.2026, 83-qism). Eski
// components/finance/UnassignedPupilModal.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy:
// Sozlamalar → Integratsiyalar → «Biriktirish».
// MANTIQ AYNAN eskisidek: ro'yxat GET /api/transaction-entries/unassigned; biriktirish
// PATCH /api/transaction-entries/:id/pupil { pupilId } → balans va jurnal keshlari bekor; biriktirilgan qator
// ro'yxatdan chiqadi, indeks joyida qoladi (keyingisi suriladi). Bittalab ko'rsatiladi; nomzodning ustozi
// to'lovdagi ustozga mos bo'lsa — «ustozi mos». Ro'yxatda yo'q bo'lsa — hamma o'quvchidan qidirish.
// Yangi: tanlangan o'quvchi kartochkada ko'rinadi (× bilan bekor qilinadi), keyin «Shu o'quvchiga biriktirish».

function fmtNum(n: number): string {
  const sign = n < 0 ? "−" : "";
  return sign + Math.abs(Math.round(n)).toLocaleString("ru-RU").replace(/,/g, " ");
}

function fmtDate(date: string, time: string): string {
  const [y, m, d] = (date || "").split("-");
  return y ? `${d}.${m}.${y}${time ? " | " + time : ""}` : date;
}

export default function UnassignedPupilDialogV2({
  onClose,
  onChanged,
}: {
  onClose: () => void;
  /** Biriktirish muvaffaqiyatli bo'lgach — qolgan qatorlar soni bilan. */
  onChanged?: (remaining: number) => void;
}) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const [entries, setEntries] = useState<UnassignedEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [other, setOther] = useState<StudentRow | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/transaction-entries/unassigned")
      .then((r) => r.json())
      .then((d) => {
        if (alive && d?.ok) setEntries(d.entries as UnassignedEntry[]);
      })
      .catch(() => {})
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const current = entries[index];

  async function assign(pupilId: number): Promise<void> {
    if (!current || saving) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/transaction-entries/${current.id}/pupil`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pupilId }),
      });
      const data = await res.json();
      if (!data?.ok) {
        showError(t(data?.error ?? "Biriktirib bo'lmadi"));
        return;
      }
      // Yozuvning egasi o'zgardi — balans va jurnal keshlari eskirdi.
      invalidateBalances();
      invalidateTransactions();
      const left = entries.filter((e) => e.id !== current.id);
      setEntries(left);
      // Indeks joyida — o'rniga keyingisi suriladi; oxirgisi bo'lsa bir qadam orqaga.
      setIndex((i) => Math.min(i, Math.max(0, left.length - 1)));
      setOther(null);
      showSuccess(t("Biriktirildi: {name}", { name: data.pupilName }));
      onChanged?.(left.length);
    } catch {
      showError(t("Tarmoq xatosi — biriktirib bo'lmadi"));
    } finally {
      setSaving(false);
    }
  }

  function go(delta: number) {
    setOther(null);
    setIndex((i) => Math.min(Math.max(0, entries.length - 1), Math.max(0, i + delta)));
  }

  return (
    <V2Dialog
      title={t("O'quvchisi aniqlanmagan to'lovlar")}
      subtitle={entries.length > 0 ? t("{i} / {n} — ism takrorlangani uchun mashina ajrata olmadi", { i: index + 1, n: entries.length }) : undefined}
      width={600}
      onClose={onClose}
      saving={saving}
      footerStart={
        entries.length > 1 ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => go(-1)} disabled={saving || index === 0} className={`${secondaryBtn} justify-center disabled:opacity-50`}>
              <ChevronLeft className="size-4" strokeWidth={2} aria-hidden />
              {t("Oldingisi")}
            </button>
            <button type="button" onClick={() => go(1)} disabled={saving || index >= entries.length - 1} className={`${secondaryBtn} justify-center disabled:opacity-50`}>
              {t("Keyingisi")}
              <ChevronRight className="size-4" strokeWidth={2} aria-hidden />
            </button>
          </div>
        ) : undefined
      }
      footer={(api) => (
        <button type="button" onClick={api.requestClose} disabled={saving} className={`${secondaryBtn} justify-center`}>
          {t("Yopish")}
        </button>
      )}
    >
      {loading ? (
        <div className="space-y-2" aria-busy="true">
          <div className="h-20 animate-pulse rounded-v2-md bg-v2-skeleton" />
          <div className="h-16 animate-pulse rounded-v2-md bg-v2-skeleton" />
          <div className="h-16 animate-pulse rounded-v2-md bg-v2-skeleton" />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <CheckCircle2 className="size-8 text-v2-success" strokeWidth={1.75} aria-hidden />
          <p className="text-v2-body font-semibold text-v2-success">{t("Hammasi biriktirilgan")}</p>
          <p className="text-v2-small text-v2-text-2">{t("Egasi aniqlanmagan to'lov qolmadi.")}</p>
        </div>
      ) : current ? (
        <div className="space-y-4">
          {/* To'lovning o'zi — qaror shu ma'lumotdan chiqadi. */}
          <div className="space-y-1.5 rounded-v2-md border border-v2-border bg-v2-surface-2 px-3 py-2.5">
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold text-v2-text">{current.studentName}</span>
              <span className={`font-semibold tabular-nums ${current.amount >= 0 ? "text-v2-success" : "text-v2-danger"}`}>
                {fmtNum(current.amount)} {t("so'm")}
              </span>
            </div>
            <div className="space-y-0.5 text-v2-small text-v2-text-2">
              <div>
                {fmtDate(current.date, current.time)} · {t(current.txName)} · {t(current.paymentType)}
              </div>
              <div>
                {t("Ustoz:")} <strong className="font-semibold text-v2-text">{current.teacherName || "—"}</strong>
                {current.moderator && (
                  <>
                    {" "}
                    · {t("Qabul qilgan:")} {current.moderator}
                  </>
                )}
              </div>
              {current.note && (
                <div>
                  {t("Izoh:")} {current.note}
                </div>
              )}
            </div>
          </div>

          {current.samePerson && (
            <p className="rounded-v2-md bg-v2-warning-bg px-3 py-2 text-v2-small text-v2-text">
              {t("Nomzodlarning telefoni bir xil — bu bitta o'quvchi ikki marta kiritilganga o'xshaydi. Qaysinisini tanlasangiz ham pul haqiqiy odamga tushadi; kartalarni keyinroq birlashtirish kerak.")}
            </p>
          )}

          {current.candidates.length === 0 ? (
            <p className="text-v2-small text-v2-text-2">{t("Bu ismda o'quvchi topilmadi — pastdan qidirib tanlang.")}</p>
          ) : (
            <div className="space-y-2">
              <p className="text-v2-caption font-semibold uppercase tracking-wide text-v2-text-3">{t("Kim to'lagan?")}</p>
              {current.candidates.map((c) => {
                // Ustozi to'lovdagi ustoz bilan bir xil — kuchli belgi.
                const teacherMatch = !!current.teacherName && c.groups.some((g) => g.toLowerCase().includes(current.teacherName.trim().toLowerCase()));
                return (
                  <button
                    key={c.id}
                    type="button"
                    data-enter-ignore=""
                    disabled={saving}
                    onClick={() => void assign(c.id)}
                    className={`block w-full rounded-v2-md border px-3 py-2.5 text-left transition-colors focus-visible:shadow-v2-focus focus-visible:outline-none disabled:opacity-60 ${
                      teacherMatch ? "border-v2-success/50 bg-v2-success-bg hover:brightness-[0.98]" : "border-v2-border hover:bg-v2-hover"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-medium text-v2-text">
                        {c.name}
                        <span className="ml-1.5 text-v2-caption font-normal text-v2-text-3">#{c.id}</span>
                      </span>
                      {teacherMatch && <span className="shrink-0 text-v2-caption font-semibold text-v2-success">{t("ustozi mos")}</span>}
                    </div>
                    <div className="mt-0.5 space-y-0.5 text-v2-small text-v2-text-2">
                      <div>
                        {c.phone ? `+998 ${c.phone}` : t("telefon yo'q")}
                        {" · "}
                        {t(c.status)}
                        {c.branchId != null && (
                          <>
                            {" "}
                            · {t("filial")} {c.branchId}
                          </>
                        )}
                      </div>
                      <div>{c.groups.length > 0 ? c.groups.join(" · ") : t("guruhga biriktirilmagan")}</div>
                      <div>{c.paidCount > 0 ? t("{n} ta to'lovi bor · {sum} so'm", { n: c.paidCount, sum: fmtNum(c.paidTotal) }) : t("biriktirilgan to'lovi yo'q")}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Erkin tanlov — nomzodlar orasida bo'lmasa. */}
          <div className="space-y-2 border-t border-v2-border pt-3">
            <FieldLabel>{t("Ro'yxatda yo'qmi? Hamma o'quvchidan qidiring")}</FieldLabel>
            {other ? (
              <div className="flex items-center gap-3 rounded-v2-md border border-v2-brand/40 bg-v2-brand-bg px-3 py-2">
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-v2-text">
                    {other.name} <span className="text-v2-caption font-normal text-v2-text-3">#{other.id}</span>
                  </div>
                  {other.phone && <div className="text-v2-small text-v2-text-2">+998 {other.phone}</div>}
                </div>
                <button type="button" onClick={() => setOther(null)} disabled={saving} aria-label={t("Bekor qilish")} className="inline-flex size-8 items-center justify-center rounded-v2-md text-v2-text-2 hover:bg-v2-hover focus-visible:shadow-v2-focus focus-visible:outline-none">
                  <X className="size-4" strokeWidth={2} aria-hidden />
                </button>
              </div>
            ) : (
              <StudentSearchField key={current.id} onPick={setOther} placeholder={t("Ism yoki telefon bo'yicha qidiring…")} />
            )}
            {other && (
              <button type="button" disabled={saving} onClick={() => void assign(other.id)} className={`${primaryBtn} w-full justify-center`}>
                {saving && <Loader2 className="size-4 animate-spin" aria-hidden />}
                {t("Shu o'quvchiga biriktirish")}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </V2Dialog>
  );
}
