"use client";

import { useState, type KeyboardEvent } from "react";
import { Loader2, Search } from "lucide-react";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import V2Dialog from "@/components/v2/form/V2Dialog";
import { FieldError, TextInput } from "@/components/v2/form/fields";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";
import { useBranches } from "@/hooks/useBranches";
import { collapseBranchPools, sameBranchPool } from "@/lib/branchPools";

// YANGI VERSIYA — «BOSHQA FILIALGA YO'NALTIRISH»: lid kartasidagi menyudan
// ochiladigan filial tanlovi. components/orders/BranchPickerModal.tsx o'rniga
// (eski oyna o'zgarmagan — v1 hali ishlatadi), 12.12.2026, 71-qism.
// Filiallar haqiqiy (useBranches); «Akademiya 1+2» hovuzi bitta qator.
// Joriy filial (hovuz bilan) o'chirilgan, yo'naltirilgani belgilangan.

export default function BranchPickerDialogV2({
  currentBranchId,
  directedTo,
  onClose,
  onSelect,
}: {
  currentBranchId?: number | null;
  directedTo?: string;
  onClose: () => void;
  onSelect: (branch: string) => void | Promise<unknown>;
}) {
  const { t } = useT();
  const modal = useModalClose(onClose, "center");
  const { branches, loading } = useBranches();
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const all = collapseBranchPools(branches);
  const q = query.trim().toLowerCase();
  const list = q ? all.filter((b) => b.name.toLowerCase().includes(q)) : all;
  const isCurrent = (id: number) => currentBranchId != null && sameBranchPool(currentBranchId, id);
  const enabled = list.filter((b) => !isCurrent(b.id));
  const firstEnabled = enabled.find((b) => b.id === picked) ?? enabled[0];

  const move = (e: KeyboardEvent<HTMLElement>, id: number) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const i = enabled.findIndex((b) => b.id === id);
    if (i < 0 || enabled.length === 0) return;
    const next = enabled[(i + (e.key === "ArrowDown" ? 1 : enabled.length - 1)) % enabled.length];
    setPicked(next.id);
    const radios = e.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[role=radio]");
    radios?.[list.indexOf(next)]?.focus();
  };

  async function submit() {
    if (busy) return;
    setSubmitted(true);
    const b = all.find((x) => x.id === picked);
    if (!b) return;
    setBusy(true);
    try {
      await onSelect(b.name);
    } finally {
      setBusy(false);
    }
  }

  return (
    <V2Dialog
      title={t("Boshqa filialga yo'naltirish")}
      subtitle={t("Lid tanlangan filialga yo'naltiriladi")}
      onClose={onClose}
      controller={modal}
      saving={busy}
      width={460}
      onSubmit={() => void submit()}
      footer={(api) => (
        <>
          <button type="button" onClick={api.requestClose} disabled={busy} className={`${secondaryBtn} h-10 justify-center`}>
            {t("Bekor qilish")}
          </button>
          <button type="button" onClick={() => void submit()} disabled={busy} className={`${primaryBtn} h-10 justify-center disabled:opacity-60`}>
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {t("Yo'naltirish")}
          </button>
        </>
      )}
    >
      <div className="space-y-3">
        {all.length > 6 && (
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-v2-text-3" strokeWidth={1.75} aria-hidden />
            <TextInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t("Qidirish")} aria-label={t("Qidirish")} className="pl-9!" />
          </div>
        )}

        {loading && all.length === 0 ? (
          <div className="space-y-2" aria-hidden>
            <div className="h-[52px] rounded-v2-lg bg-v2-skeleton" />
            <div className="h-[52px] rounded-v2-lg bg-v2-skeleton" />
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-v2-lg bg-v2-surface-2 px-4 py-3 text-v2-small text-v2-text-2">{t("Filial topilmadi")}</div>
        ) : (
          <div role="radiogroup" aria-label={t("Boshqa filialga yo'naltirish")} className="-m-0.5 max-h-[50vh] space-y-2 overflow-y-auto p-0.5">
            {list.map((b) => {
              const current = isCurrent(b.id);
              const on = b.id === picked;
              const tabStop = !current && firstEnabled?.id === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  aria-disabled={current || undefined}
                  disabled={current}
                  tabIndex={tabStop ? 0 : -1}
                  data-autofocus={tabStop ? "" : undefined}
                  onClick={() => {
                    setPicked(b.id);
                    setSubmitted(false);
                  }}
                  onKeyDown={(e) => move(e, b.id)}
                  className={`flex w-full items-center gap-3 rounded-v2-lg border px-3.5 py-3 text-left text-v2-body transition-colors focus-visible:shadow-v2-focus focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                    on ? "border-v2-brand bg-v2-brand-bg" : "border-v2-border bg-v2-surface enabled:hover:bg-v2-hover"
                  }`}
                >
                  <span
                    className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 bg-v2-surface ${on ? "border-v2-brand" : "border-v2-border-strong"}`}
                    aria-hidden
                  >
                    {on && <span className="size-2 rounded-full bg-v2-brand" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate font-semibold text-v2-text">{b.name}</span>
                  {current && <span className="shrink-0 rounded-v2-sm bg-v2-surface-2 px-1.5 py-px text-v2-caption text-v2-text-2">{t("Hozirgi filial")}</span>}
                  {!!directedTo && b.name === directedTo && (
                    <span className="shrink-0 rounded-v2-sm bg-v2-warning-bg px-1.5 py-px text-v2-caption text-v2-warning">{t("Yo'naltirilgan")}</span>
                  )}
                </button>
              );
            })}
          </div>
        )}
        {submitted && picked === null && <FieldError>{t("Filialni tanlang")}</FieldError>}
      </div>
    </V2Dialog>
  );
}
