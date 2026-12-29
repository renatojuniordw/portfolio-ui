"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { TerminalPane } from "./TerminalPane";
import { ModalDialog } from "./ModalDialog";
import { openChatWidget } from "@/lib/chat/sources";
import { downloadPDF } from "@/lib/utils";

function isApplePlatform() {
  const nav = navigator as Navigator & { userAgentData?: { platform?: string } };
  const platform = nav.userAgentData?.platform ?? nav.platform ?? "";
  return /mac|iphone|ipad|ipod/i.test(platform);
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const inputRef = React.useRef<HTMLInputElement>(null);
  // Componente carregado só no cliente (ssr: false), então navigator existe.
  const shortcut = isApplePlatform() ? "⌘K" : "Ctrl+K";

  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key.toLowerCase() !== "k" || !(e.metaKey || e.ctrlKey)) return;
      // Não abre o terminal por cima de outro modal (ex.: menu mobile).
      if (document.querySelector("dialog[open]:not(#terminal-dialog)")) return;
      e.preventDefault();
      setOpen((prev) => !prev);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const runCommand = React.useCallback((command: () => void) => {
    setOpen(false);
    try {
      command();
    } catch {
      // command errors are non-critical UX actions
    }
  }, []);

  const toggleTheme = React.useCallback(() => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  }, [resolvedTheme, setTheme]);

  const downloadCv = React.useCallback(() => {
    downloadPDF("/Profile.pdf", "Renato_Bezerra_Curriculo.pdf");
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full border border-border bg-surface-1/80 px-3 text-text transition-colors hover:bg-surface-2 active:scale-[0.97] print:hidden"
        aria-label={`Abrir terminal interativo (${shortcut})`}
        aria-haspopup="dialog"
        aria-controls="terminal-dialog"
        aria-expanded={open}
      >
        <span className="text-xs font-mono font-bold" aria-hidden="true">
          &gt;_
        </span>
        <span
          aria-hidden="true"
          className="hidden xl:inline text-[11px] font-medium text-text-secondary"
        >
          {shortcut}
        </span>
      </button>

      <ModalDialog
        id="terminal-dialog"
        open={open}
        onClose={() => setOpen(false)}
        title="Terminal interativo"
        closeLabel="Fechar terminal"
        initialFocusRef={inputRef}
        className="mx-auto mt-[max(1rem,12dvh)] mb-auto w-[calc(100%-2rem)] max-w-[640px] max-h-[min(36rem,calc(100dvh-max(1rem,12dvh)-1rem))] overflow-hidden rounded-2xl border border-border bg-bg shadow-2xl open:flex flex-col"
      >
        <TerminalPane
          inputRef={inputRef}
          onNavigate={(path) => runCommand(() => router.push(path))}
          toggleTheme={() => runCommand(toggleTheme)}
          setTheme={(t) => runCommand(() => setTheme(t))}
          onDownloadCv={() => runCommand(downloadCv)}
          onOpenChat={(question) => runCommand(() => openChatWidget(question))}
        />
      </ModalDialog>
    </>
  );
}
