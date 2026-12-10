"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import ItensAdmin from "@/components/ItensAdmin";

type Servico = { id: string; nome: string; preco: number; duracao: string; ativo: boolean; ordem: number };
type Cfg = { id: string; dia_semana: number; hora: string; ativo: boolean };
type Ag = { id: string; data: string; hora: string; nome: string; telefone: string; status: string; servicos: { nome: string } | null };
const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const inp = "rounded-lg border border-[#d4af37]/40 bg-[#1d1d1d] p-2 text-sm";
const bt = "rounded-lg border border-[#d4af37]/50 px-3 py-1 text-sm text-[#e9c765] hover:bg-[#242424]";

function Login({ onOk }: { onOk: () => void }) {
  const [email, setEmail] = useState(""); const [senha, setSenha] = useState(""); const [erro, setErro] = useState("");
  async function entrar() {
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) setErro("E-mail ou senha incorretos."); else onOk();
  }
  return (
    <main className="mx-auto grid max-w-sm gap-3 px-5 py-20">
      <h1 className="text-2xl text-[#e9c765]">Painel</h1>
      <input className={inp} placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input className={inp} type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} />
      <button onClick={entrar} className="rounded-lg bg-[#d4af37] p-2 font-semibold text-black">Entrar</button>
      {erro && <p className="text-sm text-red-400">{erro}</p>}
    </main>
  );
}

function Agendamentos() {
  const [rows, setRows] = useState<Ag[]>([]);
  const carregar = () => supabase.from("agendamentos").select("id,data,hora,nome,telefone,status,servicos(nome)").order("data").order("hora").then(({ data }) => setRows((data as unknown as Ag[]) ?? []));
  useEffect(() => { carregar(); }, []);
  async function cancelar(id: string) { await supabase.from("agendamentos").update({ status: "cancelado" }).eq("id", id); carregar(); }
  return (
    <div className="grid gap-2">
      {rows.length === 0 && <p className="text-sm text-[#9c9479]">Nenhum agendamento ainda.</p>}
      {rows.map((a) => (
        <div key={a.id} className={`flex items-center justify-between rounded-lg border border-[#d4af37]/25 bg-[#1d1d1d] p-3 text-sm ${a.status === "cancelado" ? "opacity-40" : ""}`}>
          <span>{a.data.split("-").reverse().join("/")} {a.hora} · {a.nome} · {a.telefone}<span className="block text-xs text-[#9c9479]">{a.servicos?.nome} · {a.status}</span></span>
          {a.status !== "cancelado" && <button className={bt} onClick={() => cancelar(a.id)}>Cancelar</button>}
        </div>
      ))}
    </div>
  );
}

