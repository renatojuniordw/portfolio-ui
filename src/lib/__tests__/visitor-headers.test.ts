import { describe, expect, it } from "vitest";
import { visitorHeaders } from "@/lib/hub/visitor";

const req = (headers: Record<string, string>) => new Request("http://x", { headers });

describe("visitorHeaders", () => {
  it("prefere o IP da Cloudflare ao do proxy", () => {
    const h = { "cf-connecting-ip": "1.1.1.1", "x-real-ip": "2.2.2.2" };
    expect(visitorHeaders(req(h))).toEqual({ "X-Forwarded-For": "1.1.1.1" });
  });

  it("sem Cloudflare, usa a última entrada do x-forwarded-for", () => {
    expect(visitorHeaders(req({ "x-forwarded-for": "9.9.9.9, 3.3.3.3" }))).toEqual({ "X-Forwarded-For": "3.3.3.3" });
  });

  it("sem cabeçalho não inventa IP", () => {
    expect(visitorHeaders(req({}))).toEqual({});
  });
});
