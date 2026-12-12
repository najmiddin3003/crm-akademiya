"use client";

import { useEffect, useRef, useState } from "react";
import { MessageSquare, SendHorizontal, X } from "lucide-react";
import { useEscapeClose } from "@/hooks/useEscapeClose";
import { useModalClose } from "@/components/ui/Modal";
import { useT } from "@/components/shared/Language";
import { TextInput } from "@/components/v2/form/fields";
import type { OrderMessage } from "@/components/orders/OrderMessagePanel";

// YANGI VERSIYA — «IZOHLAR» paneli: o'ng-pastki burchakda ochiladigan kichik
// izoh oynasi. components/orders/OrderMessagePanel.tsx o'rniga (eski fayl
// o'zgarmagan — v1 ishlatadi), 12.12.2026, 71-qism. Ochilish/yopilish
// animatsiyasi (`ui-dock-in/out`) va Esc eskisi bilan bir xil.

export default function LeadNotesPanelV2({
  title,
  messages,
  onClose,
  onSend,
  loading = false,
}: {
  title: string;
  messages: OrderMessage[];
  onClose: () => void;
  onSend: (text: string) => void;
  loading?: boolean;
}) {
  const { t } = useT();
  const [text, setText] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);
  const { closing, close } = useModalClose(onClose, "drawer");
  useEscapeClose(close);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [messages.length]);

  const send = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText("");
  };

  return (
    <div
      data-ui="v2"
      className={`fixed bottom-5 right-5 z-150 flex h-[420px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-v2-lg border border-v2-border bg-v2-surface font-v2 text-v2-text shadow-v2-md ${closing ? "ui-dock-out" : "ui-dock-in"}`}
    >
      <div className="flex shrink-0 items-center gap-2.5 border-b border-v2-border px-4 py-3">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-v2-md bg-v2-brand-bg text-v2-brand-text">
          <MessageSquare className="size-4" strokeWidth={1.75} aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-v2-caption text-v2-text-2">{t("Izohlar")}</div>
          <div className="truncate text-v2-body font-semibold text-v2-text">{title}</div>
        </div>
        <button
          type="button"
          onClick={close}
          aria-label={t("Yopish")}
          title={t("Yopish")}
          className="-mr-1.5 inline-flex size-8 shrink-0 items-center justify-center rounded-v2-md text-v2-text-2 transition-colors hover:bg-v2-surface-2 hover:text-v2-text focus-visible:outline-none focus-visible:shadow-v2-focus"
        >
          <X className="size-4" strokeWidth={1.75} />
        </button>
      </div>

      <div ref={bodyRef} className="min-h-0 flex-1 space-y-2 overflow-y-auto p-3">
        {loading && <p className="py-6 text-center text-v2-small text-v2-text-2">{t("Yuklanmoqda…")}</p>}
        {!loading && messages.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-8 text-v2-small text-v2-text-2">
            <MessageSquare className="size-6 text-v2-text-3" strokeWidth={1.5} aria-hidden />
            {t("Hali izoh yo'q")}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className="ml-auto max-w-[85%] rounded-v2-md bg-v2-brand-bg px-3 py-2 text-v2-small">
            <div className="whitespace-pre-wrap break-words">{m.text}</div>
            <div className="mt-1 text-right text-v2-caption text-v2-text-2">{m.by ? `${m.by} · ${m.time}` : m.time}</div>
          </div>
        ))}
      </div>

      <div className="flex shrink-0 items-center gap-2 border-t border-v2-border p-3">
        <TextInput
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              send();
            }
          }}
          aria-label={t("Izoh")}
          placeholder={t("Izoh qoldirish")}
          className="min-w-0 flex-1"
        />
        <button
          type="button"
          onClick={send}
          disabled={!text.trim()}
          aria-label={t("Yuborish")}
          title={t("Yuborish")}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-v2-brand text-v2-on-brand transition-[filter] hover:brightness-95 focus-visible:outline-none focus-visible:shadow-v2-focus disabled:opacity-50 disabled:hover:brightness-100"
        >
          <SendHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
        </button>
      </div>
    </div>
  );
}
