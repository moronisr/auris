"use client";
import { useEffect, useRef, useState } from "react";

const BARRAS = 32;

/** Ilustração da página de vendas: ondas que se mexem como uma voz falando e a ficha surgindo. */
export default function LpGravacao() {
  const barras = useRef<(HTMLElement | null)[]>([]);
  const [seg, setSeg] = useState(8 * 60 + 42);

  useEffect(() => {
    const parado = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const relogio = setInterval(() => setSeg((s) => s + 1), 1000);
    if (parado) return () => clearInterval(relogio);
    let raf = 0;
    const fase = Array.from({ length: BARRAS }, (_, i) => i * 0.55);
    const atual = new Array(BARRAS).fill(0.15);
    const passo = (t: number) => {
      const s = t / 1000;
      // Envelope de fala: sílabas (~4 por segundo) e pausas curtas entre frases.
      const silaba = 0.55 + 0.45 * Math.sin(s * 2 * Math.PI * 3.7) * Math.sin(s * 2 * Math.PI * 1.3 + 1);
      const frase = Math.sin(s * 2 * Math.PI * 0.23) > -0.8 ? 1 : 0.12;
      const volume = Math.max(0.08, Math.abs(silaba) * frase);
      for (let i = 0; i < BARRAS; i++) {
        const centro = 1 - Math.abs(i - BARRAS / 2) / (BARRAS / 1.6);
        const alvo = Math.max(0.1, Math.min(1,
          volume * 1.35 * centro * (0.55 + 0.45 * Math.sin(s * 9 + fase[i]) * Math.sin(s * 5.3 + fase[i] * 1.7)) + Math.random() * 0.08 * frase));
        atual[i] += (alvo - atual[i]) * 0.28;
        const el = barras.current[i];
        if (el) el.style.transform = `scaleY(${atual[i].toFixed(3)})`;
      }
      raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
    return () => { cancelAnimationFrame(raf); clearInterval(relogio); };
  }, []);

  const mm = String(Math.floor(seg / 60)).padStart(2, "0");
  const ss = String(seg % 60).padStart(2, "0");

  return (
    <div className="lp-mock" aria-hidden="true">
      <div className="lp-mock-topo"><span className="lp-ponto" /> Gravando consulta <span className="lp-tempo">{mm}:{ss}</span></div>
      <div className="lp-onda">
        {Array.from({ length: BARRAS }, (_, i) => <i key={i} ref={(el) => { barras.current[i] = el; }} />)}
      </div>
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
