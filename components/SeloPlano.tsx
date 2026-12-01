/** Selo do plano em destaque (Max): ícone de selo e o texto "Recomendado". */
export default function SeloPlano({ className = "" }: { className?: string }) {
  return (
    <span className={`selo-plano ${className}`}>
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l2.4 2.1 3.2-.3.9 3.1 2.8 1.6-1.2 3 1.2 3-2.8 1.6-.9 3.1-3.2-.3L12 22l-2.4-2.1-3.2.3-.9-3.1-2.8-1.6 1.2-3-1.2-3 2.8-1.6.9-3.1 3.2.3z" />
        <path d="M8.5 12l2.3 2.3 4.7-4.6" />
      </svg>
      Recomendado
    </span>
  );
}
