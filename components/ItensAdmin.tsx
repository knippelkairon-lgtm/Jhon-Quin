"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Item = { id: string; nome: string; categoria: string; descricao: string; modo_uso: string; preco: number; estoque: number; foto_url: string | null; ativo: boolean };
const inp = "rounded-lg border border-[#d4af37]/40 bg-[#1d1d1d] p-2 text-sm";
const bt = "rounded-lg border border-[#d4af37]/50 px-3 py-1 text-sm text-[#e9c765] hover:bg-[#242424]";
const vazio = { nome: "", categoria: "", descricao: "", modo_uso: "", preco: "", estoque: "0" };

export default function ItensAdmin({ tipo }: { tipo: "roupa" | "produto" }) {
  const [rows, setRows] = useState<Item[]>([]);
  const [n, setN] = useState(vazio);
  const [foto, setFoto] = useState<File | null>(null);
  const [aviso, setAviso] = useState("");
  const carregar = () => supabase.from("itens").select("*").eq("tipo", tipo).order("criado_em", { ascending: false }).then(({ data }) => setRows((data as Item[]) ?? []));
  useEffect(() => { carregar(); }, [tipo]);

  async function enviar(f: File) {
    const nome = `${tipo}/${Date.now()}-${f.name.replace(/[^a-zA-Z0-9.]/g, "_")}`;
    const { error } = await supabase.storage.from("fotos").upload(nome, f);
    if (error) { setAviso(`Erro ao enviar a foto: ${error.message}`); return null; }
    return supabase.storage.from("fotos").getPublicUrl(nome).data.publicUrl;
  }
  async function criar() {
    if (!n.nome || !n.preco) { setAviso("Preencha nome e preço."); return; }
    setAviso("Salvando...");
    const foto_url = foto ? await enviar(foto) : null;
    if (foto && !foto_url) return;
    const { error } = await supabase.from("itens").insert({ tipo, nome: n.nome, categoria: n.categoria, descricao: n.descricao, modo_uso: n.modo_uso, preco: Number(String(n.preco).replace(",", ".")), estoque: Number(n.estoque) || 0, foto_url });
    if (error) { setAviso(`Erro ao salvar: ${error.message}`); return; }
    setN(vazio); setFoto(null); setAviso("Item adicionado."); carregar();
  }
  async function salvar(i: Item, nova?: File | null) {
    const foto_url = nova ? await enviar(nova) : i.foto_url;
    const { error } = await supabase.from("itens").update({ nome: i.nome, categoria: i.categoria, descricao: i.descricao, modo_uso: i.modo_uso, preco: Number(String(i.preco).replace(",", ".")), estoque: Number(i.estoque), ativo: i.ativo, foto_url }).eq("id", i.id);
    setAviso(error ? `Erro ao salvar: ${error.message}` : "Alterações salvas.");
    carregar();
  }
  async function apagar(id: string) { if (confirm("Apagar este item?")) { await supabase.from("itens").delete().eq("id", id); carregar(); } }
  const set = (id: string, p: Partial<Item>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));

  return (
    <div className="grid gap-4">
      <div className="grid gap-2 rounded-lg border border-[#d4af37]/25 bg-[#1d1d1d] p-3">
        <p className="text-sm text-[#e9c765]">Novo item</p>
        <div className="flex flex-wrap gap-2">
          <input className={`${inp} flex-1 min-w-48`} placeholder="Nome" value={n.nome} onChange={(e) => setN({ ...n, nome: e.target.value })} />
          <input className={`${inp} w-28`} placeholder="Preço" value={n.preco} onChange={(e) => setN({ ...n, preco: e.target.value })} />
          <input className={`${inp} w-24`} placeholder="Estoque" value={n.estoque} onChange={(e) => setN({ ...n, estoque: e.target.value })} />
          <input className={`${inp} w-40`} placeholder="Categoria" value={n.categoria} onChange={(e) => setN({ ...n, categoria: e.target.value })} />
        </div>
        <textarea className={inp} placeholder="Descrição" value={n.descricao} onChange={(e) => setN({ ...n, descricao: e.target.value })} />
        {tipo === "produto" && <textarea className={inp} placeholder="Modo de uso" value={n.modo_uso} onChange={(e) => setN({ ...n, modo_uso: e.target.value })} />}
        <label className={`${bt} inline-block w-fit cursor-pointer`}>
          {foto ? `Foto: ${foto.name}` : "Escolher foto"}
          <input type="file" accept="image/*" className="hidden" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
        </label>
        <div className="flex items-center gap-3"><button className={bt} onClick={criar}>Adicionar</button>{aviso && <span className={`text-sm ${aviso.startsWith("Erro") || aviso.startsWith("Preencha") ? "text-red-400" : "text-[#cfc6ad]"}`}>{aviso}</span>}</div>
      </div>

      {aviso && rows.length > 0 && <p className="text-sm text-[#cfc6ad]">{aviso}</p>}
      {rows.map((i) => (
        <div key={i.id} className="grid gap-2 rounded-lg border border-[#d4af37]/25 bg-[#1d1d1d] p-3">
          <div className="flex flex-wrap items-center gap-2">
            {i.foto_url && <img src={i.foto_url} alt="" className="h-14 w-14 rounded object-cover" />}
            <input className={`${inp} flex-1 min-w-40`} value={i.nome} onChange={(e) => set(i.id, { nome: e.target.value })} />
            <input className={`${inp} w-24`} value={i.preco} onChange={(e) => set(i.id, { preco: e.target.value as unknown as number })} />
            <input className={`${inp} w-20`} value={i.estoque} onChange={(e) => set(i.id, { estoque: e.target.value as unknown as number })} />
            <input className={`${inp} w-32`} value={i.categoria} onChange={(e) => set(i.id, { categoria: e.target.value })} />
          </div>
          <textarea className={inp} value={i.descricao} onChange={(e) => set(i.id, { descricao: e.target.value })} />
          {tipo === "produto" && <textarea className={inp} placeholder="Modo de uso" value={i.modo_uso} onChange={(e) => set(i.id, { modo_uso: e.target.value })} />}
          <div className="flex flex-wrap items-center gap-3">
            <input type="file" accept="image/*" className="text-xs" onChange={(e) => { const f = e.target.files?.[0]; if (f) salvar(i, f); }} />
            <label className="text-xs"><input type="checkbox" checked={i.ativo} onChange={(e) => set(i.id, { ativo: e.target.checked })} /> visível</label>
            <button className={bt} onClick={() => salvar(i)}>Salvar</button>
            <button className={bt} onClick={() => apagar(i.id)}>Apagar</button>
          </div>
        </div>
      ))}
    </div>
  );
}
