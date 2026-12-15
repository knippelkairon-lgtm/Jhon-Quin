import { NextResponse } from "next/server";
import { mesmaOrigem } from "@/lib/server/session";
import { db } from "@/lib/server/supabase-admin";
import { notificar } from "@/lib/server/whatsapp";

const MSG: Record<string, string> = {
  horario_ocupado: "Esse horário acabou de ser reservado. Escolha outro.",
  horario_passou: "Esse horário já passou. Escolha outro.",
  horario_indisponivel: "Esse horário não está disponível.",
  data_invalida: "Data inválida.",
  servico_invalido: "Serviço indisponível.",
  nome_invalido: "Informe nome e sobrenome.",
  telefone_invalido: "Informe um telefone válido com DDD.",
  limite_telefone: "Esse telefone já tem muitos agendamentos em aberto. Fale com a barbearia.",
};

export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return NextResponse.json({ erro: "Origem inválida" }, { status: 403 });
  let b: Record<string, string>;
  try { b = await req.json(); } catch { return NextResponse.json({ erro: "Requisição inválida" }, { status: 400 }); }

  if ((b as Record<string, unknown>).aceite !== true) return NextResponse.json({ erro: "É preciso aceitar a Política de Privacidade para agendar." }, { status: 400 });

  const sb = db();
  const { data, error } = await sb.rpc("criar_agendamento", {
    p_servico: b.servico_id, p_data: b.data, p_hora: b.hora, p_nome: b.nome, p_tel: b.telefone,
  });
  if (error) {
    console.error("agendar rpc:", error.code, error.message);
    const chave = Object.keys(MSG).find((k) => error.message.includes(k));
    return NextResponse.json({ erro: chave ? MSG[chave] : "Não foi possível agendar. Tente novamente." }, { status: chave ? 409 : 400 });
  }

  const ag = data as { id: string; servico: string; preco: number; nome: string; telefone: string; data: string; hora: string };
  const [a, m, d] = ag.data.split("-");
  const r = await notificar({
    nome: ag.nome, telefone: ag.telefone, data: `${d}/${m}/${a}`, hora: ag.hora, servico: ag.servico,
    valor: `R$ ${Number(ag.preco).toFixed(2).replace(".", ",")}`,
  });
  await sb.from("agendamentos").update({ notif_cliente: r.cliente, notif_alexandre: r.alexandre }).eq("id", ag.id);
  await sb.from("agendamentos").update({ aceite_em: new Date().toISOString() }).eq("id", ag.id); // registro do consentimento (coluna criada em privacidade.sql)

  return NextResponse.json({ ok: true, servico: ag.servico });
}
