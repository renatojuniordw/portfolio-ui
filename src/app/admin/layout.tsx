import type { Metadata } from "next";
import type { ReactNode } from "react";

// Todo o painel admin fica fora de índices e pré-visualizações, além dos headers do proxy.
export const metadata: Metadata = {
  robots: { index: false, follow: false, nocache: true, noarchive: true, nosnippet: true, noimageindex: true },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div data-admin-shell className="min-h-[100dvh] bg-bg text-text">
      {children}
    </div>
  );
}
