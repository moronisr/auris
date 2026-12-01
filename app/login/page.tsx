"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { PROFISSOES, ESPECIALIDADES_MEDICAS } from "@/lib/modelos";
import { planoPorId, DIAS_TESTE } from "@/lib/planos";
import ConfirmarEmail, { linkConfirmacao } from "@/components/ConfirmarEmail";

/**
 * Entrada do Auris no modelo "um passo por vez":
 *  inicio    -> Continuar com Google / (Apple, quando ligado) / ou e-mail
 *  senha     -> quem já tem conta digita a senha
 *  cadastro  -> quem é novo completa nome, profissão, conselho e senha
 *  completar -> quem entrou pelo Google ou Apple informa profissão e conselho (uma vez só)
 */
const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const APPLE_LIGADO = process.env.NEXT_PUBLIC_APPLE_LOGIN === "1";

type Passo = "inicio" | "senha" | "cadastro" | "completar";

function traduzir(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes("email not confirmed")) return "Seu e-mail ainda não foi confirmado. Use “Confirmar meu e-mail”, abaixo.";
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos. Se é sua primeira vez no Auris, crie sua conta.";
  if (m.includes("already registered")) return "Este e-mail já tem conta. Entre com a sua senha.";
  if (m.includes("rate limit")) return "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.";
  if (m.includes("password")) return "Senha inválida: use no mínimo 8 caracteres.";
  return msg;
}

async function sha256(texto: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

type GoogleId = {
  initialize: (o: Record<string, unknown>) => void;
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
};
declare global { interface Window { google?: { accounts: { id: GoogleId } } } }

function IconeApple() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path d="M16.37 12.6c-.02-2.1 1.72-3.12 1.8-3.17-.98-1.43-2.5-1.63-3.04-1.65-1.29-.13-2.52.76-3.18.76-.66 0-1.67-.74-2.75-.72-1.41.02-2.72.82-3.44 2.09-1.47 2.55-.38 6.32 1.05 8.39.7 1.01 1.53 2.15 2.62 2.11 1.05-.04 1.45-.68 2.72-.68 1.27 0 1.63.68 2.74.66 1.13-.02 1.85-1.03 2.54-2.05.8-1.17 1.13-2.31 1.15-2.37-.03-.01-2.2-.84-2.21-3.37zM14.29 6.43c.58-.7.97-1.68.86-2.65-.83.03-1.84.55-2.44 1.25-.54.62-1.01 1.61-.88 2.56.93.07 1.88-.47 2.46-1.16z" />
    </svg>
  );
}

