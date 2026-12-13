"use client";

import { Printer } from "lucide-react";
import type { SalaryRun, SalaryRunItem } from "@/lib/salary";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — oylik CHEKI oynasi (12.12.2026, 80-qism). Eski components/finance/SalaryReceiptModal.tsx o'rniga (u o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy: components/v2/finance/SalaryRunsV2.tsx (oylik chiqarishlar tarixi).
// Saqlangan: hamma hisob-kitob, raqam formati va matnlar eski oynadagidek (chekda hech narsa qayta hisoblanmaydi);
// chop etish ham o'zgarmagan — `window.print()` va app/globals.css dagi `#salary-receipt-print` qoidasi.
// Yangi: faqat ekrandagi oyna — V2Dialog qobig'i, v2 tokenlari, pastki qatorda «Yopish» + «Chop etish».

function fmtNum(n: number): string {
  return Math.round(n).toLocaleString("ru-RU");
}
function fmtSum(n: number): string {
  return fmtNum(n) + " so'm";
}
function monthKeyLabel(key: string | undefined, months: string[]): string {
  if (!key) return "";
  const [y, m] = key.split("-").map(Number);
  return `${y} ${months[(m - 1) % 12] ?? ""}`;
}

/** Chekdagi bitta qator. */
function Row({
  label,
  value,
  tone = "plain",
  strong = false,
  hint,
}: {
  label: string;
  value: string;
  tone?: "plain" | "plus" | "minus" | "total";
  strong?: boolean;
  hint?: string;
}) {
  const cls =
    tone === "plus" ? "text-v2-success"
    : tone === "minus" ? "text-v2-danger"
    : "text-v2-text";
  return (
    <div className={`flex items-baseline justify-between gap-3 py-1 ${strong ? "font-semibold" : ""}`}>
      <span className="min-w-0 break-words text-v2-small text-v2-text-2">
        {label}
        {hint && <span className="ml-1 text-v2-caption text-v2-text-3">{hint}</span>}
      </span>
      <span className={`text-v2-small tabular-nums whitespace-nowrap ${cls}`}>{value}</span>
    </div>
  );
}

function Divider() {
  return <div className="my-2 border-t border-dashed border-v2-border-strong" />;
}

