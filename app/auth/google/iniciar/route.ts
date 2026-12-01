import { NextResponse } from "next/server";

/** Início do "Continuar com Google": manda a pessoa para a janela do Google (que mostra o nome Auris). */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  if (!clientId) return NextResponse.redirect(new URL("/login", url.origin));
  const estado = crypto.randomUUID();
  const g = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  g.searchParams.set("client_id", clientId);
  g.searchParams.set("redirect_uri", `${url.origin}/auth/google`);
  g.searchParams.set("response_type", "code");
  g.searchParams.set("scope", "openid email profile");
  g.searchParams.set("state", estado);
  g.searchParams.set("prompt", "select_account");
  const res = NextResponse.redirect(g);
  res.cookies.set("auris_g_estado", estado, { httpOnly: true, secure: true, sameSite: "lax", path: "/auth/google", maxAge: 600 });
  return res;
}
