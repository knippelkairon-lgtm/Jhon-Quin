import Link from "next/link";
export default function Topbar() {
  return (
    <header className="topbar"><div className="topbar-in">
      <Link href="/" className="logo">Jhon Quin</Link>
      <nav className="navlinks"><Link href="/agendar">Agendar</Link><Link href="/roupas">Roupas</Link><Link href="/produtos">Produtos</Link></nav>
    </div></header>
  );
}
