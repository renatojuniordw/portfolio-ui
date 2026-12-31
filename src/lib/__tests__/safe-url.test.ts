import { describe, expect, it } from "vitest";
import { safeHref, safeInstagramUrl } from "@/lib/safe-url";

describe("safeHref", () => {
  it("aceita http(s), mailto, relativo e âncora", () => {
    for (const h of ["https://a.com", "http://a.com", "mailto:a@b.c", "/blog", "#x"]) expect(safeHref(h)).toBe(h);
  });
  it("rejeita esquemas perigosos e //host", () => {
    for (const h of ["javascript:alert(1)", " JaVaScRiPt:1", "data:text/html,x", "//evil.com", ""]) {
      expect(safeHref(h)).toBeUndefined();
    }
    expect(safeHref(null)).toBeUndefined();
  });
});

describe("safeInstagramUrl", () => {
  it("aceita só https no host do Instagram", () => {
    expect(safeInstagramUrl("https://www.instagram.com/reel/abc/")).toBe("https://www.instagram.com/reel/abc/");
    expect(safeInstagramUrl("https://evil.com/reel/abc")).toBeNull();
    expect(safeInstagramUrl("https://instagram.com.evil.com/x")).toBeNull();
    expect(safeInstagramUrl("http://instagram.com/x")).toBeNull();
    expect(safeInstagramUrl("javascript:1")).toBeNull();
  });
});
