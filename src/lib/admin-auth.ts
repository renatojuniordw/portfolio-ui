// Autenticação do /admin: sessão em cookie assinado (HMAC-SHA256), sem estado no servidor.
// Suporta senha separada (texto ou hash scrypt), 2FA TOTP, rota customizável (ADMIN_PATH),
// allowlist de hosts, rate limit resistente a DoS e logs estruturados de auditoria.
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { decodeBase32, verifyTotpCode } from "./admin-totp";

export const SESSION_COOKIE = "admin_session";
export const PROD_SESSION_COOKIE = "__Host-admin_session";
export const SESSION_TTL_S = 8 * 60 * 60;

const MAX_FAILURES = 5;
const MAX_GLOBAL_FAILURES = 25;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_TRACKED_IPS = 2000;
export const FAIL_DELAY_MS = process.env.NODE_ENV === "test" ? 0 : 400;

const RESERVED_PREFIXES = ["/api", "/_next", "/blog", "/projetos", "/contato", "/curriculo", "/links", "/mcp", "/unificando", "/certificacoes"];
const HOST_PATTERN = /^[a-z0-9.-]+(?::\d{1,5})?$/i;

export const adminKey = () => process.env.ADMIN_API_KEY?.trim() || null;
export const adminPassword = () => process.env.ADMIN_PASSWORD?.trim() || null;
export const adminPasswordHash = () => process.env.ADMIN_PASSWORD_HASH?.trim() || null;
export const adminTotpSecret = () => process.env.ADMIN_TOTP_SECRET?.trim() || null;

export function isAdminEnabled(): boolean {
  return Boolean(adminPasswordHash() || adminPassword() || adminKey());
}

export function isPasswordSeparated(): boolean {
  const hash = adminPasswordHash();
  if (hash) return true;
  const pwd = adminPassword();
  const key = adminKey();
  return Boolean(pwd && (!key || pwd !== key));
}

export function isTotpEnabled(): boolean {
  const secret = adminTotpSecret();
  if (!secret) return false;
  const decoded = decodeBase32(secret);
  return decoded !== null && decoded.length >= 10;
}

export function sessionSecret(): string | null {
  return (
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    adminPasswordHash() ||
    adminPassword() ||
    adminKey() ||
    null
  );
}

export function hasDedicatedSessionSecret(): boolean {
  return Boolean(process.env.ADMIN_SESSION_SECRET?.trim());
}

/**
 * Caminho base do painel (padrão "/admin"). Pode ser customizado via ADMIN_PATH
 * (ex.: "/ops-9f4k2") para esconder a URL previsível de bots.
 */
export function getAdminBasePath(): string {
  const raw = process.env.ADMIN_PATH?.trim();
  if (!raw) return "/admin";
  const normalized = `/${raw.replace(/^\/+|\/+$/g, "")}`;
  if (normalized === "/" || normalized.length > 64) return "/admin";
  if (!/^\/[a-zA-Z0-9/_-]+$/.test(normalized)) return "/admin";
  if (normalized.includes("//") || normalized.includes("..")) return "/admin";
  if (RESERVED_PREFIXES.some((p) => normalized === p || normalized.startsWith(`${p}/`))) return "/admin";
  return normalized;
}

export function isCustomAdminPath(): boolean {
  return getAdminBasePath() !== "/admin";
}

export function getSessionCookieName(): string {
  return process.env.NODE_ENV === "production" ? PROD_SESSION_COOKIE : SESSION_COOKIE;
}

export function sessionCookieOptions(maxAge = SESSION_TTL_S) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    // __Host- exige Path=/ sem Domain; manter "/" garante consistência em rota customizada.
    path: "/",
    maxAge,
  };
}

/** Comparação em tempo constante, independente do tamanho das entradas. */
export function safeEqual(a: string, b: string): boolean {
  return timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
}

