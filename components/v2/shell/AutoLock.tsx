"use client";

import { useEffect, useRef } from "react";

// AVTOMATIK EKRAN QULFI (37-qism, Mening hisobim → Xavfsizlik → «Avtomatik qulflash»). Sozlama har xodimda
// (`users.prefs.autoLockMin`, /api/my-account?lite=1); 0 — o'chiq. Sichqoncha, klaviatura, bosish va aylantirish
// harakati hisoblanadi; boshqa oynada ishlayotgan bo'lsa ham (vaqt `localStorage` da umumiy) bitta oyna qulflamaydi.
// Belgilangan daqiqa harakatsiz o'tsa — /api/auth/lock va /lock sahifasi (ochiq oyna ma'lumoti brauzerda qoladi).
//
// ILOVA QULFI (PIN, 37-qism «Ilova qulfi (PIN) · Telefon»): shu qurilma sessiyasida PIN bo'lsa (lite javobidagi
// `pin`; Mening hisobim'da o'rnatilganda/o'chirilganda — `PIN_EVENT` hodisasi) ilova FONGA ketib
// (visibilitychange → hidden) BG_LOCK_MS dan ko'p o'tib qaytilsa — qulflanadi, ochish PIN bilan.
//   • Nega 1 daqiqa, autoLockMin emas: autoLockMin — kompyuterdagi HARAKATSIZLIK (5–60 daq, sukut o'chiq); telefonda
//     ilovadan chiqish = qurilmani qo'ldan qo'yish. Bank ilovalari kabi qisqa vaqt; PIN 4 raqam — ochish arzon, Telegram
//     yoki qo'ng'iroqqa chiqib darhol qaytishda esa so'ralmaydi. PIN yoqish — shu xatti-harakatga roziligi.
//   • Boshqa CRM oynasida (vkladkada) ish davom etgan bo'lsa (umumiy `last-activity` yangi) — qulflamaydi.
//   • Telefon fondagi sahifani o'chirib yuborsa — keyingi ochilishda `HIDDEN_AT_KEY` bo'yicha tekshiriladi.
// PIN yo'q bo'lsa avvalgi xatti-harakat o'zgarmaydi.

export const LAST_ACTIVITY_KEY = "tizimli:last-activity";
/** Sahifa fonga ketgan payt (telefon uni o'chirib qo'ysa — qayta ochilganda o'qiladi). */
export const HIDDEN_AT_KEY = "tizimli:hidden-at";
/** `window.dispatchEvent(new CustomEvent(PIN_EVENT, { detail: true|false }))` — PIN yoqildi/o'chirildi. */
export const PIN_EVENT = "tizimli:pin";
const BG_LOCK_MS = 60_000;

const KEY = LAST_ACTIVITY_KEY;
const now = () => Date.now();
const readNum = (k: string) => {
  try {
    return Number(localStorage.getItem(k)) || 0;
  } catch {
    return 0;
  }
};

export default function AutoLock() {
  const minRef = useRef(0);
  const pinRef = useRef(false);

  useEffect(() => {
    let off = false;
    let locking = false;
    let id = 0;
    // Oldingi ochilishdan qolgan holat — `mark()` uni yozib yuborishidan OLDIN o'qiladi.
    const prevLast = readNum(KEY);
    const prevHidden = readNum(HIDDEN_AT_KEY);
    try {
      localStorage.removeItem(HIDDEN_AT_KEY);
    } catch {}
    const lock = (hide = false) => {
      if (locking) return;
      locking = true;
      window.clearInterval(id);
      // Fondan qaytganda — qulf sahifasi ochilguncha ichkarini ko'rsatmaymiz.
      if (hide) document.documentElement.style.visibility = "hidden";
      void fetch("/api/auth/lock", { method: "POST" })
        .catch(() => null)
        .then(() => window.location.assign("/lock"));
    };
    /** `since` dan beri (va boshqa CRM oynalaridagi oxirgi harakatdan beri) BG_LOCK_MS o'tdimi. */
    const awayLong = (since: number, last: number) => since > 0 && now() - Math.max(since, last) >= BG_LOCK_MS;

    void fetch("/api/my-account?lite=1", { cache: "no-store" })
      .then((r) => r.json())
      .then((j) => {
        if (off || !j?.ok) return;
        minRef.current = Number(j.prefs?.autoLockMin) || 0;
        pinRef.current = j.pin === true;
        if (pinRef.current && document.visibilityState === "visible" && awayLong(prevHidden, prevLast)) lock(true);
      })
      .catch(() => {});
    const mark = () => {
      try {
        localStorage.setItem(KEY, String(now()));
      } catch {}
    };
    mark();
    let last = 0;
    const onAct = () => {
      if (now() - last > 5000) {
        last = now();
        mark();
      }
    };
    const evs = ["mousemove", "keydown", "pointerdown", "wheel", "touchstart"] as const;
    evs.forEach((e) => window.addEventListener(e, onAct, { passive: true }));

    // Fonga ketish / qaytish — faqat PIN yoqilgan qurilmada.
    let hiddenAt = 0;
    const onVis = () => {
      if (!pinRef.current || locking) {
        hiddenAt = 0;
        return;
      }
      if (document.visibilityState === "hidden") {
        hiddenAt = now();
        try {
          localStorage.setItem(HIDDEN_AT_KEY, String(hiddenAt));
        } catch {}
        return;
      }
      const away = hiddenAt;
      hiddenAt = 0;
      try {
        localStorage.removeItem(HIDDEN_AT_KEY);
      } catch {}
      if (awayLong(away, readNum(KEY))) lock(true);
      else if (away) mark();
    };
    document.addEventListener("visibilitychange", onVis);
    const onPin = (e: Event) => {
      pinRef.current = (e as CustomEvent<boolean>).detail === true;
    };
    window.addEventListener(PIN_EVENT, onPin);

    const startTimer = () =>
      window.setInterval(() => {
        const min = minRef.current;
        if (!min) return;
        let at = now();
        try {
          at = Number(localStorage.getItem(KEY)) || now();
        } catch {}
        if (now() - at >= min * 60_000) lock();
      }, 20_000);
    id = startTimer();

    // Qulfdan keyin brauzer «orqaga» bilan shu sahifani XOTIRADAN tiklasa (bfcache — skript ham, yashirish ham
    // o'sha holicha qoladi): qulf hali ochilmagan bo'lsa (API 401 «Ekran qulflangan») — qaytadan /lock; ochilgan
    // bo'lsa — sahifa ko'rsatiladi va taymer qayta yuradi (yozilgan ma'lumot saqlanadi).
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted || !locking) return;
      void fetch("/api/my-account?lite=1", { cache: "no-store" })
        .then((r) => r.status)
        .catch(() => 0)
        .then((status) => {
          if (status === 401) return window.location.assign("/lock");
          document.documentElement.style.visibility = "";
          locking = false;
          id = startTimer();
        });
    };
    window.addEventListener("pageshow", onShow);
    return () => {
      off = true;
      window.clearInterval(id);
      evs.forEach((e) => window.removeEventListener(e, onAct));
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener(PIN_EVENT, onPin);
      window.removeEventListener("pageshow", onShow);
    };
  }, []);
  return null;
}
