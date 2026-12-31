import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as postChat } from "@/app/api/chat/route";
import { POST as postFeedback } from "@/app/api/chat/feedback/route";

describe("POST /api/chat", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("rejeita payloads inválidos ou maiores que 32 KB", async () => {
    const empty = await postChat(new Request("http://local/api/chat", { method: "POST", body: JSON.stringify({ message: "   " }) }));
    expect(empty.status).toBe(400);

    const tooBig = await postChat(
      new Request("http://local/api/chat", {
        method: "POST",
        headers: { "content-length": "40000" },
        body: JSON.stringify({ message: "oi" }),
      }),
    );
    expect(tooBig.status).toBe(413);
  });

  it("omite X-Request-Id quando o hub não devolve e preserva Retry-After em 429", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response("event: done\ndata: {}\n\n", {
          status: 200,
          headers: { "Content-Type": "text/event-stream" },
        }),
      ),
    );

    const ok = await postChat(
      new Request("http://local/api/chat", {
        method: "POST",
        headers: { "cf-connecting-ip": "1.2.3.4" },
        body: JSON.stringify({ message: "Olá" }),
      }),
    );
    expect(ok.status).toBe(200);
    expect(ok.headers.has("x-request-id")).toBe(false);

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          { success: false, error: { code: "RATE_LIMITED", message: "Calma" } },
          { status: 429, headers: { "Retry-After": "60" } },
        ),
      ),
    );

    const limited = await postChat(
      new Request("http://local/api/chat", {
        method: "POST",
        body: JSON.stringify({ message: "Olá" }),
      }),
    );
    expect(limited.status).toBe(429);
    expect(limited.headers.get("retry-after")).toBe("60");
  });

  it("repassa só code/message do erro do hub, sem campos internos", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json(
          { success: false, error: { code: "BAD", message: "Ruim", stack: "at hub.js:1" }, debug: { db: "postgres://x" } },
          { status: 400 },
        ),
      ),
    );
    const res = await postChat(
      new Request("http://local/api/chat", { method: "POST", body: JSON.stringify({ message: "Olá" }) }),
    );
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ success: false, error: { code: "BAD", message: "Ruim" } });
  });
});

describe("POST /api/chat/feedback", () => {
  beforeEach(() => vi.stubEnv("HUB_API_URL", "http://hub.test"));
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("valida traceId estritamente e envia Cache-Control: no-store + IP do visitante", async () => {
    const bad = await postFeedback(
      new Request("http://local/api/chat/feedback", {
        method: "POST",
        body: JSON.stringify({ traceId: "   ", rating: 1 }),
      }),
    );
    expect(bad.status).toBe(400);
    expect(bad.headers.get("cache-control")).toBe("no-store");

    const fetchMock = vi.fn().mockResolvedValue(Response.json({ success: true, data: { ok: true } }));
    vi.stubGlobal("fetch", fetchMock);

    const ok = await postFeedback(
      new Request("http://local/api/chat/feedback", {
        method: "POST",
        headers: { "cf-connecting-ip": "5.6.7.8" },
        body: JSON.stringify({ traceId: "trace_123-abc", rating: 1 }),
      }),
    );
    expect(ok.status).toBe(200);
    expect(ok.headers.get("cache-control")).toBe("no-store");
    expect(fetchMock.mock.calls[0][1].headers).toMatchObject({ "X-Forwarded-For": "5.6.7.8" });
  });
});
