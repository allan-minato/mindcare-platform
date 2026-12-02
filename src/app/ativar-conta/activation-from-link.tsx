"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { createClient } from "@/lib/supabase/browser";

/**
 * Links no formato padrão do Supabase trazem a sessão no #hash da URL, que o
 * servidor não enxerga. Aqui o navegador grava essa sessão (cookies) e a
 * página recarrega já logada, mostrando o formulário de senha.
 */
export function ActivationFromLink() {
  const router = useRouter();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const accessToken = hash.get("access_token");
    const refreshToken = hash.get("refresh_token");

    if (!accessToken || !refreshToken) {
      // Sem tokens no link (ou link vencido: o Supabase manda #error=...).
      const timer = window.setTimeout(() => setFailed(true), 0);
      return () => window.clearTimeout(timer);
    }

    let cancelled = false;
    createClient()
      .auth.setSession({ access_token: accessToken, refresh_token: refreshToken })
      .then(({ error }) => {
        if (cancelled) {
          return;
        }
        if (error) {
          setFailed(true);
          return;
        }
        // Tira os tokens da barra de endereço antes de recarregar.
        window.history.replaceState(null, "", window.location.pathname);
        router.refresh();
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!failed) {
    return (
      <p role="status" className="marketing-login-hint" style={{ margin: 0 }}>
        Conferindo o link…
      </p>
    );
  }

  return (
    <div className="marketing-login-form">
      <p role="alert" className="marketing-login-error">
        Este link expirou ou já foi usado. Links de convite valem por tempo
        limitado e funcionam uma vez só.
      </p>
      <p className="marketing-login-hint" style={{ margin: 0 }}>
        Peça um link novo com o seu e-mail. Se for o seu primeiro acesso e não
        funcionar, peça à equipe MindCare para reenviar o convite.
      </p>
      <Link href="/login?modo=recuperar" className="marketing-login-submit" style={{ textAlign: "center", textDecoration: "none", color: "var(--mk-paper, #fff)" }}>
        Pedir um link novo
      </Link>
    </div>
  );
}
