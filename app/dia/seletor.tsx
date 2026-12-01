"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const deIso = (s: string) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, (m || 1) - 1, d || 1); };

/** Escolha da data do PDF do dia: calendário do Auris, por cima da página com o fundo desfocado. */
export default function SeletorData({ data }: { data: string }) {
  const router = useRouter();
  const sel = deIso(data);
  const [aberto, setAberto] = useState(false);
  const [mes, setMes] = useState(new Date(sel.getFullYear(), sel.getMonth(), 1));
  const hoje = iso(new Date());

  useEffect(() => {
    if (!aberto) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [aberto]);

  const escolher = (d: string) => { setAberto(false); if (d !== data) router.push(`/dia?data=${d}`); };
  const inicio = new Date(mes.getFullYear(), mes.getMonth(), 1 - mes.getDay());
  const dias = Array.from({ length: 42 }, (_, i) => new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i));
  const mudar = (n: number) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1));

  return (
    <>
      <button type="button" className="cal-botao" aria-label="Escolher a data dos atendimentos" onClick={() => { setMes(new Date(sel.getFullYear(), sel.getMonth(), 1)); setAberto(true); }}>
        <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="4" y="5" width="16" height="15" rx="3" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>
        {sel.toLocaleDateString("pt-BR")}
      </button>
      {aberto && (
        <div className="cal-fundo" onClick={() => setAberto(false)}>
          <div className="cal-janela" role="dialog" aria-label="Calendário" onClick={(e) => e.stopPropagation()}>
            <div className="cal-topo">
              <button type="button" className="cal-seta" aria-label="Mês anterior" onClick={() => mudar(-1)}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
              </button>
              <b>{MESES[mes.getMonth()]} de {mes.getFullYear()}</b>
              <button type="button" className="cal-seta" aria-label="Próximo mês" onClick={() => mudar(1)}>
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
              </button>
            </div>
            <div className="cal-grade">
              {SEMANA.map((s, i) => <span key={i} className="cal-semana">{s}</span>)}
              {dias.map((d) => {
                const k = iso(d);
                const fora = d.getMonth() !== mes.getMonth();
                return (
                  <button type="button" key={k} onClick={() => escolher(k)}
                    className={`cal-dia${fora ? " cal-fora" : ""}${k === data ? " cal-sel" : ""}${k === hoje ? " cal-hoje" : ""}`}
                    aria-current={k === data ? "date" : undefined} aria-label={d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" })}>
                    {d.getDate()}
                  </button>
                );
              })}
            </div>
            <div className="cal-rodape">
              <button type="button" className="cal-acao" onClick={() => setAberto(false)}>Fechar</button>
              <button type="button" className="cal-acao cal-acao-forte" onClick={() => escolher(hoje)}>Hoje</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
