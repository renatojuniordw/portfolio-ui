import { errorText } from "@/lib/chat/messages";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChatRequestError, createSseParser, streamChat, type ChatEvent } from "../chat/stream";

describe("createSseParser", () => {
  it("monta eventos cortados no meio e aceita CRLF", () => {
    const got: [string, string][] = [];
    const push = createSseParser((e, d) => got.push([e, d]));
    push('event: token\ndata: {"t":"ol');
    push('á"}\n\nevent: done\r\ndata: {}\r\n\r\n');
    expect(got).toEqual([
      ["token", '{"t":"olá"}'],
      ["done", "{}"],
    ]);
  });
});

function sse(text: string, headers: Record<string, string> = {}) {
  return new Response(text, { headers: { "Content-Type": "text/event-stream", ...headers } });
}

async function collect(gen: AsyncGenerator<ChatEvent>) {
  const out: ChatEvent[] = [];
  for await (const e of gen) out.push(e);
  return out;
}

describe("streamChat", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("emite meta, fontes, tokens e done", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        sse(
          'event: sources\ndata: {"sources":[{"n":1,"path":"a","title":"T","heading":null}]}\n\n' +
            'event: token\ndata: {"t":"Oi "}\n\nevent: token\ndata: {"t":"[1]"}\n\nevent: done\ndata: {}\n\n',
          { "x-request-id": "abc123" },
        ),
      ),
    );
    const events = await collect(streamChat({ message: "oi", history: [] }));
    expect(events.map((e) => e.type)).toEqual(["meta", "sources", "token", "token", "done"]);
    expect(events[0]).toEqual({ type: "meta", traceId: "abc123" });
  });

  it("repassa event: error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(sse('event: error\ndata: {"message":"falhou"}\n\n')));
    const events = await collect(streamChat({ message: "oi", history: [] }));
    expect(events.at(-1)).toEqual({ type: "error", message: "falhou" });
  });

  it("erro HTTP antes do stream vira ChatRequestError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({ success: false, error: { code: "RATE_LIMITED", message: "calma" } }, { status: 429 }),
      ),
    );
    await expect(collect(streamChat({ message: "oi", history: [] }))).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
    });
    expect(ChatRequestError).toBeDefined();
  });

  it("429 mostra o motivo do hub, menos o texto genérico em inglês", () => {
    const text = (m: string) => errorText(new ChatRequestError(429, "RATE_LIMITED", m));
    expect(text("Tente amanhã.")).toBe("Tente amanhã.");
    expect(text("Too many requests")).toContain("Muitas perguntas seguidas");
  });
});
