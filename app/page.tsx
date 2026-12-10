import Link from "next/link";
const cats = [
  { href: "/agendar", title: "Agendar corte", desc: "Escolha o serviço, o dia e o horário." },
  { href: "/roupas", title: "Catálogo de roupas", desc: "Roupas, bonés, calças e perfumes." },
  { href: "/produtos", title: "Catálogo de produtos", desc: "Cabelo e barba, com modo de uso." },
];
export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center px-5 py-10">
      <img src="/logo.svg" alt="Jhon Quin Moda Masculina" className="w-64 sm:w-80" />
      <div className="mt-10 grid w-full max-w-3xl gap-5 sm:grid-cols-3">
        {cats.map((c) => (
          <Link key={c.href} href={c.href}
            className="rounded-xl border border-[#d4af37]/40 bg-[#1d1d1d] p-6 text-center transition hover:border-[#e9c765] hover:bg-[#242424]">
            <h2 className="text-xl text-[#e9c765]">{c.title}</h2>
            <p className="mt-2 text-sm text-[#cfc6ad]">{c.desc}</p>
          </Link>
        ))}
      </div>
      <Link href="/admin" className="mt-16 text-xs text-[#6f6a58] hover:text-[#cfc6ad]">Área do Alexandre</Link>
    </main>
  );
}
