import type { Metadata } from "next";
import Topbar from "@/components/Topbar";

export const metadata: Metadata = { title: "Política de Privacidade | Espaço Jhon Quin", description: "Como o Espaço Jhon Quin protege os dados dos clientes." };

const S = ({ t, children }: { t: string; children: React.ReactNode }) => (
  <section className="mt-10"><h2 className="serif text-2xl text-[#f3dca4]">{t}</h2><div className="mt-3 grid gap-3 text-[15px] leading-relaxed text-[#cfc6ad]">{children}</div></section>
);

export default function Privacidade() {
  return (
    <><Topbar /><main className="wrap pb-24 pt-14">
      <p className="eyebrow">Transparência</p>
      <h1 className="title mt-3">Política de <em>privacidade</em></h1>
      <p className="mt-5 max-w-2xl text-[#c7bfa6]">Seus dados são seus. Coletamos o mínimo necessário para agendar o seu horário, guardamos com cuidado e apagamos quando não precisamos mais. Atualizada em 15/12/2026.</p>

      <S t="Quem cuida dos seus dados">
        <p>O Espaço Jhon Quin, de Alexandre Batista, é o responsável pelos dados coletados neste site, conforme a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).</p>
      </S>

      <S t="O que coletamos">
        <ul className="list-disc pl-5 grid gap-1">
          <li><b className="font-normal text-[#f6f0e4]">Nome e sobrenome</b> e <b className="font-normal text-[#f6f0e4]">telefone com DDD</b>, informados por você ao agendar.</li>
          <li><b className="font-normal text-[#f6f0e4]">Serviço, data e horário</b> do agendamento.</li>
          <li>O momento em que você aceitou esta política.</li>
        </ul>
        <p>Não pedimos CPF, e-mail, endereço, dados de pagamento nem localização. Os pedidos do carrinho de roupas e produtos não são guardados: eles viram uma mensagem de WhatsApp, enviada por você.</p>
      </S>

      <S t="Para que usamos">
        <p>Somente para: reservar o seu horário, avisar você e o barbeiro sobre ele (inclusive por WhatsApp) e organizar a agenda. Não usamos seus dados para propaganda, não os vendemos e não os repassamos para terceiros com fins comerciais.</p>
        <p>Base legal: execução do serviço que você pediu (agendamento) e o seu consentimento, dado ao marcar a caixa de aceite antes de confirmar.</p>
      </S>

      <S t="Quem pode ver">
        <p>Apenas o barbeiro, no painel protegido por senha. Esse painel mostra o telefone de forma parcial e só revela por completo quando necessário para o contato. Os gráficos do painel não recebem o telefone dos clientes. Visitantes do site nunca veem dados de outros clientes: a tela de horários só mostra se um horário está livre ou ocupado.</p>
        <p>Para o site funcionar, usamos prestadores que processam os dados em nosso nome: <b className="font-normal text-[#f6f0e4]">Supabase</b> (banco de dados), <b className="font-normal text-[#f6f0e4]">Vercel</b> (hospedagem) e, se o envio automático estiver ativo, <b className="font-normal text-[#f6f0e4]">Meta/WhatsApp</b> (mensagens). Esses serviços podem ter servidores fora do Brasil.</p>
      </S>

      <S t="Como protegemos">
        <ul className="list-disc pl-5 grid gap-1">
          <li>Conexão criptografada (HTTPS) em todo o site.</li>
          <li>Banco de dados fechado ao público: ninguém consegue ler a lista de clientes pela internet.</li>
          <li>Painel com senha, sessão que expira em poucas horas e bloqueio após tentativas erradas.</li>
          <li>Sem registro de nome ou telefone nos logs do sistema.</li>
        </ul>
        <p>Nenhum sistema é 100% invulnerável, mas trabalhamos para reduzir ao máximo qualquer risco. Se houver um incidente que possa afetar você, avisaremos.</p>
      </S>

      <S t="Por quanto tempo guardamos">
        <p>Mantemos o agendamento por até <b className="font-normal text-[#f6f0e4]">24 meses</b> após a data do atendimento, para fins de histórico e organização. Depois disso, nome e telefone são apagados e restam apenas informações sem identificação (serviço, dia e horário), usadas em estatísticas. Registros de tentativas de login são apagados em poucos dias.</p>
      </S>

      <S t="Os seus direitos">
        <p>Você pode, a qualquer momento e sem custo: saber quais dados temos sobre você, corrigi-los, pedir a exclusão, retirar o consentimento e pedir informações sobre com quem os compartilhamos. Basta pedir ao barbeiro pelo WhatsApp da barbearia ou pessoalmente: apagamos os seus dados rapidamente.</p>
      </S>

      <S t="Dados salvos no seu aparelho">
        <p>Para você não digitar tudo de novo, o site guarda o seu nome e telefone <b className="font-normal text-[#f6f0e4]">apenas no navegador deste aparelho</b>, e eles não vão para nenhum servidor por causa disso. Se o aparelho for de outra pessoa, use o botão “Limpar dados salvos neste aparelho”, na tela de agendamento. Também guardamos o conteúdo do carrinho no aparelho. Não usamos cookies de rastreamento nem de publicidade.</p>
      </S>
    </main></>
  );
}
