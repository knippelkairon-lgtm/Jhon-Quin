import { gerarSvg, TIPOS, type Tipo } from "@/lib/ficticio";

// Imagens ilustradas do catálogo de exemplo: /api/ficticio?tipo=camiseta&cor=2b3a55&v=1&t=Rodeio
export async function GET(req: Request) {
  const u = new URL(req.url).searchParams;
  const tipo = u.get("tipo") as Tipo;
  const cor = (u.get("cor") || "").toLowerCase();
  const v = Number(u.get("v") || 1);
  if (!TIPOS.includes(tipo) || !/^[0-9a-f]{6}$/.test(cor) || ![1, 2, 3].includes(v)) return new Response("não encontrado", { status: 404 });
  return new Response(gerarSvg(tipo, cor, v, u.get("t") || ""), {
    headers: { "content-type": "image/svg+xml; charset=utf-8", "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
  });
}
