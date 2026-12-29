"use client";

import Link from "next/link";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const GA_ID = "G-2WSFGQCP27";
const KEY = "analytics-consent";

/** Google Analytics só roda depois do aceite; a escolha fica no localStorage deste navegador. */
const EVENT = "analytics-consent-change";

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};

const read = () => {
  try {
    return window.localStorage.getItem(KEY) ?? "none";
  } catch {
    return "denied";
  }
};

export function Analytics() {
  const consent = useSyncExternalStore(subscribe, read, () => "loading");

  const choose = (value: "granted" | "denied") => {
    try {
      window.localStorage.setItem(KEY, value);
    } catch {
      // sem storage: o aviso volta na próxima visita.
    }
    window.dispatchEvent(new Event(EVENT));
  };

  const pathname = usePathname();

  // /treino é pessoal: sem aviso nem medição.
  if (consent === "loading" || pathname === "/treino") return null;
  if (consent === "granted") {
    return (
      <>
        <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
        </Script>
      </>
    );
  }
  if (consent === "denied") return null;

  return (
    <div
      role="region"
      aria-label="Aviso de analytics"
      className="fixed bottom-24 left-4 right-4 z-50 sm:bottom-4 sm:right-auto max-w-sm rounded-2xl border border-border bg-surface-1 p-4 text-sm text-text-secondary shadow-lg"
    >
      <p>
        Uso o Google Analytics para medir visitas. Só ativa se você aceitar.{" "}
        <Link href="/privacidade" className="underline underline-offset-2 hover:text-text">
          Privacidade
        </Link>
      </p>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="inline-flex min-h-11 items-center rounded-full border border-border bg-bg px-4 font-medium text-text hover:bg-text hover:text-bg"
        >
          Aceitar
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="inline-flex min-h-11 items-center rounded-full px-4 font-medium text-text-secondary hover:text-text"
        >
          Recusar
        </button>
      </div>
    </div>
  );
}

/** Apaga a escolha salva e faz o aviso de consentimento voltar. */
export function ResetConsentButton() {
  return (
    <button
      type="button"
      onClick={() => {
        try {
          window.localStorage.removeItem(KEY);
        } catch {
          // sem storage: não há escolha salva para apagar.
        }
        window.dispatchEvent(new Event(EVENT));
      }}
      className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-medium text-text transition-colors hover:border-text"
    >
      Rever minha escolha de analytics
    </button>
  );
}
