#!/usr/bin/env node
/**
 * Gera credenciais endurecidas para a área administrativa (zero dependências externas):
 * - ADMIN_PASSWORD_HASH (scrypt)
 * - ADMIN_SESSION_SECRET (256 bits)
 * - ADMIN_TOTP_SECRET (Base32 RFC 6238) + otpauth:// URI
 * - ADMIN_PATH sugerida
 *
 * Uso:
 *   node scripts/admin-security-setup.mjs "sua-senha-forte"
 *   (ou sem argumento para gerar também uma senha aleatória)
 */
import { randomBytes, scryptSync } from "node:crypto";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function encodeBase32(buf) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return out;
}

const rawPassword = process.argv[2]?.trim();
const generatedPassword = rawPassword || randomBytes(18).toString("base64url");
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(generatedPassword, salt, 64).toString("hex");
const sessionSecret = randomBytes(32).toString("hex");
const totpSecret = encodeBase32(randomBytes(20));
const randomSlug = randomBytes(6).toString("hex");
const adminPath = `/ops-${randomSlug}`;

const issuer = "PortfolioAdmin";
const label = encodeURIComponent(`${issuer}:renato`);
const otpAuthUri = `otpauth://totp/${label}?secret=${totpSecret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;

console.log("\n=== Configuração de segurança do Admin ===\n");
if (!rawPassword) {
  console.log(`Senha gerada (salve no seu cofre de senhas, NÃO coloque no .env): ${generatedPassword}\n`);
}
console.log("# Cole estas linhas no .env de produção (nunca faça commit):");
console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt}$${hash}`);
console.log(`ADMIN_SESSION_SECRET=${sessionSecret}`);
console.log(`ADMIN_TOTP_SECRET=${totpSecret}`);
console.log(`ADMIN_PATH=${adminPath}`);
console.log("\n# Adicione o 2FA no seu autenticador (1Password, Bitwarden, Google Authenticator, Authy):");
console.log(`# Chave manual (Base32): ${totpSecret}`);
console.log(`# URI otpauth://: ${otpAuthUri}\n`);
