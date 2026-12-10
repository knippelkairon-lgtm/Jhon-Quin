import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const COOKIE = "adm_sess";
const TTL_SEG = 60 * 60 * 8; // 8 horas

function segredo() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET ausente ou curto (mínimo 32 caracteres)");
  return s;
}

export function novoToken() {
  const exp = Math.floor(Date.now() / 1000) + TTL_SEG;
  const sig = createHmac("sha256", segredo()).update(String(exp)).digest("base64url");
  return { valor: `${exp}.${sig}`, maxAge: TTL_SEG };
}

export function tokenValido(t?: string) {
  if (!t) return false;
  const [exp, sig] = t.split(".");
  if (!exp || !sig || Number(exp) < Date.now() / 1000) return false;
  const esperado = createHmac("sha256", segredo()).update(exp).digest("base64url");
  const a = Buffer.from(sig), b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function senhaCorreta(entrada: string) {
  const certa = process.env.ADMIN_PASSWORD;
  if (!certa || typeof entrada !== "string") return false;
  const h = (x: string) => createHash("sha256").update(x.normalize("NFC")).digest();
  return timingSafeEqual(h(entrada), h(certa));
}

export async function ehAdmin() {
  try { return tokenValido((await cookies()).get(COOKIE)?.value); } catch { return false; }
}

// Bloqueia requisições vindas de outro site (proteção contra CSRF)
export function mesmaOrigem(req: Request) {
  const o = req.headers.get("origin");
  if (!o) return true; // navegação direta / ferramentas
  try { return new URL(o).host === req.headers.get("host"); } catch { return false; }
}

export function ipDe(req: Request) {
  return (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "desconhecido";
}
