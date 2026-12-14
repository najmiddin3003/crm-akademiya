"use client";

import "@fontsource-variable/onest/wght.css";
import { useState } from "react";
import { Camera, RefreshCw, ScanFace, Trash2 } from "lucide-react";
import { useT } from "@/components/shared/Language";
import FaceCapture, { type FaceCaptureResult } from "@/components/employees/FaceCapture";
import { sayFaceCue, unlockFaceVoice } from "@/components/employees/faceVoice";
import { primaryBtn, secondaryBtn } from "@/components/v2/ui/buttons";

// YANGI VERSIYA — «YUZ SINOVI» /xodim/yuz-sinov (109-qism). Eski components/employees/FaceTestPage.tsx
// o'rniga. Kamera, yuz aniqlash va jonlilik shu telefonda ishlaydimi — va ikki surat orasidagi
// masofa (chegara 0.5: bir odamniki kichik, boshqasiniki katta). Hech narsa serverga ketmaydi.
// Hisob-kitob (masofa, o'rtacha, tarqalish) eskisidan nusxa; kamera oynasi — o'zgarmagan
// FaceCapture.tsx (uning ichki ko'rinishi eski uslubda qoladi). Eski ko'rinish — `?classic=1`.

const THRESHOLD = 0.5;

function distance(a: readonly number[], b: readonly number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2;
  return Math.sqrt(s);
}

function mean(list: readonly (readonly number[])[]): number[] {
  const out = new Array<number>(list[0]?.length ?? 0).fill(0);
  for (const d of list) for (let i = 0; i < d.length; i++) out[i] += d[i] / list.length;
  return out;
}

function spread(list: readonly (readonly number[])[]): number {
  let max = 0;
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) max = Math.max(max, distance(list[i], list[j]));
  return max;
}

const fmt = (n: number) => n.toFixed(3);

export default function FaceTestPageV2({ liveness }: { liveness: boolean }) {
  const { t, lang } = useT();
  const [results, setResults] = useState<FaceCaptureResult[]>([]);
  const [running, setRunning] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const first = results[0] ? mean(results[0].descriptors) : null;

  return (
    <div data-ui="v2" className="min-h-dvh bg-v2-bg font-v2 text-v2-body text-v2-text">
      <main className="mx-auto max-w-md space-y-4 px-4 py-8">
        <header className="text-center">
          <span className="mx-auto flex size-10 items-center justify-center rounded-v2-md bg-v2-brand-bg text-v2-brand-text" aria-hidden>
            <ScanFace className="size-5" strokeWidth={1.75} />
          </span>
          <h1 className="mt-3 text-[24px] font-semibold leading-8 text-v2-text">{t("Face ID sinovi")}</h1>
          <p className="mt-1 text-v2-body text-v2-text-2">
            {t("Kamera va yuz aniqlash shu telefonda ishlashini tekshiradi. Hech narsa saqlanmaydi.")}
          </p>
        </header>

        {running ? (
          <div className="rounded-v2-lg border border-v2-border bg-v2-surface p-4">
            <FaceCapture
              ui="v2"
              key={attempt}
              purpose="enroll"
              liveness={liveness}
              debug
              onCaptured={(r) => {
                sayFaceCue("done");
                setResults((prev) => [...prev, r]);
                setRunning(false);
              }}
            />
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => {
            unlockFaceVoice(lang);
            setAttempt((a) => a + 1);
            setRunning(true);
          }}
          className={`${primaryBtn} h-11 w-full justify-center`}
        >
          {running ? <RefreshCw className="size-4" strokeWidth={2} aria-hidden /> : <Camera className="size-4" strokeWidth={2} aria-hidden />}
          {running ? t("Qayta boshlash") : results.length ? t("Yana bir surat") : t("Boshlash")}
        </button>

        {results.map((r, i) => {
          const d = first && i > 0 ? distance(first, mean(r.descriptors)) : null;
          return (
            <div key={i} className="flex gap-3 rounded-v2-lg border border-v2-border bg-v2-surface p-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- data: URL, optimallashtirish kerak emas */}
              <img src={r.photo} alt="" className="size-20 shrink-0 rounded-v2-md object-cover" />
              <div className="min-w-0 space-y-0.5 text-v2-caption">
                <p className="text-v2-body font-semibold text-v2-text">{t("{n}-surat", { n: i + 1 })}</p>
                {d !== null && (
                  <p className={`font-semibold ${d <= THRESHOLD ? "text-v2-success" : "text-v2-danger"}`}>
                    {t("1-suratdan masofa: {d}", { d: fmt(d) })} — {d <= THRESHOLD ? t("bir odam") : t("boshqa odam")}
                  </p>
                )}
                <p className="text-v2-text-2">
                  {t("Jonlilik")}: {r.stats.live === "blink" ? t("ko'z yumish") : r.stats.live === "turn" ? t("bosh burish") : t("o'chiq")}
                  {" · "}
                  {t("kadrlar ichidagi farq: {d}", { d: fmt(spread(r.descriptors)) })}
                </p>
                <p className="break-words text-v2-text-3">
                  {`${r.stats.backend} · ${r.stats.loadMs} ms · ${r.stats.frameMs} ms · warm ${r.stats.warmMs} ms · eye ${r.stats.eyeOpen} / ${r.stats.eyeMin} · close ${r.stats.closeMin} ×${r.stats.closures} · live ${r.stats.liveMs} ms`}
                </p>
              </div>
            </div>
          );
        })}

        {results.length > 0 && (
          <button type="button" onClick={() => setResults([])} className={`${secondaryBtn} h-11 w-full justify-center`}>
            <Trash2 className="size-4" strokeWidth={1.75} aria-hidden />
            {t("Tozalash")}
          </button>
        )}
      </main>
    </div>
  );
}
