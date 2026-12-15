import { timingSafeEqual } from "crypto";
import { NextResponse } from "next/server";
import { db } from "@/lib/server/supabase-admin";
import { enviarLembrete, whatsappConfigurado } from "@/lib/server/whatsapp";
import { processarLembretes } from "@/lib/server/lembretes";

export const dynamic = "force-dynamic";

// Chamado a cada 5 minutos por um agendador (ver supabase/lembretes-agendador.sql). Exige o segredo CRON_SECRET.
async function tratar(req: Request) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || segredo.length < 24) return NextResponse.json({ erro: "CRON_SECRET não configurado" }, { status: 503 });
  const a = Buffer.from(req.headers.get("authorization") ?? ""), b = Buffer.from(`Bearer ${segredo}`);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  if (!whatsappConfigurado()) return NextResponse.json({ ok: true, aviso: "WhatsApp não configurado" });

  try {
    const sb = db();
    const r = await processarLembretes({
      buscar: async (hoje) => {
        const { data, error } = await sb.from("agendamentos").select("id,nome,telefone,hora,criado_em")
          .eq("data", hoje).eq("status", "confirmado").is("lembrete_em", null).neq("telefone", "00000000000");
        if (error) throw new Error(error.message);
        return data ?? [];
      },
      reservar: async (id, agora) => {
        const { data } = await sb.from("agendamentos").update({ lembrete_em: agora }).eq("id", id).is("lembrete_em", null).select("id");
        return (data?.length ?? 0) > 0;
      },
      gravarStatus: async (id, status) => { await sb.from("agendamentos").update({ notif_lembrete: status }).eq("id", id); },
    }, new Date(), enviarLembrete);
    return NextResponse.json({ ok: true, ...r });
  } catch (e) {
    console.error("lembretes:", (e as Error).message);
    return NextResponse.json({ erro: "Falha ao processar lembretes" }, { status: 500 });
  }
}
export const GET = tratar;
export const POST = tratar;
