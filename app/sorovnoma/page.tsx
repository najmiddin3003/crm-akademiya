import { CENTER_NAME, IS_AKADEMIYA } from "@/lib/center";
import type { Metadata } from "next";
import { connection } from "next/server";
import "@fontsource-variable/manrope/wght.css";
import "@fontsource-variable/ibm-plex-sans/wght.css";
import SurveyPage from "@/components/leads/SurveyPage";
import SurveyPageV2 from "@/components/v2/public/SurveyPageV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";
import { findActiveLink } from "@/lib/campaignLinks";
import { ensureIndexes } from "@/lib/mongodb";
import { loadSurveyConfig } from "@/lib/surveyServer";
import { loadSurveyOpen } from "@/lib/surveyOpen";
import "./sorovnoma.css";

// Ommaviy so'rovnoma — «Bepul sinov darsiga yoziling». Havola reklamaga
// qo'yiladi (Lidlar sahifasidagi «So'rovnoma sahifasi» tugmasi). Sahifa
// `(app)` guruhidan tashqarida — sidebar/navbar yo'q, kirish talab
// qilinmaydi (proxy.ts → PUBLIC_PATHS).
//
// Ro'yxatlar serverda, sahifa bilan birga keladi (lib/surveyServer.ts):
// Sozlamalar → Lidlar, Boshqaruv → Filiallar va O'quvchilar oqimidagi
// manbalar. `connection()` — sahifa har so'rovda chiziladi: sozlama
// o'zgarsa reklama havolasi darhol yangisini ko'rsatsin (build paytidagi
// nusxada qotib qolmasin).
//
// SHRIFTLAR prototipdagidek (Manrope — sarlavhalar, IBM Plex Sans — matn) —
// LOYIHA ICHIDAN (npm @fontsource-variable, 20.10.2026; oila nomlari
// 'Manrope Variable', 'IBM Plex Sans Variable' — sorovnoma.css). `next/font/google`
// EMAS: 23.09.2026 da VPS'dagi build aynan Manrope'da yiqilgan ("next/font/google
// queries have exactly one entry"); 20.10 gacha shrift brauzerda Google'dan
// olinardi — endi sahifa Google'ga umuman murojaat qilmaydi.

export const metadata: Metadata = {
  title: `${CENTER_NAME} — Bepul sinov darsi`,
  description:
    "Fanlar, chet tillari va Prezident maktabiga tayyorlov — bepul sinov darsiga 1 daqiqada yoziling.",
  ...(IS_AKADEMIYA ? { icons: { icon: "/sorovnoma/favicon.png" } } : {}),
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ c?: string; classic?: string }>;
}) {
  await connection();
  const db = await ensureIndexes();
  const { c, classic } = await searchParams;
  const [loaded, open, link] = await Promise.all([
    loadSurveyConfig(db),
    loadSurveyOpen(db),
    c ? findActiveLink(db, c) : null,
  ]);
  // Kampaniya havolasi (`?c=KOD`, 36-qism) — manba havoladan olinadi, «Bizni qayerdan bildingiz?» so'ralmaydi.
  const campaign =
    link && loaded.manbalar.includes(link.source)
      ? { code: link.code, source: link.source }
      : link
        ? { code: link.code, source: "" }
        : null;
  // «Sahifa ochiq» o'chirilgan (lib/surveyOpen.ts) — yo'nalishsiz konfiguratsiya:
  // SurveyPage o'zining «So'rovnoma vaqtincha yopiq» holatini ko'rsatadi.
  const config = open ? loaded : { ...loaded, yonalishlar: [] };
  // YANGI VERSIYA (13.12.2026, 112-qism): components/v2/public/SurveyPageV2.tsx. Ommaviy sahifada
  // CRM cookie'si yo'q — versiya almashtirgich YOQILGAN serverda hammaga yangisi (/ariza kabi);
  // `?classic=1` — eski so'rovnoma (zaxira yo'l).
  if (classic !== "1" && uiSwitchEnabled()) return <SurveyPageV2 config={config} campaign={campaign} />;
  return (
    <div className="srv">
      <SurveyPage config={config} campaign={campaign} />
    </div>
  );
}
