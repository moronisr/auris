"use client";
import { useEffect, useState } from "react";
import OrbeVoz from "@/components/OrbeVoz";

/** Ilustração da página de vendas: esfera que reage à voz e a ficha surgindo. */
export default function LpGravacao() {
  const [seg, setSeg] = useState(8 * 60 + 42);
  useEffect(() => { const t = setInterval(() => setSeg((s) => s + 1), 1000); return () => clearInterval(t); }, []);
  const mm = String(Math.floor(seg / 60)).padStart(2, "0");
  const ss = String(seg % 60).padStart(2, "0");

  return (
    <div className="lp-mock" aria-hidden="true">
      <div className="lp-mock-topo"><span className="lp-ponto" /> Gravando consulta <span className="lp-tempo">{mm}:{ss}</span></div>
      <div className="lp-orbe"><OrbeVoz tamanho={210} /></div>
      <div className="lp-mock-ficha">
        <div className="lp-mock-linha" style={{ animationDelay: ".2s" }}><b>Queixa principal</b><span>Dor de garganta e febre há 2 dias.</span></div>
        <div className="lp-mock-linha" style={{ animationDelay: ".9s" }}><b>Exame físico</b><span>Temperatura 38,2 °C. Garganta avermelhada, sem pus. Pulmões sem alterações.</span></div>
        <div className="lp-mock-linha" style={{ animationDelay: "1.6s" }}><b>Hipótese</b><span>Faringite viral.</span></div>
        <div className="lp-mock-linha" style={{ animationDelay: "2.3s" }}><b>Conduta</b><span>Paracetamol se febre ou dor, hidratação e repouso. Retorno se piorar ou se a febre passar de 3 dias.</span></div>
      </div>
      <div className="lp-mock-pe" style={{ animationDelay: "3s" }}><span className="lp-ok"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg> Ficha pronta para revisar</span></div>
    </div>
  );
}
