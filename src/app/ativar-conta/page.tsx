import type { Metadata } from "next";
import Link from "next/link";

import { ActivationFromLink } from "@/app/ativar-conta/activation-from-link";
import { AuthFrame } from "@/app/login/auth-frame";
import { SetPasswordForm } from "@/app/login/login-form";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export const metadata: Metadata = {
  title: "Ative sua conta",
  robots: { index: false },
};

/**
 * Chegada pelo link do e-mail (convite ou "esqueci minha senha").
 * O /auth/confirm já criou a sessão; se o link veio no formato antigo
 * (tokens no #hash), o componente do cliente faz essa troca aqui.
 */
export default async function ActivateAccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <AuthFrame
        kicker="Portal do profissional"
        title="Ative sua conta"
        lead="Use o link do convite que chegou no seu e-mail para criar a sua senha."
        footer={
          <>
            Já tem senha? <Link href="/login">Entrar</Link>
          </>
        }
      >
        <ActivationFromLink />
      </AuthFrame>
    );
  }

  const firstAccess = !user.user_metadata?.password_set_at;
  const email = user.email ?? "";

  return (
    <AuthFrame
      kicker={firstAccess ? "Primeiro acesso" : "Portal do profissional"}
      title={firstAccess ? "Ative sua conta" : "Crie uma senha nova"}
      lead={
        firstAccess ? (
          <>
            Boas-vindas ao MindCare. Crie a senha que você vai usar para entrar
            com <strong>{email}</strong>. Depois, você completa o seu cadastro e
            começa o seu site.
          </>
        ) : (
          <>
            Escolha a nova senha para <strong>{email}</strong>.
          </>
        )
      }
    >
      <SetPasswordForm
        email={email}
        submitLabel={firstAccess ? "Criar senha e continuar" : "Salvar a nova senha"}
      />
    </AuthFrame>
  );
}
