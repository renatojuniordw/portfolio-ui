"use client";

import dynamic from "next/dynamic";

const CommandPalette = dynamic(
  () => import("@/components/ui/CommandPalette").then((m) => ({ default: m.CommandPalette })),
  { ssr: false, loading: () => <div className="h-11 min-w-11 shrink-0" aria-hidden="true" /> },
);

export function CommandPaletteLoader() {
  return <CommandPalette />;
}
