"use client";

import { useIsClient } from "@/hooks/useIsClient";
import { safeInstagramUrl } from "@/lib/safe-url";

/** Posts do Instagram incorporados (`videos` no arquivo do case). */
export function VideoGallery({ urls }: { urls: string[] }) {
  const isMounted = useIsClient();

  const safeUrls = urls.map(safeInstagramUrl).filter((u): u is string => u !== null);
  if (safeUrls.length === 0) return null;

  return (
    <div className="space-y-4">
      <span className="block text-xs font-medium uppercase tracking-widest text-muted">
        Vídeos &amp; Reels
      </span>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {safeUrls.map((url, i) => (
          <div
            key={url}
            className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-border bg-surface-1"
          >
            {isMounted ? (
              <iframe
                src={`${url}${url.endsWith("/") ? "" : "/"}embed/`}
                className="h-full w-full border-0"
                allow="encrypted-media"
                referrerPolicy="no-referrer"
                loading="lazy"
                title={`Demonstração ${i + 1}`}
              />
            ) : (
              <div
                aria-hidden="true"
                className="flex h-full w-full items-center justify-center text-xs text-muted"
              >
                Carregando vídeo…
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