export default function Login() {
  const router = useRouter();
  const [passo, setPasso] = useState<Passo>("inicio");
  // Link de convite (/login?criar=1) ou vindo da página de vendas: depois do e-mail, vai direto para "Criar conta".
  const [querCriar, setQuerCriar] = useState(false);
  const [planoEscolhido, setPlanoEscolhido] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nome, setNome] = useState("");
  const [profissao, setProfissao] = useState(PROFISSOES[0]);
  const [especialidade, setEspecialidade] = useState("Clínica médica");
  const [conselho, setConselho] = useState("");
  const [msg, setMsg] = useState<{ tipo: "erro" | "ok"; texto: string } | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [confirmar, setConfirmar] = useState<null | { email: string; senha?: string; recemEnviado: boolean }>(null);
  const caixaGoogle = useRef<HTMLDivElement>(null);
  const nonceBruto = useRef("");

  const entrarNoSistema = useCallback(() => {
    let p: string | null = null;
    try { p = sessionStorage.getItem("auris_plano"); sessionStorage.removeItem("auris_plano"); } catch {}
    router.push(p ? `/financas?aba=plano&plano=${encodeURIComponent(p)}` : "/");
    router.refresh();
  }, [router]);

  // Depois de entrar pelo Google ou Apple: se ainda faltam profissão e conselho, pede uma vez; senão, entra.
  const aposEntrarSocial = useCallback(async () => {
    const { data: { user } } = await supabaseBrowser().auth.getUser();
    if (!user) return;
    const meta = user.user_metadata || {};
    if (meta.profissao) return entrarNoSistema();
    setEmail(user.email || "");
    setNome(String(meta.nome || meta.full_name || meta.name || ""));
    setPasso("completar");
  }, [entrarNoSistema]);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    if (q.has("criar")) setQuerCriar(true);
    const p = q.get("plano");
    try {
      if (p && planoPorId(p) && !planoPorId(p)?.oculto) { sessionStorage.setItem("auris_plano", p); setPlanoEscolhido(p); setQuerCriar(true); }
      else setPlanoEscolhido(sessionStorage.getItem("auris_plano"));
    } catch {}
    if (q.get("completar") === "1") aposEntrarSocial();
    if (q.get("confirmado") === "1") setMsg({ tipo: "ok", texto: "E-mail confirmado! Agora entre com seu e-mail e senha." });
    if (q.get("link") === "outro-aparelho-senha") setMsg({ tipo: "erro", texto: "Abra o link de nova senha no mesmo aparelho em que você o pediu, ou peça um novo link aqui." });
    if (q.get("link") === "expirado") setMsg({ tipo: "erro", texto: "Este link expirou ou já foi usado. Se você já confirmou o e-mail, é só entrar. Senão, digite o e-mail e use “Confirmar meu e-mail” para receber um novo código." });
  }, [aposEntrarSocial]);

  // Botão oficial do Google (a janela do Google mostra o nome Auris, não o endereço do banco de dados).
  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || passo !== "inicio" || confirmar) return;
    let cancelado = false;
    const montar = async () => {
      if (cancelado || !window.google || !caixaGoogle.current) return;
      nonceBruto.current = crypto.randomUUID() + crypto.randomUUID();
      const nonce = await sha256(nonceBruto.current);
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        nonce,
        ux_mode: "popup",
        callback: async (resp: { credential: string }) => {
          setMsg(null);
          setCarregando(true);
          const { error } = await supabaseBrowser().auth.signInWithIdToken({ provider: "google", token: resp.credential, nonce: nonceBruto.current });
          setCarregando(false);
          if (error) return setMsg({ tipo: "erro", texto: "Não foi possível entrar com o Google. Tente de novo ou use o e-mail." });
          aposEntrarSocial();
        },
      });
      const largura = Math.min(400, Math.max(240, caixaGoogle.current.offsetWidth));
      window.google.accounts.id.renderButton(caixaGoogle.current, {
        theme: "filled_black", size: "large", shape: "rectangular", text: "continue_with",
        logo_alignment: "center", locale: "pt-BR", width: largura,
      });
    };
    if (window.google) montar();
    else {
      let s = document.getElementById("gsi-script") as HTMLScriptElement | null;
      if (!s) {
        s = document.createElement("script");
        s.id = "gsi-script"; s.src = "https://accounts.google.com/gsi/client"; s.async = true;
        document.head.appendChild(s);
      }
      s.addEventListener("load", montar);
    }
    return () => { cancelado = true; };
  }, [passo, confirmar, aposEntrarSocial]);

  async function entrarApple() {
    setMsg(null);
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider: "apple",
      options: { redirectTo: `${window.location.origin}/auth/confirm?next=social` },
    });
    if (error) setMsg({ tipo: "erro", texto: "Não foi possível entrar com a Apple. Tente de novo ou use o e-mail." });
  }

  function continuarEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setMsg(null);
    setPasso(querCriar ? "cadastro" : "senha");
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setMsg(null);
    const sb = supabaseBrowser();
    try {
      if (passo === "senha") {
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password: senha });
        if (error && /not confirmed/i.test(error.message)) { setConfirmar({ email: email.trim(), senha, recemEnviado: false }); return; }
        if (error) throw error;
        entrarNoSistema();
      } else if (passo === "cadastro") {
        const esp = profissao === "Médico(a)" ? especialidade : especialidade || profissao;
        const emailLimpo = email.trim().toLowerCase();
        const { data, error } = await sb.auth.signUp({
          email: emailLimpo,
          password: senha,
          options: { data: { nome, profissao, especialidade: esp, conselho }, emailRedirectTo: linkConfirmacao() },
        });
        if (error) throw error;
        // E-mail que já tem conta confirmada: o Supabase não avisa com erro, devolve o usuário sem identidades.
        if (data.user && (data.user.identities?.length ?? 0) === 0) {
          setMsg({ tipo: "erro", texto: "Este e-mail já tem conta no Auris. Entre com a sua senha ou use “Esqueci minha senha”." });
          setPasso("senha");
          return;
        }
        if (data.session) entrarNoSistema();
        else setConfirmar({ email: emailLimpo, senha, recemEnviado: true });
      } else if (passo === "completar") {
        const esp = profissao === "Médico(a)" ? especialidade : especialidade || profissao;
        const { data: { user } } = await sb.auth.getUser();
        if (!user) throw new Error("Sua sessão expirou. Entre de novo.");
        const { error: e1 } = await sb.from("profissionais").upsert({ id: user.id, nome: nome.trim(), profissao, especialidade: esp, conselho: conselho || null });
        if (e1) throw e1;
        const { error: e2 } = await sb.auth.updateUser({ data: { nome: nome.trim(), profissao, especialidade: esp, conselho } });
        if (e2) throw e2;
        entrarNoSistema();
      }
    } catch (err) {
      setMsg({ tipo: "erro", texto: traduzir(err instanceof Error ? err.message : "Erro ao entrar.") });
    } finally {
      setCarregando(false);
    }
  }

  const titulo = { inicio: "Bem-vindo ao Auris", senha: "Entrar", cadastro: "Criar conta", completar: "Complete seu cadastro" }[passo];
  const descricao = {
    inicio: "Crie sua conta ou entre para continuar.",
    senha: "Digite sua senha para continuar.",
    cadastro: "Só mais alguns dados e você começa.",
    completar: "Falta pouco: estes dados aparecem nas suas fichas.",
  }[passo];
  const temSocial = !!GOOGLE_CLIENT_ID || APPLE_LIGADO;
  const voltar = () => { setPasso("inicio"); setSenha(""); setMsg(null); };

  const camposProfissionais = (
    <>
      <label>Nome completo</label>
      <input value={nome} onChange={(e) => setNome(e.target.value)} required autoComplete="name" />
      <div className="grid" style={{ marginTop: 10 }}>
        <div>
          <label>Profissão</label>
          <select value={profissao} onChange={(e) => { setProfissao(e.target.value); setEspecialidade(e.target.value === "Médico(a)" ? "Clínica médica" : ""); }}>
            {PROFISSOES.map((p) => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div>
          <label>Especialidade</label>
          {profissao === "Médico(a)" ? (
            <select value={especialidade} onChange={(e) => setEspecialidade(e.target.value)}>
              {ESPECIALIDADES_MEDICAS.map((s) => <option key={s}>{s}</option>)}
            </select>
          ) : (
            <input placeholder="Opcional" value={especialidade} onChange={(e) => setEspecialidade(e.target.value)} />
          )}
        </div>
        <div>
          <label>Registro no conselho</label>
          <input placeholder="CRM-PA 12345" value={conselho} onChange={(e) => setConselho(e.target.value)} />
        </div>
      </div>
      <div style={{ height: 10 }} />
    </>
  );

  return (
    <div className="login-caixa">
      <div className="login-marca">
        <img src="/auris-logo.svg" alt="Auris" className="marca-logo marca-logo-grande" />
      </div>
      <h1>{titulo}</h1>
      <p className="login-desc">{descricao}</p>
      {planoEscolhido && planoPorId(planoEscolhido) && passo !== "senha" && (
        <div className="ok" style={{ marginBottom: 12 }}>Plano {planoPorId(planoEscolhido)!.nome}: {DIAS_TESTE} dias grátis.</div>
      )}

      {confirmar ? (
        <ConfirmarEmail email={confirmar.email} senha={confirmar.senha} recemEnviado={confirmar.recemEnviado}
          onConfirmado={entrarNoSistema}
          onTrocarEmail={() => { setConfirmar(null); setPasso("inicio"); setMsg({ tipo: "ok", texto: "Corrija o e-mail e continue." }); }} />
      ) : passo === "inicio" ? (
        <>
          {temSocial && (
            <div className="login-social">
              {GOOGLE_CLIENT_ID && <div ref={caixaGoogle} className="login-google" />}
              {APPLE_LIGADO && (
                <button type="button" className="btn-sec login-apple" onClick={entrarApple}>
                  <IconeApple /> Continuar com Apple
                </button>
              )}
            </div>
          )}
          {temSocial && <div className="login-ou"><span>ou</span></div>}
          <form onSubmit={continuarEmail}>
            <label>E-mail</label>
            <input type="email" placeholder="seu@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
            <div style={{ height: 14 }} />
            {msg && <div className={msg.tipo} style={{ marginBottom: 10 }}>{msg.texto}</div>}
            <button type="submit" disabled={carregando} style={{ width: "100%" }}>{carregando ? "Aguarde..." : "Continuar com e-mail"}</button>
          </form>
        </>
      ) : (
        <>
          {passo !== "completar" && (
            <div className="login-email-chip">
              <span>{email}</span>
              <button type="button" className="link" onClick={voltar}>Trocar</button>
            </div>
          )}
          <form className="card" onSubmit={enviar}>
            {(passo === "cadastro" || passo === "completar") && camposProfissionais}
            {passo !== "completar" && (
              <>
                <label>{passo === "cadastro" ? "Crie uma senha (mínimo 8 caracteres)" : "Senha"}</label>
                <input type="password" minLength={8} value={senha} onChange={(e) => setSenha(e.target.value)} required autoFocus={passo === "senha"}
                  autoComplete={passo === "cadastro" ? "new-password" : "current-password"} />
                <div style={{ height: 14 }} />
              </>
            )}
            {msg && <div className={msg.tipo} style={{ marginBottom: 10 }}>{msg.texto}</div>}
            {msg?.tipo === "erro" && passo === "senha" && msg.texto.includes("primeira vez") && (
              <button type="button" className="btn-sec" style={{ width: "100%", marginBottom: 10 }} onClick={() => { setPasso("cadastro"); setSenha(""); setMsg(null); }}>Criar minha conta</button>
            )}
            <button type="submit" disabled={carregando} style={{ width: "100%" }}>
              {carregando ? "Aguarde..." : passo === "senha" ? "Entrar" : passo === "cadastro" ? "Criar conta" : "Continuar"}
            </button>
          </form>

          {passo === "senha" && (
            <div className="links-login">
              <button className="link" onClick={async () => {
                const { error } = await supabaseBrowser().auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/auth/confirm?type=recovery` });
                setMsg(error ? { tipo: "erro", texto: traduzir(error.message) } : { tipo: "ok", texto: "Enviamos um link para criar uma nova senha. Veja sua caixa de entrada e o spam." });
              }}>Esqueci minha senha</button>
              <button className="link" onClick={async () => {
                const { error } = await supabaseBrowser().auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: linkConfirmacao() } });
                if (error && !/rate|seconds|security/i.test(error.message)) return setMsg({ tipo: "erro", texto: /already|confirmed/i.test(error.message) ? "Este e-mail já está confirmado. É só entrar com a sua senha." : traduzir(error.message) });
                setConfirmar({ email: email.trim(), senha: senha || undefined, recemEnviado: !error });
              }}>Confirmar meu e-mail</button>
            </div>
          )}
          {passo === "senha" && (
            <button className="link" style={{ display: "block", margin: "6px auto 0" }} onClick={() => { setPasso("cadastro"); setSenha(""); setMsg(null); }}>Primeira vez aqui? Criar conta</button>
          )}
          {passo === "cadastro" && (
            <button className="link" style={{ display: "block", margin: "6px auto 0" }} onClick={() => { setPasso("senha"); setSenha(""); setMsg(null); }}>Já tenho conta. Entrar</button>
          )}
          {(passo === "cadastro" || passo === "completar") && (
            <p className="muted" style={{ textAlign: "center", fontSize: 13 }}>Ao continuar, você concorda com os <a href="/termos" target="_blank" rel="noreferrer">Termos de uso</a> e a <a href="/privacidade" target="_blank" rel="noreferrer">Política de privacidade</a>.</p>
          )}
        </>
      )}
    </div>
  );
}
