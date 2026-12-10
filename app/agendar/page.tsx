"use client";
import Link from "next/link";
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

  const btn = (ativo: boolean, off = false) =>
    `rounded-lg border px-4 py-2 text-sm transition ${off ? "cursor-not-allowed border-white/10 text-white/25 line-through" : ativo ? "border-[#e9c765] bg-[#d4af37] text-black" : "border-[#d4af37]/40 text-[#e9c765] hover:border-[#e9c765]"}`;

  if (msg) return (<main className="mx-auto max-w-2xl px-5 py-16 text-center"><h1 className="text-2xl text-[#e9c765]">Tudo certo!</h1><p className="mt-4 text-[#cfc6ad]">{msg}</p><Link href="/" className="mt-6 inline-block underline">Voltar ao início</Link></main>);

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <Link href="/" className="text-sm text-[#cfc6ad] underline">← Início</Link>
      <h1 className="mt-4 text-2xl text-[#e9c765]">Agendar corte</h1>

      <h2 className="mb-2 mt-6 text-[#cfc6ad]">1. Serviço</h2>
      <div className="grid gap-2">
        {servicos.map((s) => (
          <button key={s.id} onClick={() => setServico(s.id)} className={`flex justify-between rounded-lg border p-3 text-left text-sm ${servico === s.id ? "border-[#e9c765] bg-[#242424]" : "border-[#d4af37]/25 bg-[#1d1d1d]"}`}>
            <span>{s.nome}<span className="block text-xs text-[#9c9479]">{s.duracao}</span></span>
            <span className="text-[#e9c765]">R$ {Number(s.preco).toFixed(2).replace(".", ",")}</span>
          </button>
        ))}
      </div>

      <h2 className="mb-2 mt-6 text-[#cfc6ad]">2. Dia</h2>
      <div className="flex flex-wrap gap-2">
        {dias.map((d) => (
          <button key={iso(d)} onClick={() => setData(d)} className={btn(data ? iso(data) === iso(d) : false)}>
            {nomesDia[d.getDay()]} {String(d.getDate()).padStart(2, "0")}/{String(d.getMonth() + 1).padStart(2, "0")}
          </button>
        ))}
      </div>

      {data && (<>
        <h2 className="mb-2 mt-6 text-[#cfc6ad]">3. Horário</h2>
        <div className="flex flex-wrap gap-2">
          {horas.map((h) => { const off = ocupados.includes(h); return (
            <button key={h} disabled={off} onClick={() => setHora(h)} className={btn(hora === h, off)}>{h}</button>); })}
        </div>
      </>)}

      <h2 className="mb-2 mt-6 text-[#cfc6ad]">4. Seus dados</h2>
      <div className="grid gap-3">
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome e sobrenome" className="rounded-lg border border-[#d4af37]/40 bg-[#1d1d1d] p-3" />
        <input value={tel} onChange={(e) => setTel(e.target.value)} placeholder="(DD) 00000-0000" className="rounded-lg border border-[#d4af37]/40 bg-[#1d1d1d] p-3" />
      </div>

      <button disabled={!pronto} onClick={agendar} className="mt-6 w-full rounded-lg bg-[#d4af37] p-3 font-semibold text-black disabled:opacity-40">{enviando ? "Agendando..." : "Agendar"}</button>
      {erro && <p className="mt-4 text-sm text-red-400">{erro}</p>}
    </main>
  );
}
