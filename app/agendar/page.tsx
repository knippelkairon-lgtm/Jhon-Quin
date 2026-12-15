"use client";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { PASSO, blocos, deMin, duracaoMin, paraMin } from "@/lib/duracao";

type Servico = { id: string; nome: string; preco: number; duracao: string };
type Cfg = { dia_semana: number; hora: string };
const nomesDia = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function Agendar() {
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [cfg, setCfg] = useState<Cfg[]>([]);
  const [ocupados, setOcupados] = useState<{ hora: string; duracao_min: number | null }[]>([]);
  const [pagDias, setPagDias] = useState(0);
  const [servico, setServico] = useState<string | null>(null);
  const [data, setData] = useState<Date | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [aceito, setAceito] = useState(false);
  const [salvo, setSalvo] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [passo, setPasso] = useState<1 | 2 | 3>(1);
  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [passo]);
  // lembra nome e telefone deste aparelho (só no navegador do cliente)
  useEffect(() => {
    try {
      const c = JSON.parse(localStorage.getItem("jq_cliente") || "null");
      if (c && typeof c.nome === "string" && typeof c.tel === "string") { setNome(c.nome.slice(0, 80)); setTel(c.tel.slice(0, 20)); setSalvo(true); }
    } catch {}
  }, []);

  useEffect(() => {
    supabase.from("servicos").select("id,nome,preco,duracao").eq("ativo", true).order("ordem").then(({ data }) => setServicos((data as Servico[]) ?? []));
    supabase.from("horarios_config").select("dia_semana,hora").eq("ativo", true).order("hora").then(({ data }) => setCfg((data as Cfg[]) ?? []));
  }, []);

  const [dias, setDias] = useState<Date[]>([]);
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => { setAgora(new Date()); }, [data]);
  useEffect(() => {
    const out: Date[] = [];
    const base = new Date();
    for (let i = 0; i <= 60; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      if (cfg.some((c) => c.dia_semana === d.getDay())) out.push(d);
    }
    setDias(out);
  }, [cfg]);

  useEffect(() => {
    setHora(null);
    if (!data) return;
    supabase.rpc("horarios_ocupados", { d: iso(data) }).then(({ data: r }) => setOcupados((r as { hora: string; duracao_min: number | null }[]) ?? []));
  }, [data]);

  const hojeSel = data && agora ? iso(data) === iso(agora) : false;
  const horaAgora = agora ? `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}` : "";
  const sel = servicos.find((s) => s.id === servico);
  const dur = duracaoMin(sel?.duracao);
  const horasDoDia = data ? cfg.filter((c) => c.dia_semana === data.getDay()).map((c) => c.hora) : [];
  // o serviço precisa de N horários seguidos na grade (não pode invadir a pausa nem passar do fechamento)
  const cabe = (h: string) => Array.from({ length: blocos(dur) - 1 }, (_, k) => deMin(paraMin(h) + PASSO * (k + 1))).every((x) => horasDoDia.includes(x));
  const horas = horasDoDia.filter((h) => (!hojeSel || h > horaAgora) && cabe(h));
  const ocupado = (h: string) => ocupados.some((o) => paraMin(h) < paraMin(o.hora) + (o.duracao_min ?? PASSO) && paraMin(o.hora) < paraMin(h) + dur);
  const pronto = sel && data && hora && nome.trim() && tel.trim() && aceito && !enviando;

  async function agendar() {
    if (!sel || !data || !hora) return;
    setEnviando(true); setErro(null);
    try {
      const r = await fetch("/api/agendar", { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ servico_id: sel.id, data: iso(data), hora, nome: nome.trim(), telefone: tel.trim(), aceite: true }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setErro(j.erro || "Não foi possível agendar. Tente novamente."); setEnviando(false); if (r.status === 409) setPasso(2); return; }
      try { localStorage.setItem("jq_cliente", JSON.stringify({ nome: nome.trim(), tel: tel.trim() })); } catch {}
      setMsg(`Agendamento confirmado: ${sel.nome}, ${data.toLocaleDateString("pt-BR")} às ${hora}.`);
    } catch { setErro("Falha de conexão. Tente novamente."); }
    setEnviando(false);
  }

  const Etapas = () => (
    <div className="mb-8 flex items-center gap-3">
      {["Serviço", "Dia e horário", "Seus dados"].map((t, i) => (
        <div key={t} className="flex items-center gap-3">
          <span className={`serif text-lg ${passo >= i + 1 ? "text-[#d9b36c]" : "text-[#5f5846]"}`}>0{i + 1}</span>
          <span className={`eyebrow hidden sm:inline ${passo === i + 1 ? "!text-[#f6f0e4]" : ""}`}>{t}</span>
          {i < 2 && <span className="h-px w-8 bg-[var(--line)]" />}
        </div>
      ))}
    </div>
  );
  const Resumo = () => sel ? (
    <div className="card mb-8 flex items-center justify-between gap-4 p-4">
      <div><p className="text-[15px] font-normal">{sel.nome}</p>
        <p className="mt-1 text-xs text-[#a89f89]">{sel.duracao}{data && ` · ${data.toLocaleDateString("pt-BR")}`}{hora && ` às ${hora}`}</p></div>
      <div className="flex items-center gap-4"><span className="serif text-xl text-[#f3dca4]">R$ {Number(sel.preco).toFixed(2).replace(".", ",")}</span>
        <button className="ghost" onClick={() => { setPasso(1); setHora(null); }}>Trocar</button></div>
    </div>
  ) : null;

  if (msg) return (
    <><Topbar /><main className="wrap py-28 text-center">
      <p className="serif text-[#d9b36c] text-2xl">✦</p>
      <h1 className="title mt-4">Tudo <em>certo</em></h1>
      <p className="mx-auto mt-5 max-w-md text-[#a89f89]">{msg}</p>
      <Link href="/" className="pill mt-10">Voltar ao início</Link>
    </main></>
  );

  return (
    <><Topbar /><main className="wrap pb-24 pt-14">
      <Etapas />

      {passo === 1 && (<>
        <p className="eyebrow">Barbearia</p>
        <h1 className="title mt-3">Escolha o seu <em>serviço</em></h1>
        <div className="mt-10 grid gap-3 sm:grid-cols-2">
          {servicos.map((s) => (
            <button key={s.id} onClick={() => { setServico(s.id); setData(null); setHora(null); setPasso(2); }} className="card p-5 text-left">
              <span className="block text-[15px] font-normal leading-snug">{s.nome}</span>
              <span className="mt-3 flex items-end justify-between">
                <span className="text-xs text-[#a89f89]">{s.duracao}</span>
                <span className="serif text-xl text-[#f3dca4]">R$ {Number(s.preco).toFixed(2).replace(".", ",")}</span>
              </span>
            </button>
          ))}
        </div>
      </>)}

      {passo === 2 && (<>
        <h1 className="title">Quando <em>você pode?</em></h1>
        <div className="mt-8"><Resumo /></div>
        <p className="eyebrow mb-4">Dia</p>
        {(() => {
          const POR_PAG = 12;
          const total = Math.max(1, Math.ceil(dias.length / POR_PAG));
          const pag = Math.min(pagDias, total - 1);
          const seta = "grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--glass)] text-lg text-[var(--ink)] transition hover:border-[var(--gold)] disabled:cursor-not-allowed disabled:opacity-30";
          return (
            <div className="flex items-start gap-2">
              <button aria-label="Datas anteriores" disabled={pag === 0} onClick={() => setPagDias(pag - 1)} className={seta}>‹</button>
              <div className="flex flex-1 flex-wrap gap-2">
                {dias.slice(pag * POR_PAG, (pag + 1) * POR_PAG).map((d) => (
                  <button key={iso(d)} onClick={() => setData(d)} className={`chip ${data && iso(data) === iso(d) ? "chip-on" : ""}`}>
                    {nomesDia[d.getDay()]} {String(d.getDate()).padStart(2, "0")}/{String(d.getMonth() + 1).padStart(2, "0")}
                  </button>
                ))}
              </div>
              <button aria-label="Mais datas" disabled={pag >= total - 1} onClick={() => setPagDias(pag + 1)} className={seta}>›</button>
            </div>
          );
        })()}
        {data && (<>
          <p className="eyebrow mb-4 mt-10">Horário</p>
          <div className="flex flex-wrap gap-2">
            {horas.length === 0 && <p className="text-sm text-[#a89f89]">Sem horários livres neste dia.</p>}
            {horas.map((h) => { const off = ocupado(h); return (
              <button key={h} disabled={off} onClick={() => { setHora(h); setPasso(3); }} className={`chip ${hora === h ? "chip-on" : ""} ${off ? "chip-off" : ""}`}>{h}</button>); })}
          </div>
        </>)}
        <button className="ghost mt-10" onClick={() => setPasso(1)}>← Voltar</button>
      </>)}

      {passo === 3 && (<>
        <h1 className="title">Quase <em>lá</em></h1>
        <div className="mt-8"><Resumo /></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome e sobrenome" className="field" />
          <input value={tel} onChange={(e) => setTel(e.target.value)} placeholder="(DD) 00000-0000" className="field" />
        </div>
        <label className="mt-5 flex cursor-pointer items-center gap-4 rounded-2xl border border-[var(--line)] bg-[var(--glass)] p-4 text-sm leading-relaxed text-[#cfc6ad] transition has-[:checked]:border-[#d9b36c]">
          <input type="checkbox" checked={aceito} onChange={(e) => setAceito(e.target.checked)} className="chk" />
          <span>Concordo que o Espaço Jhon Quin use meu nome e telefone apenas para este agendamento, conforme a <Link href="/privacidade" target="_blank" className="underline decoration-[#d9b36c]/60 underline-offset-4 hover:text-[#f3dca4]">Política de Privacidade</Link>.</span>
        </label>
        {salvo && <button type="button" className="mt-3 text-xs text-[#a89f89] underline underline-offset-4 hover:text-[#f3dca4]" onClick={() => { try { localStorage.removeItem("jq_cliente"); } catch {} setNome(""); setTel(""); setSalvo(false); }}>Limpar dados salvos neste aparelho</button>}
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <button disabled={!pronto} onClick={agendar} className="pill">{enviando ? "Agendando..." : "Confirmar agendamento"}</button>
          <button className="ghost" onClick={() => setPasso(2)}>← Voltar</button>
        </div>
        {erro && <p className="mt-4 text-sm text-red-400">{erro}</p>}
      </>)}
    </main></>
  );
}
