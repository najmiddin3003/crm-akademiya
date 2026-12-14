// lib/apiPermissions.ts ni QAYTA GENERATSIYA qiladi.
//
//   node scripts/gen-api-permissions.mjs
//
// Nima qiladi: har bir `app/api/**/route.ts` ni uni ISHLATADIGAN sahifalar
// bilan bog'laydi. Buning uchun `app/(app)/<segment>/**/page.tsx` dan boshlab
// `@/components/...` va `@/hooks/...` importlarini rekursiv kuzatadi va
// yo'l-yo'lakay fayllardagi "/api/..." satrlarini yig'adi.
//
// NEGA GENERATSIYA: 128 ta route'ni qo'lda bog'lash — bir sahifa buzilishi
// yoki bir teshik ochilishi uchun yetarli. Yangi sahifa/API qo'shilganda shu
// skriptni qayta ishga tushiring va `git diff lib/apiPermissions.ts` ga
// qarang; o'zgarish kutilganidek bo'lsa — commit qiling.
//
// QO'LDA sozlanadigan uchta ro'yxat pastda (PUBLIC, SHARED_EXTRA, MANUAL) —
// ular statik tahlil bila olmaydigan qarorlar.
//
// DIQQAT: skript build'da ISHLAMAYDI — xarita faqat shu skript ishga
// tushirilganda yangilanadi. 21.11.2026 dan 14.12.2026 gacha xarita qo'lda
// yuritildi; 120-qismda skript hisobotlarni (`lib/reportsCatalog.ts`) va
// bo'lim ruxsatli oynalarni tushunadigan qilinib, xarita undan qayta yaratildi.
// Har safar chiqgan `git diff` ni qator-baqator ko'ring: TORAYGAN route
// kimgadir kerak bo'lib qolishi, KENGAYGAN route esa umumiy komponent orqali
// keraksiz ochilib ketishi mumkin (ikkalasi ham MANUAL bilan qotiriladi).
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (p) => fs.readFileSync(p, "utf8");

// ── Qo'lda beriladigan qarorlar ──────────────────────────────────────────

/** Sessiyasiz ochiq: login/faollashtirish oqimi va tashqi cron. */
const PUBLIC = [
  "/api/auth/login",
  "/api/auth/activate",
  "/api/auth/verify-token",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/resend-invite",
  // Chiqish — sessiyasi ENDI AMAL QILMAYDIGAN (bloklangan, muzlatilgan,
  // o'chirilgan) xodim ham cookie'sini tozalay olishi kerak. Ilgari bu
  // route "sessiya" darajasida edi: proxy uni handler'gacha 401 bilan
  // to'sardi, (app) layout esa shu route'ga yo'naltirardi — foydalanuvchi
  // `{"ok":false,"error":"Sessiya amal qilmaydi"}` JSON'ida qolib ketardi
  // (19.09.2026, dev'da vaqtinchalik admin o'chirilganda ko'rindi).
  // Xavfi yo'q: ikkalasi ham faqat o'z cookie'sini o'chiradi.
  "/api/auth/force-logout",
  "/api/auth/logout",
  // CRON_SECRET sarlavhasi bilan himoyalangan (app/api/sync/cron/route.ts).
  "/api/sync/cron",
  // Chaqiruvchi — Telegram serveri, uning sessiyasi yo'q. TELEGRAM_WEBHOOK_SECRET
  // sarlavhasi bilan himoyalangan (app/api/telegram/webhook/route.ts).
  "/api/telegram/webhook",
  // O'QUVCHILAR botining webhook'i — alohida bot, alohida kalit
  // (TELEGRAM_STUDENT_WEBHOOK_SECRET, app/api/telegram/student/route.ts).
  // Bu qatorsiz Telegram'ning har bir so'rovi 401 bo'ladi.
  "/api/telegram/student",
  // O'QUVCHI WEB SAHIFASI. Chaqiruvchi — o'quvchi, uning CRM sessiyasi
  // YO'Q va bo'lmasligi ham kerak. Himoya boshqacha: Telegram `initData`
  // imzosi bot tokeni bilan tekshiriladi va o'quvchi bog'lanish
  // yozuvidan topiladi (lib/studentBot/webapp.ts). Marshrut faqat O'QIYDI.
  "/api/student-web/extras",
  "/api/student-web/me",
  "/api/student-web/rating",
  "/api/student-web/seen",
  // GAMIFIKATSIYA — O'QUVCHI SAHIFASI (TZ 5.8). Chaqiruvchi — o'quvchi yoki
  // ota-onasi, CRM sessiyasi yo'q. Himoya: shaxsiy havoladagi tasodifiy token
  // (43 belgi, faqat shu o'quvchi, faqat istak qo'shish) yoki Mini App'da
  // Telegram `initData` imzosi (lib/gamification/meAuth.ts).
  "/api/me/[token]",
  "/api/me/[token]/wishlist/[itemId]",
  "/api/me/tg",
  "/api/me/tg/wishlist/[itemId]",
  // XODIMLAR BOTI — «👤 Profilim» Mini App (28.09.2026). Chaqiruvchi — xodim
  // Telegram ichida, CRM sessiyasi yo'q. Himoya: `initData` imzosi xodimlar
  // bot kaliti bilan + botdagi kirish (lib/staffBot/webapp.ts); javob faqat
  // xodimning o'z ma'lumoti, faqat o'qish (app/api/xodim/data).
  "/api/xodim/me",
  "/api/xodim/data",
  // «📷 Ishga keldim» Mini App'i — QR kodni yozadi (app/api/xodim/davomat):
  // xodim initData'dan, filial imzolangan QR tokenidan (lib/attendanceQr.ts).
  "/api/xodim/davomat",
  // Face ID (30.10.2026) — o'sha Mini App'da yuzni ro'yxatga olish/tekshirish
  // (app/api/xodim/yuz, lib/staffFace.ts); xodim initData'dan.
  "/api/xodim/yuz",
  // O'qituvchi davomati (05.11.2026) — o'sha Mini App'da bugungi darslar va
  // belgilash (app/api/xodim/dars, lib/teacherLessons.ts); xodim initData'dan.
  "/api/xodim/dars",
  // YUZ TERMINALI (21.11.2026) — chaqiruvchi serverdagi ISUP ko'prigi, sessiyasi
  // yo'q. HIK_BRIDGE_SECRET sarlavhasi bilan himoyalangan (app/api/hik/events,
  // lib/hikTerminal.ts).
  "/api/hik/events",
  // HTTP LISTENING — terminalning o'zi yuboradi (sarlavha qo'sha olmaydi): himoya —
  // manzildagi tasodifiy kalit, u terminalni ham aniqlaydi (lib/hikAdmin.ts).
  "/api/hik/listen/[token]",
  // TEZLIK SINOVI (/tezlik, components/tezlik/TapTest.tsx) — faqat vaqt
  // va server nomini qaytaradi, ma'lumot yo'q; dev'dan ham prod o'lchanadi
  // (CORS "*", lib/health.ts). /ping ilova ichida ishlatilmaydi (tiriklik).
  "/api/health/ping",
  "/api/health/db",
];

