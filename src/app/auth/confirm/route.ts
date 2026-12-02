import type { EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";

import { createClient } from "@/lib/supabase/server";

/**
 * Destino dos links enviados por e-mail (convite e "esqueci minha senha").
 * Troca o token do link por uma sessão (cookies) e segue para `next`.
 *
 * Aceita os dois formatos do Supabase:
 *   ?token_hash=...&type=invite|recovery   (modelo de e-mail com TokenHash)
 *   ?code=...                              (fluxo PKCE)
 */
const allowedTypes: EmailOtpType[] = ["invite", "recovery", "signup", "magiclink", "email"];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"));

  const supabase = await createClient();
  let ok = false;

  if (tokenHash && type && allowedTypes.includes(type)) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    ok = !error;
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    ok = !error;
  }

  const target = request.nextUrl.clone();
  target.search = "";
  if (ok) {
    const [path, query] = next.split("?");
    target.pathname = path;
    if (query) {
      target.search = `?${query}`;
    }
  } else {
    target.pathname = "/login";
    target.search = "?erro=link";
  }
  return NextResponse.redirect(target);
}

/** Só caminhos internos: evita usar o link como redirecionamento aberto. */
function safeNext(raw: string | null) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) {
    return "/ativar-conta";
  }
  return raw;
}
