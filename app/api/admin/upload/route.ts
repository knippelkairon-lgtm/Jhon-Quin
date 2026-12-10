import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { ehAdmin, mesmaOrigem } from "@/lib/server/session";
import { db } from "@/lib/server/supabase-admin";

const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX = 4 * 1024 * 1024;

export async function POST(req: Request) {
  if (!mesmaOrigem(req)) return NextResponse.json({ erro: "Origem inválida" }, { status: 403 });
  if (!(await ehAdmin())) return NextResponse.json({ erro: "Sessão expirada" }, { status: 401 });

  const form = await req.formData();
  const f = form.get("file");
  if (!(f instanceof File)) return NextResponse.json({ erro: "Arquivo ausente" }, { status: 400 });
  const ext = TIPOS[f.type];
  if (!ext) return NextResponse.json({ erro: "Use JPG, PNG ou WEBP" }, { status: 400 });
  if (f.size > MAX) return NextResponse.json({ erro: "Foto acima de 4 MB. Reduza o tamanho." }, { status: 400 });

  const caminho = `itens/${randomUUID()}.${ext}`;
  const sb = db();
  const { error } = await sb.storage.from("fotos").upload(caminho, Buffer.from(await f.arrayBuffer()), { contentType: f.type });
  if (error) return NextResponse.json({ erro: error.message }, { status: 400 });
  return NextResponse.json({ url: sb.storage.from("fotos").getPublicUrl(caminho).data.publicUrl });
}
