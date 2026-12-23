import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import {
  SESSION_COOKIE,
  SESSION_TTL_S,
  createSessionToken,
  getAdminBasePath,
  hashAdminPassword,
  isBlocked,
  recordFailure,
  resetLimiterForTests,
  sameOrigin,
  verifyAdminPassword,
  verifyScryptHash,
  verifySessionToken,
} from "../admin-auth";
import {
  generateTotpCode,
  generateTotpSecret,
  resetTotpReplayForTests,
  verifyTotpCode,
} from "../admin-totp";
import { proxy } from "@/proxy";
import { POST as login } from "@/app/admin/session/route";
import { POST as logout } from "@/app/admin/logout/route";
import { PATCH as patchIdea } from "@/app/admin/ideas/route";

const KEY = "chave-de-teste";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  resetLimiterForTests();
  resetTotpReplayForTests();
});

describe("token de sessão", () => {
  it("aceita o token válido e recusa adulterado, expirado, de outra chave ou malformado", () => {
    const now = 1_000_000;
    const token = createSessionToken(KEY, now);
    expect(verifySessionToken(token, KEY, now + 1000)).toBe(true);
    const flipped = token.slice(0, -1) + (token.endsWith("0") ? "1" : "0");
    expect(verifySessionToken(flipped, KEY, now + 1000)).toBe(false);
    expect(verifySessionToken(token, "outra-chave", now + 1000)).toBe(false);
    expect(verifySessionToken(token, KEY, now + (SESSION_TTL_S + 1) * 1000)).toBe(false);
    for (const bad of [undefined, "", "a.b", "v1.x.y", "v2.1.2"]) expect(verifySessionToken(bad, KEY, now)).toBe(false);
  });

  it("recusa prazo além do TTL mesmo com assinatura correta do formato", () => {
    const now = 1_000_000;
    const far = createSessionToken(KEY, now + SESSION_TTL_S * 1000 * 10);
    expect(verifySessionToken(far, KEY, now)).toBe(false);
  });
});

describe("senha separada e scrypt", () => {
  it("valida hash scrypt gerado e prioriza ADMIN_PASSWORD_HASH sobre ADMIN_API_KEY", () => {
    const hash = hashAdminPassword("senha-super-forte");
    expect(verifyScryptHash("senha-super-forte", hash)).toBe(true);
    expect(verifyScryptHash("outra-senha", hash)).toBe(false);
    expect(verifyScryptHash("x", "formato-invalido")).toBe(false);

    vi.stubEnv("ADMIN_API_KEY", KEY);
    vi.stubEnv("ADMIN_PASSWORD_HASH", hash);
    expect(verifyAdminPassword("senha-super-forte")).toBe(true);
    expect(verifyAdminPassword(KEY)).toBe(false);
  });
});

describe("TOTP 2FA (RFC 6238)", () => {
  it("valida código atual, tolera ±30s e bloqueia replay do mesmo código", () => {
    const secret = generateTotpSecret();
    const now = 1_700_000_000_000;
    const code = generateTotpCode(secret, now)!;
    expect(code).toMatch(/^\d{6}$/);

    // Primeira validação passa
    expect(verifyTotpCode(secret, code, now)).toBe(true);
    // Replay imediato é bloqueado
    expect(verifyTotpCode(secret, code, now + 1000)).toBe(false);
    // Código da janela anterior (+30s) ainda aceito quando não usado
    const prevCode = generateTotpCode(secret, now - 30_000)!;
    expect(verifyTotpCode(secret, prevCode, now)).toBe(true);
    // Código inválido falha
    expect(verifyTotpCode(secret, "000000", now, { allowReplay: true })).toBe(false);
    expect(verifyTotpCode(secret, "abc", now)).toBe(false);
  });
});

