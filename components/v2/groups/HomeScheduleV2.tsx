"use client";

import { useState } from "react";
import { ChartColumn } from "lucide-react";
import { useT } from "@/components/shared/Language";
import { secondaryBase } from "@/components/v2/ui/buttons";
import GroupScheduleV2 from "./GroupScheduleV2";
import HomeKpisV2, { useHomeKpis } from "./HomeKpisV2";

// YANGI VERSIYA — UMUMIY BOSH SAHIFA (/home, 57-qism, rasmsiz, 12.12.2026; SAVOLLAR 666).
//
// O'qituvchi, qabul admin, moderator, menejer va IT/xizmat xodimining o'z bosh sahifasi bor
// (app/(app)/home/page.tsx). Qolganlarga — rahbar (admin) va rol tanlanmagan, lekin «Dars jadvali»
// ruxsati bor xodim — eski versiyadagidek: 12 ta ko'rsatkich + dars jadvali. Endi ikkalasi ham yangi
// dizaynda: jadval — /groups-schedule dagi GroupScheduleV2 (54-qism), ko'rsatkichlar — HomeKpisV2.
//
// «Ko'rsatkichlar» tugmasi eskisidagi «Statistika» bilan bir xil: kartalarni yashiradi/ko'rsatadi,
// sukut — ko'rinadi; xodim bitta ham kartani ko'ra olmasa tugma chiqmaydi.
export default function HomeScheduleV2() {
  const { t } = useT();
  const { kpis, failed, retry } = useHomeKpis();
  const [visible, setVisible] = useState(true);
  const hasCards = kpis === null || kpis.length > 0;

  const toggle = hasCards ? (
    <button
      type="button"
      aria-pressed={visible}
      onClick={() => setVisible((v) => !v)}
      title={t("Ko'rsatkichlarni ko'rsatish/yashirish")}
      className={`${secondaryBase} px-3 ${visible ? "border-v2-brand bg-v2-brand-bg text-v2-brand-text hover:bg-v2-brand-bg" : "border-v2-border-strong"}`}
    >
      <ChartColumn className="size-4" strokeWidth={1.75} aria-hidden />
      {t("Ko'rsatkichlar")}
    </button>
  ) : null;

  return (
    <GroupScheduleV2
      head={{ title: t("Bosh sahifa"), subtitle: t("Asosiy ko'rsatkichlar va kun bo'yicha dars jadvali"), actions: toggle }}
      above={visible && hasCards ? <HomeKpisV2 kpis={kpis} failed={failed} retry={retry} /> : null}
    />
  );
}
