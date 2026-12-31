import { describe, expect, it } from "vitest";
import { renumberCitations } from "@/lib/chat/sources";
import type { ChatSource } from "@/lib/hub/types";

const source = (n: number) => ({ n, path: `${n}.md`, title: String(n), heading: null }) as ChatSource;

describe("renumberCitations", () => {
  it("numera pela ordem de citação e mantém o que não tem fonte", () => {
    const out = renumberCitations("a [21] b [13][21] c [99]", [source(13), source(21)]);
    expect(out.text).toBe("a [1] b [2][1] c [99]");
    expect(out.sources.map((s) => [s.n, s.path])).toEqual([[1, "21.md"], [2, "13.md"]]);
  });
});
