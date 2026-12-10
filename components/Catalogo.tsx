"use client";
import Link from "next/link";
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

  return (
    <main className="mx-auto max-w-5xl px-5 py-8">
      <Link href="/" className="text-sm text-[#cfc6ad] underline">← Início</Link>
      <h1 className="mt-4 text-2xl text-[#e9c765]">{titulo}</h1>
      {cats.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-4 py-1 text-sm ${cat === c ? "border-[#e9c765] bg-[#d4af37] text-black" : "border-[#d4af37]/40 text-[#e9c765]"}`}>{c}</button>
          ))}
        </div>
      )}
      {carregado && lista.length === 0 && <p className="mt-8 text-[#9c9479]">Nenhum item disponível no momento.</p>}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {lista.map((i) => (
          <button key={i.id} onClick={() => setAberto(i)} className="overflow-hidden rounded-xl border border-[#d4af37]/30 bg-[#1d1d1d] text-left transition hover:border-[#e9c765]">
            <div className="aspect-square bg-[#101010]">{i.foto_url && <img src={i.foto_url} alt={i.nome} className="h-full w-full object-cover" />}</div>
            <div className="p-3">
              <p className="text-sm">{i.nome}</p>
              <p className="mt-1 text-[#e9c765]">{brl(i.preco)}</p>
              {i.estoque <= 0 && <p className="mt-1 text-xs text-red-400">Esgotado</p>}
            </div>
          </button>
        ))}
      </div>

      {aberto && (
        <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/80 p-4" onClick={() => setAberto(null)}>
          <div className="max-h-full w-full max-w-md overflow-auto rounded-xl border border-[#d4af37]/40 bg-[#1a1a1a]" onClick={(e) => e.stopPropagation()}>
            {aberto.foto_url && <img src={aberto.foto_url} alt={aberto.nome} className="w-full" />}
            <div className="p-5">
              <h2 className="text-xl text-[#e9c765]">{aberto.nome}</h2>
              <p className="mt-1 text-lg">{brl(aberto.preco)}</p>
              {aberto.descricao && <p className="mt-3 text-sm text-[#cfc6ad]">{aberto.descricao}</p>}
              {aberto.modo_uso && <><h3 className="mt-4 text-sm text-[#e9c765]">Modo de uso</h3><p className="text-sm text-[#cfc6ad]">{aberto.modo_uso}</p></>}
              {aberto.estoque <= 0 ? <p className="mt-4 text-red-400">Esgotado</p> : whats && (
                <a target="_blank" rel="noreferrer" href={`https://wa.me/${whats}?text=${encodeURIComponent(`Olá! Tenho interesse em: ${aberto.nome} (${brl(aberto.preco)})`)}`}
                  className="mt-5 block rounded-lg bg-[#d4af37] p-3 text-center font-semibold text-black">Chamar no WhatsApp</a>
              )}
              <button onClick={() => setAberto(null)} className="mt-3 w-full text-sm underline text-[#9c9479]">Fechar</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
