import { NextResponse } from "next/server";
import { ehAdmin, mesmaOrigem } from "@/lib/server/session";
import { db } from "@/lib/server/supabase-admin";

// Colunas que o painel pode gravar em cada tabela
const COLUNAS: Record<string, string[]> = {
  servicos: ["nome", "preco", "duracao", "ativo", "ordem"],
  horarios_config: ["dia_semana", "hora", "ativo"],
  agendamentos: ["status"],
  itens: ["tipo", "nome", "categoria", "descricao", "modo_uso", "preco", "estoque", "foto_url", "fotos", "intensidade", "tamanho", "cor", "ativo"],
};
const ACOES_POR_TABELA: Record<string, string[]> = {
  servicos: ["select", "insert", "update", "delete"],
  horarios_config: ["select", "insert", "update", "upsert", "delete"],
  agendamentos: ["select", "update", "anonimizar"],
  itens: ["select", "insert", "update", "delete"],
};
const NUM = new Set(["preco", "estoque", "ordem", "dia_semana"]);
const BOOL = new Set(["ativo"]);

function limpa(tabela: string, v: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const [k, val] of Object.entries(v ?? {})) {
    if (!COLUNAS[tabela].includes(k)) continue;
    if (NUM.has(k)) { const n = Number(String(val).replace(",", ".")); if (!Number.isFinite(n) || n < 0) throw new Error(`Valor inválido em ${k}`); out[k] = n; }
    else if (BOOL.has(k)) out[k] = !!val;
    else if (k === "fotos") {
      if (!Array.isArray(val) || val.length > 10) throw new Error("fotos inválidas");
      out[k] = val.map((u) => String(u).slice(0, 500)).filter((u) => /^(https:\/\/|\/)/.test(u));
    }
    else if (val === null) out[k] = null;
    else out[k] = String(val).slice(0, 2000);
  }
  if (tabela === "itens" && out.tipo && !["roupa", "produto"].includes(String(out.tipo))) throw new Error("tipo inválido");
  if (tabela === "agendamentos" && out.status && !["confirmado", "cancelado"].includes(String(out.status))) throw new Error("status inválido");
  return out;
}

export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return NextResponse.json({ erro: "Origem inválida" }, { status: 403 });
  if (!(await ehAdmin())) return NextResponse.json({ erro: "Sessão expirada" }, { status: 401 });

  try {
    const b = await req.json();
    const { table, action } = b;
    if (!COLUNAS[table] || !ACOES_POR_TABELA[table].includes(action)) return NextResponse.json({ erro: "Operação não permitida" }, { status: 400 });
    const sb = db();

    if (action === "anonimizar") {
      // Apaga nome e telefone (direito de exclusão / retenção). Mantém serviço, data e hora para as estatísticas.
      let q = sb.from("agendamentos").update({ nome: "Cliente removido", telefone: "00000000000" });
      if (typeof b.telefone === "string" && /^\d{10,13}$/.test(b.telefone)) q = q.eq("telefone", b.telefone);
      else if (typeof b.antes_de === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.antes_de)) q = q.lt("data", b.antes_de).neq("telefone", "00000000000");
      else if (typeof b.id === "string" && /^[0-9a-f-]{36}$/i.test(b.id)) q = q.eq("id", b.id);
      else return NextResponse.json({ erro: "Informe o cliente ou a data." }, { status: 400 });
      const { data, error } = await q.select("id");
      return NextResponse.json({ data: { total: data?.length ?? 0 }, error: error?.message ?? null });
    }
    if (action === "select") {
      const sel = typeof b.select === "string" && /^[a-z_,*()\s]+$/i.test(b.select) ? b.select : "*";
      let q = sb.from(table).select(sel);
      if (b.eq && typeof b.eq === "object") for (const [k, v] of Object.entries(b.eq)) { if (/^[a-z_]+$/.test(k)) q = q.eq(k, v as string); }
      if (Array.isArray(b.order)) for (const o of b.order) { if (/^[a-z_]+$/.test(o?.col)) q = q.order(o.col, { ascending: o.asc !== false }); }
      const { data, error } = await q.limit(1000);
      return NextResponse.json({ data, error: error?.message ?? null });
    }
    if (action === "insert") {
      const { data, error } = await sb.from(table).insert(limpa(table, b.values)).select();
      return NextResponse.json({ data, error: error?.message ?? null });
    }
    if (action === "upsert") {
      const { data, error } = await sb.from(table).upsert(limpa(table, b.values), { onConflict: "dia_semana,hora" }).select();
      return NextResponse.json({ data, error: error?.message ?? null });
    }
    if (!b.id || !/^[0-9a-f-]{36}$/i.test(b.id)) return NextResponse.json({ erro: "id inválido" }, { status: 400 });
    if (action === "update") {
      const { error } = await sb.from(table).update(limpa(table, b.values)).eq("id", b.id);
      return NextResponse.json({ error: error?.message ?? null });
    }
    if (action === "delete") {
      const { error } = await sb.from(table).delete().eq("id", b.id);
      return NextResponse.json({ error: error?.message ?? null });
    }
    return NextResponse.json({ erro: "Operação inválida" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ erro: (e as Error).message }, { status: 400 });
  }
}