/**
 * Faqat SHU metodlar uchun sessiyasiz ochiq.
 * `/ariza` — tashqi nomzodlar to'ldiradigan ommaviy anketa; u arizani
 * POST qiladi. GET esa Boshqaruv → Ishga qabul ruxsatini talab qiladi.
 */
const PUBLIC_METHODS = {
  "/api/management-cv": ["POST"],
  // Ommaviy so'rovnoma (/sorovnoma) — javob yuborish. Sozlamalar sahifaga
  // server komponentdan keladi, GET yo'q. Spamdan himoya route ichida
  // (yashirin maydon, to'ldirish vaqti, IP va raqam bo'yicha chegara).
  "/api/sorovnoma": ["POST"],
};

/** Faqat sessiya yetarli — har doim ochiq sahifalar ishlatadiganlar. */
const SHARED_EXTRA = [
  // Yon paneldagi sonlar — qo'ng'iroq va filial tanlagichi bilan bir xil
  // sabab: HAR BIR sahifada chaqiriladi. Bo'lim ruxsatiga bog'lansa, o'sha
  // ruxsati yo'q xodimda BUTUN sanoq 403 bo'lardi. Ruxsat route ichida,
  // har bir sanoq uchun ALOHIDA kesiladi (app/api/sidebar-counts).
  "/api/sidebar-counts",
  "/api/auth/unlock",
  "/api/auth/change-password", // Sozlamalar → Xavfsizlik
  "/api/my-account",          // Mening hisobim (37-qism)
  "/api/my-bonus",            // Bonusim — faqat o'z bonusi (39-qism)
  "/api/teacher",             // O'qituvchi ish stoli — faqat o'z guruhlari (45-qism)
  "/api/front",               // Qabul admin / moderator ish stoli — o'z filiali (46-qism)
  "/api/staff-desk",          // Menejer / IT / xizmat xodimi ish stoli (47-qism)
  "/api/owner",               // Rahbar paneli (faqat admin) + filial avans so'rovi (48-qism)
  "/api/profile",             // Sozlamalar → Profil
  "/api/sessions",            // Sozlamalar → Qurilmalar
  // Navbardagi filial tanlagichi — har bir sahifada turadi, ya'ni sahifa
  // ruxsatiga bog'lab bo'lmaydi. Route'ning o'zi hech qanday ruxsat
  // bermaydi: tanlangan qiymat serverda foydalanuvchining RUXSAT ETILGAN
  // filiallariga solishtiriladi (lib/branchScope.ts).
  "/api/branch",
  // Navbardagi qo'ng'iroq — filial tanlagichi bilan bir xil sabab: u ham
  // har bir sahifada turadi. Bironta bo'lim ruxsatiga bog'lansa, o'sha
  // ruxsati yo'q xodim uchun BUTUN qo'ng'iroq 403 bo'lardi. Route hech
  // qanday ruxsat bermaydi: har bir manba (to'lov / buyurtma / topshiriq)
  // handler ICHIDA `isPathAllowed` bilan alohida kesiladi va yopiq manba
  // umuman so'ralmaydi (app/api/notifications/route.ts).
  "/api/notifications",
  // Bosh sahifadagi KPI kartalari. "/home" HAR DOIM ochiq (pastdagi
  // INTERNALLY_GATED izohiga qarang), ya'ni bu route'ni bironta bo'lim
  // ruxsatiga bog'lab bo'lmaydi. Ruxsat handler ichida, HAR BIR KARTA
  // uchun alohida kesiladi va yopiq kartaning soni umuman so'ralmaydi
  // (app/api/home-stats/route.ts, lib/homeStats.ts).
  "/api/home-stats",
  // Ctrl K qidiruv oynasi (yangi UI yuqori paneli, components/v2/shell/
  // CommandPaletteV2.tsx) — qo'ng'iroq bilan bir xil sabab: HAR sahifada
  // turadi. Har bir manba (o'quvchi / lid / guruh / xodim / to'lov) handler
  // ICHIDA `isPathAllowed` bilan alohida kesiladi va yopiq manba umuman
  // so'ralmaydi (app/api/search/global/route.ts).
  "/api/search/global",
  // Xodim topshiriqlari (/tasks). Sahifa HAMMAGA ochiq (lib/permissions.ts
  // → SELF_SERVICE_PATHS): oddiy xodim ham o'z topshirig'ini ko'radi va
  // «Bajardim» bosadi. "/tasks" ga bog'lansa u 403 olardi. Qamrov va
  // rahbar/direktor amallari HAR BIR handler ichida kesiladi
  // (lib/staffTasksServer.ts → loadViewer, taskScope, canManage).
  "/api/staff-tasks",
  "/api/staff-tasks/[id]",
  "/api/staff-tasks/[id]/file",
  "/api/staff-tasks/fines",
  "/api/staff-tasks/fines/[id]",
  "/api/staff-tasks/stats",
  "/api/staff-tasks/settings",
  "/api/staff-tasks/upload",
  // AI YORDAMCHI (lib/ai, 07.10.2026). Robot HAR sahifada turadi (qobiq),
  // ya'ni uni bironta bo'lim ruxsatiga bog'lab bo'lmaydi. Ma'lumotga ruxsat
  // HAR BIR VOSITA ichida kesiladi (lib/ai/tools → `pages`): xodim CRM'da
  // ko'ra olmaydigan narsani AI orqali ham ololmaydi. Sozlamalar route'i
  // ichida `requireAdmin`.
  "/api/ai/status",
  "/api/ai/chat",
  "/api/ai/conversations",
  "/api/ai/settings",
  // Qoralamani tasdiqlash/bekor qilish — amalning o'z ruxsati (lid: /orders-list,
  // kassa: /finance-cash + kassa egaligi) route ichida qayta tekshiriladi.
  "/api/ai/actions/[id]",
  // Chek sarlavhasi — markaz nomi, manzili, chek sozlamasi (components/finance/receiptContext.ts, 120-qism).
  // Chek kassadan, o'quvchi kartasidan, ega kassasidan va buyruqlar oynasidan ochiladi; bo'lim ruxsatiga
  // bog'lansa, boshqa joydan ochilgan chek manzilsiz chiqardi. O'zgartirish (PUT) route ichida faqat admin.
  "/api/center-profile",
  // Rol nomlari — faqat {id, name} (components/employees/useRoleNames.ts, 122-qism). «Tug'ilgan kunlar» hammaga
  // ochiq sahifa, u ham xodim rolining nomini ko'rsatadi; /api/roles esa ruxsatlar bilan keladi va yopiq qoladi.
  "/api/roles/names",
];

