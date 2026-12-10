import Link from "next/link";

const Arrow = () => (<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 12h14M13 6l6 6-6 6" /></svg>);

export default function Home() {
  return (
    <main className="hero">
      <div className="hero-frame">
        <div className="h-glow" />
        <div className="gl gv1" /><div className="gl gv2" /><div className="gl gh" /><div className="gl gtop" />

        <header className="h-nav a d1">
          <span className="h-logo">Jhon Quin</span>
          <div style={{ display: "flex", alignItems: "center" }}>
            <nav className="h-links">
              <Link href="/agendar">Agendar</Link><Link href="/roupas">Roupas</Link><Link href="/produtos">Produtos</Link>
            </nav>
            <div className="h-icons">
              <Link href="/agendar" className="round" aria-label="Agendar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg></Link>
              <Link href="/admin" className="round" aria-label="Área do Alexandre"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg></Link>
            </div>
          </div>
        </header>

        <h1 className="h1">
          <span className="l a d2">Estilo e cuidado</span>
          <span className="l a d3">para o</span>
          <span className="s a d4">Homem Moderno</span>
        </h1>

        <div className="h-star a d3"><i>✦</i>ESPAÇO JHON QUIN</div>
        <p className="h-copy a d5">Barbearia, moda masculina e produtos para cabelo e barba. Tudo no mesmo lugar, feito para o seu dia a dia e para as ocasiões especiais.</p>
        <div className="h-cta a d5">
          <Link href="/agendar" className="pill">Agendar corte</Link>
          <Link href="/roupas" className="round" aria-label="Ver roupas" style={{ background: "var(--ink)", color: "#111" }}><Arrow /></Link>
        </div>

        <nav className="h-cats a d5">
          <Link href="/agendar"><b>01</b><span>Agendar corte</span></Link>
          <Link href="/roupas"><b>02</b><span>Catálogo de roupas</span></Link>
          <Link href="/produtos"><b>03</b><span>Catálogo de produtos</span></Link>
        </nav>

        <div className="h-new a d4">BARBEARIA<br />MODA MASCULINA<br />PRODUTOS</div>

        <figure className="h-polaroid" style={{ margin: 0 }}>
          <img src="/alexandre.jpg" alt="Alexandre, barbeiro" />
          <p>Alexandre, barbeiro</p>
        </figure>

        <div className="h-mark" aria-hidden>Jhon Quin</div>
      </div>
    </main>
  );
}
