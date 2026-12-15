// Lógica do lembrete de 1 hora antes. Sem imports do projeto, para poder ser testada isolada.
export type Linha = { id: string; nome: string; telefone: string; hora: string; criado_em: string };
export type Banco = {
  buscar: (hoje: string) => Promise<Linha[]>;
  reservar: (id: string, agoraISO: string) => Promise<boolean>; // marca lembrete_em só se ainda estava vazio (evita envio duplo)
  gravarStatus: (id: string, status: string) => Promise<void>;
};
export type Resultado = { enviados: number; erros: number; dispensados: number; aguardando: number };

const FUSO = "America/Sao_Paulo";
const min = (h: string) => Number(h.slice(0, 2)) * 60 + Number(h.slice(3, 5));

export function agoraNoBrasil(d: Date) {
  const dia = new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  const hm = new Intl.DateTimeFormat("en-GB", { timeZone: FUSO, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d);
  return { dia, minutos: min(hm) };
}

export async function processarLembretes(
  banco: Banco, agora: Date,
  enviar: (telefone: string, nome: string, hora: string, horaEnvio: number) => Promise<void>,
): Promise<Resultado> {
  const r: Resultado = { enviados: 0, erros: 0, dispensados: 0, aguardando: 0 };
  const { dia, minutos } = agoraNoBrasil(agora);
  for (const a of (await banco.buscar(dia)).slice(0, 100)) {
    const falta = min(a.hora) - minutos;
    if (falta <= 0) continue;                       // horário já passou
    if (falta > 60) { r.aguardando++; continue; }   // ainda não chegou 1 hora antes
    if (!(await banco.reservar(a.id, agora.toISOString()))) continue;
    // marcado com menos de 1 hora de antecedência: o cliente acabou de agendar, não manda lembrete
    const inicio = Date.parse(`${dia}T${a.hora}:00-03:00`); // Brasil sem horário de verão
    if (Date.parse(a.criado_em) > inicio - 60 * 60000) { await banco.gravarStatus(a.id, "dispensado"); r.dispensados++; continue; }
    try {
      await enviar(a.telefone, a.nome, a.hora, Math.floor((min(a.hora) - 60) / 60));
      await banco.gravarStatus(a.id, "enviado"); r.enviados++;
    } catch (e) { await banco.gravarStatus(a.id, `erro: ${(e as Error).message}`.slice(0, 200)); r.erros++; }
  }
  return r;
}
