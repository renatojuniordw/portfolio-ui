/** Contrato do hub (cortex-unificando): envelope camelCase de /api/v1. */
export interface ChatSource {
  n: number;
  path: string;
  title: string;
  heading: string | null;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface HubHealth {
  status: "ok" | "degraded";
  data?: { embeddedChunks?: number };
}

/** Limites idênticos aos do hub; validar aqui evita ida e volta com 400. */
export const CHAT_LIMITS = {
  message: 500,
  historyItems: 12,
  historyContent: 1000,
  sentHistory: 6,
} as const;
