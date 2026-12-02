"use client";

import { useEffect, useState } from "react";
import { fetchJson } from "@/lib/fetchJson";

// «Bildirishnoma sozlamalari» (/my-notifications) va qo'ng'iroq oynasi (shell/NotificationsPopoverV2.tsx) o'rtasidagi
// yengil bog'lanish: sahifada switch bosilsa, ochiq qobiqdagi oyna sahifa yangilanmasdan biladi.

const EVENT = "v2:notify-prefs";
const EMPTY: ReadonlySet<string> = new Set();

/** Sahifa: tanlov saqlandi — o'chirilgan hodisalar kalitlari. */
export function emitNotifyPrefs(off: string[]) {
  window.dispatchEvent(new CustomEvent<string[]>(EVENT, { detail: off }));
}

/**
 * Qo'ng'iroq oynasi uchun: xodim o'chirgan hodisalar (GET /api/my-notifications?lite=1, qobiq yuklanganda bir marta).
 * Hozir faqat «announcements» o'qiladi — «E'lonlar» varag'idagi «yangi» nuqtasi; lid manbasini server o'zi kesadi.
 */
export function useNotifyOff(): ReadonlySet<string> {
  const [off, setOff] = useState<ReadonlySet<string>>(EMPTY);
  useEffect(() => {
    let alive = true;
    let fresh = false;
    fetchJson<{ ok: true; off: string[] }>("/api/my-notifications?lite=1")
      .then((d) => {
        if (alive && !fresh) setOff(new Set(d.off));
      })
      .catch(() => {
        /* bilinmasa — hammasi yoqiq (avvalgi holat) */
      });
    const onPrefs = (e: Event) => {
      fresh = true;
      setOff(new Set((e as CustomEvent<string[]>).detail ?? []));
    };
    window.addEventListener(EVENT, onPrefs);
    return () => {
      alive = false;
      window.removeEventListener(EVENT, onPrefs);
    };
  }, []);
  return off;
}
