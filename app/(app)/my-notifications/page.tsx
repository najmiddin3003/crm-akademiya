import MyNotificationsV2 from "@/components/v2/account/MyNotificationsV2";

// «Bildirishnoma sozlamalari» (23-qism, rasm «Telefon — Bildirishnoma sozlamalari») — xodimning o'ziga keladigan
// hodisalar: doim keladiganlari, o'zi tanlaydiganlari va hali ulanmaganlari (components/v2/account/MyNotificationsV2.tsx).
// Hammaga ochiq (lib/permissions.ts → ALWAYS_ALLOWED_PATHS), faqat o'z sozlamasi. Eski versiyasi yo'q — ikkala
// versiyada shu ko'rinish (v2 tokenlari `data-ui="v2"` ichida ishlaydi, /owner kabi).
export default function Page() {
  return <MyNotificationsV2 />;
}
