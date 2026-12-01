"use client";
import { useEffect, useState } from "react";
import OrbeVoz from "@/components/OrbeVoz";

/** Ilustração da página de vendas: esfera que reage à voz e a ficha surgindo. */
const ic = (d: React.ReactNode) => <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
const V = <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>;
const EXTRAS: [React.ReactNode, string][] = [
  [ic(<><path d="M7 3h7l4 4v14H7z" /><path d="M10 12h5M10 16h3" /></>), "Receita assinada pelo gov.br"],
  [ic(<><path d="M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z" /><path d="M9 12l2 2 4-4" /></>), "Assinatura digital ICP-Brasil"],
  [ic(<><path d="M6 3h9l3 3v15H6z" /><path d="M9 9h6M9 13h6M9 17h4" /></>), "Atestado, exames e encaminhamento"],
  [ic(<><path d="M4 7h16M4 12h10M4 17h7" /><circle cx="18" cy="16" r="3" /><path d="M20.2 18.2L22 20" /></>), "CID-10 na ficha"],
  [ic(<><path d="M4 12l16-8-6 16-2-6z" /><path d="M12 14l8-10" /></>), "Documentos enviados ao paciente"],
  [ic(<><path d="M4 20l1.5-4A8 8 0 1 1 9 19.5z" /><path d="M9 10h6M9 13h4" /></>), "Lembretes por WhatsApp"],
  [ic(<><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16M10 15l2 2 3-3" /></>), "Retorno agendado"],
  [ic(<><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 9h8M8 13h8M8 17h5" /></>), "Prontuário completo"],
];

export default function LpGravacao() {
  const [seg, setSeg] = useState(8 * 60 + 42);
  useEffect(() => { const t = setInterval(() => setSeg((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const mm = String(Math.floor(seg / 60)).padStart(2, "0");
  const ss = String(seg % 60).padStart(2, "0");

  return (
    <div className="lp-mock" aria-hidden="true">
      <div className="lp-mock-topo"><span className="lp-ponto" /> Gravando consulta <span className="lp-tempo">{mm}:{ss}</span></div>
      <div className="lp-orbe"><OrbeVoz tamanho={210} velocidade={1.45} /></div>
      <div className="lp-mock-ficha">
        <div className="lp-mock-linha" style={{ animationDelay: ".15s" }}><b>Queixa principal</b><span>Dor de garganta e febre há 2 dias.</span></div>
        <div className="lp-mock-linha" style={{ animationDelay: ".5s" }}><b>Exame físico</b><span>Temperatura 38,2 °C. Garganta avermelhada, sem pus. Pulmões sem alterações.</span></div>
        <div className="lp-mock-linha" style={{ animationDelay: ".85s" }}><b>Hipótese</b><span>Faringite viral.</span></div>
        <div className="lp-mock-linha" style={{ animationDelay: "1.2s" }}><b>Conduta</b><span>Paracetamol se febre ou dor, hidratação e repouso. Retorno se piorar ou se a febre passar de 3 dias.</span></div>
      </div>
      <div className="lp-mock-pe" style={{ animationDelay: "1.55s" }}><span className="lp-ok">{V} Ficha pronta para revisar</span></div>
      <div className="lp-mock-extras">
        {EXTRAS.map(([icone, texto], i) => (
          <div key={texto} className="lp-extra" style={{ animationDelay: `${1.75 + i * 0.08}s` }}><span className="lp-extra-icone">{icone}</span>{texto}</div>
        ))}
      </div>
    </div>
  );
}
