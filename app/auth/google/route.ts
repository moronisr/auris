import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { supabaseServer } from "@/lib/supabase/server";

/** Volta do Google: confere o pedido, troca o código pela identidade e entra no Auris. */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const falha = () => NextResponse.redirect(new URL("/login?google=erro", url.origin));
  const code = url.searchParams.get("code");
  const estado = url.searchParams.get("state");
  const jar = await cookies();
  const esperado = jar.get("auris_g_estado")?.value;
  if (!code || !estado || !esperado || estado !== esperado) return falha();

  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "",
      client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
      redirect_uri: `${url.origin}/auth/google`,
      grant_type: "authorization_code",
    }),
  });
  if (!r.ok) return falha();
  const { id_token } = (await r.json()) as { id_token?: string };
  if (!id_token) return falha();

  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithIdToken({ provider: "google", token: id_token });
  if (error) return falha();
  const res = NextResponse.redirect(new URL("/login?social=1", url.origin));
  res.cookies.set("auris_g_estado", "", { path: "/auth/google", maxAge: 0 });
  return res;
}
