import EduWorkloadV2 from "@/components/v2/academic/EduWorkloadV2";

// O'quv bo'limi → O'qituvchilar yuklamasi (17-qism, 02.12.2026). Yangi sahifa — eski versiyasi yo'q, shuning uchun
// ikkala versiyada ham shu ko'rinish (v2 tokenlari `data-ui="v2"` ichida ishlaydi). Ma'lumot — /api/edu-workload.
export default function Page() {
  return <EduWorkloadV2 />;
}
