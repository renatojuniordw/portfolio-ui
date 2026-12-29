"use client";

import * as React from "react";

/** Acompanha o fim do log durante o stream, a menos que o usuário tenha rolado para cima. */
export function useStickToBottom(content: unknown, open: boolean, reduceMotion: boolean | null) {
  const [showScrollBottom, setShowScrollBottom] = React.useState(false);
  const logRef = React.useRef<HTMLDivElement>(null);
  const shouldStickToBottomRef = React.useRef(true);

  React.useEffect(() => {
    const el = logRef.current;
    if (!el || !shouldStickToBottomRef.current) return;
    el.scrollTop = el.scrollHeight;
  }, [content, open]);

  function handleLogScroll() {
    const el = logRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const nearBottom = distanceFromBottom < 64;
    shouldStickToBottomRef.current = nearBottom;
    setShowScrollBottom(!nearBottom);
  }

  function scrollToBottom() {
    const el = logRef.current;
    if (!el) return;
    shouldStickToBottomRef.current = true;
    setShowScrollBottom(false);
    el.scrollTo({ top: el.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" });
  }

  /** Volta a acompanhar o fim (nova pergunta ou conversa limpa). */
  function stickToBottom() {
    shouldStickToBottomRef.current = true;
    setShowScrollBottom(false);
  }

  return { logRef, showScrollBottom, handleLogScroll, scrollToBottom, stickToBottom };
}
