"use client";
import { useCallback, useEffect, useState } from "react";
import { adm, enviarFoto } from "@/lib/adm";

type Item = { id: string; nome: string; categoria: string; descricao: string; modo_uso: string; intensidade: string | null; tamanho: string | null; cor: string | null; preco: number; estoque: number; foto_url: string | null; fotos: string[] | null; ativo: boolean };
const inp = "field !py-2 !text-sm";
const bt = "ghost";
const vazio = { nome: "", categoria: "", descricao: "", modo_uso: "", intensidade: "", tamanho: "", cor: "", preco: "", estoque: "0" };
const fotosDe = (i: Item) => (i.fotos && i.fotos.length ? i.fotos : i.foto_url ? [i.foto_url] : []);

export default function ItensAdmin({ tipo }: { tipo: "roupa" | "produto" }) {
  const [rows, setRows] = useState<Item[]>([]);
  const [n, setN] = useState(vazio);
  const [fotos, setFotos] = useState<File[]>([]);
  const [aviso, setAviso] = useState("");
  const carregar = useCallback(async () => {
    const { data } = await adm<Item[]>({ table: "itens", action: "select", eq: { tipo }, order: [{ col: "criado_em", asc: false }] });
    setRows(data ?? []);
  }, [tipo]);
  useEffect(() => { carregar(); }, [carregar]);

  async function subir(files: File[]): Promise<string[] | null> {
    const urls: string[] = [];
    for (const f of files) { const r = await enviarFoto(f); if (r.erro || !r.url) { setAviso(`Erro ao enviar a foto: ${r.erro ?? "falhou"}`); return null; } urls.push(r.url); }
    return urls;
  }
  async function criar() {
    if (!n.nome || !n.preco) { setAviso("Preencha nome e preço."); return; }
    setAviso("Salvando...");
    const urls = await subir(fotos); if (!urls) return;
    const { error } = await adm({ table: "itens", action: "insert", values: { tipo, ...n, fotos: urls, foto_url: urls[0] ?? null } });
    if (error) { setAviso(`Erro ao salvar: ${error}`); return; }
    setN(vazio); setFotos([]); setAviso("Item adicionado."); carregar();
  }
  async function salvar(i: Item, lista?: string[]) {
    const f = lista ?? fotosDe(i);
    const { error } = await adm({ table: "itens", action: "update", id: i.id, values: { nome: i.nome, categoria: i.categoria, descricao: i.descricao, modo_uso: i.modo_uso, intensidade: i.intensidade ?? "", tamanho: i.tamanho ?? "", cor: i.cor ?? "", preco: i.preco, estoque: i.estoque, ativo: i.ativo, fotos: f, foto_url: f[0] ?? null } });
    setAviso(error ? `Erro ao salvar: ${error}` : "Alterações salvas."); carregar();
  }
  async function maisFotos(i: Item, files: FileList | null) {
    if (!files?.length) return;
    setAviso("Enviando fotos...");
    const urls = await subir(Array.from(files)); if (!urls) return;
    salvar(i, [...fotosDe(i), ...urls].slice(0, 10));
  }
  async function apagar(id: string) { if (confirm("Apagar este item?")) { await adm({ table: "itens", action: "delete", id }); carregar(); } }
  const set = (id: string, p: Partial<Item>) => setRows(rows.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const perfume = (c: string | undefined) => tipo === "produto" && /perfume/i.test(c ?? "");

  return (
    <div className="grid gap-4">
      <div className="card grid gap-2 p-4">
        <p className="text-sm text-[#e9c765]">Novo item</p>
        <div className="flex flex-wrap gap-2">
          <input className={`${inp} min-w-48 flex-1`} placeholder="Nome" value={n.nome} onChange={(e) => setN({ ...n, nome: e.target.value })} />
          <input className={`${inp} w-28`} placeholder="Preço" value={n.preco} onChange={(e) => setN({ ...n, preco: e.target.value })} />
          <input className={`${inp} w-24`} placeholder="Estoque" value={n.estoque} onChange={(e) => setN({ ...n, estoque: e.target.value })} />
          <input className={`${inp} w-40`} placeholder="Categoria" value={n.categoria} onChange={(e) => setN({ ...n, categoria: e.target.value })} />
        </div>
        <textarea className={inp} placeholder="Descrição" value={n.descricao} onChange={(e) => setN({ ...n, descricao: e.target.value })} />
        {tipo === "produto" && <textarea className={inp} placeholder="Modo de uso" value={n.modo_uso} onChange={(e) => setN({ ...n, modo_uso: e.target.value })} />}
        {perfume(n.categoria) && <input className={`${inp} w-60`} placeholder="Intensidade (ex.: Alta)" value={n.intensidade} onChange={(e) => setN({ ...n, intensidade: e.target.value })} />}
        {tipo === "roupa" && <div className="flex gap-2">
          <input className={`${inp} w-44`} placeholder="Tamanhos (ex.: P, M, G, GG)" value={n.tamanho} onChange={(e) => setN({ ...n, tamanho: e.target.value })} />
          <input className={`${inp} w-44`} placeholder="Cores (ex.: Preto, Azul)" value={n.cor} onChange={(e) => setN({ ...n, cor: e.target.value })} />
        </div>}
        <label className={`${bt} w-fit cursor-pointer`}>
          {fotos.length ? `${fotos.length} foto(s) escolhida(s)` : "Escolher fotos (pode ser mais de uma)"}
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => setFotos(Array.from(e.target.files ?? []).slice(0, 10))} />
        </label>
        <div className="flex items-center gap-3"><button className={bt} onClick={criar}>Adicionar</button>{aviso && <span className={`text-sm ${aviso.startsWith("Erro") || aviso.startsWith("Preencha") ? "text-red-400" : "text-[#cfc6ad]"}`}>{aviso}</span>}</div>
      </div>

      {rows.map((i) => (
        <div key={i.id} className="card grid gap-2 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <input className={`${inp} min-w-40 flex-1`} value={i.nome} onChange={(e) => set(i.id, { nome: e.target.value })} />
            <input className={`${inp} w-24`} value={i.preco} onChange={(e) => set(i.id, { preco: e.target.value as unknown as number })} />
            <input className={`${inp} w-20`} value={i.estoque} onChange={(e) => set(i.id, { estoque: e.target.value as unknown as number })} />
            <input className={`${inp} w-32`} value={i.categoria} onChange={(e) => set(i.id, { categoria: e.target.value })} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {fotosDe(i).map((f, k) => (
              <span key={f + k} className="relative">
                <img src={f} alt="" className="h-14 w-12 rounded object-cover" />
                <button aria-label="Remover foto" onClick={() => { if (confirm("Remover esta foto?")) salvar(i, fotosDe(i).filter((_, x) => x !== k)); }}
                  className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-black/80 text-[11px] text-red-300">×</button>
              </span>
            ))}
            <label className={`${bt} cursor-pointer !px-3 !py-1 text-xs`}>+ fotos
              <input type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => { maisFotos(i, e.target.files); e.target.value = ""; }} />
            </label>
          </div>
          <textarea className={inp} value={i.descricao} onChange={(e) => set(i.id, { descricao: e.target.value })} />
          {tipo === "produto" && <textarea className={inp} placeholder="Modo de uso" value={i.modo_uso} onChange={(e) => set(i.id, { modo_uso: e.target.value })} />}
          {perfume(i.categoria) && <input className={`${inp} w-60`} placeholder="Intensidade" value={i.intensidade ?? ""} onChange={(e) => set(i.id, { intensidade: e.target.value })} />}
          {tipo === "roupa" && <div className="flex gap-2">
            <input className={`${inp} w-44`} placeholder="Tamanhos" value={i.tamanho ?? ""} onChange={(e) => set(i.id, { tamanho: e.target.value })} />
            <input className={`${inp} w-44`} placeholder="Cores" value={i.cor ?? ""} onChange={(e) => set(i.id, { cor: e.target.value })} />
          </div>}
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs"><input type="checkbox" checked={i.ativo} onChange={(e) => set(i.id, { ativo: e.target.checked })} /> visível</label>
            <button className={bt} onClick={() => salvar(i)}>Salvar</button>
            <button className={bt} onClick={() => apagar(i.id)}>Apagar</button>
          </div>
        </div>
      ))}
    </div>
  );
}
