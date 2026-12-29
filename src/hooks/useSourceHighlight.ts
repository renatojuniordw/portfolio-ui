"use client";

import * as React from "react";
import { sourceElementId } from "@/components/ui/chat/ChatSources";

/** Quais listas de fontes estão abertas e qual citação está destacada. */
export function useSourceHighlight(announce: (text: string) => void, reduceMotion: boolean | null) {
  const [expandedSources, setExpandedSources] = React.useState<Record<string, boolean>>({});
  const [highlightedSource, setHighlightedSource] = React.useState<{ messageId: string; n: number } | null>(null);

  const setSourcesOpen = React.useCallback((messageId: string, open: boolean) => {
    setExpandedSources((prev) => (prev[messageId] === open ? prev : { ...prev, [messageId]: open }));
  }, []);

  const handleCitationClick = React.useCallback(
    (messageId: string, n: number) => {
      setExpandedSources((prev) => ({ ...prev, [messageId]: true }));
      setHighlightedSource({ messageId, n });
      announce(`Fonte ${n} destacada.`);
      requestAnimationFrame(() => {
        const target = document.getElementById(sourceElementId(messageId, n));
        target?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
      });
      window.setTimeout(() => {
        setHighlightedSource((current) => (current?.messageId === messageId && current.n === n ? null : current));
      }, 2400);
    },
    [announce, reduceMotion],
  );

  const resetSources = React.useCallback(() => {
    setExpandedSources({});
    setHighlightedSource(null);
  }, []);

  return { expandedSources, highlightedSource, setSourcesOpen, handleCitationClick, resetSources };
}
