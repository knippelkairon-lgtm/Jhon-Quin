"use client";
import { useCallback, useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import ItensAdmin from "@/components/ItensAdmin";
import Dashboard from "@/components/Dashboard";
import { adm } from "@/lib/adm";

type Servico = { id: string; nome: string; preco: number; duracao: string; ativo: boolean; ordem: number };
type Cfg = { id: string; dia_semana: number; hora: string; ativo: boolean };
type Ag = { id: string; data: string; hora: string; nome: string; telefone: string; status: string; notif_cliente: string | null; notif_alexandre: string | null; notif_lembrete: string | null; servicos: { nome: string } | null };
const dias = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const inp = "field !py-2 !text-sm";
const bt = "ghost";

function Login({ onOk }: { onOk: () => void }) {
  const [senha, setSenha] = useState(""); const [erro, setErro] = useState(""); const [env, setEnv] = useState(false);
  async function entrar() {
    setEnv(true); setErro("");
    try {
      const r = await fetch("/api/admin/login", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ senha }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) onOk(); else setErro(j.erro || "Não foi possível entrar.");
    } catch { setErro("Falha de conexão."); }
    setEnv(false);
  }
  return (
    <><Topbar /><main className="mx-auto grid max-w-sm gap-3 px-5 py-24">
      <p className="eyebrow">Área restrita</p><h1 className="title" style={{ fontSize: 40 }}>Painel do <em>Alexandre</em></h1>
      <input className={inp} type="password" placeholder="Senha" value={senha} autoComplete="current-password" onChange={(e) => setSenha(e.target.value)} onKeyDown={(e) => e.key === "Enter" && entrar()} autoFocus />
      <button onClick={entrar} disabled={!senha || env} className="pill">{env ? "Entrando..." : "Entrar"}</button>
      {erro && <p className="text-sm text-red-400">{erro}</p>}
    </main></>
  );
}

function Agendamentos() {
  const [rows, setRows] = useState<Ag[]>([]);
  const carregar = useCallback(async () => {
    const { data } = await adm<Ag[]>({ table: "agendamentos", action: "select", select: "id,data,hora,nome,telefone,status,notif_cliente,notif_alexandre,notif_lembrete,servicos(nome)", order: [{ col: "data" }, { col: "hora" }] });
    setRows(data ?? []);
  }, []);
  useEffect(() => { carregar(); }, [carregar]);
  async function cancelar(id: string) { if (confirm("Cancelar este agendamento?")) { await adm({ table: "agendamentos", action: "update", id, values: { status: "cancelado" } }); carregar(); } }
  const [vendo, setVendo] = useState<string | null>(null);
  const [aviso, setAviso] = useState("");
  const mascara = (t: string) => { const d = t.replace(/\D/g, ""); return d.length >= 10 ? `(${d.slice(0, 2)}) •••••-${d.slice(-4)}` : "•••••"; };
  const removido = (t: string) => t === "00000000000";
  async function apagarCliente(a: Ag) {
    if (!confirm(`Apagar nome e telefone de ${a.nome} em TODOS os agendamentos dele? Isso não tem volta.`)) return;
    const { data, error } = await adm<{ total: number }>({ table: "agendamentos", action: "anonimizar", telefone: a.telefone });
    setAviso(error ? `Erro: ${error}` : `Dados apagados em ${data?.total ?? 0} agendamento(s).`); setVendo(null); carregar();
  }
  async function apagarAntigos() {
    const d = new Date(); d.setMonth(d.getMonth() - 24);
    const lim = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    if (!confirm("Apagar nome e telefone dos agendamentos com mais de 24 meses? Isso não tem volta.")) return;
    const { data, error } = await adm<{ total: number }>({ table: "agendamentos", action: "anonimizar", antes_de: lim });
    setAviso(error ? `Erro: ${error}` : `Dados apagados em ${data?.total ?? 0} agendamento(s) antigos.`); carregar();
  }
  const zap = (s: string | null) => !s ? "" : s === "enviado" ? "lembrete enviado" : s === "dispensado" ? "sem lembrete (marcado em cima da hora)" : "lembrete com erro";
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap items-center gap-3 text-xs text-[#9c9479]">
        <span>Telefones aparecem parcialmente. Toque em “ver” para mostrar.</span>
        <button className={bt} onClick={apagarAntigos}>Apagar dados com mais de 24 meses</button>
        {aviso && <span className={aviso.startsWith("Erro") ? "text-red-400" : "text-[#cfc6ad]"}>{aviso}</span>}
      </div>
      {rows.length === 0 && <p className="text-sm text-[#9c9479]">Nenhum agendamento ainda.</p>}
      {rows.map((a) => (
        <div key={a.id} className={`card flex items-center justify-between p-4 text-sm ${a.status === "cancelado" ? "opacity-40" : ""}`}>
          <span>{a.data.split("-").reverse().join("/")} {a.hora} · {a.nome} · {removido(a.telefone) ? "dados removidos" : vendo === a.id ? a.telefone : mascara(a.telefone)}
            {!removido(a.telefone) && <button className="ml-2 text-xs text-[#d9b36c] underline underline-offset-4" onClick={() => setVendo(vendo === a.id ? null : a.id)}>{vendo === a.id ? "ocultar" : "ver"}</button>}
            <span className="block text-xs text-[#9c9479]">{a.servicos?.nome} · {a.status}{a.notif_lembrete ? ` · ${zap(a.notif_lembrete)}` : ""}</span></span>
          <span className="flex gap-2">
            {a.status !== "cancelado" && <button className={bt} onClick={() => cancelar(a.id)}>Cancelar</button>}
            {!removido(a.telefone) && <button className={bt} onClick={() => apagarCliente(a)}>Apagar dados</button>}
          </span>
        </div>
      ))}
    </div>
  );
}

