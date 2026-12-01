/** Rodapé discreto do Auris (todas as páginas): contato, documentos e rede social. */
export const INSTAGRAM_AURIS = "https://www.instagram.com/aurismedical";
export const EMAIL_AURIS = "contato@aurismed.com.br";

export default function RodapeLegal() {
  return (
    <footer className="rodape-legal nao-imprimir">
      <nav className="rodape-links" aria-label="Rodapé">
        <a href={`mailto:${EMAIL_AURIS}`}>Fale conosco</a>
        <a href="/privacidade">Privacidade</a>
        <a href="/termos">Termos de uso</a>
        <a href="/ia">Como a IA funciona</a>
      </nav>
      <div className="rodape-social">
        <a href={INSTAGRAM_AURIS} target="_blank" rel="noreferrer" aria-label="Instagram do Auris">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" stroke="none" />
          </svg>
          <span>@aurismedical</span>
        </a>
        <span className="rodape-sep">·</span>
        <a href={`mailto:${EMAIL_AURIS}`}>{EMAIL_AURIS}</a>
      </div>
    </footer>
  );
}
