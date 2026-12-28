"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BackButton() {
  const router = useRouter();
  return (
    <Button
      size="lg"
      variant="outline"
      className="px-8 rounded-full font-medium border-border text-text hover:bg-surface-1 transition-all w-full sm:w-auto"
      onClick={() => { if (window.history.length > 1) router.back(); else router.push("/"); }}
    >
      <ArrowLeft size={18} className="mr-2" aria-hidden="true" />
      Voltar
    </Button>
  );
}
