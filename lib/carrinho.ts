"use client";
import { useCallback, useEffect, useState } from "react";

export type Linha = { id: string; nome: string; preco: number; foto: string | null; qtd: number; max: number };
const KEY = "jq_carrinho";

// Só aceita linhas bem formadas (o navegador do cliente pode ter qualquer coisa guardada)
function ler(): Linha[] {
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || "[]");
    if (!Array.isArray(j)) return [];
    return j
      .filter((l) => l && typeof l.id === "string" && typeof l.nome === "string" && Number.isFinite(l.preco) && Number.isInteger(l.qtd) && l.qtd > 0)
      .map((l) => ({ id: l.id, nome: String(l.nome).slice(0, 120), preco: Number(l.preco), foto: typeof l.foto === "string" ? l.foto : null, qtd: Math.min(l.qtd, 99), max: Math.min(Number(l.max) || 99, 99) }));
  } catch { return []; }
}

export function useCarrinho() {
  const [itens, setItens] = useState<Linha[]>([]);

  useEffect(() => {
    setItens(ler());
    const on = (e: StorageEvent) => { if (e.key === KEY) setItens(ler()); };
    window.addEventListener("storage", on);
    return () => window.removeEventListener("storage", on);
  }, []);

  const gravar = (fn: (a: Linha[]) => Linha[]) =>
    setItens((a) => { const n = fn(a); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* sem armazenamento */ } return n; });

  const adicionar = useCallback((i: { id: string; nome: string; preco: number; foto_url: string | null; estoque: number }) =>
    gravar((a) => {
      const max = Math.max(1, Math.min(i.estoque, 99));
      const e = a.find((l) => l.id === i.id);
      if (e) return a.map((l) => (l.id === i.id ? { ...l, preco: i.preco, max, qtd: Math.min(l.qtd + 1, max) } : l));
      return [...a, { id: i.id, nome: i.nome, preco: Number(i.preco), foto: i.foto_url, qtd: 1, max }];
    }), []);
  const mudar = useCallback((id: string, d: number) =>
    gravar((a) => a.map((l) => (l.id === id ? { ...l, qtd: Math.max(1, Math.min(l.qtd + d, l.max)) } : l))), []);
  const remover = useCallback((id: string) => gravar((a) => a.filter((l) => l.id !== id)), []);
  const limpar = useCallback(() => gravar(() => []), []);

  const qtdTotal = itens.reduce((s, l) => s + l.qtd, 0);
  const total = itens.reduce((s, l) => s + l.qtd * l.preco, 0);
  return { itens, adicionar, mudar, remover, limpar, qtdTotal, total };
}