/** Gera hash scrypt no formato `scrypt$<saltHex>$<hashHex>` para ADMIN_PASSWORD_HASH. */
export function hashAdminPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyScryptHash(password: string, stored: string): boolean {
  const parts = stored.split("$");
  if (parts.length !== 3 || parts[0] !== "scrypt") return false;
  const [, salt, expectedHex] = parts;
  if (!salt || !expectedHex || expectedHex.length % 2 !== 0) return false;
  try {
    const expected = Buffer.from(expectedHex, "hex");
    const actual = scryptSync(password, salt, expected.length);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

export function verifyAdminPassword(input: string): boolean {
  const hash = adminPasswordHash();
  if (hash) return verifyScryptHash(input, hash);

  const pwd = adminPassword();
  if (pwd) return safeEqual(input, pwd);

  const key = adminKey();
  if (key) return safeEqual(input, key);

  return false;
}

export function verifyAdminTotp(code: string, now = Date.now()): boolean {
  const secret = adminTotpSecret();
  if (!secret) return true; // 2FA não habilitado
  return verifyTotpCode(secret, code, now);
}

const sign = (secret: string, payload: string) =>
  createHmac("sha256", createHmac("sha256", secret).update("admin-session-v1").digest()).update(payload).digest("hex");

export function createSessionToken(secret: string, now = Date.now()): string {
  const payload = `v1.${now + SESSION_TTL_S * 1000}`;
  return `${payload}.${sign(secret, payload)}`;
}

export function verifySessionToken(token: string | undefined, secret: string, now = Date.now()): boolean {
  const parts = token?.split(".") ?? [];
  if (parts.length !== 3 || parts[0] !== "v1") return false;
  const [version, exp, sig] = parts;
  const expMs = Number(exp);
  // O teto do prazo impede um token com validade absurda, mesmo que um dia vaze o segredo de uma sessão.
  if (!Number.isFinite(expMs) || expMs <= now || expMs - now > SESSION_TTL_S * 1000) return false;
  return safeEqual(sign(secret, `${version}.${exp}`), sig);
}

export function allowedHosts(): string[] {
  const raw = process.env.ADMIN_ALLOWED_HOSTS?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
}

/** Valida formato de host e aplica allowlist quando ADMIN_ALLOWED_HOSTS estiver configurada. */
export function resolveTrustedHost(headers: Headers): string | null {
  const forwarded = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const raw = (forwarded || headers.get("host")?.trim() || "").toLowerCase();
  if (!raw || !HOST_PATTERN.test(raw)) return null;

  const allow = allowedHosts();
  if (allow.length > 0 && !allow.includes(raw)) return null;
  return raw;
}

/** POSTs/PATCHs só valem se vierem do próprio site (complementa SameSite=Strict do cookie). */
export function sameOrigin(headers: Headers): boolean {
  const origin = headers.get("origin");
  if (!origin) return false;
  try {
    const trustedHost = resolveTrustedHost(headers);
    if (!trustedHost) return false;
    return new URL(origin).host.toLowerCase() === trustedHost;
  } catch {
    return false;
  }
}

export function clientIp(headers: Headers): string {
  const raw =
    headers.get("cf-connecting-ip") ??
    headers.get("x-real-ip") ??
    headers.get("x-forwarded-for")?.split(",").pop() ??
    "unknown";
  const cleaned = raw.trim().slice(0, 64);
  return cleaned || "unknown";
}

// Limite de tentativas por IP + teto global contra força bruta distribuída (em memória, para servidor standalone).
const failures = new Map<string, { count: number; resetAt: number }>();
let globalFailures = { count: 0, resetAt: 0 };

export function isBlocked(ip: string, now = Date.now()): boolean {
  if (globalFailures.resetAt > now && globalFailures.count >= MAX_GLOBAL_FAILURES) return true;
  const f = failures.get(ip);
  if (!f || f.resetAt <= now) return false;
  return f.count >= MAX_FAILURES;
}

export function failDelayMs(ip: string, now = Date.now()): number {
  if (!FAIL_DELAY_MS) return 0;
  const f = failures.get(ip);
  const count = f && f.resetAt > now ? f.count : 1;
  return FAIL_DELAY_MS * Math.min(count, 4);
}

export function recordFailure(ip: string, now = Date.now()) {
  if (globalFailures.resetAt <= now) {
    globalFailures = { count: 1, resetAt: now + WINDOW_MS };
  } else {
    globalFailures.count += 1;
  }

  if (failures.size >= MAX_TRACKED_IPS) {
    for (const [k, v] of failures) if (v.resetAt <= now) failures.delete(k);
    // Eviction LRU simples: remove apenas a entrada mais antiga em vez de zerar todos os bloqueios.
    if (failures.size >= MAX_TRACKED_IPS) {
      const oldest = failures.keys().next().value;
      if (oldest !== undefined) failures.delete(oldest);
    }
  }
  const f = failures.get(ip);
  if (!f || f.resetAt <= now) {
    failures.delete(ip);
    failures.set(ip, { count: 1, resetAt: now + WINDOW_MS });
  } else {
    f.count += 1;
  }
}

export const clearFailures = (ip: string) => void failures.delete(ip);
export const resetLimiterForTests = () => {
  failures.clear();
  globalFailures = { count: 0, resetAt: 0 };
};

export type AdminAuditEvent =
  | "login_success"
  | "login_failed"
  | "login_blocked"
  | "logout"
  | "origin_rejected"
  | "idea_status_updated"
  | "idea_status_failed";

/** Log estruturado de auditoria (OWASP A09). Nunca recebe senhas, tokens ou segredos. */
export function logAdminEvent(event: AdminAuditEvent, meta: Record<string, string | number | boolean | null | undefined> = {}) {
  if (process.env.NODE_ENV === "test") return;
  const entry = JSON.stringify({
    scope: "admin_audit",
    event,
    at: new Date().toISOString(),
    ...meta,
  });
  if (event === "login_failed" || event === "login_blocked" || event === "origin_rejected") {
    console.warn(entry);
  } else {
    console.info(entry);
  }
}

/** Cabeçalhos aplicados a tudo sob a área admin: nada de cache, indexação, iframe ou vazamento de referrer. */
export const ADMIN_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Frame-Options": "DENY",
  // Não "no-referrer": com ele o navegador manda `Origin: null` nos POSTs e a checagem de origem recusaria o login.
  "Referrer-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
};
