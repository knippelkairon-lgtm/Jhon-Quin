import Link from "next/link";
export default function Topbar() {
  return (
    <header className="topbar"><div className="topbar-in">
      <Link href="/" aria-label="Início"><img src="/logo.svg" alt="Jhon Quin Moda Masculina" style={{ height: 52, width: "auto" }} /></Link>
      <nav className="navlinks"><Link href="/agendar">Agendar</Link><Link href="/roupas">Roupas</Link><Link href="/produtos">Produtos</Link></nav>
    </div></header>
  );
}