function Servicos() {
  const [rows, setRows] = useState<Servico[]>([]);
  const [n, setN] = useState({ nome: "", preco: "", duracao: "" });
  const carregar = () => supabase.from("servicos").select("*").order("ordem").then(({ data }) => setRows((data as Servico[]) ?? []));
  useEffect(() => { carregar(); }, []);
  async function salvar(s: Servico) { await supabase.from("servicos").update({ nome: s.nome, preco: s.preco, duracao: s.duracao, ativo: s.ativo }).eq("id", s.id); carregar(); }
  async function criar() {
    if (!n.nome || !n.preco) return;
    await supabase.from("servicos").insert({ nome: n.nome, preco: Number(n.preco), duracao: n.duracao || "30 min", ordem: rows.length + 1 });
    setN({ nome: "", preco: "", duracao: "" }); carregar();
  }
  const set = (id: string, p: Partial<Servico>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  return (
    <div className="grid gap-2">
      {rows.map((s) => (
        <div key={s.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-[#d4af37]/25 bg-[#1d1d1d] p-2">
          <input className={`${inp} flex-1 min-w-48`} value={s.nome} onChange={(e) => set(s.id, { nome: e.target.value })} />
          <input className={`${inp} w-24`} value={s.preco} onChange={(e) => set(s.id, { preco: e.target.value as unknown as number })} />
          <input className={`${inp} w-28`} value={s.duracao} onChange={(e) => set(s.id, { duracao: e.target.value })} />
          <label className="text-xs"><input type="checkbox" checked={s.ativo} onChange={(e) => set(s.id, { ativo: e.target.checked })} /> ativo</label>
          <button className={bt} onClick={() => salvar(s)}>Salvar</button>
        </div>
      ))}
      <div className="mt-3 flex flex-wrap gap-2">
        <input className={`${inp} flex-1 min-w-48`} placeholder="Novo serviço" value={n.nome} onChange={(e) => setN({ ...n, nome: e.target.value })} />
        <input className={`${inp} w-24`} placeholder="Preço" value={n.preco} onChange={(e) => setN({ ...n, preco: e.target.value })} />
        <input className={`${inp} w-28`} placeholder="Duração" value={n.duracao} onChange={(e) => setN({ ...n, duracao: e.target.value })} />
        <button className={bt} onClick={criar}>Adicionar</button>
      </div>
    </div>
  );
}

function Horarios() {
  const [rows, setRows] = useState<Cfg[]>([]);
  const [novo, setNovo] = useState("");
  const carregar = () => supabase.from("horarios_config").select("*").order("hora").then(({ data }) => setRows((data as Cfg[]) ?? []));
  useEffect(() => { carregar(); }, []);
  async function alternar(c: Cfg) { await supabase.from("horarios_config").update({ ativo: !c.ativo }).eq("id", c.id); carregar(); }
  async function add(d: number) {
    if (!/^\d{2}:\d{2}$/.test(novo)) return;
    await supabase.from("horarios_config").upsert({ dia_semana: d, hora: novo, ativo: true }, { onConflict: "dia_semana,hora" }); carregar();
  }
  return (
    <div className="grid gap-4">
      <input className={`${inp} w-40`} placeholder="Novo horário (HH:MM)" value={novo} onChange={(e) => setNovo(e.target.value)} />
      {dias.map((nome, d) => (
        <div key={d}>
          <div className="mb-1 flex items-center gap-2 text-sm text-[#cfc6ad]">{nome}<button className={bt} onClick={() => add(d)}>+ adicionar {novo || "horário"}</button></div>
          <div className="flex flex-wrap gap-2">
            {rows.filter((r) => r.dia_semana === d).map((c) => (
              <button key={c.id} onClick={() => alternar(c)} className={`rounded-lg border px-3 py-1 text-sm ${c.ativo ? "border-[#e9c765] bg-[#d4af37] text-black" : "border-white/15 text-white/30 line-through"}`}>{c.hora}</button>
            ))}
            {rows.filter((r) => r.dia_semana === d).length === 0 && <span className="text-xs text-[#9c9479]">fechado</span>}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Admin() {
  const [logado, setLogado] = useState<boolean | null>(null);
  const [aba, setAba] = useState<"ag" | "sv" | "hr" | "rp" | "pd">("ag");
  useEffect(() => { supabase.auth.getSession().then(({ data }) => setLogado(!!data.session)); }, []);
  if (logado === null) return null;
  if (!logado) return <Login onOk={() => setLogado(true)} />;
  const tab = (k: typeof aba, t: string) => <button onClick={() => setAba(k)} className={`rounded-lg border px-4 py-2 text-sm ${aba === k ? "border-[#e9c765] bg-[#d4af37] text-black" : "border-[#d4af37]/40 text-[#e9c765]"}`}>{t}</button>;
  return (
    <main className="mx-auto max-w-3xl px-5 py-8">
      <div className="flex items-center justify-between"><h1 className="text-2xl text-[#e9c765]">Painel</h1>
        <button className={bt} onClick={async () => { await supabase.auth.signOut(); setLogado(false); }}>Sair</button></div>
      <div className="my-5 flex flex-wrap gap-2">{tab("ag", "Agendamentos")}{tab("sv", "Serviços")}{tab("hr", "Horários")}{tab("rp", "Roupas")}{tab("pd", "Produtos")}</div>
      {aba === "ag" && <Agendamentos />}{aba === "sv" && <Servicos />}{aba === "hr" && <Horarios />}{aba === "rp" && <ItensAdmin tipo="roupa" />}{aba === "pd" && <ItensAdmin tipo="produto" />}
    </main>
  );
}
