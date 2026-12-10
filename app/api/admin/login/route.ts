import { NextResponse } from "next/server";
import { COOKIE, ipDe, mesmaOrigem, novoToken, senhaCorreta } from "@/lib/server/session";
import { db } from "@/lib/server/supabase-admin";

const MAX = 6, JANELA_MIN = 15;

async function tratar(req: Request) {
  if (!mesmaOrigem(req)) return NextResponse.json({ erro: "Origem inválida" }, { status: 403 });
  const ip = ipDe(req);
  const sb = db();

  const desde = new Date(Date.now() - JANELA_MIN * 60_000).toISOString();
  const { count } = await sb.from("admin_tentativas").select("id", { count: "exact", head: true }).eq("ip", ip).gte("criado_em", desde);
  if ((count ?? 0) >= MAX) return NextResponse.json({ erro: "Muitas tentativas. Aguarde 15 minutos." }, { status: 429 });

  let senha = "";
  try { senha = String((await req.json()).senha ?? ""); } catch {}

  if (!senhaCorreta(senha)) {
    await sb.from("admin_tentativas").insert({ ip });
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  }

  await sb.from("admin_tentativas").delete().eq("ip", ip);
  const t = novoToken();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, t.valor, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: t.maxAge });
  return res;
}

export async function POST(req: Request) {
  try { return await tratar(req); }
  catch (e) {
    console.error("login:", (e as Error).message);
    return NextResponse.json({ erro: "Servidor sem configuração. Confira as variáveis na Vercel e faça um Redeploy." }, { status: 500 });
  }
}
