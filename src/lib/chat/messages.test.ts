import { describe, expect, it } from "vitest";
import { CHAT_LIMITS } from "@/lib/hub/types";
import { canSend, toHistory } from "./messages";
import { getSuggestedPrompts } from "./prompts";

describe("chat", () => {
  it("canSend recusa vazio e acima do limite", () => {
    expect(canSend("  ")).toBe(false);
    expect(canSend("a".repeat(CHAT_LIMITS.message + 1))).toBe(false);
    expect(canSend(" oi ")).toBe(true);
  });

  it("toHistory ignora erros e placeholders", () => {
    expect(
      toHistory([
        { id: "1", role: "user", text: "oi" },
        { id: "2", role: "assistant", text: "falhou", error: true },
        { id: "3", role: "assistant", text: "" },
      ]),
    ).toEqual([{ role: "user", content: "oi" }]);
  });

  it("sugestões: rota específica vence a genérica", () => {
    expect(getSuggestedPrompts("/blog/x")[0]).toMatch(/Resuma os principais pontos/);
    expect(getSuggestedPrompts("/blog")[0]).toMatch(/artigos recentes/);
    expect(getSuggestedPrompts(null)).toEqual(getSuggestedPrompts("/"));
  });
});
