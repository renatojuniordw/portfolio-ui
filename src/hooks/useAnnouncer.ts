"use client";

import * as React from "react";

/** Texto para a região aria-live; limpa antes para o leitor repetir mensagens iguais. */
export function useAnnouncer() {
  const [announcement, setAnnouncement] = React.useState("");

  const announce = React.useCallback((text: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(text));
  }, []);

  return { announcement, announce };
}
