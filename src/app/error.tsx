"use client";

import { Button } from "@/components/ui/button";
import { Home } from "lucide-react";
import Link from "next/link";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center px-6 pt-24 pb-12 text-center"
    >
      <div role="alert">
        <h1 className="text-6xl font-display font-light text-text mb-6">
          Algo deu errado
      </h1>
      <p className="text-text-secondary mb-8 max-w-md">
        Ocorreu um erro inesperado. Tente novamente ou volte para o início.
      </p>
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Button onClick={reset} variant="primary" size="lg" className="rounded-full">
          Tentar novamente
        </Button>
        <Button variant="outline" size="lg" className="rounded-full" asChild>
          <Link href="/">
            <Home size={18} className="mr-2" aria-hidden="true" />
            Início
          </Link>
        </Button>
      </div>
    </div>
  );
}
