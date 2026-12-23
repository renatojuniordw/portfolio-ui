// Implementação RFC 6238 (TOTP) usando apenas node:crypto (zero dependências externas).
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const TOTP_STEP_S = 30;
const TOTP_DIGITS = 6;
const TOTP_WINDOW = 1; // tolera ±30s de drift de relógio
const REPLAY_TTL_MS = (TOTP_WINDOW + 2) * TOTP_STEP_S * 1000;

// Evita reuso do mesmo código TOTP dentro da mesma janela de tempo.
const usedSteps = new Map<string, number>();

export function encodeBase32(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function decodeBase32(input: string): Buffer | null {
  const clean = input.toUpperCase().replace(/[\s=-]+/g, "");
  if (!clean) return null;

  let bits = 0;
  let value = 0;
  const out: number[] = [];

  for (const ch of clean) {
    const idx = BASE32_ALPHABET.indexOf(ch);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generateTotpSecret(bytes = 20): string {
  return encodeBase32(randomBytes(bytes));
}

export function buildOtpAuthUri(secretBase32: string, account = "admin", issuer = "PortfolioAdmin"): string {
  const label = encodeURIComponent(`${issuer}:${account}`);
  const params = new URLSearchParams({
    secret: secretBase32,
    issuer,
    algorithm: "SHA1",
    digits: String(TOTP_DIGITS),
    period: String(TOTP_STEP_S),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

function hotp(secret: Buffer, counter: number): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const hmac = createHmac("sha1", secret).update(msg).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);
  return String(code % 10 ** TOTP_DIGITS).padStart(TOTP_DIGITS, "0");
}

export function generateTotpCode(secretBase32: string, now = Date.now()): string | null {
  const secret = decodeBase32(secretBase32);
  if (!secret || secret.length < 10) return null;
  const step = Math.floor(now / 1000 / TOTP_STEP_S);
  return hotp(secret, step);
}

function pruneReplays(now: number) {
  for (const [k, exp] of usedSteps) {
    if (exp <= now) usedSteps.delete(k);
  }
}

/**
 * Valida código TOTP de 6 dígitos em tempo constante, com janela ±1 step
 * e proteção contra replay do mesmo step/código.
 */
export function verifyTotpCode(
  secretBase32: string,
  rawCode: string,
  now = Date.now(),
  options: { allowReplay?: boolean } = {},
): boolean {
  const code = rawCode.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) return false;

  const secret = decodeBase32(secretBase32);
  if (!secret || secret.length < 10) return false;

  pruneReplays(now);
  const currentStep = Math.floor(now / 1000 / TOTP_STEP_S);
  const codeBuf = Buffer.from(code, "utf8");

  let matchedStep: number | null = null;
  for (let delta = -TOTP_WINDOW; delta <= TOTP_WINDOW; delta++) {
    const step = currentStep + delta;
    if (step < 0) continue;
    const expected = Buffer.from(hotp(secret, step), "utf8");
    if (timingSafeEqual(codeBuf, expected) && matchedStep === null) {
      matchedStep = step;
    }
  }

  if (matchedStep === null) return false;

  if (!options.allowReplay) {
    const replayKey = `${matchedStep}:${code}`;
    if (usedSteps.has(replayKey)) return false;
    usedSteps.set(replayKey, now + REPLAY_TTL_MS);
  }
  return true;
}

export function resetTotpReplayForTests() {
  usedSteps.clear();
}
