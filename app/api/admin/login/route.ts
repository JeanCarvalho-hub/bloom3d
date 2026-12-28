import { NextResponse } from "next/server";
import { adminConfigurado, COOKIE_ADMIN, criarToken, DURACAO_SESSAO, senhaCorreta } from "@/lib/admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!adminConfigurado()) return NextResponse.json({ erro: "O painel ainda não foi configurado." }, { status: 503 });
  const corpo = (await req.json().catch(() => ({}))) as { senha?: unknown };
  const senha = typeof corpo.senha === "string" ? corpo.senha : "";
  if (!senhaCorreta(senha)) {
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_ADMIN, criarToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: DURACAO_SESSAO,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_ADMIN, "", { httpOnly: true, sameSite: "strict", path: "/", maxAge: 0 });
  return res;
}
