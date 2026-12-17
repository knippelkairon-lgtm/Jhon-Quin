"use client";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useCarrinho } from "@/lib/carrinho";
import Carrinho, { IcCarrinho } from "@/components/Carrinho";

type Item = { id: string; nome: string; categoria: string; descricao: string; modo_uso: string; tamanho: string | null; cor: string | null; preco: number; estoque: number; foto_url: string | null; fotos: string[] | null; intensidade: string | null };
const fotosDe = (i: Item) => (i.fotos && i.fotos.length ? i.fotos : i.foto_url ? [i.foto_url] : []);
const brl = (v: number) => `R$ ${Number(v).toFixed(2).replace(".", ",")}`;

export default function Catalogo({ tipo, titulo }: { tipo: "roupa" | "produto"; titulo: string }) {
  const [itens, setItens] = useState<Item[]>([]);
  const [cat, setCat] = useState("Todos");
  const [busca, setBusca] = useState("");
  const [aberto, setAberto] = useState<Item | null>(null);
  const [fotoIdx, setFotoIdx] = useState(0);
  const [carregado, setCarregado] = useState(false);
  const whats = process.env.NEXT_PUBLIC_WHATSAPP;
  const car = useCarrinho();
  const [carAberto, setCarAberto] = useState(false);
  const [aviso, setAviso] = useState("");
  function pôr(i: Item) {
    car.adicionar(i);
    setAviso(`${i.nome} foi para o carrinho`);
    window.setTimeout(() => setAviso(""), 2200);
  }

  useEffect(() => {
    supabase.from("itens").select("id,nome,categoria,descricao,modo_uso,preco,estoque,foto_url,fotos,intensidade,tamanho,cor").eq("tipo", tipo).eq("ativo", true).order("criado_em", { ascending: false })
      .then(({ data }) => { setItens((data as Item[]) ?? []); setCarregado(true); });
  }, [tipo]);

  const cats = ["Todos", ...Array.from(new Set(itens.map((i) => i.categoria).filter(Boolean)))];
  const porCat = cat === "Todos" ? itens : itens.filter((i) => i.categoria === cat);
  const alvo = (t: string) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const lista = busca.trim() ? porCat.filter((i) => alvo(`${i.nome} ${i.categoria} ${i.descricao}`).includes(alvo(busca))) : porCat;

  const partes = titulo.split(" ");
  return (
    <><Topbar /><main className="wrap pb-24 pt-14">
      <p className="eyebrow">{tipo === "roupa" ? "Moda masculina" : "Cabelo e barba"}</p>
      <h1 className="title mt-3">{partes.slice(0, -1).join(" ")} <em>{partes[partes.length - 1]}</em></h1>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="relative w-full max-w-xs sm:w-auto">
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome..." aria-label="Buscar no catálogo" className="field !py-2.5 !pl-10 !text-sm" />
          <svg className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></svg>
        </div>
        {cats.length > 1 && (
          <div className="flex flex-wrap gap-2">
            {cats.map((c) => (<button key={c} onClick={() => setCat(c)} className={`chip ${cat === c ? "chip-on" : ""}`}>{c}</button>))}
          </div>
        )}
      </div>
      {carregado && itens.length > 0 && lista.length === 0 && <p className="mt-12 text-[#c7bfa6]">Nada encontrado com esse termo.</p>}
      {carregado && itens.length === 0 && <p className="mt-12 text-[#c7bfa6]">Em breve, novidades por aqui.</p>}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {lista.map((i) => (
          <div key={i.id} className="group relative">
            <button onClick={() => { setAberto(i); setFotoIdx(0); }} className="block w-full text-left">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--line)] bg-[#14120e] transition group-hover:border-[#d9b36c]/60">
                {fotosDe(i)[0] && <img src={fotosDe(i)[0]} alt={i.nome} loading="lazy" className={`h-full w-full object-cover transition duration-700 ${fotosDe(i)[1] ? "group-hover:opacity-0" : "group-hover:scale-105"}`} />}
                {fotosDe(i)[1] && <img src={fotosDe(i)[1]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-0 transition duration-700 group-hover:opacity-100" />}
                {i.estoque <= 0 && <span className="absolute left-3 top-3 rounded-full bg-black/70 px-3 py-1 text-[11px] tracking-widest text-red-300">ESGOTADO</span>}
              </div>
              <p className="mt-3 text-[15px] font-normal leading-snug">{i.nome}</p>
              {i.tamanho && <p className="mt-0.5 text-xs text-[#c7bfa6]">Tamanhos: {i.tamanho}</p>}
              <p className="serif mt-1 text-lg text-[#f3dca4]">{brl(i.preco)}</p>
            </button>
            {i.estoque > 0 && (
              <button onClick={() => pôr(i)} aria-label={`Adicionar ${i.nome} ao carrinho`} title="Adicionar ao carrinho"
                className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-black/60 text-xl backdrop-blur transition hover:border-[#d9b36c] hover:text-[#f3dca4]">+</button>
            )}
          </div>
        ))}
      </div>

      {aberto && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" onClick={() => setAberto(null)}>
          <div className="grid max-h-full w-full max-w-3xl overflow-auto rounded-3xl border border-[var(--line)] bg-[#12100c] sm:grid-cols-2" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0d0c09]">
              {fotosDe(aberto)[0] && <img src={fotosDe(aberto)[Math.min(fotoIdx, fotosDe(aberto).length - 1)]} alt={aberto.nome} className="aspect-[4/5] w-full object-cover" />}
              {fotosDe(aberto).length > 1 && (
                <div className="flex gap-2 p-3">
                  {fotosDe(aberto).map((f, n) => (
                    <button key={f + n} onClick={() => setFotoIdx(n)} aria-label={`Foto ${n + 1}`} className={`h-16 w-14 overflow-hidden rounded-lg border ${n === fotoIdx ? "border-[#d9b36c]" : "border-[var(--line)] opacity-70"}`}>
                      <img src={f} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="p-7">
              <p className="eyebrow">{aberto.categoria}</p>
              <h2 className="title mt-2" style={{ fontSize: 32 }}>{aberto.nome}</h2>
              <p className="serif mt-3 text-2xl text-[#f3dca4]">{brl(aberto.preco)}</p>
              {(aberto.tamanho || aberto.cor) && (
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#c7bfa6]">
                  {aberto.tamanho && <span>Tamanhos: <b className="font-normal text-[#f6f0e4]">{aberto.tamanho}</b></span>}
                  {aberto.cor && <span>Cores: <b className="font-normal text-[#f6f0e4]">{aberto.cor}</b></span>}
                </p>
              )}
              {aberto.descricao && <p className="mt-5 text-sm leading-relaxed text-[#cfc6ad]">{aberto.descricao}</p>}
              {aberto.intensidade && <><p className="eyebrow mt-6">Intensidade</p><p className="mt-2 text-sm text-[#f3dca4]">{aberto.intensidade}</p></>}
              {aberto.modo_uso && <><p className="eyebrow mt-6">Modo de uso</p><p className="mt-2 text-sm leading-relaxed text-[#cfc6ad]">{aberto.modo_uso}</p></>}
              {aberto.estoque <= 0 ? <p className="mt-6 text-red-300">Esgotado</p> : (
                <>
                  <button onClick={() => { pôr(aberto); setAberto(null); }} className="pill mt-8 w-full">Adicionar ao carrinho</button>
                  {whats && <a target="_blank" rel="noreferrer" href={`https://wa.me/${whats}?text=${encodeURIComponent(`Olá! Tenho interesse em: ${aberto.nome} (${brl(aberto.preco)})`)}`} className="ghost mt-3 block w-full text-center">Perguntar sobre este item</a>}
                </>
              )}
              <button onClick={() => setAberto(null)} className="mt-4 w-full text-center text-xs tracking-widest text-[#c7bfa6]">FECHAR</button>
            </div>
          </div>
        </div>
      )}
      {!carAberto && (
        <button onClick={() => setCarAberto(true)} aria-label={`Abrir carrinho, ${car.qtdTotal} itens`}
          className="fixed bottom-5 right-5 z-20 flex items-center gap-3 rounded-full bg-[#f3dca4] px-5 py-3.5 text-[#111] shadow-[0_10px_30px_rgba(0,0,0,.55)] transition hover:brightness-95">
          <IcCarrinho />
          <span className="text-sm font-normal">Carrinho</span>
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#111] px-1.5 text-xs text-[#f3dca4]">{car.qtdTotal}</span>
        </button>
      )}
      {aviso && <div role="status" className="fixed bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-full border border-[var(--line)] bg-[#1b1813] px-5 py-3 text-sm shadow-xl">{aviso}</div>}
      <Carrinho aberto={carAberto} onFechar={() => setCarAberto(false)} itens={car.itens} total={car.total} qtdTotal={car.qtdTotal} whats={whats}
        mudar={car.mudar} remover={car.remover} limpar={car.limpar} />
    </main></>
  );
}
