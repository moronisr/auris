"use client";
import { useEffect, useState } from "react";

/** No celular, o botão "Testar 7 dias grátis" fica fixo embaixo; some enquanto os planos estão na tela. */
export default function BarraTeste() {
  const [esconder, setEsconder] = useState(true);
  useEffect(() => {
    const planos = document.getElementById("planos");
    let noTopo = true, planosVisiveis = false;
    const atualizar = () => setEsconder(noTopo || planosVisiveis);
    const aoRolar = () => { noTopo = window.scrollY < 420; atualizar(); };
    const io = planos ? new IntersectionObserver(([e]) => { planosVisiveis = e.isIntersecting; atualizar(); }, { threshold: 0.15 }) : null;
    if (planos && io) io.observe(planos);
    window.addEventListener("scroll", aoRolar, { passive: true });
    aoRolar();
    return () => { window.removeEventListener("scroll", aoRolar); io?.disconnect(); };
  }, []);
  return (
    <div className={`lp-barra-fixa${esconder ? " escondida" : ""}`}>
      <a href="#planos" className="btn lp-btn">Testar 7 dias grátis</a>
    </div>
  );
}