function Servicos() {
  const [rows, setRows] = useState<Servico[]>([]);
  const [n, setN] = useState({ nome: "", preco: "", duracao: "" });
  const [aviso, setAviso] = useState("");
  const carregar = useCallback(async () => { const { data } = await adm<Servico[]>({ table: "servicos", action: "select", order: [{ col: "ordem" }] }); setRows(data ?? []); }, []);
  useEffect(() => { carregar(); }, [carregar]);
  async function salvar(s: Servico) {
    const { error } = await adm({ table: "servicos", action: "update", id: s.id, values: { nome: s.nome, preco: s.preco, duracao: s.duracao, ativo: s.ativo } });
    setAviso(error ? `Erro: ${error}` : "Serviço salvo."); carregar();
  }
  async function criar() {
    if (!n.nome || !n.preco) return;
    const { error } = await adm({ table: "servicos", action: "insert", values: { nome: n.nome, preco: n.preco, duracao: n.duracao || "30 min", ordem: rows.length + 1 } });
    setAviso(error ? `Erro: ${error}` : "Serviço adicionado."); setN({ nome: "", preco: "", duracao: "" }); carregar();
  }
  const set = (id: string, p: Partial<Servico>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  return (
    <div className="grid gap-2">
      {aviso && <p className="text-sm text-[#cfc6ad]">{aviso}</p>}
      {rows.map((s) => (
        <div key={s.id} className="card flex flex-wrap items-center gap-2 p-3">
          <input className={`${inp} min-w-48 flex-1`} value={s.nome} onChange={(e) => set(s.id, { nome: e.target.value })} />
          <input className={`${inp} w-24`} value={s.preco} onChange={(e) => set(s.id, { preco: e.target.value as unknown as number })} />
          <input className={`${inp} w-28`} value={s.duracao} onChange={(e) => set(s.id, { duracao: e.target.value })} />
          <label className="text-xs"><input type="checkbox" checked={s.ativo} onChange={(e) => set(s.id, { ativo: e.target.checked })} /> ativo</label>
          <button className={bt} onClick={() => salvar(s)}>Salvar</button>
        </div>
      ))}
      <div className="mt-3 flex flex-wrap gap-2">
        <input className={`${inp} min-w-48 flex-1`} placeholder="Novo serviço" value={n.nome} onChange={(e) => setN({ ...n, nome: e.target.value })} />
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
  const carregar = useCallback(async () => { const { data } = await adm<Cfg[]>({ table: "horarios_config", action: "select", order: [{ col: "hora" }] }); setRows(data ?? []); }, []);
  useEffect(() => { carregar(); }, [carregar]);
  async function alternar(c: Cfg) { await adm({ table: "horarios_config", action: "update", id: c.id, values: { ativo: !c.ativo } }); carregar(); }
  async function remover(c: Cfg) { if (confirm(`Remover o horário ${c.hora}?`)) { await adm({ table: "horarios_config", action: "delete", id: c.id }); carregar(); } }
  async function add(d: number) {
    if (!/^\d{2}:\d{2}$/.test(novo)) return;
    await adm({ table: "horarios_config", action: "upsert", values: { dia_semana: d, hora: novo, ativo: true } }); carregar();
  }
  return (
    <div className="grid gap-4">
      <p className="text-xs text-[#9c9479]">Toque no horário para ativar/desativar. O × remove. Serviços longos (ex.: 1h30) usam horários seguidos de 45 em 45 min.</p>
      <input className={`${inp} w-48`} placeholder="Novo horário (HH:MM)" value={novo} onChange={(e) => setNovo(e.target.value)} />
      {dias.map((nome, d) => (
        <div key={d}>
          <div className="mb-1 flex items-center gap-2 text-sm text-[#cfc6ad]">{nome}<button className={bt} onClick={() => add(d)}>+ adicionar {novo || "horário"}</button></div>
          <div className="flex flex-wrap gap-2">
            {rows.filter((r) => r.dia_semana === d).map((c) => (
              <span key={c.id} className="inline-flex items-center gap-1">
                <button onClick={() => alternar(c)} className={`chip !px-3 !py-1 !text-sm ${c.ativo ? "chip-on" : "chip-off"}`}>{c.hora}</button>
                <button aria-label={`Remover ${c.hora}`} onClick={() => remover(c)} className="text-xs text-[#9c9479] hover:text-red-400">×</button>
              </span>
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
  const [aba, setAba] = useState<"db" | "ag" | "sv" | "hr" | "rp" | "pd">("db");
  useEffect(() => {
    fetch("/api/admin/me").then((r) => r.json()).then((j) => setLogado(!!j.admin)).catch(() => setLogado(false));
    const sair = () => setLogado(false);
    window.addEventListener("adm-expirou", sair);
    return () => window.removeEventListener("adm-expirou", sair);
  }, []);
  if (logado === null) return null;
  if (!logado) return <Login onOk={() => setLogado(true)} />;
  const tab = (k: typeof aba, t: string) => <button onClick={() => setAba(k)} className={`chip ${aba === k ? "chip-on" : ""}`}>{t}</button>;
  return (
    <><Topbar /><main className="wrap pb-24 pt-12" style={aba === "db" ? { maxWidth: 1320 } : undefined}>
      <div className="flex items-center justify-between"><h1 className="title" style={{ fontSize: 40 }}>Painel do <em>Alexandre</em></h1>
        <button className={bt} onClick={async () => { await fetch("/api/admin/logout", { method: "POST" }); setLogado(false); }}>Sair</button></div>
      <div className="my-5 flex flex-wrap gap-2">{tab("db", "Dashboard")}{tab("ag", "Agendamentos")}{tab("sv", "Serviços")}{tab("hr", "Horários")}{tab("rp", "Roupas")}{tab("pd", "Produtos")}</div>
      {aba === "db" && <Dashboard />}{aba === "ag" && <Agendamentos />}{aba === "sv" && <Servicos />}{aba === "hr" && <Horarios />}
      {aba === "rp" && <ItensAdmin tipo="roupa" />}{aba === "pd" && <ItensAdmin tipo="produto" />}
    </main></>
  );
}
