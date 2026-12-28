"use client";

import { useIsClient } from "@/hooks/useIsClient";

/** Posts do Instagram incorporados (`videos` no arquivo do case). */
export function VideoGallery({ urls }: { urls: string[] }) {
  const isMounted = useIsClient();

  return (
    <div className="space-y-4">
      <span className="text-xs text-muted uppercase font-bold tracking-widest block mb-4">Vídeos & Reels</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {isMounted &&
          urls.map((url, i) => (
            <div
              key={url}
              className="aspect-[9/16] rounded-lg overflow-hidden bg-surface-1 border border-border group relative"
            >
              <iframe
                src={`${url}${url.endsWith("/") ? "" : "/"}embed/`}
                className="w-full h-full border-0"
                allow="encrypted-media"
                title={`Demonstração ${i + 1}`}
              />
            </div>
          ))}
      </div>
    </div>
  );
}
