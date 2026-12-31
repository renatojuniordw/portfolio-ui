import { afterEach, describe, expect, it, vi } from "vitest";
import { visitorHeaders } from "@/lib/hub/visitor";

const req = (headers: Record<string, string>) => new Request("http://x", { headers });

describe("visitorHeaders", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("prefere o IP da Cloudflare ao do proxy", () => {
    const h = { "cf-connecting-ip": "1.1.1.1", "x-real-ip": "2.2.2.2" };
    expect(visitorHeaders(req(h))).toEqual({ "X-Forwarded-For": "1.1.1.1" });
  });

  it("sem Cloudflare, usa a última entrada do x-forwarded-for", () => {
    expect(visitorHeaders(req({ "x-forwarded-for": "9.9.9.9, 3.3.3.3" }))).toEqual({ "X-Forwarded-For": "3.3.3.3" });
  });

  it("aceita IPv6 e descarta valores que não são IP válido", () => {
    expect(visitorHeaders(req({ "cf-connecting-ip": "2001:db8::1" }))).toEqual({ "X-Forwarded-For": "2001:db8::1" });
    expect(visitorHeaders(req({ "cf-connecting-ip": "evil, 1.2.3.4", "x-real-ip": "4.4.4.4" }))).toEqual({
      "X-Forwarded-For": "4.4.4.4",
    });
    expect(visitorHeaders(req({ "cf-connecting-ip": "not-an-ip" }))).toEqual({});
  });

  it("respeita TRUSTED_IP_HEADER quando configurado", () => {
    vi.stubEnv("TRUSTED_IP_HEADER", "x-real-ip");
    const h = { "cf-connecting-ip": "1.1.1.1", "x-real-ip": "2.2.2.2" };
    expect(visitorHeaders(req(h))).toEqual({ "X-Forwarded-For": "2.2.2.2" });
  });

  it("sem cabeçalho não inventa IP", () => {
    expect(visitorHeaders(req({}))).toEqual({});
  });
});
