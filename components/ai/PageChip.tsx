import { AppWindow } from "lucide-react";
import { useT } from "@/components/shared/Language";
import type { AiPage } from "./pageContext";

/**
 * «Sahifa: Sotuv voronkasi · 1–14 dekabr · Barcha filiallar» — yozish maydoni ostidagi
 * almashtirgich (515 javobi, 135-qism; ./pageContext.ts). Yoqiq — savolga shu sahifa qo'shiladi;
 * o'chiq — ustidan chizilgan, Mohira avvalgidek ishlaydi. Joy yetmasa avval shu qisqaradi
 * (`shrink-[100]`), model tanlovi to'liq qoladi.
 */
export default function PageChip({ page, on, onToggle }: { page: AiPage; on: boolean; onToggle: (on: boolean) => void }) {
  const { t } = useT();
  const label = t("Sahifa: {name}", { name: page.label });
  const hint = on
    ? t("Mohira savolga shu sahifani va uning filtrlarini qo'shadi. O'chirish uchun bosing.")
    : t("Sahifa hisobga olinmaydi. Yoqish uchun bosing.");
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onToggle(!on)}
      title={`${label}\n${hint}`}
      aria-label={`${label}. ${hint}`}
      className={`inline-flex h-8 min-w-0 max-w-full shrink-[100] items-center gap-1.5 rounded-full border px-2.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
        on ? "border-primary/30 bg-primary/10 text-primary hover:bg-primary/15" : "border-border text-muted-foreground hover:text-foreground"
      }`}
    >
      <AppWindow className="h-3.5 w-3.5 shrink-0" aria-hidden />
      <span className={`truncate ${on ? "" : "line-through"}`}>{label}</span>
    </button>
  );
}
