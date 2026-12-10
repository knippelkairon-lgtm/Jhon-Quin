"use client";
import Link from "next/link";
import { useState } from "react";
import { servicos, diasSemana, horarios } from "@/lib/data";

export default function Agendar() {
  const [servico, setServico] = useState<string | null>(null);
  const [dia, setDia] = useState<number | null>(null);
  const [hora, setHora] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const sel = servicos.find((s) => s.id === servico);
  const pronto = sel && dia !== null && hora && nome.trim() && tel.trim();

  const btn = (ativo: boolean) =>
    `rounded-lg border px-4 py-2 text-sm transition ${ativo ? "border-[#e9c765] bg-[#d4af37] text-black" : "border-[#d4af37]/40 text-[#e9c765] hover:border-[#e9c765]"}`;

  return (
    <main className="mx-auto max-w-2xl px-5 py-8">
      <Link href="/" className="text-sm text-[#cfc6ad] underline">← Início</Link>
      <h1 className="mt-4 text-2xl text-[#e9c765]">Agendar corte</h1>

      <section className="mt-6">
        <h2 className="mb-2 text-[#cfc6ad]">1. Serviço</h2>
        <div className="grid gap-2">
          {servicos.map((s) => (
            <button key={s.id} onClick={() => setServico(s.id)}
              className={`flex justify-between rounded-lg border p-3 text-left text-sm ${servico === s.id ? "border-[#e9c765] bg-[#242424]" : "border-[#d4af37]/25 bg-[#1d1d1d]"}`}>
              <span>{s.nome}<span className="block text-xs text-[#9c9479]">{s.duracao}</span></span>
              <span className="text-[#e9c765]">R$ {s.preco},00</span>
            </button>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-[#cfc6ad]">2. Dia</h2>
        <div className="flex flex-wrap gap-2">
          {diasSemana.map((d, i) => (
            <button key={d} onClick={() => setDia(i)} className={btn(dia === i)}>{d}</button>
          ))}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-2 text-[#cfc6ad]">3. Horário</h2>
        <div className="flex flex-wrap gap-2">
          {horarios.map((h) => (
            <button key={h} onClick={() => setHora(h)} className={btn(hora === h)}>{h}</button>
          ))}
        </div>
      </section>

      <section className="mt-6 grid gap-3">
        <h2 className="text-[#cfc6ad]">4. Seus dados</h2>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome e sobrenome"
          className="rounded-lg border border-[#d4af37]/40 bg-[#1d1d1d] p-3" />
        <input value={tel} onChange={(e) => setTel(e.target.value)} placeholder="(DD) 00000-0000"
          className="rounded-lg border border-[#d4af37]/40 bg-[#1d1d1d] p-3" />
      </section>

      <button disabled={!pronto} onClick={() => setMsg(`Agendamento de ${sel?.nome} em ${diasSemana[dia!]} às ${hora}. (Ainda sem banco: a confirmação real será enviada pelo WhatsApp depois.)`)}
        className="mt-6 w-full rounded-lg bg-[#d4af37] p-3 font-semibold text-black disabled:opacity-40">
        Agendar
      </button>
      {msg && <p className="mt-4 text-sm text-[#cfc6ad]">{msg}</p>}
    </main>
  );
}
