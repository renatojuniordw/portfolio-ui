"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useAnnouncer } from "@/hooks/useAnnouncer";
import { useChat } from "@/hooks/useChat";
import { useDialogBehavior } from "@/hooks/useDialogBehavior";
import { useExternalChatOpen } from "@/hooks/useExternalChatOpen";
import { useIsMobileViewport } from "@/hooks/useIsMobileViewport";
import { useSourceHighlight } from "@/hooks/useSourceHighlight";
import { useStickToBottom } from "@/hooks/useStickToBottom";
import { canSend } from "@/lib/chat/messages";
import { getSuggestedPrompts } from "@/lib/chat/prompts";
import { ChatComposer } from "./chat/ChatComposer";
import { ChatEmptyState } from "./chat/ChatEmptyState";
import { ChatHeader } from "./chat/ChatHeader";
import { ChatLauncher } from "./chat/ChatLauncher";
import { ChatMessage } from "./chat/ChatMessage";

export function ChatWidget() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const isMobile = useIsMobileViewport();
  const [open, setOpen] = React.useState(false);
  const [value, setValue] = React.useState("");

  const dialogRef = React.useRef<HTMLElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const triggerRef = React.useRef<HTMLButtonElement>(null);

  const { announcement, announce } = useAnnouncer();
  const chat = useChat(announce);
  const sources = useSourceHighlight(announce, reduceMotion);
  const { logRef, showScrollBottom, handleLogScroll, scrollToBottom, stickToBottom } = useStickToBottom(
    chat.messages,
    open,
    reduceMotion,
  );
  const close = React.useCallback(() => setOpen(false), []);
  useDialogBehavior({ open, modal: isMobile, onClose: close, dialogRef, initialFocusRef: inputRef, triggerRef });

  const suggestedPrompts = React.useMemo(() => getSuggestedPrompts(pathname), [pathname]);

  async function ask(question: string) {
    if (chat.busy || !canSend(question)) return;
    stickToBottom();
    await chat.ask(question, pathname ?? undefined);
    inputRef.current?.focus();
  }

  const askRef = React.useRef(ask);
  const rateRef = React.useRef(chat.rate);
  React.useEffect(() => {
    askRef.current = ask;
    rateRef.current = chat.rate;
  });

  const handleRetry = React.useCallback((question: string) => {
    void askRef.current(question);
  }, []);

  const handleRate = React.useCallback((id: string, rating: 1 | -1) => {
    void rateRef.current(id, rating);
  }, []);

  const handleNavigate = React.useCallback(() => {
    if (isMobile) close();
  }, [isMobile, close]);

  useExternalChatOpen((question) => {
    setOpen(true);
    if (question) void ask(question);
  });

  function send() {
    if (chat.busy || !canSend(value)) return;
    setValue("");
    void ask(value);
  }

  function clearConversation() {
    if (chat.busy) return;
    chat.clear();
    sources.resetSources();
    stickToBottom();
    announce("Conversa limpa.");
    inputRef.current?.focus();
  }

  return (
    <div className="print:hidden">
      {/* Anúncios discretos para leitores de tela (cópia, feedback, limpeza, citação). */}
      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>

      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop no mobile para foco claro e fechamento por toque externo. */}
            {isMobile && (
              <motion.div
                key="tinho-backdrop"
                aria-hidden="true"
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={close}
                className="fixed inset-0 z-[55] bg-black/50 backdrop-blur-[2px] sm:hidden"
              />
            )}

            <motion.section
              ref={dialogRef}
              key="tinho-dialog"
              id="tinho-chat-dialog"
              role="dialog"
              aria-modal={isMobile ? true : undefined}
              aria-labelledby="tinho-chat-title"
              aria-describedby="tinho-chat-subtitle"
              initial={reduceMotion ? false : isMobile ? { opacity: 0, y: 24 } : { opacity: 0, y: 12, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reduceMotion ? { opacity: 0 } : isMobile ? { opacity: 0, y: 24 } : { opacity: 0, y: 8, scale: 0.98 }
              }
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              style={
                isMobile
                  ? undefined
                  : {
                      right: "max(1.5rem, env(safe-area-inset-right))",
                      bottom: "calc(max(1.5rem, env(safe-area-inset-bottom)) + 7.25rem)",
                    }
              }
              className="fixed inset-x-0 bottom-0 z-[60] flex h-[88dvh] max-h-[88dvh] flex-col overflow-hidden rounded-t-2xl border-t border-border bg-bg text-sm text-text shadow-[var(--shadow-2)] sm:inset-x-auto sm:h-[min(36rem,calc(100dvh-9rem))] sm:w-[25rem] sm:rounded-2xl sm:border"
            >
              {/* Alça visual sutil no mobile sheet. */}
              <div className="flex justify-center pt-2 sm:hidden" aria-hidden="true">
                <span className="h-1 w-10 rounded-full bg-border" />
              </div>

              <ChatHeader
                busy={chat.busy}
                canClear={chat.messages.length > 0}
                onClear={clearConversation}
                onClose={close}
              />

              {/* Área de mensagens */}
              <div className="relative min-h-0 flex-1">
                <div
                  ref={logRef}
                  role="log"
                  aria-live={chat.busy ? "off" : "polite"}
                  aria-busy={chat.busy}
                  aria-relevant="additions text"
                  aria-label="Histórico da conversa com o Tinho"
                  onScroll={handleLogScroll}
                  // rolável por teclado; o contorno vai para dentro, senão o painel o corta
                  tabIndex={0}
                  className="focus-visible:-outline-offset-2 h-full space-y-4 overflow-y-auto px-4 py-4"
                >
                  {chat.messages.length === 0 ? (
                    <ChatEmptyState prompts={suggestedPrompts} onPick={(prompt) => void ask(prompt)} />
                  ) : (
                    chat.messages.map((m, index) => (
                      <ChatMessage
                        key={m.id}
                        message={m}
                        busy={chat.busy}
                        streaming={chat.busy && index === chat.messages.length - 1 && m.role === "assistant"}
                        sourcesOpen={Boolean(sources.expandedSources[m.id])}
                        highlighted={sources.highlightedSource?.messageId === m.id ? sources.highlightedSource.n : null}
                        onRetry={handleRetry}
                        onRate={handleRate}
                        onCite={sources.handleCitationClick}
                        onToggleSources={sources.setSourcesOpen}
                        onNavigate={handleNavigate}
                        announce={announce}
                      />
                    ))
                  )}
                </div>

                {/* Botão flutuante para voltar ao final quando o usuário rola para cima */}
                {showScrollBottom && (
                  <button
                    type="button"
                    onClick={scrollToBottom}
                    aria-label="Ir para as mensagens mais recentes"
                    className="absolute right-4 bottom-3 flex h-8 items-center gap-1 rounded-full border border-border bg-bg/95 px-2.5 text-xs font-medium text-text shadow-[var(--shadow-1)] transition-colors hover:bg-surface-1"
                  >
                    <ArrowDown className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                    <span>Recentes</span>
                  </button>
                )}
              </div>

              <ChatComposer
                ref={inputRef}
                value={value}
                busy={chat.busy}
                onChange={setValue}
                onSend={send}
                onStop={chat.stop}
              />
            </motion.section>
          </>
        )}
      </AnimatePresence>

      <ChatLauncher
        ref={triggerRef}
        open={open}
        hasHistory={chat.messages.length > 0}
        onToggle={() => setOpen((v) => !v)}
      />
    </div>
  );
}
