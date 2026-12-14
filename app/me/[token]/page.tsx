import StudentGame from "@/components/gamification/student/StudentGame";
import StudentGameV2 from "@/components/v2/public/StudentGameV2";
import { uiSwitchEnabled } from "@/lib/uiVersionServer";

// O'QUVCHI SAHIFASI — SHAXSIY HAVOLA (TZ 5.8): `/me/{token}`, parolsiz.
// CRM layout'idan tashqarida (sessiya yo'q, CRM menyusi ko'rinmaydi).
// Kim ekanini server token bo'yicha aniqlaydi (app/api/me/[token]); havola
// faqat shu o'quvchining sahifasini ochadi va faqat istak qo'shadi.
// Qidiruv tizimlariga berilmaydi — shaxsiy havola.
//
// YANGI VERSIYA (13.12.2026, 113-qism): versiya almashtirgich YOQILGAN serverda
// hammaga yangi dizayn (components/v2/public/StudentGameV2.tsx); `?classic=1` —
// eski sahifa (zaxira yo'l). Havolada CRM cookie'si yo'q, shuning uchun
// qaror serverdagi sozlamadan (lib/uiVersionServer.ts → uiSwitchEnabled).
export const metadata = {
  title: "Mening sahifam",
  robots: { index: false, follow: false },
};

export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ classic?: string }>;
}) {
  const { token } = await params;
  const { classic } = await searchParams;
  if (classic !== "1" && uiSwitchEnabled()) return <StudentGameV2 source={{ kind: "token", token }} />;
  return (
    <main className="min-h-screen bg-background">
      <StudentGame source={{ kind: "token", token }} />
    </main>
  );
}
