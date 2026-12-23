#!/usr/bin/env node
/**
 * Gera credenciais endurecidas para a área administrativa (zero dependências externas):
 * - ADMIN_PASSWORD_HASH (scrypt)
 * - ADMIN_SESSION_SECRET (256 bits)
 * - ADMIN_PATH sugerida
 *
 * Uso:
 *   node scripts/admin-security-setup.mjs "sua-senha-forte"
 *   (ou sem argumento para gerar também uma senha forte aleatória)
 */
import { randomBytes, scryptSync } from "node:crypto";

const rawPassword = process.argv[2]?.trim();
const generatedPassword = rawPassword || randomBytes(24).toString("base64url");
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(generatedPassword, salt, 64).toString("hex");
const sessionSecret = randomBytes(32).toString("hex");
const randomSlug = randomBytes(6).toString("hex");
const adminPath = `/ops-${randomSlug}`;

console.log("\n=== Configuração de segurança do Admin ===\n");
if (!rawPassword) {
  console.log(`Senha gerada (salve no seu cofre de senhas, NÃO coloque no .env): ${generatedPassword}\n`);
}
console.log("# Cole estas linhas no .env (nunca faça commit):");
console.log(`ADMIN_PASSWORD_HASH=scrypt:${salt}:${hash}`);
console.log(`ADMIN_SESSION_SECRET=${sessionSecret}`);
console.log(`ADMIN_PATH=${adminPath}\n`);
