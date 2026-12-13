"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { useToast } from "@/components/ui/Toast";
import V2Dialog from "@/components/v2/form/V2Dialog";
import V2SuggestInput from "@/components/v2/form/V2SuggestInput";
import { Field, SectionTitle, TextInput } from "@/components/v2/form/fields";
import V2Select from "@/components/v2/ui/V2Select";
import V2MonthNav from "@/components/v2/ui/V2MonthNav";
import V2Checkbox from "@/components/v2/ui/V2Checkbox";
import { Badge, type BadgeTone } from "@/components/v2/students/lists/listKit";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { UB_MAIN_SUBJECTS } from "@/constants/imtihon";
import { UB_CFG, imMonthLabel, normalizeMonth, ubCalc, ubFmt, ubR1, type UzbmbExam } from "@/lib/imtihon";
import { downloadCsv, intOf, normHeader, readFileRows, type ParseResult } from "@/components/imtihon/importUtils";

// YANGI VERSIYA — «UZBMB» bo'limi (12.12.2026, 77-qism). Eski components/imtihon/UzbmbView.tsx o'rniga (u
// o'zgarmadi — eski dizayn ishlatadi). Ochiladigan joy: Imtihon → UzBMB → «Eski natijalar» (UzbmbV2.tsx oynalari).
// Saqlangan: API (/api/imtihon/uzbmb), import ustunlari va tekshiruvi, ball hisobi (ubCalc), xabarlar.
// Yangi: V2Dialog qobig'i (o'zgarish kiritilgan bo'lsa yopishda so'raydi), v2 maydonlari, tokenli ranglar.

type UbParsed = Omit<UzbmbExam, "id" | "b1" | "b2" | "maj" | "total">;

/** Ball foiziga qarab belgi rangi: ≥80% yashil, ≥60% sariq, qolgani qizil. */
export function ballTone(total: number): BadgeTone {
  const p = total / UB_CFG.MAX;
  return p >= 0.8 ? "success" : p >= 0.6 ? "warning" : "danger";
}

export function BallBadge({ total }: { total: number }) {
  return (
    <Badge tone={ballTone(total)}>
      <span className="font-semibold tabular-nums">{ubFmt(total)}</span>
    </Badge>
  );
}

/** Ball matni rangi (kartochka va natija qutisida). */
export function ballTextCls(total: number): string {
  const tone = ballTone(total);
  return tone === "success" ? "text-v2-success" : tone === "warning" ? "text-v2-warning" : "text-v2-danger";
}

/** CSV shablon — eskisi bilan bir xil ustunlar va namunalar. */
export function useUzbmbTemplate() {
  const { t } = useT();
  const { showSuccess } = useToast();
  return () => {
    downloadCsv(
      [
        ["O'quvchi", "1-blok fani", "1-blok to'g'ri", "2-blok fani", "2-blok to'g'ri", "Ona tili", "Matematika", "Tarix", "Oy"],
        ["Muhammadamin Dehqanov", "Matematika", "26", "Fizika", "24", "8", "9", "7", "2026-08"],
        ["Salohiddin Rahimjanov", "Kimyo", "27", "Biologiya", "25", "9", "7", "8", "2026-08"],
      ],
      "uzbmb_shablon.csv",
    );
    showSuccess(t("📄 Shablon yuklab olindi — Excel'da to'ldirib, shu oynaga yuklang"));
  };
}

const submitCls = `${primaryBtn} disabled:cursor-not-allowed disabled:opacity-60`;

/* ── Natija kiritish ───────────────────────────────────────────────────── */

interface EntryForm {
  student: string;
  month: string;
  b1s: string;
  b1c: string;
  b1cert: boolean;
  b1m: string;
  b2s: string;
  b2c: string;
  b2cert: boolean;
  b2m: string;
  m1: string;
  m2: string;
  m3: string;
}

function emptyEntry(): EntryForm {
  const d = new Date();
  return {
    student: "",
    month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
    b1s: UB_MAIN_SUBJECTS[0],
    b1c: "",
    b1cert: false,
    b1m: "",
    b2s: "Fizika",
    b2c: "",
    b2cert: false,
    b2m: "",
    m1: "",
    m2: "",
    m3: "",
  };
}