/**
 * Statik tahlil topa olmagan bog'lanishlar.
 * `/api/employees*` — eski taklif oqimi API'si; uni chaqiradigan
 * components/employees/EmployeesPage.tsx ni hozir hech qaysi sahifa
 * render qilmaydi (yetim). Ochiq qoldirib bo'lmaydi: u foydalanuvchi
 * yaratadi va `/password` shifrlangan parolni QAYTARADI.
 */
const MANUAL = {
  // Rollar ro'yxati (119-qism). «Tug'ilgan kunlar» (hammaga ochiq sahifa va qobiqdagi popover) uni faqat rol
  // NOMLARINI ko'rsatish uchun o'qiydi (components/employees/useRoleNames.ts — 403 da nomsiz chiqadi). Import
  // izidan route hammaga ochilib ketardi, bitta route'da esa POST (rol yaratish) ham bor. Kesim — avvalgidek.
  "/api/roles": ["/management-rollar", "/management-xodimlar"],
  // Ko'chirmani rad etish (119-qism) — hozir hech bir sahifa chaqirmaydi (rahbar «Qaytarish» — transfer-return).
  // Sahifasiz route generatorda «sessiya yetarli» bo'lib qolardi; kesim avvalgidek — Kassa.
  "/api/transaction-entries/[id]/transfer-reject": ["/finance-cash"],
  // Kassa yozuvlari (120-qism) — GET ro'yxat va POST yangi yozuv, PUL. Import izi uni yana ikki joyga ochib
  // yuborardi: «Markaz ma'lumotlari» chek namunasi uchun cashReceipt.tsx ni oladi (bo'lingan to'lov qismlarini
  // o'qiydigan funksiya ham o'sha faylda), «Ega kassasi» esa chek oynasi orqali. Kesim avvalgidek + Ega kassasi.
  "/api/transaction-entries": ["/finance-cash", "/finance-transactions", "/management-xodimlar", "/owner-cash", "/students-list"],
  // Bonus va jarima oynasi bitta (components/v2/finance/finAwardDialogV2.tsx) — import izi Bonuslar
  // sahifasiga jarima, Jarimalar sahifasiga bonus yozishni ham ochardi (120-qism). Kesim avvalgidek.
  "/api/bonuses": ["/finance-bonus", "/finance-cashflow", "/management-xodimlar"],
  "/api/penalties": ["/finance-cashflow", "/finance-penalty", "/management-xodimlar"],
  // «O'qituvchilar» va «Adminlar samaradorligi» bitta komponent (SamaradorlikReport, `mode`) — import izi
  // ikkala hisobot ruxsatini ikkala route'ga berardi (120-qism). Har biri — o'z hisobotiga.
  "/api/reports/teachers": ["/reports-teachers-perf"],
  "/api/reports/admins": ["/reports-admins-perf"],
  "/api/employees": ["/management-xodimlar"],
  "/api/employees/[id]": ["/management-xodimlar"],
  "/api/employees/[id]/password": ["/management-xodimlar"],
  // 16.09.2026 gacha Kassa → Chiqim oynasi shu route'dan "shu oyda olingan"
  // summani so'rardi; endi oyna uni oylik qatoridan oladi va ilovada
  // chaqiruv qolmadi. Route esa qoldi (scripts/_e2e-smoke-test.mjs
  // ishlatadi) — chaqiruvsiz qolgani uchun generator uni "sessiya
  // yetarli" darajasiga tushirib yuborardi, ya'ni xodimning oylik
  // to'lovlari har qanday kirgan odamga ochilardi. Avvalgi kesim saqlanadi.
  "/api/employee-salary-summary": ["/finance-cash"],
  // Eski (o'quvchiga bog'langan) topshiriqni tahrirlash/o'chirish. 23.09.2026
  // gacha uni /tasks sahifasi chaqirardi; u sahifa endi xodim topshiriqlari
  // (/api/staff-tasks) va bu route'ni hech kim chaqirmaydi. Chaqiruvsiz
  // qolgani uchun generator uni "sessiya yetarli" darajasiga tushirib,
  // PATCH/DELETE ni har kirgan odamga ochib qo'yardi. Eski topshiriqlar
  // o'quvchi profilida («Vazifa» tabi) yashaydi — kesim o'shanga.
  "/api/tasks/[id]": ["/students-list"],
  // O'quvchi shartnomalari reyestri (Moliya → Shartnomalar, 32-qism). 58-qismdan o'quvchi sahifasi
  // ham uni o'qiydi («⋯ → Shartnomalar», faqat shu sahifani ko'ra oladigan xodimga chiqadi) — import
  // izidan generator bu route'ni «/students-list» ga ham ochib yuborardi: narx, imzolovchi telefoni
  // butun reyestr bo'yicha. Kesim avvalgidek — faqat Moliya → Shartnomalar ruxsati.
  "/api/student-contracts": ["/finance-fin-contract"],
  // Sozlamalar → Bildirishnomalar (23-qism) — FAQAT ADMIN, haqiqiy to'siq handler ichida
  // (requireAdmin). Sahifa ruxsatlar daraxtida yo'q: cheklangan rol bu yerda 403 oladi,
  // admin va cheklovsiz rol handler'ga yetadi.
  "/api/notification-rules": ["/settings-notifications"],
};

