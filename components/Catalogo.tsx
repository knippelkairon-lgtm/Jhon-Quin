"use client";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Item = { id: string; nome: string; categoria: string; descricao: string; modo_uso: string; preco: number; estoque: number; foto_url: string | null };
const brl = (v: number) => `R$ ${Number(v).toFixed(2).replace(".", ",")}`;

export default function Catalogo({ tipo, titulo }: { tipo: "roupa" | "produto"; titulo: string }) {
  const [itens, setItens] = useState<Item[]>([]);
  const [cat, setCat] = useState("Todos");
  const [aberto, setAberto] = useState<Item | null>(null);
  const [carregado, setCarregado] = useState(false);
  const whats = process.env.NEXT_PUBLIC_WHATSAPP;

  useEffect(() => {
    supabase.from("itens").select("id,nome,categoria,descricao,modo_uso,preco,estoque,foto_url").eq("tipo", tipo).eq("ativo", true).order("criado_em", { ascending: false })
      .then(({ data }) => { setItens((data as Item[]) ?? []); setCarregado(true); });
  }, [tipo]);

  const cats = ["Todos", ...Array.from(new Set(itens.map((i) => i.categoria).filter(Boolean)))];
  const lista = cat === "Todos" ? itens : itens.filter((i) => i.categoria === cat);

  const partes = titulo.split(" ");
  return (
    <><Topbar /><main className="wrap pb-24 pt-14">
      <p className="eyebrow">{tipo === "roupa" ? "Moda masculina" : "Cabelo e barba"}</p>
      <h1 className="title mt-3">{partes.slice(0, -1).join(" ")} <em>{partes[partes.length - 1]}</em></h1>
      {cats.length > 1 && (
        <div className="mt-8 flex flex-wrap gap-2">
          {cats.map((c) => (<button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? "chip-on" : ""}`}>{c}</button>))}
        </div>
      )}
      {carregado && lista.length === 0 && <p className="mt-12 text-[#a89f89]">Em breve, novidades por aqui.</p>}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {lista.map((i) => (
          <button key={i.id} onClick={() => setAberto(i)} className="group text-left">
            <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--line)] bg-[#14120e] transition group-hover:border-[#d9b36c]/60">
              {i.foto_url && <img src={i.foto_url} alt={i.nome} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />}
              {i.estoque <= 0 && <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[11px] tracking-widest text-red-300">ESGOTADO</span>}
            </div>
            <p className="mt-3 text-[15px] font-normal leading-snug">{i.nome}</p>
            <p className="serif mt-1 text-lg text-[#f3dca4]">{brl(i.preco)}</p>
          </button>
        ))}
      </div>

      {aberto && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setAberto(null)}>
          <div className="grid max-h-full w-full max-w-3xl overflow-auto rounded-3xl border border-[var(--line)] bg-[#12100c] sm:grid-cols-2" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0d0c09]">{aberto.foto_url && <img src={aberto.foto_url} alt={aberto.nome} className="h-full w-full object-cover" />}</div>
            <div className="p-7">
              <p className="eyebrow">{aberto.categoria}</p>
              <h2 className="title mt-2" style={{ fontSize: 32 }}>{aberto.nome}</h2>
              <p className="serif mt-3 text-2xl text-[#f3dca4]">{brl(aberto.preco)}</p>
              {aberto.descricao && <p className="mt-5 text-sm leading-relaxed text-[#cfc6ad]">{aberto.descricao}</p>}
              {aberto.modo_uso && <><p className="eyebrow mt-6">Modo de uso</p><p className="mt-2 text-sm leading-relaxed text-[#cfc6ad]">{aberto.modo_uso}</p></>}
              {aberto.estoque <= 0 ? <p className="mt-6 text-red-300">Esgotado</p> : whats && (
                <a target="_blank" rel="noreferrer" href={`https://wa.me/${whats}?text=${encodeURIComponent(`Olá! Tenho interesse em: ${aberto.nome} (${brl(aberto.preco)})`)}`} className="pill mt-8 w-full">Chamar no WhatsApp</a>
              )}
              <button onClick={() => setAberto(null)} className="mt-4 w-full text-center text-xs tracking-widest text-[#a89f89]">FECHAR</button>
            </div>
          </div>
        </div>
      )}
    </main></>
  );
}