export function UzbmbEntryDialog({
  studentNames,
  onClose,
  onSaved,
}: {
  studentNames: string[];
  onClose: () => void;
  /** Server qaytargan to'liq ro'yxat. */
  onSaved: (exams: UzbmbExam[]) => void;
}) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const uid = useId();
  const [init] = useState(emptyEntry);
  const [entry, setEntry] = useState<EntryForm>(init);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(entry) !== JSON.stringify(init);
  const set = <K extends keyof EntryForm>(k: K, v: EntryForm[K]) => setEntry((f) => ({ ...f, [k]: v }));

  const calc = useMemo(() => {
    const g = (v: string) => Math.max(0, Number(v) || 0);
    return ubCalc({
      b1cert: entry.b1cert,
      b1m: g(entry.b1m),
      b2cert: entry.b2cert,
      b2m: g(entry.b2m),
      b1c: Math.min(UB_CFG.b1max, g(entry.b1c)),
      b2c: Math.min(UB_CFG.b2max, g(entry.b2c)),
      m1: Math.min(UB_CFG.mmax, g(entry.m1)),
      m2: Math.min(UB_CFG.mmax, g(entry.m2)),
      m3: Math.min(UB_CFG.mmax, g(entry.m3)),
    });
  }, [entry]);

  const ratio = calc.total / UB_CFG.MAX;
  const ballCls = ratio >= 0.8 ? "text-v2-success" : ratio >= 0.6 ? "text-v2-warning" : calc.total > 0 ? "text-v2-danger" : "text-v2-text-3";
  const barCls = ratio >= 0.8 ? "bg-v2-success" : ratio >= 0.6 ? "bg-v2-warning" : "bg-v2-brand";

  async function save() {
    const student = entry.student.trim();
    if (!student) return showError(t("⚠ O'quvchi ismini kiriting"));
    if (!entry.month) return showError(t("⚠ Oyni tanlang"));
    if (entry.b1s === entry.b2s) return showError(t("⚠ 1-blok va 2-blok fani bir xil bo'lmasin"));
    setSaving(true);
    try {
      const res = await fetch("/api/imtihon/uzbmb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...entry, student }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Saqlanmadi"));
        return;
      }
      const list = data.exams as UzbmbExam[];
      onSaved(list);
      modal.close();
      const saved = list.find((r) => r.student.toLowerCase() === student.toLowerCase() && r.month === normalizeMonth(entry.month));
      showSuccess(`${data.updated ? t("Natija yangilandi") : t("UzBMB natijasi saqlandi")} — ${student}: ${ubFmt(saved?.total ?? calc.total)} ${t("/ 189 ball")}`);
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setSaving(false);
    }
  }

  /** Bir blok: fan tanlovi + to'g'ri javoblar yoki sertifikat balli. */
  function block(n: 1 | 2) {
    const k = n === 1 ? ({ s: "b1s", c: "b1c", cert: "b1cert", m: "b1m" } as const) : ({ s: "b2s", c: "b2c", cert: "b2cert", m: "b2m" } as const);
    const maxBall = n === 1 ? 93 : 63;
    const cert = entry[k.cert];
    return (
      <div className="rounded-v2-md border border-v2-border p-3">
        <SectionTitle>{n === 1 ? t("1-blok (asosiy fan, ×3.1)") : t("2-blok (asosiy fan, ×2.1)")}</SectionTitle>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={<>{n === 1 ? t("1-blok fani (×3.1)") : t("2-blok fani (×2.1)")}<span className="text-v2-danger">*</span></>}>
            <V2Select
              value={entry[k.s]}
              onChange={(v) => set(k.s, v)}
              options={UB_MAIN_SUBJECTS.map((s) => ({ value: s, label: s }))}
              clearable={false}
              label={n === 1 ? t("1-blok fani (×3.1)") : t("2-blok fani (×2.1)")}
            />
          </Field>
          <Field label={cert ? (n === 1 ? t("Sertifikat balli (0–93)") : t("Sertifikat balli (0–63)")) : t("To'g'ri (0–30)")} htmlFor={`${uid}-v${n}`}>
            {cert ? (
              <TextInput
                id={`${uid}-v${n}`}
                value={entry[k.m]}
                onChange={(e) => set(k.m, e.target.value)}
                type="number"
                inputMode="decimal"
                min={0}
                max={maxBall}
                step={0.1}
                placeholder={n === 1 ? t("Ball (0–93)") : t("Ball (0–63)")}
                className="tabular-nums"
              />
            ) : (
              <TextInput
                id={`${uid}-v${n}`}
                value={entry[k.c]}
                onChange={(e) => set(k.c, e.target.value)}
                type="number"
                inputMode="numeric"
                min={0}
                max={30}
                placeholder="0"
                className="tabular-nums"
              />
            )}
            <label className="mt-2 flex cursor-pointer items-center gap-2 text-v2-small font-normal text-v2-text-2">
              <V2Checkbox checked={cert} onChange={(v) => set(k.cert, v)} label={t("🏅 Sertifikat bor — ball qo'lda")} />
              <span>{t("🏅 Sertifikat bor — ball qo'lda")}</span>
            </label>
          </Field>
        </div>
      </div>
    );
  }

  return (
    <V2Dialog
      title={t("UzBMB natijasi")}
      onClose={onClose}
      controller={modal}
      dirty={dirty}
      saving={saving}
      onSubmit={() => void save()}
      width={620}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={saving} className={secondaryBtn}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void save()} disabled={saving} className={submitCls}>
            {saving && <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden />}
            {saving ? t("Saqlanmoqda…") : t("Saqlash")}
          </button>
        </>
      )}
    >
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={<>{t("O'quvchi")}<span className="text-v2-danger">*</span></>} htmlFor={`${uid}-student`}>
            <V2SuggestInput id={`${uid}-student`} value={entry.student} onChange={(v) => set("student", v)} options={studentNames} placeholder={t("Ism yozing...")} />
          </Field>
          <Field label={t("Oy")}>
            <V2MonthNav value={entry.month} onChange={(v) => set("month", v)} />
          </Field>
        </div>

        {block(1)}
        {block(2)}

        <div className="rounded-v2-md border border-v2-border p-3">
          <SectionTitle>{t("Majburiy fanlar (10 tadan, ×1.1)")}</SectionTitle>
          <div className="grid grid-cols-3 gap-3">
            {(
              [
                ["m1", t("Ona tili")],
                ["m2", t("Matematika")],
                ["m3", t("O'zb. tarixi")],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label} htmlFor={`${uid}-${key}`}>
                <TextInput id={`${uid}-${key}`} value={entry[key]} onChange={(e) => set(key, e.target.value)} type="number" inputMode="numeric" min={0} max={10} placeholder="0" className="tabular-nums" />
              </Field>
            ))}
          </div>
        </div>

        <div className="rounded-v2-md border border-v2-border bg-v2-surface-2 p-3.5" aria-live="polite">
          <div className="text-center text-v2-small text-v2-text-2">
            {t("1-blok")}: {ubFmt(calc.b1)} · {t("2-blok")}: {ubFmt(calc.b2)} · {t("Majburiy")}: {ubFmt(calc.maj)}
          </div>
          <div className="mt-1 text-center">
            <span className={`text-v2-number tabular-nums ${ballCls}`}>{ubFmt(calc.total)}</span>
            <span className="text-v2-body font-medium text-v2-text-2"> {t("/ 189 ball")}</span>
          </div>
          <span className="mt-1.5 block h-2 overflow-hidden rounded-v2-full bg-v2-hover" aria-hidden>
            <span className={`block h-full rounded-v2-full ${barCls}`} style={{ width: `${Math.min(100, ratio * 100)}%` }} />
          </span>
        </div>
      </div>
    </V2Dialog>
  );
}