// lib/permissions.ts dagi ALWAYS_ALLOWED_PATHS bilan bir xil bo'lishi SHART
// — BITTA ATAYLABGI ISTISNO bilan: "/home" pastdagi INTERNALLY_GATED da.
const ALWAYS_ALLOWED = new Set([
  "/settings-profile", "/settings-security", "/settings-devices", "/birthdays", "/dashboard",
  "/gamification-lesson", "/gamification-students", "/gamification-ranking", "/gamification-competition", "/gamification-shop",
]);

/**
 * HAR DOIM OCHIQ, LEKIN MAZMUNI SAHIFANING O'ZIDA KESILADIGAN sahifalar —
 * ular hech qanday route'ni KENGAYTIRMAYDI, shu bois tahlildan chetlatiladi.
 *
 * NIMA NOTO'G'RI EDI: "/home" bosh sahifa sifatida ALWAYS_ALLOWED_PATHS ga
 * qo'shilgach, generator uni oddiy sahifa deb hisobladi va u ko'rsatadigan
 * dars jadvalining route'lari — /api/groups, /api/rooms, /api/offline-courses
 * — ruxsat ro'yxatiga "/home" bilan kirdi. `isPathAllowed("/home", ...)` esa
 * HAR DOIM `true`, ya'ni o'sha uchtasi amalda "sessiya yetarli" darajasiga
 * tushib qolgandi, jadvalda esa ruxsatli ko'rinardi — buni faqat ro'yxatni
 * diqqat bilan o'qib sezish mumkin edi.
 *
 * TO'G'RI MODEL: bosh sahifa jadvalni FAQAT "Dars jadvali" ruxsati bor
 * xodimga ko'rsatadi (app/(app)/home/page.tsx), ya'ni o'sha route'lar
 * "/groups-schedule" orqali baribir ochiladi va ruxsati yo'q xodim ularni
 * umuman so'ramaydi. Bosh sahifaning O'ZIGA tegishli route (/api/home-stats)
 * esa yuqoridagi SHARED_EXTRA da — u ham ichidan kesiladi.
 */
