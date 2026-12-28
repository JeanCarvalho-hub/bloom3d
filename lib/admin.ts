import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { supabaseConfigurado } from "./supabase";

export const COOKIE_ADMIN = "bl_admin";
export const DURACAO_SESSAO = 60 * 60 * 12;

const SENHA = process.env.ADMIN_SENHA ?? "";

export function adminConfigurado() {
  return SENHA.length >= 8 && supabaseConfigurado();
}

function assinar(valor: string) {
  return createHmac("sha256", `${SENHA}:${process.env.SUPABASE_SERVICE_ROLE_KEY ?? ""}`).update(valor).digest("base64url");
}

function iguais(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function senhaCorreta(tentativa: string) {
  return adminConfigurado() && iguais(tentativa, SENHA);
}

export function criarToken() {
  const expira = String(Date.now() + DURACAO_SESSAO * 1000);
  return `${expira}.${assinar(expira)}`;
}

export function tokenValido(token?: string) {
  if (!token || !adminConfigurado()) return false;
  const [expira, assinatura] = token.split(".");
  if (!expira || !assinatura || Number(expira) < Date.now()) return false;
  return iguais(assinatura, assinar(expira));
}

export async function autorizado() {
  const jar = await cookies();
  return tokenValido(jar.get(COOKIE_ADMIN)?.value);
}
