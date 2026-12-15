import { createHmac } from "crypto";
import { NextResponse } from "next/server";
import { ehAdmin, mesmaOrigem } from "@/lib/server/session";
import { db } from "@/lib/server/supabase-admin";

// Entrega ao painel os dados brutos para o dashboard (somente leitura, só com sessão de admin).
export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return NextResponse.json({ erro: "Origem inválida" }, { status: 403 });
  if (!(await ehAdmin())) return NextResponse.json({ erro: "Sessão expirada" }, { status: 401 });
  try {
    const sb = db();
    const hoje = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
    const ini = new Date(Date.parse(hoje + "T00:00:00Z") - 800 * 864e5).toISOString().slice(0, 10);
    const ag: unknown[] = [];
    for (let p = 0; p < 20; p++) {
      const { data, error } = await sb
        .from("agendamentos")
        .select("data,hora,nome,telefone,status,criado_em,notif_cliente,notif_alexandre,notif_lembrete,servicos(nome,preco)")
        .gte("data", ini)
        .order("data", { ascending: true })
        .order("hora", { ascending: true })
        .range(p * 1000, p * 1000 + 999);
      if (error) throw new Error(error.message);
      ag.push(...(data ?? []));
      if (!data || data.length < 1000) break;
    }
    // Privacidade: o painel de gráficos nunca recebe o telefone (só um código irreversível para contar clientes) e vê o nome abreviado.
    const sal = process.env.ADMIN_SESSION_SECRET ?? "";
    const abrevia = (n: string) => { const p = String(n ?? "").trim().split(/\s+/); return p.length > 1 ? `${p[0]} ${p[p.length - 1][0]}.` : p[0] || "Cliente"; };
    const anon = (ag as Record<string, unknown>[]).map((a) => ({ ...a, nome: abrevia(String(a.nome)), telefone: createHmac("sha256", sal).update(String(a.telefone)).digest("hex").slice(0, 12) }));
    const { data: cfg, error: e2 } = await sb.from("horarios_config").select("dia_semana,hora,ativo");
    if (e2) throw new Error(e2.message);
    return NextResponse.json({ hoje, ag: anon, cfg: cfg ?? [] });
  } catch (e) {
    console.error("metricas:", (e as Error).message);
    return NextResponse.json({ erro: "Não foi possível carregar os dados." }, { status: 500 });
  }
}