const INTERNALLY_GATED = new Set(["/home"]);
const ROUTE_ALIASES = { "/student-edit": "/students-list" };

// ── Tahlil ───────────────────────────────────────────────────────────────

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (["node_modules", ".next", ".git"].includes(e.name)) continue;
      walk(p, out);
    } else if (/\.(tsx?|jsx?)$/.test(e.name)) out.push(p);
  }
  return out;
}

const apiRoutes = walk(path.join(ROOT, "app", "api"))
  .filter((p) => /route\.tsx?$/.test(p))
  .map((p) => "/" + path.relative(path.join(ROOT, "app"), p).replace(/\\/g, "/").replace(/\/route\.tsx?$/, ""))
  .sort();

/**
 * Fayldagi "/api/..." havolalari; `${...}` `*` ga aylanadi.
 *
 * IZOHLAR OLIB TASHLANADI. Aks holda izohda eslatib o'tilgan yo'l ham
 * haqiqiy havola deb o'qiladi — bir marta shunday bo'lgan: bitta izohdagi
 * "/api" + yulduzcha BARCHA bir bo'lakli API'ni "qobiqda ishlatiladi" deb
 * belgilab, ularni ruxsat tekshiruvidan chiqarib yuborgan.
 */
function apiRefsIn(file) {
  const src = read(file)
    .replace(/\/\*[\s\S]*?\*\//g, " ")       // blok izohlar
    .replace(/(^|[^:'"`])\/\/.*$/gm, "$1");  // satr izohlar (https:// ga tegmaydi)
  const out = new Set();
  for (const m of src.matchAll(/["'`](\/api\/[^"'`]*)["'`]/g)) {
    // Ichma-ich shablon (`/api/x${a ? `?b=${c}` : ""}`, 119-qism): ichki backtick qamrovni uzib qo'yadi va `${`
    // yopilmay qoladi. Ilgari bunday havola butunlay tushib qolardi — route «sahifasiz» bo'lib, hammaga ochilardi
    // (/api/payroll-settings). Endi yopilmagan `${` dan keyingisi tashlanadi; bo'lak chegarasida bo'lsa — `*`.
    const closed = m[1].replace(/\$\{[^}]*\}/g, "*");
    const cut = closed.indexOf("${");
    const head = cut < 0 ? closed : closed.slice(0, cut) + (closed[cut - 1] === "/" ? "*" : "");
    const u = head.split("?")[0].replace(/\/+$/, "");
    if (!u.startsWith("/api")) continue;
    // "/api" dan keyingi BIRINCHI bo'lak dinamik bo'lsa, havola qaysi route
    // ekanini aniqlamaydi va hammasiga mos kelib ketardi — tashlaymiz.
    // Bunday chaqiruv boshqa, aniqroq havolalar orqali baribir qamraladi.
    if (u.split("/")[2] === "*") continue;
    out.add(u);
  }
  return out;
}

function resolveImport(spec, fromFile) {
  let base;
  if (spec.startsWith("@/")) base = path.join(ROOT, spec.slice(2));
  else if (spec.startsWith(".")) base = path.resolve(path.dirname(fromFile), spec);
  else return null;
  for (const c of [base + ".tsx", base + ".ts", base + ".jsx", base + ".js",
                   path.join(base, "index.tsx"), path.join(base, "index.ts")]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
}

/**
 * BO'LIM RUXSATI BILAN OCHILADIGAN OYNALAR (119-qism). Qobiqdagi «Yaratish» menyusi
 * (components/v2/shell/CreateContext.tsx) va ba'zi sahifalar ularni ochadi, lekin tugma FAQAT shu bo'lim
 * ruxsati bor xodimga ko'rinadi (CreateMenuV2, CommandPaletteV2, `useCanOpen`).
 *
 * NIMA NOTO'G'RI EDI: import izi bo'yicha bu oynalarning route'lari qobiqqa — ya'ni HAMMAGA ochiq — yoki
 * `useCreate` ni import qilgan har bir sahifaga (masalan «Yangi o'quvchilar») tushib qolardi: kassani
 * tuzatish, kassalararo ko'chirish, xodimlar oyligi, kassa yozuvlari shular orasida. Generator bu
 * fayllarga KIRMAYDI; ularning route'lari shu ro'yxatdagi bo'limlarga bog'lanadi.
 */
const SECTION_GATED = {
  "components/v2/finance/CashOperationModalV2.tsx": ["/finance-cash"],
  "components/v2/finance/StudentPaymentModalV2.tsx": ["/finance-cash"],
  "components/v2/students/NewStudentDrawerV2.tsx": ["/students-list"],
  // O'sha oynalarning kassalar keshi — menyu va buyruqlar oynasi tugma ustiga kelganda oldindan yuklaydi.
  "components/v2/finance/cashboxesCache.ts": ["/finance-cash"],
};
/**
 * Qobiqda turadigan, lekin faqat SAHIFA yuborgan hodisa bilan ishlaydigan «xost»lar (119-qism). Chek oynasini
 * kassa, o'quvchi kartasi, lidlar sahifasi ochadi (`openReceipt`) va ular bu faylni import qiladi — route'lari
 * o'sha sahifalarga baribir bog'lanadi. Qobiq tahlili bu fayllarga kirmaydi.
 */
const SHELL_SKIP = ["components/v2/finance/ReceiptHost.tsx"];
const SECTION_GATED_ABS = new Map(Object.entries(SECTION_GATED).map(([f, keys]) => [path.join(ROOT, f), keys]));
const SHELL_SKIP_ABS = new Set(SHELL_SKIP.map((f) => path.join(ROOT, f)));

/**
 * HISOBOTLAR (120-qism). Yangi hisobotlar bitta `/reports/[slug]` sahifasida turadi. Kim qaysi hisobotni
 * ochishini ishlash paytida `lib/reportsCatalog.ts` (`perms`) hal qiladi.
 *
 * NIMA NOTO'G'RI EDI: import izi hamma hisobot komponentini «/reports» ga bog'lardi. `/reports` esa har doim
 * ochiq sahifa — uni hech bir rol ro'yxatida ushlamaydi, proxy esa kalitni aniq solishtiradi. Natijada qayta
 * generatsiyada `/api/reports/*` eski sahifa kalitlarini (`/finance-cashflow`, `/reports-funnel`, …) yo'qotib,
 * faqat adminga qolardi — rahbar bo'lmagan xodimga hisobot ochilib, ichi bo'sh chiqardi.
 *
 * Endi:
 *   • har bir hisobot komponenti (`ReportView` dagi `case "slug": return <X`) — o'z hisobotining `perms` iga;
 *   • katalog sahifasining o'zi (`/reports`) — barcha hisobotlar `perms` lari birlashmasiga. Katalog kartalari
 *     ochiladigan hisobotlargagina chiqadi, `/api/reports/summary` esa raqamlarni o'zi ruxsat bo'yicha kesadi;
 *   • hisobot ichida O'Z ruxsati bilan ochiladigan oynalar (REPORT_INNER_SKIP) hisobot ruxsatiga qo'shilmaydi.
 * Katalog va `ReportView` bir-biriga mos kelmasa, skript to'xtaydi.
 */
const REPORT_VIEW = "components/v2/reports/ReportView.tsx";
const REPORT_CATALOG = "lib/reportsCatalog.ts";
const REPORT_INNER_SKIP = [
  // «Qarzdorlar»dagi SMS tugmasi `canSms` (SMS sahifalari) bilan chiqadi — app/(app)/reports/[slug]/page.tsx.
  "components/v2/students/SmsDialogV2.tsx",
];
const REPORT_INNER_SKIP_ABS = new Set(REPORT_INNER_SKIP.map((f) => path.join(ROOT, f)));

function reportSections() {
  const cat = read(path.join(ROOT, REPORT_CATALOG));
  const from = cat.indexOf("export const REPORTS"), to = cat.indexOf("export interface ReportLink");
  if (from < 0 || to < from) throw new Error(`${REPORT_CATALOG}: REPORTS ro'yxati topilmadi`);
  const permsOf = new Map();
  for (const m of cat.slice(from, to).matchAll(/slug:\s*"([^"]+)"[\s\S]*?perms:\s*\[([^\]]*)\]/g)) {
    permsOf.set(m[1], [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]));
  }
  const viewFile = path.join(ROOT, REPORT_VIEW);
  const view = read(viewFile);
  const fileOf = new Map([...view.matchAll(/import\s+(\w+)[^;]*?from\s+["']([^"']+)["']/g)].map((m) => [m[1], resolveImport(m[2], viewFile)]));
  const files = new Map();
  const seen = new Set();
  for (const [, slug, comp] of view.matchAll(/case\s+"([^"]+)":\s*return\s+<(\w+)/g)) {
    const perms = permsOf.get(slug), file = fileOf.get(comp);
    if (!perms?.length || !file) throw new Error(`${REPORT_VIEW}: «${slug}» (${comp}) katalogda yoki importlarda yo'q`);
    seen.add(slug);
    if (!files.has(file)) files.set(file, new Set());
    for (const p of perms) files.get(file).add(p);
  }
  const missing = [...permsOf.keys()].filter((s) => !seen.has(s));
  if (missing.length) throw new Error(`${REPORT_VIEW} da yo'q hisobotlar: ${missing.join(", ")}`);
  return { files, all: [...new Set([...permsOf.values()].flat())].sort() };
}
const REPORTS = reportSections();
for (const [file, keys] of REPORTS.files) {
  if (SECTION_GATED_ABS.has(file)) throw new Error(`Hisobot SECTION_GATED da ham bor: ${path.relative(ROOT, file)}`);
  SECTION_GATED_ABS.set(file, [...keys].sort());
}
/** Bo'lim ruxsatli fayl ichida, o'z ruxsati bilan ochiladigan va shu bo'limga qo'shilmaydigan fayllar. */
const SECTION_SKIP = new Map([...REPORTS.files.keys()].map((f) => [f, REPORT_INNER_SKIP_ABS]));
/** Segment nomi o'rniga beriladigan kalitlar (`/reports` hech kimda yo'q — yuqoriga qarang). */
const SEGMENT_KEYS = { "/reports": REPORTS.all };

for (const f of [...SECTION_GATED_ABS.keys(), ...SHELL_SKIP_ABS, ...REPORT_INNER_SKIP_ABS]) {
  if (!fs.existsSync(f)) throw new Error(`SECTION_GATED / SHELL_SKIP / REPORT_INNER_SKIP: fayl yo'q — ${path.relative(ROOT, f)}`);
}

function collect(entry, seen = new Set(), refs = new Set(), skip = null) {
  if (seen.has(entry)) return refs;
  seen.add(entry);
  for (const r of apiRefsIn(entry)) refs.add(r);
  for (const m of read(entry).matchAll(/from\s+["']([^"']+)["']/g)) {
    const r = resolveImport(m[1], entry);
    if (!r || r.includes(`${path.sep}app${path.sep}api${path.sep}`)) continue;
    if (SECTION_GATED_ABS.has(r) || skip?.has(r)) continue;
    collect(r, seen, refs, skip);
  }
  return refs;
}

const appDir = path.join(ROOT, "app", "(app)");
const bySegment = new Map();
for (const p of walk(appDir).filter((x) => /page\.tsx?$/.test(x))) {
  const seg = "/" + path.relative(appDir, p).replace(/\\/g, "/").split("/")[0];
  if (seg.startsWith("/[")) continue; // [view] — "hali qurilmagan" o'rin egallovchi
  if (INTERNALLY_GATED.has(seg)) continue;
  if (!bySegment.has(seg)) bySegment.set(seg, new Set());
  for (const r of collect(p)) bySegment.get(seg).add(r);
}
// Bo'lim ruxsati bilan ochiladigan oynalar — o'z bo'limlariga (yuqoridagi SECTION_GATED).
for (const [file, keys] of SECTION_GATED_ABS) {
  const refs = collect(file, new Set(), new Set(), SECTION_SKIP.get(file) ?? null);
  for (const k of keys) {
    if (!bySegment.has(k)) bySegment.set(k, new Set());
    for (const r of refs) bySegment.get(k).add(r);
  }
}

// Qobiq (Navbar/Sidebar) HAR BIR sahifada — u so'ragan API bloklanmaydi.
const shellRefs = new Set();
for (const f of ["components/shared/AppShell.tsx", "app/(app)/layout.tsx"]) {
  for (const r of collect(path.join(ROOT, f), new Set(), new Set(), SHELL_SKIP_ABS)) shellRefs.add(r);
}

// Havola route naqshiga mos keladimi (segment soni ham teng bo'lishi shart).
//
// Havoladagi `*` (kodda `${...}` bo'lgan joy) FAQAT dinamik `[...]`
// segmentga mos keladi. Aks holda `/api/hr-employees/${id}` havolasi
// `/api/hr-employees/import` route'iga ham "mos" kelib, ommaviy import
// endpointini kerak bo'lmagan sahifaga ochib qo'yardi.
// Aynan shu yo'lda STATIK route bor bo'lsa — havola faqat o'shanga
// bog'lanadi, dinamik qo'shnisiga emas.
//
// NIMA NOTO'G'RI EDI: `/api/hr-employees/ref` havolasi dinamik
// `/api/hr-employees/[id]` route'iga ham "mos" kelardi (dinamik segment
// har qanday matnni yutadi). `ref` esa qobiqdagi ALWAYS_ALLOWED
// sahifadan chaqiriladi, ya'ni XODIM PROFILI (`[id]`) jimgina
// "sessiya yetarli" darajasiga tushib qolardi — GET, PATCH va DELETE
// bilan birga. Buni faqat `git diff` da sezish mumkin edi.
const STATIC_ROUTES = new Set(apiRoutes.filter((r) => !r.includes("[")));

function matches(route, ref) {
  const rp = route.split("/").filter(Boolean);
  const fp = ref.split("/").filter(Boolean);
  if (rp.length !== fp.length) return false;
  if (route.includes("[") && STATIC_ROUTES.has("/" + fp.join("/"))) return false;
  for (let i = 0; i < rp.length; i++) {
    if (fp[i] === "*") {
      if (!rp[i].startsWith("[")) return false;
      continue;
    }
    if (rp[i].startsWith("[")) continue; // dinamik segment — nima bo'lsa ham mos
    if (rp[i] !== fp[i]) return false;
  }
  return true;
}

const publicSet = new Set(PUBLIC);
const sharedExtra = new Set(SHARED_EXTRA);
const shared = [];
const gated = {};

for (const route of apiRoutes) {
  if (publicSet.has(route)) continue;
  if (MANUAL[route]) { gated[route] = MANUAL[route]; continue; }

  const inShell = [...shellRefs].some((r) => matches(route, r));
  if (inShell || sharedExtra.has(route)) { shared.push(route); continue; }

  const pages = [...bySegment].filter(([, refs]) => [...refs].some((r) => matches(route, r))).map(([s]) => s);
  if (pages.length === 0) { shared.push(route); continue; }

  const keys = [...new Set(pages.flatMap((s) => SEGMENT_KEYS[s] ?? [ROUTE_ALIASES[s] ?? s]))];
  // Ro'yxatda HAR DOIM ochiq sahifa bo'lsa, bu API'ni hamma ishlatadi.
  if (keys.some((k) => ALWAYS_ALLOWED.has(k))) { shared.push(route); continue; }
  gated[route] = keys.sort();
}

// ── Yozish ───────────────────────────────────────────────────────────────

const q = (s) => JSON.stringify(s);
const lines = [];
lines.push("// AVTOMATIK GENERATSIYA QILINGAN — QO'LDA TAHRIRLAMANG.");
lines.push("// Yangilash: node scripts/gen-api-permissions.mjs");
lines.push("//");
lines.push("// Har bir /api/* route'i uni ishlatadigan sahifalarga bog'langan. Xodim");
lines.push("// shu sahifalardan KAMIDA BITTASINI ko'ra olsa, route ochiq bo'ladi.");
lines.push("// Qo'lda beriladigan qarorlar (ommaviy route'lar va h.k.) skript ichida.");
lines.push("");
lines.push("/** Sessiyasiz ochiq route'lar. */");
lines.push(`export const PUBLIC_API: readonly string[] = [\n${PUBLIC.map((r) => `  ${q(r)},`).join("\n")}\n];`);
lines.push("");
lines.push("/** Faqat shu HTTP metodlar uchun sessiyasiz ochiq. */");
lines.push("export const PUBLIC_API_METHODS: Record<string, readonly string[]> = {");
for (const [k, v] of Object.entries(PUBLIC_METHODS)) lines.push(`  ${q(k)}: [${v.map(q).join(", ")}],`);
lines.push("};");
lines.push("");
lines.push("/** Sessiya yetarli — qo'shimcha ruxsat talab qilinmaydi. */");
lines.push(`export const SHARED_API: readonly string[] = [\n${shared.sort().map((r) => `  ${q(r)},`).join("\n")}\n];`);
lines.push("");
lines.push("/** Route → kerakli ruxsatlar. Xodimda ULARDAN BITTASI bo'lsa yetarli. */");
lines.push("export const API_PERMISSIONS: Record<string, readonly string[]> = {");
for (const r of Object.keys(gated).sort()) lines.push(`  ${q(r)}: [${gated[r].map(q).join(", ")}],`);
lines.push("};");
lines.push("");

const target = path.join(ROOT, "lib", "apiPermissions.generated.ts");
const prev = fs.existsSync(target) ? read(target) : "";
const next = lines.join("\r\n");
fs.writeFileSync(target, next);
console.log(`${prev === next ? "o'zgarmadi" : "YANGILANDI"}: lib/apiPermissions.generated.ts`);
console.log(`  ommaviy: ${PUBLIC.length}   sessiya: ${shared.length}   ruxsatli: ${Object.keys(gated).length}   jami: ${apiRoutes.length}`);
