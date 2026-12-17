import Link from "next/link";
import { IcCamisa, IcPerfume, IcTesoura } from "@/components/Art";

const Go = () => (<svg className="go" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M7 17 17 7M9 7h8v8" /></svg>);

const ENDERECO = "R. Governador Valadares, 92";
const HORARIO = "Segunda a sábado";
const INSTAGRAMS = ["jhon_.quin", "alexandre_barbearia"];

export default function Home() {
  return (
    <main className="hero">
      <header className="h-nav a d1">
        <Link href="/" className="h-logo"><img src="/logo.svg" alt="Jhon Quin Moda Masculina" /></Link>
        <div className="h-right">
          <nav className="h-links">
            <Link href="/agendar">Agendar</Link><Link href="/roupas">Roupas</Link><Link href="/produtos">Produtos</Link>
          </nav>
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
      <footer className="h-foot">
        <div className="h-foot-in">
          <div className="h-foot-col">
            <span className="h-foot-b">Espaço Jhon Quin</span>
            <span>{ENDERECO}</span>
            <span>{HORARIO}</span>
          </div>
          <div className="h-foot-col">
            {process.env.NEXT_PUBLIC_WHATSAPP && <a href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp</a>}
            {INSTAGRAMS.map((ig) => (
              <a key={ig} href={`https://instagram.com/${ig}`} target="_blank" rel="noreferrer">Instagram @{ig}</a>
            ))}
          </div>
          <div className="h-foot-links">
            <Link href="/privacidade">Política de privacidade</Link>
            <Link href="/admin">Área do Alexandre</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