describe("limite de tentativas", () => {
  beforeEach(resetLimiterForTests);

  it("bloqueia no 5º erro por IP e libera após a janela", () => {
    const t0 = 1_000;
    for (let i = 0; i < 4; i++) recordFailure("1.1.1.1", t0);
    expect(isBlocked("1.1.1.1", t0)).toBe(false);
    recordFailure("1.1.1.1", t0);
    expect(isBlocked("1.1.1.1", t0)).toBe(true);
    expect(isBlocked("2.2.2.2", t0)).toBe(false);
    expect(isBlocked("1.1.1.1", t0 + 16 * 60 * 1000)).toBe(false);
  });

  it("ativa bloqueio global contra força bruta distribuída", () => {
    const t0 = 1_000;
    for (let i = 0; i < 25; i++) recordFailure(`10.0.0.${i}`, t0);
    expect(isBlocked("10.0.9.99", t0)).toBe(true);
    expect(isBlocked("10.0.9.99", t0 + 16 * 60 * 1000)).toBe(false);
  });
});

describe("sameOrigin e allowlist de hosts", () => {
  it("exige Origin igual ao host e respeita ADMIN_ALLOWED_HOSTS", () => {
    expect(sameOrigin(new Headers({ origin: "https://a.com", host: "a.com" }))).toBe(true);
    expect(sameOrigin(new Headers({ origin: "https://evil.com", host: "a.com" }))).toBe(false);
    expect(sameOrigin(new Headers({ host: "a.com" }))).toBe(false);
    expect(sameOrigin(new Headers({ origin: "lixo", host: "a.com" }))).toBe(false);

    vi.stubEnv("ADMIN_ALLOWED_HOSTS", "site.com,admin.site.com");
    expect(sameOrigin(new Headers({ origin: "https://site.com", "x-forwarded-host": "site.com" }))).toBe(true);
    expect(sameOrigin(new Headers({ origin: "https://evil.com", "x-forwarded-host": "evil.com" }))).toBe(false);
  });
});

describe("proxy /admin e ADMIN_PATH customizado", () => {
  const req = (path: string, cookie?: string) =>
    new NextRequest(`http://x${path}`, { headers: cookie ? { cookie: `${SESSION_COOKIE}=${cookie}` } : {} });

  beforeEach(() => vi.stubEnv("ADMIN_API_KEY", KEY));

  it("sem credencial no servidor a área não existe", () => {
    vi.stubEnv("ADMIN_API_KEY", "");
    expect(proxy(req("/admin")).status).toBe(404);
  });

  it("sem sessão redireciona ao login; login e sessão ficam acessíveis", () => {
    const res = proxy(req("/admin"));
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("http://x/admin/login");
    const proxied = new NextRequest("http://interno:3000/admin", {
      headers: { "x-forwarded-host": "site.com", "x-forwarded-proto": "https" },
    });
    expect(proxy(proxied).headers.get("location")).toBe("https://site.com/admin/login");
    expect(proxy(req("/admin/login")).status).toBe(200);
    expect(proxy(req("/admin/session")).status).toBe(200);
  });

  it("com sessão válida passa; token falso não; tudo sai noindex, sem cache e com headers endurecidos", () => {
    const ok = proxy(req("/admin", createSessionToken(KEY)));
    expect(ok.status).toBe(200);
    expect(ok.headers.get("x-robots-tag")).toContain("noindex");
    expect(ok.headers.get("cache-control")).toContain("no-store");
    expect(ok.headers.get("referrer-policy")).toBe("same-origin");
    expect(ok.headers.get("cross-origin-opener-policy")).toBe("same-origin");
    expect(proxy(req("/admin", "v1.99999999999999.abc")).status).toBe(307);
  });

  it("com ADMIN_PATH customizado, /admin retorna 404 e a rota customizada faz rewrite interno", () => {
    vi.stubEnv("ADMIN_PATH", "/ops-secreto");
    expect(getAdminBasePath()).toBe("/ops-secreto");
    expect(proxy(req("/admin")).status).toBe(404);
    expect(proxy(req("/admin/login")).status).toBe(404);

    const noSession = proxy(req("/ops-secreto"));
    expect(noSession.status).toBe(307);
    expect(noSession.headers.get("location")).toBe("http://x/ops-secreto/login");

    const withSession = proxy(req("/ops-secreto", createSessionToken(KEY)));
    expect(withSession.status).toBe(200);
    expect(withSession.headers.get("x-middleware-rewrite")).toBe("http://x/admin");
  });
});

