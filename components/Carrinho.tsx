"use client";
import { useEffect, useState } from "react";
import type { Linha } from "@/lib/carrinho";

const brl = (v: number) => `R$ ${Number(v).toFixed(2).replace(".", ",")}`;

export const IcCarrinho = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <circle cx="9" cy="20" r="1.4" /><circle cx="18" cy="20" r="1.4" /><path d="M2 3h3l2.4 12.2a1 1 0 0 0 1 .8h9.4a1 1 0 0 0 1-.8L20.5 8H6" />
  </svg>
);

type Props = {
  aberto: boolean; onFechar: () => void; itens: Linha[]; total: number; qtdTotal: number; whats?: string;
  mudar: (id: string, d: number) => void; remover: (id: string) => void; limpar: () => void;
};

export default function Carrinho({ aberto, onFechar, itens, total, qtdTotal, whats, mudar, remover, limpar }: Props) {
  const [nome, setNome] = useState("");
  const [obs, setObs] = useState("");

  useEffect(() => {
    if (!aberto) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [aberto, onFechar]);
  if (!aberto) return null;

  const mensagem = [
    "Olá! Gostaria de fazer um pedido:",
    "",
    ...itens.map((l) => `• ${l.qtd}x ${l.nome} — ${brl(l.qtd * l.preco)}`),
    "",
    `Total: ${brl(total)}`,
    ...(nome.trim() ? ["", `Nome: ${nome.trim()}`] : []),
    ...(obs.trim() ? [`Observações: ${obs.trim()}`] : []),
    "",
    "Pode confirmar a disponibilidade?",
  ].join("\n");
  const link = `https://wa.me/${whats ?? ""}?text=${encodeURIComponent(mensagem)}`;

  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-black/70 backdrop-blur-sm" onClick={onFechar}>
      <aside role="dialog" aria-label="Carrinho" className="flex h-full w-full max-w-md flex-col border-l border-[var(--line)] bg-[#12100c]" onClick={(e) => e.stopPropagation()}>
        <header className="flex items-center justify-between border-b border-[var(--line)] px-6 py-5">
          <h2 className="title" style={{ fontSize: 28 }}>Seu <em>carrinho</em></h2>
          <button onClick={onFechar} aria-label="Fechar carrinho" className="text-2xl leading-none text-[#a89f89]">×</button>
        </header>

        {itens.length === 0 ? (
          <div className="grid flex-1 place-items-center px-6 text-center text-[#a89f89]">
            <div><IcCarrinho size={34} /><p className="mt-4">Seu carrinho está vazio.</p><button onClick={onFechar} className="ghost mt-5">Ver catálogo</button></div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-auto px-6 py-4">
              {itens.map((l) => (
                <div key={l.id} className="flex gap-4 border-b border-[var(--line)] py-4">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-[#0d0c09]">{l.foto && <img src={l.foto} alt="" className="h-full w-full object-cover" />}</div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[15px] leading-snug">{l.nome}</p>
                    <p className="serif mt-1 text-[#f3dca4]">{brl(l.preco)}</p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="flex items-center rounded-full border border-[var(--line)]">
                        <button onClick={() => mudar(l.id, -1)} disabled={l.qtd <= 1} aria-label="Diminuir" className="h-8 w-8 text-lg disabled:opacity-30">−</button>
                        <span className="w-6 text-center text-sm">{l.qtd}</span>
                        <button onClick={() => mudar(l.id, 1)} disabled={l.qtd >= l.max} aria-label="Aumentar" className="h-8 w-8 text-lg disabled:opacity-30">+</button>
                      </div>
                      <button onClick={() => remover(l.id)} className="text-xs tracking-widest text-[#a89f89] hover:text-red-300">REMOVER</button>
                    </div>
                    {l.qtd >= l.max && l.max < 99 && <p className="mt-1 text-xs text-[#a89f89]">Limite do estoque</p>}
                  </div>
                  <p className="text-sm text-[#cfc6ad]">{brl(l.qtd * l.preco)}</p>
                </div>
              ))}
              <div className="mt-5 grid gap-3">
                <input className="field !py-3 !text-sm" placeholder="Seu nome (opcional)" maxLength={80} value={nome} onChange={(e) => setNome(e.target.value)} />
                <textarea className="field !py-3 !text-sm" rows={3} maxLength={300} placeholder="Observações: tamanho, cor, retirada…" value={obs} onChange={(e) => setObs(e.target.value)} />
              </div>
            </div>
            <footer className="border-t border-[var(--line)] px-6 py-5">
              <div className="mb-4 flex items-baseline justify-between"><span className="text-[#a89f89]">Total ({qtdTotal} {qtdTotal === 1 ? "item" : "itens"})</span><span className="serif text-2xl text-[#f3dca4]">{brl(total)}</span></div>
              <a href={link} target="_blank" rel="noreferrer" className="pill w-full">Chamar no WhatsApp</a>
              <p className="mt-3 text-center text-xs text-[#a89f89]">O pedido vai pronto na conversa. O pagamento é combinado com o Alexandre.</p>
              <button onClick={limpar} className="mt-3 w-full text-center text-xs tracking-widest text-[#a89f89] hover:text-red-300">LIMPAR CARRINHO</button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
