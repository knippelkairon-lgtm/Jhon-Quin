// Envio de mensagens pela API oficial do WhatsApp (Meta Cloud API).
// Se as variáveis não estiverem configuradas, nada é enviado e o agendamento segue normal.

const VERSAO = process.env.WHATSAPP_API_VERSION || "v21.0";

export function whatsappConfigurado() {
  return !!(process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_ID);
}

export function normalizaTelefone(t: string) {
  const d = t.replace(/\D/g, "");
  if (d.length === 10 || d.length === 11) return "55" + d;
  return d;
}

async function enviarTemplate(para: string, template: string, params: string[]) {
  const r = await fetch(`https://graph.facebook.com/${VERSAO}/${process.env.WHATSAPP_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: para,
      type: "template",
      template: {
        name: template,
        language: { code: "pt_BR" },
        components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }],
      },
    }),
  });
  if (!r.ok) {
    const j = await r.json().catch(() => ({}));
    throw new Error(j?.error?.message || `HTTP ${r.status}`);
  }
}

// Lembrete enviado 1 hora antes. Um modelo aprovado por período do dia, para manter o texto original ("Boa tarde ...").
export const MODELOS_LEMBRETE = ["lembrete_bom_dia", "lembrete_boa_tarde", "lembrete_boa_noite"] as const;
export function modeloLembrete(horaEnvio: number) { return MODELOS_LEMBRETE[horaEnvio < 12 ? 0 : horaEnvio < 18 ? 1 : 2]; }
export async function enviarLembrete(telefone: string, nome: string, hora: string, horaEnvio: number) {
  await enviarTemplate(normalizaTelefone(telefone), modeloLembrete(horaEnvio), [nome, hora]);
}

export type DadosAgendamento = { nome: string; telefone: string; data: string; hora: string; servico: string; valor: string };

export async function notificar(d: DadosAgendamento) {
  const out = { cliente: "nao_configurado", alexandre: "nao_configurado" };
  if (!whatsappConfigurado()) return out;

  // A confirmação imediata ao cliente é opcional (desligada por padrão): o aviso principal é o lembrete 1h antes.
  if (process.env.WHATSAPP_CONFIRMAR_CLIENTE === "1") {
    try {
      await enviarTemplate(normalizaTelefone(d.telefone), process.env.WHATSAPP_TEMPLATE_CLIENTE || "agendamento_confirmado",
        [d.data, d.hora, d.servico, "Alexandre Barbearia", d.valor]);
      out.cliente = "enviado";
    } catch (e) { out.cliente = `erro: ${(e as Error).message}`.slice(0, 200); }
  }

  const alex = process.env.ALEXANDRE_WHATSAPP;
  if (alex) {
    try {
      await enviarTemplate(normalizaTelefone(alex), process.env.WHATSAPP_TEMPLATE_ALEXANDRE || "novo_agendamento",
        [d.nome, d.telefone, d.data, d.hora, d.servico, d.valor]);
      out.alexandre = "enviado";
    } catch (e) { out.alexandre = `erro: ${(e as Error).message}`.slice(0, 200); }
  }
  return out;
}
