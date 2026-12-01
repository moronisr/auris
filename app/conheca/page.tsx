import type { Metadata } from "next";
import { PLANOS, DIAS_TESTE } from "@/lib/planos";
import LpGravacao from "@/components/LpGravacao";
import BarraTeste from "@/components/BarraTeste";
import { ESPECIALIDADES_MEDICAS } from "@/lib/modelos";

export const metadata: Metadata = {
  title: "Auris, a ficha clínica escrita enquanto você atende",
  description: "Grave a consulta e receba a ficha pronta para revisar, com receita assinada pelo gov.br. Teste grátis por 7 dias.",
  openGraph: {
    title: "Auris, a ficha clínica escrita enquanto você atende",
    description: "Registro clínico por voz com IA. Teste grátis por 7 dias.",
    url: "https://www.aurismed.com.br/conheca",
  },
};

/** Depoimentos reais dos profissionais. A seção só aparece quando houver ao menos um. */
const DEPOIMENTOS: { texto: string; nome: string; area: string }[] = [];

const ic = (d: React.ReactNode) => (
  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const I = {
  mic: ic(<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></>),
  ficha: ic(<><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M10 12h5M10 16h5" /></>),
  assinar: ic(<><path d="M4 20h16" /><path d="M6 16l9-9 3 3-9 9H6z" /></>),
  tempo: ic(<><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></>),
  video: ic(<><rect x="3" y="6" width="13" height="12" rx="3" /><path d="M16 10l5-3v10l-5-3" /></>),
  agenda: ic(<><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></>),
  escudo: ic(<><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>),
  cadeado: ic(<><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  exportar: ic(<><path d="M12 4v11M8 11l4 4 4-4" /><path d="M5 20h14" /></>),
  check: <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>,
};


const ia = (d: React.ReactNode) => (
  <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
const AREAS: [React.ReactNode, string][] = [
  [ia(<><path d="M6 3v6a4 4 0 0 0 8 0V3" /><path d="M10 13v3a4 4 0 0 0 8 0v-2" /><circle cx="18" cy="12" r="2" /></>), "Medicina"],
  [ia(<path d="M7 3c-2 0-3 2-3 4 0 3 1 5 2 8 .6 2 1 6 2.5 6s1.5-4 2.5-6c.5-1 1.5-1 2 0 1 2 1 6 2.5 6S18 17 18.6 15c1-3 2-5 2-8 0-2-1-4-3-4-2 0-3 1-5 1S9 3 7 3z" />), "Odontologia"],
  [ia(<><path d="M9 4a4 4 0 0 0-4 4c-1.5.5-2 2-2 3.5S4 14 5 14.5V16a3 3 0 0 0 3 3h1V4z" /><path d="M15 4a4 4 0 0 1 4 4c1.5.5 2 2 2 3.5S20 14 19 14.5V16a3 3 0 0 1-3 3h-1V4z" /><path d="M12 4v16" /></>), "Psicologia"],
  [ia(<><path d="M12 7c-3-3-8-1-8 4 0 5 4 9 8 9s8-4 8-9c0-5-5-7-8-4z" /><path d="M12 7c0-2 1-4 3-4" /></>), "Nutrição"],
  [ia(<><circle cx="12" cy="4" r="2" /><path d="M12 6v7M8 9l4 1 4-1M12 13l-3 7M12 13l3 7" /></>), "Fisioterapia"],
  [ia(<><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2" /></>), "Fono\u00ADaudiologia"],
  [ia(<><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" /><path d="M12 10v5M9.5 12.5h5" /></>), "Enfermagem"],
  [ia(<><circle cx="12" cy="12" r="8" /><path d="M8 12h8M12 8v8" /></>), "E outras áreas"],
];

const NIVEL: Record<string, number> = { essencial: 1, profissional: 2, completo: 3 };
const IDEAL: Record<string, string> = { essencial: "Para o consultório presencial", profissional: "Presencial e teleconsulta", completo: "Todos os recursos do Auris" };
const RECURSOS_LP: [string, number][] = [
  ["Consultas ilimitadas", 1],
  ["Ficha preenchida por voz, com revisão", 1],
  ["Prontuário, PDF do dia e exportação", 1],
  ["Receita com assinatura gov.br", 1],
  ["Teleconsulta com sala própria", 2],
  ["Agenda online com página de agendamento", 2],
  ["Pagamento do paciente antes da consulta", 2],
  ["Assinatura digital da ficha (ICP-Brasil)", 3],
  ["Lembretes automáticos por WhatsApp", 3],
  ["Atendimento prioritário", 3],
];
const VARIANTE_AREAS: "A" | "B" = "B";
// Todas as especialidades médicas e profissões do cadastro do Auris (sem "outra" e "generalista").
const ESPEC_LP = ESPECIALIDADES_MEDICAS.filter((e) => e !== "Outra" && !e.startsWith("Sem especialidade"));
const PROF_LP = ["Medicina", "Psicologia", "Psicanálise", "Psicopedagogia", "Odontologia", "Fisioterapia", "Nutrição", "Fonoaudiologia", "Enfermagem", "Técnico(a) de enfermagem", "Terapia ocupacional", "Farmácia", "Biomedicina", "Educação física", "Optometria", "Podologia", "Quiropraxia", "Acupuntura", "Terapias holísticas", "Serviço social"];
const reais = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 0 });
const linkTeste = (plano: string) => `/login?criar=1&plano=${plano}`;

export default function Conheca() {
  const planos = PLANOS.filter((p) => !p.oculto);
  return (
    <div className="lp">
      <header className="lp-topo">
        <a href="/conheca" aria-label="Auris"><img src="/auris-logo.svg" alt="Auris" className="marca-logo" /></a>
        <nav className="lp-topo-acoes">
          <a href="/login" className="lp-entrar">Entrar</a>
          <a href="#planos" className="btn lp-btn-pequeno">Testar 7 dias grátis</a>
        </nav>
      </header>

      {/* 1. Abertura */}
      <section className="lp-hero">
        <div className="lp-hero-texto">
          <span className="lp-selo">Registro clínico por voz</span>
          <h1>Você atende.<br />O Auris escreve a ficha.</h1>
          <p className="lp-sub">Grave a consulta e receba a ficha pronta para revisar, com receita assinada pelo gov.br. Sem digitar durante o atendimento.</p>
          <div className="lp-cta">
            <a href="#planos" className="btn lp-btn">Testar {DIAS_TESTE} dias grátis</a>
            <a href="#como-funciona" className="lp-link">Ver como funciona</a>
          </div>
          <p className="lp-nota">Sem instalar nada. Funciona no computador e no celular.</p>
        </div>
        <div className="lp-hero-visual">
          <LpGravacao />
        </div>
      </section>

      {/* 2. Planos (logo depois da abertura) */}
      <section id="planos" className="lp-secao">
        <h2 className="lp-titulo">Escolha seu plano e teste {DIAS_TESTE} dias grátis</h2>
        <p className="lp-sub lp-centro">Consultas ilimitadas em todos os planos. Nada é cobrado durante o teste.</p>
        <div className="lp-planos">
          {planos.map((p) => (
            <div key={p.id} className={`lp-plano${p.destaque ? " lp-plano-destaque" : ""}`}>
              {p.destaque && <span className="lp-plano-tag">Mais escolhido</span>}
              <b className="lp-plano-nome">{p.nome}</b>
              <span className="lp-plano-ideal">{IDEAL[p.id]}</span>
              <span className="lp-plano-valor">{reais(p.valor)}<small> por mês</small></span>
              <span className="lp-plano-dia">menos de {(Math.ceil((p.valor / 30) * 10) / 10).toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: 2 })} por dia</span>
              <a href={linkTeste(p.id)} className={`btn lp-btn${p.destaque ? "" : " lp-btn-sec"}`}>Testar {DIAS_TESTE} dias grátis</a>
              <ul className="lp-plano-lista">
                {RECURSOS_LP.map(([nome, nivel]) => {
                  const tem = NIVEL[p.id] >= nivel;
                  return <li key={nome} className={tem ? "" : "lp-falta"}>{tem ? I.check : <span className="lp-traco" aria-hidden="true" />}<span>{nome}</span>{!tem && <span className="sr-only"> (não incluso)</span>}</li>;
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="lp-clinica lp-centro">Clínica com 6 ou mais profissionais? <a href="mailto:contato@aurismed.com.br?subject=Auris%20para%20cl%C3%ADnica">Fale com a gente</a> sobre o plano para clínicas.</p>
        <p className="lp-nota lp-centro">Você cadastra o cartão no início. A primeira cobrança acontece só no fim dos {DIAS_TESTE} dias, com data e valor mostrados antes.</p>
      </section>

      {/* 3. Como funciona */}
      <section id="como-funciona" className="lp-secao">
        <h2 className="lp-titulo">Como funciona</h2>
        <div className="lp-passos">
          {[
            [I.mic, "1. Grave", "Aperte gravar e converse com o paciente como sempre. Ou dite depois da consulta."],
            [I.ficha, "2. Revise", "A ficha chega organizada para a sua área. Você confere, ajusta e aprova."],
            [I.assinar, "3. Assine e envie", "Receita e documentos assinados pelo gov.br, prontos para o paciente."],
          ].map(([icone, t, d]) => (
            <div key={t as string} className="lp-cartao">
              <span className="lp-icone">{icone}</span>
              <b>{t}</b>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Prova social (só com depoimentos reais) */}
      {DEPOIMENTOS.length > 0 && (
        <section className="lp-secao">
          <h2 className="lp-titulo">Quem usa o Auris</h2>
          <div className="lp-depoimentos">
            {DEPOIMENTOS.map((d) => (
              <figure key={d.nome} className="lp-cartao">
                <blockquote>{d.texto}</blockquote>
                <figcaption><b>{d.nome}</b><span>{d.area}</span></figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* 4. O que muda */}
      <section className="lp-secao">
        <h2 className="lp-titulo">O que muda no seu dia</h2>
        <div className="lp-grade">
          {[
            [I.tempo, "Menos tela, mais paciente", "Você olha para o paciente, não para o teclado."],
            [I.ficha, "Ficha completa e organizada", "Modelos para cada área da saúde, no seu jeito de escrever."],
            [I.video, "Teleconsulta com sala própria", "O paciente entra pelo link, sem instalar aplicativo."],
            [I.agenda, "Agenda que se paga sozinha", "O paciente marca e paga antes. A consulta só é confirmada depois do pagamento."],
          ].map(([icone, t, d]) => (
            <div key={t as string} className="lp-cartao lp-cartao-linha">
              <span className="lp-icone">{icone}</span>
              <div><b>{t}</b><p>{d}</p></div>
            </div>
          ))}
        </div>
        {VARIANTE_AREAS === "A" ? (<>
        <div className="lp-numeros">
          <div className="lp-numero"><b>55</b><span>especialidades médicas</span></div>
          <div className="lp-numero"><b>20</b><span>profissões da saúde</span></div>
          <div className="lp-numero"><b>+75</b><span>áreas com ficha própria</span></div>
        </div>
        <div className="lp-areas-icones">
          {AREAS.map(([icone, nome]) => (
            <div key={nome} className="lp-area"><span className="lp-area-icone">{icone}</span><span>{nome}</span></div>
          ))}
        </div>
        </>) : (
        <div className="lp-faixa-areas">
          <div className="lp-faixa-total">
            <b>+75</b>
            <span>áreas da saúde, cada uma com a sua ficha</span>
            <small>55 especialidades médicas e 20 profissões</small>
          </div>
          <div className="lp-faixa-trilhos">
            {[ESPEC_LP, PROF_LP].map((lista, n) => (
              <div key={n} className={`lp-trilho${n ? " lp-trilho-volta" : ""}`}>
                <div className="lp-trilho-conteudo" style={{ animationDuration: `${Math.round(lista.length * 4)}s` }}>
                  {[...lista, ...lista].map((x, i) => <span key={i}>{x}</span>)}
                </div>
              </div>
            ))}
          </div>
        </div>
        )}
      </section>

      {/* 5. Segurança */}
      <section className="lp-secao">
        <h2 className="lp-titulo">Seus dados, sob seu controle</h2>
        <div className="lp-grade">
          {[
            [I.escudo, "De acordo com a LGPD", "O prontuário é seu. Ninguém mais acessa as suas fichas."],
            [I.cadeado, "Teleconsulta sem gravação", "O Auris não grava o vídeo. Guarda só a ficha que você aprovar."],
            [I.exportar, "Exportação quando quiser", "Baixe o prontuário completo a qualquer momento."],
            [I.check, "Você sempre revisa", "Nada vai para o prontuário sem a sua aprovação."],
          ].map(([icone, t, d]) => (
            <div key={t as string} className="lp-cartao lp-cartao-linha">
              <span className="lp-icone">{icone}</span>
              <div><b>{t}</b><p>{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Perguntas */}
      <section className="lp-secao lp-faq">
        <h2 className="lp-titulo">Perguntas frequentes</h2>
        {[
          ["Preciso instalar alguma coisa?", "Não. O Auris funciona no navegador do computador, do tablet ou do celular."],
          ["Serve para a minha especialidade?", "Sim. A ficha se adapta à sua profissão e especialidade, e você pode dizer como prefere que ela seja escrita."],
          ["A receita tem validade?", "Sim. A receita e os documentos são assinados por você com a assinatura do gov.br, aceita em todo o Brasil."],
          ["O paciente precisa saber que uso IA?", "Basta avisar de forma simples no início da consulta. O paciente pode pedir para não usar, e você dita depois."],
          ["Como funciona a cobrança?", `Você escolhe o plano e cadastra o cartão. Durante os ${DIAS_TESTE} dias de teste nada é cobrado. A primeira mensalidade é cobrada no fim do teste, e depois todo mês na mesma data.`],
          ["Posso mudar de plano?", "Sim, a qualquer momento, em Finanças."],
        ].map(([q, r]) => (
          <details key={q} className="lp-pergunta">
            <summary>{q}</summary>
            <p>{r}</p>
          </details>
        ))}
      </section>

      {/* 8. Fechamento */}
      <section className="lp-fecho">
        <h2 className="lp-fecho-titulo">Seu próximo atendimento pode terminar com a ficha pronta.</h2>
        <a href="#planos" className="btn lp-btn">Testar {DIAS_TESTE} dias grátis</a>
        <p className="lp-nota">Dúvidas? <a href="mailto:contato@aurismed.com.br">contato@aurismed.com.br</a></p>
      </section>

      <BarraTeste />
      <p className="lp-letra-miuda">Teste grátis de {DIAS_TESTE} dias para novos cadastros. O cancelamento pode ser feito em Finanças a qualquer momento, sem custo durante o teste. Condições completas nos <a href="/termos">Termos de uso</a>.</p>
    </div>
  );
}
