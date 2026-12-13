"use client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

type Nav = { canGoBack?: boolean; canGoForward?: boolean; addEventListener?: (t: string, f: () => void) => void; removeEventListener?: (t: string, f: () => void) => void };

// Setas de voltar e avançar para quem usa o site no celular (ou como aplicativo instalado),
// onde nem sempre existem os botões do navegador. Só aparecem em tela pequena (ver globals.css).
export default function SetasNav() {
  const router = useRouter();
  const path = usePathname();
  const [st, setSt] = useState({ voltar: true, avancar: true });

  useEffect(() => {
    const nav = (window as unknown as { navigation?: Nav }).navigation;
    const atualizar = () => {
      if (nav && typeof nav.canGoBack === "boolean") setSt({ voltar: nav.canGoBack, avancar: !!nav.canGoForward });
      else setSt({ voltar: window.history.length > 1, avancar: true });
    };
    atualizar();
    nav?.addEventListener?.("currententrychange", atualizar);
    window.addEventListener("popstate", atualizar);
    return () => { nav?.removeEventListener?.("currententrychange", atualizar); window.removeEventListener("popstate", atualizar); };
  }, [path]);

  const Seta = ({ dir }: { dir: "e" | "d" }) => (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={dir === "e" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
    </svg>
  );
  return (
    <nav className="setas-nav" aria-label="Navegação">
      <button onClick={() => router.back()} disabled={!st.voltar} aria-label="Voltar"><Seta dir="e" /></button>
      <button onClick={() => router.forward()} disabled={!st.avancar} aria-label="Avançar"><Seta dir="d" /></button>
    </nav>
  );
}
