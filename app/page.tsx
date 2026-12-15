import Link from "next/link";
import { IcCamisa, IcPerfume, IcTesoura } from "@/components/Art";

const Go = () => (<svg className="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 17 17 7M9 7h8v8" /></svg>);

export default function Home() {
  return (
    <main className="hero">
      <header className="h-nav a d1">
        <Link href="/" className="h-logo"><img src="/logo.svg" alt="Jhon Quin Moda Masculina" /></Link>
        <div className="h-right">
          <nav className="h-links">
            <Link href="/agendar">Agendar</Link><Link href="/roupas">Roupas</Link><Link href="/produtos">Produtos</Link>
          </nav>
          <Link href="/admin" className="round" aria-label="Área do Alexandre"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg></Link>
        </div>
      </header>

      <section className="h-top">
        <h1 className="h1">
          <span className="l a d2">Estilo e cuidado</span>
          <span className="l a d3">para o</span>
          <span className="s a d4">Homem Moderno</span>
        </h1>
        <aside className="h-side a d4">
          <div className="h-star"><i>✦</i>ESPAÇO JHON QUIN</div>
          <p className="h-copy">Barbearia, moda masculina e produtos para cabelo e barba. Tudo no mesmo lugar, feito para o seu dia a dia e para as ocasiões especiais.</p>
        </aside>
      </section>

      <section className="h-bottom">
        <figure className="h-polaroid">
          <img src="/alexandre.jpg" alt="Alexandre Batista" />
          <p>Alexandre Batista</p>
        </figure>
        <nav className="h-cats a d5">
          <Link href="/agendar" className="main"><b>01</b><Go /><IcTesoura /><strong>Agendar corte</strong><small>Escolha o dia e o horário</small></Link>
          <Link href="/roupas"><b>02</b><Go /><IcCamisa /><strong>Catálogo de roupas</strong><small>Roupas, bonés, calças e perfumes</small></Link>
          <Link href="/produtos"><b>03</b><Go /><IcPerfume /><strong>Catálogo de produtos</strong><small>Cabelo e barba</small></Link>
        </nav>
      </section>
      <p className="h-priv"><Link href="/privacidade">Política de privacidade</Link></p>
    </main>
  );
}