export default function SalaryReceiptDialogV2({
  run,
  item,
  onClose,
}: {
  run: SalaryRun;
  item: SalaryRunItem;
  onClose: () => void;
}) {
  const { t, months } = useT();
  const modal = useModalClose(onClose, "center");
  const r = item.receipt;
  const name = item.name || t("Xodim #{employeeId}", { employeeId: item.employeeId });
  const paid = Number(item.paid) || 0;
  const rest = Number(item.amount) || 0;

  // Asos qatorining formulasi — chiqarish paytidagi holat bo'yicha.
  // `collected` — sof tushum (o'quvchilarga qaytarilgani ayrilgan);
  // qaytarim bo'lsa chekda ham ochiq yoziladi. Eski cheklarda `refunded`
  // yo'q — oddiy ko'rinish.
  const refunded = Number(r?.refunded) || 0;
  const collectedFormula = refunded > 0
    ? t("({refunded} − qaytarim {refunded2})", { refunded: fmtNum((r?.collected ?? 0) + refunded), refunded2: fmtNum(refunded) })
    : fmtNum(r?.collected ?? 0);
  // Oklad kunlari: 29.09.2026 dan chekda `okladDays` muzlatiladi (ishga
  // kirgan sana hisobga olingan); eski cheklarda — davr kuni (`day`).
  const okladFormula = r
    ? t("{fixedSalary} × {day}/{daysIn} kun", { fixedSalary: fmtNum(r.fixedSalary ?? 0), day: r.okladDays ?? r.day ?? 0, daysIn: r.daysIn ?? 0 })
    : "";
  const foizFormula = r ? `${collectedFormula} × ${r.percent ?? 0}%` : "";
  const baseFormula =
    !r ? ""
    : r.salaryType === "mixed" ? `${okladFormula} + ${foizFormula}`
    : r.salaryType === "foiz" ? foizFormula
    : okladFormula;
  // Ishga kirgan sana shu oyda bo'lsa — chekda ham ko'rinsin.
  const startLabel = (() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(r?.salaryStart ?? "");
    if (!m || !run.month || `${m[1]}-${m[2]}` < run.month) return "";
    return `${m[3]}.${m[2]}.${m[1]}`;
  })();
  // Ishdan ketgan sana shu (yoki oldingi) oyda bo'lsa — oklad shu kungacha.
  const endLabel = (() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(r?.salaryEnd ?? "");
    if (!m || !run.month || `${m[1]}-${m[2]}` > run.month) return "";
    return `${m[3]}.${m[2]}.${m[1]}`;
  })();
  // Chiqarish kunida sana HALI KELMAGAN bo'lsa — «Ishdan ketadigan sana»
  // (13.10.2026). Chek muzlatilgan hujjat: bugun emas, chiqarish kuni bilan.
  const endFuture = (() => {
    const m = /^(\d{2})\.(\d{2})\.(\d{4})/.exec(run.createdAt ?? "");
    return !!endLabel && !!m && (r?.salaryEnd ?? "") > `${m[3]}-${m[2]}-${m[1]}`;
  })();

  // Soliq chegaraga urganmi (hisoblangan oylikdan oshib ketgan).
  const taxLines = r?.taxLines ?? [];
  const taxRaw = taxLines.reduce((s, l) => s + (Number(l.amount) || 0), 0);
  const taxUsed = Number(r?.tax) || 0;
  const taxCapped = taxRaw > taxUsed;

  return (
    <V2Dialog
      title={t("Oylik cheki")}
      onClose={onClose}
      controller={modal}
      width={480}
      zIndex={120}
      // Enter bu yerda hech narsa qilmaydi (eski oynadagidek) — «Enter saqlash» izohi ham kerak emas.
      footerStart={<span />}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} className={`${secondaryBtn} h-10 justify-center`}>
            {t("Yopish")}
          </button>
          <button type="button" onClick={() => window.print()} className={`${primaryBtn} h-10 justify-center`}>
            <Printer className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Chop etish")}
          </button>
        </>
      )}
    >
      {/* Qog'ozga TUSHADIGAN qism — id chop etish uslubida ishlatiladi. */}
      <div id="salary-receipt-print" className="rounded-v2-lg border border-v2-border bg-v2-surface-2 px-4 py-4">
        <div className="text-center">
          <div className="text-v2-body font-bold tracking-wide text-v2-text">{t("OYLIK CHEKI")}</div>
          <div className="mt-0.5 text-v2-caption text-v2-text-2">
            № {run.id}-{item.employeeId} · {run.createdAt}
          </div>
          {run.month && (
            <div className="text-v2-caption text-v2-text-2">{monthKeyLabel(run.month, months)} uchun</div>
          )}
          {/* «Faqat kartani chiqarish» — naqd qismi keyin beriladi. */}
          {run.kind === "karta" && (
            <div className="text-v2-caption font-semibold text-v2-info">{t("Faqat karta qismi")}</div>
          )}
        </div>

        <Divider />

        <Row label={t("Xodim")} value={name} strong />
        {r?.turi && <Row label={t("Vazifasi")} value={r.turi} />}
        {r && (
          <Row
            label={t("Hisob turi")}
            value={
              r.salaryType === "mixed" ? t("Oklad + {percent}%", { percent: r.percent ?? 0 })
              : r.salaryType === "foiz" ? t("Foiz {percent}%", { percent: r.percent ?? 0 })
              : "Oklad"
            }
          />
        )}
        {startLabel && <Row label={t("Ishga kirgan sana")} value={startLabel} />}
        {endLabel && <Row label={endFuture ? t("Ishdan ketadigan sana") : t("Ishdan ketgan sana")} value={endLabel} />}

        {!r ? (
          // Bu maydon qo'shilishidan OLDINGI chiqarishlarda kesim yo'q —
          // o'ylab topilgan raqam ko'rsatilmaydi, rost aytiladi.
          <>
            <Divider />
            <Row label={t("To'langan")} value={t(fmtSum(paid))} tone="total" strong />
            <p className="mt-3 text-v2-caption text-v2-text-2">
              {t("Bu chiqarish batafsil kesim saqlanishidan oldin o'tkazilgan — tarkibiy qatorlar (asos, bonus, soliq) qayd etilmagan.")}
            </p>
          </>
        ) : (
          <>
            <Divider />

            <Row label={t("Asos")} value={t(fmtSum(r.base ?? 0))} hint={baseFormula ? `(${baseFormula})` : undefined} />
            {/* Ustoz almashuvi — tushum kunlarga qarab bo'lingani (chiqarish paytidagi holat). */}
            {(r.handovers ?? []).map((h, i) => (
              <p key={i} className="text-v2-caption text-v2-text-2">
                {h.dir === "out"
                  ? t(h.unit === "lessons"
                      ? "{date} gacha ({days}/{daysIn} dars) · {amount} tushum → {other}"
                      : "{date} gacha ({days}/{daysIn} kun) · {amount} tushum → {other}", {
                      date: h.lastDay.split("-").reverse().join("."),
                      days: h.days,
                      daysIn: h.daysIn,
                      amount: fmtNum(h.amount),
                      other: h.other || t("hech kimga"),
                    })
                  : t(h.unit === "lessons"
                      ? "+{amount} tushum — {other}dan ({days}/{daysIn} dars)"
                      : "+{amount} tushum — {other}dan ({days}/{daysIn} kun)", {
                      amount: fmtNum(h.amount),
                      other: h.other,
                      days: h.days,
                      daysIn: h.daysIn,
                    })}
              </p>
            ))}
            {(r.bonus ?? 0) > 0 && <Row label={t("Bonus")} value={`+${t(fmtSum(r.bonus ?? 0))}`} tone="plus" />}
            {(r.jarima ?? 0) > 0 && <Row label={t("Jarima")} value={`−${t(fmtSum(r.jarima ?? 0))}`} tone="minus" />}
            <Row label={t("Hisoblangan")} value={t(fmtSum(r.gross ?? 0))} strong />

            {taxLines.length > 0 && (
              <>
                <Divider />
                {taxLines.map((l, i) => (
                  <Row
                    key={`${l.name}-${i}`}
                    label={l.name}
                    hint={`(${l.detail})`}
                    value={`−${t(fmtSum(l.amount))}`}
                    tone="minus"
                  />
                ))}
                {taxLines.length > 1 && (
                  <Row label={t("Soliq jami")} value={`−${t(fmtSum(taxUsed))}`} tone="minus" strong />
                )}
                {taxCapped && (
                  <p className="mt-1 text-v2-caption text-v2-warning">
                    Soliq hisoblangan oylikdan oshgani uchun {t(fmtSum(taxUsed))} bilan cheklandi.
                  </p>
                )}
              </>
            )}

            <Divider />

            {(r.paidAvans ?? 0) > 0 && <Row label={t("Avans olingan")} value={`−${t(fmtSum(r.paidAvans ?? 0))}`} tone="minus" />}
            {(r.paidOylik ?? 0) > 0 && (
              <Row label={t("Avval to'langan oylik")} value={`−${t(fmtSum(r.paidOylik ?? 0))}`} tone="minus" />
            )}
            {(r.carryOver ?? 0) !== 0 && (
              <Row
                label={(r.carryOver ?? 0) > 0 ? t("O'tgan oydan qolgan") : t("O'tgan oydan qarzdorlik")}
                value={`${(r.carryOver ?? 0) > 0 ? "+" : "−"}${t(fmtSum(Math.abs(r.carryOver ?? 0)))}`}
                tone={(r.carryOver ?? 0) > 0 ? "plus" : "minus"}
                // Qaysi oydan qancha kelgani — eski cheklarda bu maydon yo'q.
                hint={(r.carryMonths ?? [])
                  .map((m) => `${monthKeyLabel(m.month, months)}: ${m.amount > 0 ? "+" : "−"}${t(fmtSum(Math.abs(m.amount)))}`)
                  .join(" · ") || undefined}
              />
            )}

            {/* Ramka ataylab: chop etishda fon tushmaydi (brauzer sukut
                bo'yicha fonni bosmaydi), ya'ni bu qator qog'ozda faqat
                ramka bilan ajralib turadi. */}
            <div className="mt-2 flex items-baseline justify-between gap-3 rounded-v2-md border border-v2-border-strong bg-v2-surface px-3 py-2">
              <span className="text-v2-small font-semibold text-v2-text">{run.kind === "karta" ? t("Kartaga o'tkazildi") : t("Qo'lga tegdi")}</span>
              <span className="text-v2-section font-bold tabular-nums text-v2-text">{t(fmtSum(paid))}</span>
            </div>

            {/* KANAL BO'YICHA BO'LINISH — faqat ikki oyoqli chiqarishda.
                Eski cheklarda bu maydonlar yo'q va ular bitta kanaldan
                chiqqan; u yerda bo'linishni ko'rsatish o'ylab topilgan
                raqam bo'lardi. «Faqat karta»da hammasi kartaga — bo'linish
                ("naqd 0") shovqin bo'lardi. */}
            {(r.paidPlastik ?? 0) > 0 && run.kind !== "karta" && (
              <div className="mt-1.5 space-y-0.5 pl-3">
                <Row label={t("↳ kartaga")} value={t(fmtSum(r.paidPlastik ?? 0))} />
                <Row label={t("↳ naqd")} value={t(fmtSum(r.paidNaqd ?? 0))} />
              </div>
            )}

            {/* Kartaga MO'LJALDAN kam ketgan bo'lsa sababi ochiq
                aytiladi: qoldiq yetmagan (avans olingan yoki hisoblangan
                oylik kam). Bu xato emas, arifmetik natija — va bu farq
                keyingi oyga O'TMAYDI (foydalanuvchi qoidasi, lib/salary.ts).

                MO'LJAL chekda MUZLATILGAN (`plastikTarget`, 16.09.2026
                dan): qoida keyin o'zgarsa ham chek o'sha paytdagi raqam
                bilan solishtiradi. Undan oldingi cheklarda maydon yo'q —
                ularda o'sha davrning qoidasi (10.09–16.09: oylik summaning
                DAVRGA to'g'ri keladigan qismi) qayta hisoblanadi, aks holda
                oy o'rtasidagi eski cheklarda "qoldiq yetmadi" degan yolg'on
                ogohlantirish chiqardi. */}
            {(() => {
              const full = r.plastikSalary ?? 0;
              const day = r.day ?? 0;
              const daysIn = r.daysIn ?? 0;
              const legacyTarget = daysIn > 0 ? Math.round((full * day) / daysIn) : full;
              const kutilgan = r.plastikTarget ?? (legacyTarget - (r.paidPlastikBefore ?? 0));
              if (full <= 0 || (r.paidPlastik ?? 0) >= kutilgan) return null;
              const prorated = r.plastikTarget === undefined && daysIn > 0 && legacyTarget !== full;
              return (
                <p className="mt-1.5 text-v2-caption text-v2-warning">
                  {t("Kartaga {full} mo'ljallangandi", { full: fmtSum(prorated ? legacyTarget : full) })}
                  {prorated && t(" ({full} oylikning {day}/{daysIn} kuni)", { full: fmtSum(full), day, daysIn })}
                  {(r.paidPlastikBefore ?? 0) > 0 && t(", shu oyda avval {paidPlastikBefore} o'tkazilgan", { paidPlastikBefore: fmtSum(r.paidPlastikBefore ?? 0) })}
                  {t(" — lekin qoldiq yetmadi, kartaga {paidPlastik} ketdi.", { paidPlastik: fmtSum(r.paidPlastik ?? 0) })}
                </p>
              );
            })()}

            {rest !== 0 && (
              <Row
                label={rest > 0 ? t("To'lanmagan qoldiq") : t("Xodim qarzdorligi")}
                value={t(fmtSum(Math.abs(rest)))}
                tone="minus"
              />
            )}
          </>
        )}

        <Divider />
        <div className="space-y-0.5 text-v2-caption text-v2-text-2">
          {run.cashboxName && (
            <div>
              Kassa: {run.cashboxName}
              {/* Ikki oyoqli chiqarishda `methodLabel` faqat NAQD turini
                  bildiradi — yolg'on bo'lmasligi uchun bu holatda ikkala
                  kanal ham ro'yxatdan chiqariladi. */}
              {run.legs && run.legs.length > 0
                ? ` · ${run.legs.map((l) => l.label).join(" + ")}`
                : run.methodLabel ? ` · ${run.methodLabel}` : ""}
            </div>
          )}
          <div>Chiqarish № {run.id} · {run.employeeCount} ta xodim</div>
        </div>
      </div>
    </V2Dialog>
  );
}
