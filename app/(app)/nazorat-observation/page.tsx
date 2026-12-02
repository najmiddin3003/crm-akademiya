import ObservationV2 from "@/components/v2/nazorat/ObservationV2";

// Nazorat → Dars kuzatuvi (16-qism, 02.12.2026): rahbar darsni 5 mezon bo'yicha baholaydi, o'qituvchi natijani
// o'z bosh sahifasida ko'radi (components/v2/nazorat/ObservationV2.tsx, server — /api/lesson-observations).
// Eski versiyasi YO'Q — eski interfeysda ham shu sahifa (v2 tokenlari PageShell'dagi `data-ui="v2"` ichida ishlaydi).
// Bo'lim ruxsati (`/nazorat-observation`) yon menyu va proxy orqali; API ham o'zi tekshiradi.
export default function Page() {
  return <ObservationV2 />;
}