/* ── Import ────────────────────────────────────────────────────────────── */

export function UzbmbImportDialog({
  onClose,
  onApplied,
}: {
  onClose: () => void;
  /** Server qaytargan to'liq ro'yxat. */
  onApplied: (exams: UzbmbExam[]) => void;
}) {
  const { t } = useT();
  const { showSuccess, showError } = useToast();
  const modal = useModalClose(onClose, "center");
  const downloadTemplate = useUzbmbTemplate();
  const [parsed, setParsed] = useState<ParseResult<UbParsed> | null>(null);
  const [applying, setApplying] = useState(false);

  function parseTable(rows: string[][]): ParseResult<UbParsed> {
    if (!rows || rows.length < 2) return { ok: [], errors: [t("Faylda ma'lumot topilmadi")] };
    const head = rows[0].map(normHeader);
    const find = (...keys: string[]) => head.findIndex((h) => keys.some((k) => h.includes(k)));
    const iName = find("oquvchi", "ism", "student");
    const iB1s = find("1blokfani", "1blokfan", "asosiy1");
    const iB1c = find("1bloktogri", "1blokto");
    const iB2s = find("2blokfani", "2blokfan", "asosiy2");
    const iB2c = find("2bloktogri", "2blokto");
    const iM1 = find("onatili");
    const iM2 = head.findIndex((h, i) => h.includes("matematika") && i !== iB1s && i !== iB2s);
    const iM3 = find("tarix");
    const iMonth = find("oy", "month", "sana");

    const errors: string[] = [];
    if (iName < 0) errors.push(t("«O'quvchi» ustuni topilmadi"));
    if (iB1s < 0 || iB1c < 0) errors.push(t("«1-blok fani» va «1-blok to'g'ri» ustunlari kerak"));
    if (iB2s < 0 || iB2c < 0) errors.push(t("«2-blok fani» va «2-blok to'g'ri» ustunlari kerak"));
    if (iM1 < 0 || iM2 < 0 || iM3 < 0) errors.push(t("Majburiy fanlar (Ona tili, Matematika, Tarix) ustunlari kerak"));
    if (errors.length) return { ok: [], errors };

    const ok: UbParsed[] = [];
    for (let i = 1; i < rows.length; i++) {
      const r = rows[i];
      const student = String(r[iName] || "").trim();
      if (!student) continue;
      const gi = (idx: number, mx: number) => Math.min(mx, Math.max(0, intOf(r[idx])));
      const month = normalizeMonth(iMonth >= 0 ? String(r[iMonth] || "") : "");
      const b1cRaw = intOf(r[iB1c]);
      const b2cRaw = intOf(r[iB2c]);
      if (b1cRaw > 30 || b2cRaw > 30) {
        errors.push(t("{i}-qator ({student}): blok javoblari 30 dan oshmasin", { i: i + 1, student }));
        continue;
      }
      const b1s = String(r[iB1s] || "").trim();
      const b2s = String(r[iB2s] || "").trim();
      if (!b1s || !b2s) {
        errors.push(t("{i}-qator ({student}): blok fanlari bo'sh", { i: i + 1, student }));
        continue;
      }
      ok.push({
        student, month, b1s, b2s,
        b1c: gi(iB1c, 30), b2c: gi(iB2c, 30),
        m1: gi(iM1, 10), m2: gi(iM2, 10), m3: gi(iM3, 10),
      });
    }
    return { ok, errors };
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    readFileRows(file)
      .then((rows) => setParsed(parseTable(rows)))
      .catch((err: Error) => setParsed({ ok: [], errors: [err.message] }));
  }

  async function apply() {
    if (!parsed || !parsed.ok.length || applying) return;
    setApplying(true);
    try {
      const res = await fetch("/api/imtihon/uzbmb", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: parsed.ok }),
      });
      const data = await res.json();
      if (!data.ok) {
        showError(t(data.error || "Yuklanmadi"));
        return;
      }
      onApplied(data.exams as UzbmbExam[]);
      modal.close();
      showSuccess(t("📥 Bazaga qo'shildi — {added} ta yangi, {updated} ta yangilangan UzBMB natijasi", { added: data.added, updated: data.updated }));
    } catch {
      showError(t("Serverga ulanib bo'lmadi"));
    } finally {
      setApplying(false);
    }
  }

  const canApply = !!parsed && parsed.ok.length > 0 && !applying;

  return (
    <V2Dialog
      title={t("UzBMB — Excel / CSV dan yuklash")}
      onClose={onClose}
      controller={modal}
      dirty={false}
      saving={applying}
      onSubmit={canApply ? () => void apply() : undefined}
      width={620}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={applying} className={secondaryBtn}>
            {t("Yopish")}
          </button>
          <button type="button" onClick={() => void apply()} disabled={!canApply} className={submitCls}>
            {applying && <Loader2 className="size-4 animate-spin" strokeWidth={2} aria-hidden />}
            {applying ? t("Qo'shilmoqda…") : t("Bazaga qo'shish")}
          </button>
        </>
      )}
    >
      <div className="space-y-3">
        <p className="text-v2-small text-v2-text-2">
          {t("Ustunlar:")}{" "}
          <b className="font-semibold text-v2-text">{t("O'quvchi, 1-blok fani, 1-blok to'g'ri, 2-blok fani, 2-blok to'g'ri, Ona tili, Matematika, Tarix, Oy")}</b>
          . {t("Ballar avtomatik hisoblanadi.")}{" "}
          <button type="button" onClick={downloadTemplate} className="font-medium text-v2-brand-text underline-offset-2 hover:underline focus-visible:outline-none focus-visible:shadow-v2-focus">
            {t("Shablonni yuklab olish")}
          </button>
        </p>

        <label className="block cursor-pointer rounded-v2-lg border-2 border-dashed border-v2-border-strong bg-v2-surface-2 p-6 text-center transition-colors hover:bg-v2-hover focus-within:shadow-v2-focus">
          <input type="file" accept=".csv,.xlsx,.xls" className="sr-only" onChange={handleFile} />
          <FileUp className="mx-auto mb-2 size-7 text-v2-text-3" strokeWidth={1.5} aria-hidden />
          <div className="text-v2-body font-medium text-v2-text">{t("Faylni tanlang")}</div>
          <div className="mt-0.5 text-v2-caption font-normal text-v2-text-3">{t(".xlsx, .xls yoki .csv")}</div>
        </label>

        {parsed && (
          <div className="rounded-v2-md border border-v2-border bg-v2-surface-2 p-3.5 text-v2-small" role="status">
            <div className={`font-semibold ${parsed.ok.length ? "text-v2-success" : "text-v2-danger"}`}>
              {parsed.ok.length ? t("✓ {ok} ta natija o'qildi (ballar avtomatik hisoblandi)", { ok: parsed.ok.length }) : t("⚠ Yaroqli qator topilmadi")}
            </div>
            {parsed.ok.length > 0 && (
              <div className="mt-1 text-v2-text-2">
                {parsed.ok.slice(0, 4).map((r, i) => (
                  <div key={i}>
                    {r.student} — <span className="tabular-nums">{ubFmt(ubCalc(r).total)}</span> / 189
                  </div>
                ))}
                {parsed.ok.length > 4 && <div>{t("… va yana {n} ta", { n: parsed.ok.length - 4 })}</div>}
              </div>
            )}
            {parsed.errors.length > 0 && (
              <div className="mt-2 text-v2-danger">
                {parsed.errors.slice(0, 5).map((e, i) => (
                  <div key={i}>{e}</div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </V2Dialog>
  );
}

/* ── Solishtirish ──────────────────────────────────────────────────────── */

/** Progress chizig'i: yorliq + «ball / eng ko'p», ostida to'ldirilgan chiziq. */
function CmpBar({ label, val, max, fill, bold }: { label: ReactNode; val: number; max: number; fill: string; bold?: boolean }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-v2-small">
        <span className={`min-w-0 ${bold ? "font-semibold text-v2-text" : "text-v2-text-2"}`}>{label}</span>
        <span className={`shrink-0 tabular-nums ${bold ? "font-semibold text-v2-text" : "text-v2-text-2"}`}>
          {ubFmt(val)} / {max}
        </span>
      </div>
      <span className="mt-1.5 block h-2 overflow-hidden rounded-v2-full bg-v2-hover" aria-hidden>
        <span className={`block h-full rounded-v2-full ${fill}`} style={{ width: `${Math.min(100, (val / max) * 100)}%` }} />
      </span>
    </div>
  );
}

function StatBox({ label, value, sub, valueCls }: { label: string; value: ReactNode; sub: string; valueCls: string }) {
  return (
    <div className="min-w-0 rounded-v2-md border border-v2-border bg-v2-surface p-3 text-center">
      <div className="text-v2-caption font-normal text-v2-text-2">{label}</div>
      <div className={`my-0.5 text-v2-section tabular-nums sm:text-v2-number ${valueCls}`}>{value}</div>
      <div className="text-v2-caption font-normal text-v2-text-3">{sub}</div>
    </div>
  );
}

export function UzbmbCompareDialog({ exam: cmp, exams, onClose }: { exam: UzbmbExam; exams: UzbmbExam[]; onClose: () => void }) {
  const { t } = useT();

  const data = useMemo(() => {
    const pool = exams.filter((x) => x.month === cmp.month);
    const poolAvg = pool.length ? ubR1(pool.reduce((s, x) => s + x.total, 0) / pool.length) : 0;
    const rank = pool.slice().sort((a, b) => b.total - a.total).findIndex((x) => x.id === cmp.id) + 1;
    const history = exams.filter((x) => x.student === cmp.student).sort((a, b) => a.month.localeCompare(b.month));
    const trend = history.length > 1 ? ubR1(history[history.length - 1].total - history[history.length - 2].total) : 0;
    return { pool, poolAvg, rank, history, trend };
  }, [cmp, exams]);

  const th = "whitespace-nowrap bg-v2-surface-2 px-3 py-2 text-left text-v2-small font-medium text-v2-text-2";
  const td = "px-3 py-2 text-v2-small";

  return (
    <V2Dialog title={cmp.student} subtitle={`UzBMB · ${cmp.b1s} + ${cmp.b2s} · ${imMonthLabel(cmp.month)}`} onClose={onClose} width={680}>
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <StatBox label={t("Jami ball")} value={ubFmt(cmp.total)} sub={t("189 balldan")} valueCls={ballTextCls(cmp.total)} />
          <StatBox
            label={t("Markaz bo'yicha o'rin")}
            value={t("{n}-o'rin", { n: data.rank })}
            sub={t("{n} o'quvchi ichida", { n: data.pool.length })}
            valueCls="text-v2-brand-text"
          />
          <StatBox
            label={t("O'sish (oldingi oyga)")}
            value={`${data.trend > 0 ? "+" : ""}${ubFmt(data.trend)}`}
            sub={t("{n} ta imtihon", { n: data.history.length })}
            valueCls={data.trend > 0 ? "text-v2-success" : data.trend < 0 ? "text-v2-danger" : "text-v2-text-3"}
          />
        </div>

        <div>
          <SectionTitle>{t("Bloklar kesimida")}</SectionTitle>
          <div className="space-y-3">
            <CmpBar
              label={`1-blok — ${cmp.b1s}${cmp.b1cert ? ` (${t("Sertifikat")})` : ` (${cmp.b1c}/30 × 3.1)`}`}
              val={cmp.b1}
              max={93}
              fill="bg-v2-brand"
              bold
            />
            <CmpBar
              label={`2-blok — ${cmp.b2s}${cmp.b2cert ? ` (${t("Sertifikat")})` : ` (${cmp.b2c}/30 × 2.1)`}`}
              val={cmp.b2}
              max={63}
              fill="bg-v2-violet"
              bold
            />
            <CmpBar label={t("Majburiy fanlar ({m1}+{m2}+{m3} × 1.1)", { m1: cmp.m1, m2: cmp.m2, m3: cmp.m3 })} val={cmp.maj} max={33} fill="bg-v2-warning" bold />
            <CmpBar label={t("Markaz o'rtachasi ({pool} natija)", { pool: data.pool.length })} val={data.poolAvg} max={189} fill="bg-v2-track" />
          </div>
        </div>

        <div>
          <SectionTitle>{t("Imtihonlar tarixi")}</SectionTitle>
          <div className="overflow-x-auto rounded-v2-md border border-v2-border">
            <table className="w-full min-w-[460px] border-collapse">
              <thead>
                <tr className="border-b border-v2-border">
                  <th className={th}>{t("Oy")}</th>
                  <th className={th}>{t("1-blok")}</th>
                  <th className={th}>{t("2-blok")}</th>
                  <th className={`${th} text-right`}>{t("Majburiy")}</th>
                  <th className={th}>{t("Jami")}</th>
                </tr>
              </thead>
              <tbody>
                {data.history.map((h) => (
                  <tr key={h.id} className={`border-b border-v2-border last:border-b-0 ${h.id === cmp.id ? "bg-v2-brand-bg" : ""}`}>
                    <td className={`${td} whitespace-nowrap`}>{imMonthLabel(h.month)}</td>
                    <td className={`${td} tabular-nums`}>{ubFmt(h.b1)}</td>
                    <td className={`${td} tabular-nums`}>{ubFmt(h.b2)}</td>
                    <td className={`${td} text-right tabular-nums`}>{ubFmt(h.maj)}</td>
                    <td className={td}>
                      <BallBadge total={h.total} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </V2Dialog>
  );
}