describe("login, 2FA e logout", () => {
  beforeEach(() => {
    vi.stubEnv("ADMIN_API_KEY", KEY);
    resetLimiterForTests();
    resetTotpReplayForTests();
  });

  const post = (
    handler: typeof login,
    password?: string,
    origin: string | null = "http://x",
    ip = "9.9.9.9",
    totp?: string,
  ) => {
    const body = new FormData();
    if (password !== undefined) body.set("password", password);
    if (totp !== undefined) body.set("totp", totp);
    const headers: Record<string, string> = { host: "x", "x-real-ip": ip };
    if (origin) headers.origin = origin;
    return handler(new Request("http://x/admin/session", { method: "POST", headers, body }));
  };

  it("senha correta cria cookie HttpOnly, SameSite=Strict, Path=/", async () => {
    const res = await post(login, KEY);
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe("/admin");
    const cookie = res.headers.get("set-cookie")!.toLowerCase();
    expect(cookie).toContain("httponly");
    expect(cookie).toContain("samesite=strict");
    expect(cookie).toContain("path=/");
  });

  it("com 2FA TOTP ativo exige senha + código válido e bloqueia replay", async () => {
    const secret = generateTotpSecret();
    vi.stubEnv("ADMIN_TOTP_SECRET", secret);
    const validCode = generateTotpCode(secret)!;

    // Sem TOTP falha
    expect((await post(login, KEY, "http://x", "7.7.7.1")).headers.get("location")).toBe("/admin/login?erro=1");
    // TOTP errado falha
    expect((await post(login, KEY, "http://x", "7.7.7.2", "000000")).headers.get("location")).toBe("/admin/login?erro=1");
    // Senha + TOTP corretos entram
    const ok = await post(login, KEY, "http://x", "7.7.7.3", validCode);
    expect(ok.headers.get("location")).toBe("/admin");
    expect(ok.headers.get("set-cookie")).toBeTruthy();
    // Replay do mesmo código falha
    expect((await post(login, KEY, "http://x", "7.7.7.4", validCode)).headers.get("location")).toBe("/admin/login?erro=1");
  });

  it("senha errada volta ao login sem cookie", async () => {
    const res = await post(login, "errada");
    expect(res.headers.get("location")).toBe("/admin/login?erro=1");
    expect(res.headers.get("set-cookie")).toBeNull();
    expect((await post(login)).headers.get("location")).toBe("/admin/login?erro=1");
  });

  it("origem externa ou ausente é recusada", async () => {
    expect((await post(login, KEY, "http://evil.com")).status).toBe(403);
    expect((await post(login, KEY, null)).status).toBe(403);
    expect((await post(logout, undefined, "http://evil.com")).status).toBe(403);
  });

  it("após 5 erros bloqueia o IP, inclusive com a senha certa", async () => {
    for (let i = 0; i < 5; i++) await post(login, "errada");
    const res = await post(login, KEY);
    expect(res.headers.get("location")).toBe("/admin/login?erro=limite");
    expect(res.headers.get("set-cookie")).toBeNull();
    expect((await post(login, KEY, "http://x", "8.8.8.8")).headers.get("location")).toBe("/admin");
  });

  it("logout apaga o cookie e respeita ADMIN_PATH", async () => {
    vi.stubEnv("ADMIN_PATH", "/ops-x");
    const res = await post(logout);
    expect(res.headers.get("location")).toBe("/ops-x/login");
    expect(res.headers.get("set-cookie")!.toLowerCase()).toContain("max-age=0");
  });
});

describe("PATCH /admin/ideas", () => {
  it("recusa origem externa", async () => {
    const res = await patchIdea(
      new Request("http://x/admin/ideas", {
        method: "PATCH",
        headers: { host: "x", origin: "http://evil.com", "content-type": "application/json" },
        body: JSON.stringify({ id: "idea-1", status: "reviewed" }),
      }),
    );
    expect(res.status).toBe(403);
  });
});
