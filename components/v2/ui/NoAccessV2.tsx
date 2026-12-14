"use client";

import { Lock } from "lucide-react";
import Link from "@/components/ui/Link";
import { useT } from "@/components/shared/Language";
import { primaryBtn } from "@/components/v2/ui/buttons";

// «RUXSAT YO'Q» KARTASI (122-qism). Sahifa hammaga ochiq bo'lsa-yu, uning ma'lumoti faqat bir lavozimga tegishli
// bo'lsa — masalan «Tasdiqlashlar» (menejer), «Qo'ng'iroq navbati» va «Natijalarim» (qabul admin, moderator) — API
// 403 qaytaradi. Umumiy «Ma'lumot yuklanmadi» o'rniga shu karta chiqadi. `text` — serverning izohi, u allaqachon
// tarjima lug'atida bor («Bu sahifa qabul admin va moderatorlar uchun»).
export default function NoAccessV2({ text }: { text?: string | null }) {
  const { t } = useT();
  return (
    <div data-ui="v2" className="flex justify-center p-4 sm:p-8">
      <section className="w-full max-w-md rounded-v2-lg border border-v2-border bg-v2-surface p-8 text-center shadow-v2-sm">
        <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-v2-surface-2 text-v2-text-2">
          <Lock className="size-6" strokeWidth={1.75} aria-hidden />
        </span>
        <h1 className="mt-4 text-v2-h3 font-semibold text-v2-text">{t("Ruxsat yo'q")}</h1>
        {text ? <p className="mt-1.5 text-v2-body text-v2-text">{t(text)}</p> : null}
        <p className="mt-1.5 text-v2-body text-v2-text-2">{t("Kerak bo'lsa, rahbaringizga murojaat qiling.")}</p>
        <Link href="/home" className={`${primaryBtn} mt-6`}>
          {t("Bosh sahifaga")}
        </Link>
      </section>
    </div>
  );
}
