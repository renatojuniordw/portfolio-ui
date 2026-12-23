// Verificação de sessão no servidor (RSC e Route Handlers). O proxy já barra,
// mas as páginas e endpoints conferem de novo: uma falha de roteamento não expõe o painel.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  allowedHosts,
  getAdminBasePath,
  getSessionCookieName,
  hasDedicatedSessionSecret,
  isAdminEnabled,
  isCustomAdminPath,
  isPasswordSeparated,
  isTotpEnabled,
  sessionSecret,
  verifySessionToken,
} from "./admin-auth";

export async function hasAdminSession(): Promise<boolean> {
  if (!isAdminEnabled()) return false;
  const secret = sessionSecret();
  if (!secret) return false;
  const store = await cookies();
  const token = store.get(getSessionCookieName())?.value;
  return verifySessionToken(token, secret);
}

export async function requireAdminSession(): Promise<void> {
  if (!(await hasAdminSession())) redirect(`${getAdminBasePath()}/login`);
}

export interface AdminSecurityPosture {
  totpEnabled: boolean;
  passwordSeparated: boolean;
  customPath: boolean;
  dedicatedSessionSecret: boolean;
  allowedHostsConfigured: boolean;
}

/** Resumo seguro das proteções ativas (nunca expõe segredos nem a URL customizada). */
export function getAdminSecurityPosture(): AdminSecurityPosture {
  return {
    totpEnabled: isTotpEnabled(),
    passwordSeparated: isPasswordSeparated(),
    customPath: isCustomAdminPath(),
    dedicatedSessionSecret: hasDedicatedSessionSecret(),
    allowedHostsConfigured: allowedHosts().length > 0,
  };
}
