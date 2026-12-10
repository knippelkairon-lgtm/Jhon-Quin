"use client";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Servico = { id: string; nome: string; preco: number; duracao: string };
type Cfg = { dia_semana: number; hora: string };
const nomesDia = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function Agendar() {
  const [servicos, setServicos] = useState<Servico[]>([]);
  const [cfg, setCfg] = useState<Cfg[]>([]);
  const [ocupados, setOcupados] = useState<string[]>([]);
  const [servico, setServico] = useState<string | null>(null);
  const [data, setData] = useState<Date | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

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
    for (let i = 0; out.length < 12 && i <= 60; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      if (cfg.some((c) => c.dia_semana === d.getDay())) out.push(d);
    }
    setDias(out);
  }, [cfg]);

  useEffect(() => {
    setHora(null);
    if (!data) return;
    supabase.rpc("horarios_ocupados", { d: iso(data) }).then(({ data: r }) => setOcupados(((r as { hora: string }[]) ?? []).map((x) => x.hora)));
  }, [data]);

  const hojeSel = data && agora ? iso(data) === iso(agora) : false;
  const horaAgora = agora ? `${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}` : "";
  const horas = data ? cfg.filter((c) => c.dia_semana === data.getDay() && (!hojeSel || c.hora > horaAgora)).map((c) => c.hora) : [];
  const sel = servicos.find((s) => s.id === servico);
  const pronto = sel && data && hora && nome.trim() && tel.trim() && !enviando;

  async function agendar() {
    if (!sel || !data || !hora) return;
    setEnviando(true); setErro(null);
    const { error } = await supabase.from("agendamentos").insert({ servico_id: sel.id, data: iso(data), hora, nome: nome.trim(), telefone: tel.trim() });
    setEnviando(false);
    if (error) { setErro(error.code === "23505" ? "Esse horário acabou de ser reservado. Escolha outro." : "Não foi possível agendar. Tente novamente."); return; }
    setMsg(`Agendamento confirmado: ${sel.nome}, ${data.toLocaleDateString("pt-BR")} às ${hora}.`);
  }

  const Passo = ({ n, t }: { n: string; t: string }) => (<h2 className="mb-4 mt-12 flex items-baseline gap-3"><span className="serif text-[#d9b36c] text-xl">{n}</span><span className="eyebrow">{t}</span></h2>);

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
      <p className="eyebrow">Barbearia</p>
      <h1 className="title mt-3">Agende seu <em>horário</em></h1>

      <Passo n="01" t="Serviço" />
      <div className="grid gap-3 sm:grid-cols-2">
        {servicos.map((s) => (
          <button key={s.id} onClick={() => setServico(s.id)} className={`card p-5 text-left ${servico === s.id ? "card-on" : ""}`}>
            <span className="block text-[15px] font-normal leading-snug">{s.nome}</span>
            <span className="mt-3 flex items-end justify-between">
              <span className="text-xs text-[#a89f89]">{s.duracao}</span>
              <span className="serif text-xl text-[#f3dca4]">R$ {Number(s.preco).toFixed(2).replace(".", ",")}</span>
            </span>
          </button>
        ))}
      </div>

      <Passo n="02" t="Dia" />
      <div className="flex flex-wrap gap-2">
        {dias.map((d) => (
          <button key={iso(d)} onClick={() => setData(d)} className={`chip ${data && iso(data) === iso(d) ? "chip-on" : ""}`}>
            {nomesDia[d.getDay()]} {String(d.getDate()).padStart(2, "0")}/{String(d.getMonth() + 1).padStart(2, "0")}
          </button>
        ))}
      </div>

      {data && (<>
        <Passo n="03" t="Horário" />
        <div className="flex flex-wrap gap-2">
          {horas.length === 0 && <p className="text-sm text-[#a89f89]">Sem horários livres neste dia.</p>}
          {horas.map((h) => { const off = ocupados.includes(h); return (
            <button key={h} disabled={off} onClick={() => setHora(h)} className={`chip ${hora === h ? "chip-on" : ""} ${off ? "chip-off" : ""}`}>{h}</button>); })}
        </div>
      </>)}

      <Passo n={data ? "04" : "03"} t="Seus dados" />
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome e sobrenome" className="field" />
        <input value={tel} onChange={(e) => setTel(e.target.value)} placeholder="(DD) 00000-0000" className="field" />
      </div>

      <button disabled={!pronto} onClick={agendar} className="pill mt-10 w-full sm:w-auto">{enviando ? "Agendando..." : "Confirmar agendamento"}</button>
      {erro && <p className="mt-4 text-sm text-red-400">{erro}</p>}
    </main></>
  );
}
