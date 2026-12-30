import { CHAT_LIMITS, type ChatSource, type ChatTurn } from "@/lib/hub/types";
import { ChatRequestError } from "./stream";

export interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  sources?: ChatSource[];
  traceId?: string | null;
  rating?: 1 | -1;
  error?: boolean;
  /** Pergunta original que gerou este erro, para permitir tentar novamente. */
  retryQuestion?: string;
}

const STORAGE_KEY = "tinho-chat-v1";
const MAX_STORED_MESSAGES = 40;

export function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function canSend(question: string): boolean {
  const trimmed = question.trim();
  return trimmed.length > 0 && trimmed.length <= CHAT_LIMITS.message;
}

/** Histórico enviado ao hub: sem erros nem placeholders, dentro dos limites do contrato. */
export function toHistory(messages: Message[]): ChatTurn[] {
  return messages
    .filter((m) => !m.error && m.text.length > 0)
    .slice(-CHAT_LIMITS.sentHistory)
    .map((m) => ({ role: m.role, content: m.text.slice(0, CHAT_LIMITS.historyContent) }));
}

export function errorText(e: unknown): string {
  if (e instanceof ChatRequestError) {
    // O hub diz qual teto barrou (minuto ou dia); "Too many requests" é o limite geral da API, em inglês.
    if (e.status === 429)
      return e.message && e.message !== "Too many requests"
        ? e.message
        : "Muitas perguntas seguidas. Tente novamente em instantes.";
    if (e.status === 503) return "O assistente está indisponível no momento.";
    if (e.status === 400) return "Pergunta inválida. Tente reformular em menos caracteres.";
  }
  return "Não consegui responder agora. Verifique sua conexão e tente novamente.";
}

export function loadStoredMessages(): Message[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is Message => {
        if (!item || typeof item !== "object") return false;
        const m = item as Record<string, unknown>;
        return (
          typeof m.id === "string" &&
          (m.role === "user" || m.role === "assistant") &&
          typeof m.text === "string" &&
          m.text.length > 0
        );
      })
      .slice(-MAX_STORED_MESSAGES);
  } catch {
    return [];
  }
}

export function saveStoredMessages(messages: Message[]): void {
  if (typeof window === "undefined") return;
  try {
    const completed = messages.filter((m) => m.text.length > 0).slice(-MAX_STORED_MESSAGES);
    if (completed.length === 0) {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } else {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
    }
  } catch {
    // sessionStorage indisponível ou sem cota: segue apenas em memória.
  }
}
