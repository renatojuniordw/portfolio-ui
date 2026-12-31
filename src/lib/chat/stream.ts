import type { ChatSource, ChatTurn } from "@/lib/hub/types";

export type ChatEvent =
  | { type: "meta"; traceId: string | null }
  | { type: "sources"; sources: ChatSource[] }
  | { type: "token"; text: string }
  | { type: "done" }
  | { type: "error"; message: string };

export class ChatRequestError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ChatRequestError";
  }
}

/** Parser SSE incremental: aceita pedaços cortados em qualquer ponto, inclusive no meio de um evento. */
export function createSseParser(onEvent: (event: string, data: string) => void) {
  let buffer = "";
  let trailingCr = false;
  return (chunk: string) => {
    const text = trailingCr && chunk.startsWith("\n") ? chunk.slice(1) : chunk;
    trailingCr = text.endsWith("\r");
    buffer += (trailingCr ? text.slice(0, -1) : text).replace(/\r\n?/g, "\n") + (trailingCr ? "\n" : "");
    let sep: number;
    while ((sep = buffer.indexOf("\n\n")) !== -1) {
      const block = buffer.slice(0, sep);
      buffer = buffer.slice(sep + 2);
      let event = "message";
      const data: string[] = [];
      for (const line of block.split("\n")) {
        if (line.startsWith("event:")) event = line.slice(6).trim();
        else if (line.startsWith("data:")) data.push(line.slice(5).replace(/^ /, ""));
      }
      if (data.length) onEvent(event, data.join("\n"));
    }
  };
}

function toChatEvent(event: string, data: string): ChatEvent | null {
  let json: unknown;
  try {
    json = JSON.parse(data);
  } catch {
    return null;
  }
  const obj = (json ?? {}) as Record<string, unknown>;
  switch (event) {
    case "sources":
      return { type: "sources", sources: Array.isArray(obj.sources) ? (obj.sources as ChatSource[]) : [] };
    case "token":
      return typeof obj.t === "string" ? { type: "token", text: obj.t } : null;
    case "done":
      return { type: "done" };
    case "error":
      return { type: "error", message: typeof obj.message === "string" ? obj.message : "Erro no chat." };
    default:
      return null;
  }
}

/** POST /api/chat e entrega os eventos SSE; erros HTTP antes do stream viram ChatRequestError. */
export async function* streamChat(
  body: { message: string; history: ChatTurn[]; page?: string },
  signal?: AbortSignal,
): AsyncGenerator<ChatEvent> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
    body: JSON.stringify(body),
    signal,
  });

  if (!res.ok || !res.body) {
    const json = (await res.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
    throw new ChatRequestError(res.status, json?.error?.code ?? "CHAT_ERROR", json?.error?.message ?? "Erro no chat.");
  }

  yield { type: "meta", traceId: res.headers.get("x-request-id")?.trim() || null };

  const queue: ChatEvent[] = [];
  const push = createSseParser((event, data) => {
    const parsed = toChatEvent(event, data);
    if (parsed) queue.push(parsed);
  });

  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (value) push(value);
      while (queue.length) yield queue.shift()!;
      if (done) break;
    }
  } finally {
    reader.releaseLock();
  }
}

export async function sendChatFeedback(traceId: string, rating: 1 | -1): Promise<boolean> {
  try {
    const res = await fetch("/api/chat/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ traceId, rating }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
