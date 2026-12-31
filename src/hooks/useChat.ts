"use client";

import * as React from "react";
import { citedSources } from "@/lib/chat/sources";
import {
  canSend,
  createId,
  errorText,
  loadStoredMessages,
  saveStoredMessages,
  toHistory,
  type Message,
} from "@/lib/chat/messages";
import { sendChatFeedback, streamChat } from "@/lib/chat/stream";
import type { ChatSource } from "@/lib/hub/types";

/** Estado da conversa: streaming, persistência e feedback. Não sabe nada de UI. */
export function useChat(announce: (text: string) => void) {
  const [messages, setMessages] = React.useState<Message[]>(loadStoredMessages);
  const [busy, setBusy] = React.useState(false);
  const abortRef = React.useRef<AbortController | null>(null);
  const ratingInFlightRef = React.useRef<Set<string>>(new Set());

  // Cancela stream em andamento ao desmontar.
  React.useEffect(() => () => abortRef.current?.abort(), []);

  // Persiste histórico apenas quando fora de streaming para evitar escrita por token.
  React.useEffect(() => {
    if (!busy) saveStoredMessages(messages);
  }, [messages, busy]);

  const patchById = React.useCallback((id: string, patch: Partial<Message>) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  async function ask(question: string, page?: string) {
    const trimmed = question.trim();
    if (abortRef.current || !canSend(trimmed)) return;

    const history = toHistory(messages);

    const userMsg: Message = { id: createId(), role: "user", text: trimmed };
    const assistantId = createId();
    const assistantPlaceholder: Message = { id: assistantId, role: "assistant", text: "" };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);

    const ac = new AbortController();
    abortRef.current = ac;
    setBusy(true);

    let text = "";
    let sources: ChatSource[] = [];
    try {
      for await (const ev of streamChat({ message: trimmed, history, page }, ac.signal)) {
        if (ev.type === "meta") {
          patchById(assistantId, { traceId: ev.traceId });
        } else if (ev.type === "sources") {
          sources = ev.sources;
        } else if (ev.type === "token") {
          text += ev.text;
          patchById(assistantId, { text });
        } else if (ev.type === "error") {
          throw new Error(ev.message);
        }
      }
      if (!text) throw new Error("empty");
      patchById(assistantId, { text, sources: citedSources(text, sources) });
    } catch (e) {
      if (ac.signal.aborted) {
        patchById(assistantId, {
          text: text ? `${text}\n\n(resposta interrompida)` : "Resposta interrompida.",
          error: true,
          retryQuestion: trimmed,
        });
        announce("Resposta interrompida.");
      } else {
        const msg = errorText(e);
        patchById(assistantId, {
          text: msg,
          error: true,
          retryQuestion: trimmed,
        });
        announce(msg);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  const stop = () => abortRef.current?.abort();

  async function rate(id: string, rating: 1 | -1) {
    const target = messages.find((m) => m.id === id);
    if (!target?.traceId || target.rating || ratingInFlightRef.current.has(id)) return;
    ratingInFlightRef.current.add(id);
    patchById(id, { rating });
    try {
      const ok = await sendChatFeedback(target.traceId, rating);
      if (ok) {
        announce("Obrigado pelo feedback.");
      } else {
        patchById(id, { rating: undefined });
        announce("Não foi possível enviar o feedback.");
      }
    } finally {
      ratingInFlightRef.current.delete(id);
    }
  }

  function clear() {
    if (busy) return;
    setMessages([]);
    saveStoredMessages([]);
  }

  return { messages, busy, ask, stop, rate, clear };
}
