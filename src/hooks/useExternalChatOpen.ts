"use client";

import * as React from "react";
import { consumePendingChatOpen, TINHO_OPEN_EVENT, type TinhoOpenDetail } from "@/lib/chat/sources";

/**
 * Permite abrir o Tinho a partir de fora (terminal `ask [pergunta]`, paleta),
 * inclusive se o comando rodar antes do chunk dinâmico do ChatWidget montar.
 */
export function useExternalChatOpen(onOpen: (question?: string) => void) {
  const onOpenRef = React.useRef(onOpen);
  React.useLayoutEffect(() => {
    onOpenRef.current = onOpen;
  });

  React.useEffect(() => {
    const pending = consumePendingChatOpen();
    if (pending) onOpenRef.current(pending.question);

    function handleExternalOpen(e: Event) {
      const detail = consumePendingChatOpen() ?? (e as CustomEvent<TinhoOpenDetail>).detail ?? {};
      onOpenRef.current(detail.question);
    }
    window.addEventListener(TINHO_OPEN_EVENT, handleExternalOpen);
    return () => window.removeEventListener(TINHO_OPEN_EVENT, handleExternalOpen);
  }, []);
}
