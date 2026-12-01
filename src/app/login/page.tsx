import type { Metadata } from "next";
import Link from "next/link";

import { AuthFrame } from "@/app/login/auth-frame";
import { LoginForm, PasswordResetRequestForm } from "@/app/login/login-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesso ao portal do profissional ou ao painel da equipe MindCare.",
};

type PageProps = {
  searchParams: Promise<{ as?: string; modo?: string; erro?: string }>;
};

function resolveAudience(raw: string | undefined): "profissional" | "equipe" {
  return raw === "equipe" ? "equipe" : "profissional";
}

const linkErrors: Record<string, string> = {
  link: "Este link de acesso expirou ou já foi usado. Entre com a sua senha ou use “Esqueci minha senha” para receber um link novo.",
};

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const audience = resolveAudience(params.as);
  const isTeam = audience === "equipe";
  const linkError = params.erro ? linkErrors[params.erro] : undefined;

  if (params.modo === "recuperar") {
    return (
      <AuthFrame
        kicker="Acesso"
        title="Esqueci minha senha"
        lead="Informe o e-mail da sua conta. Enviamos um link para você criar uma senha nova."
        footer={<Link href="/login">Voltar para entrar</Link>}
      >
        <PasswordResetRequestForm />
      </AuthFrame>
    );
  }

  return (
    <AuthFrame
      kicker={isTeam ? "Equipe MindCare" : "Portal do profissional"}
      title="Entrar"
      lead={
        isTeam
          ? "Acesso da equipe ao painel: profissionais, sites, publicação e domínios."
          : "Acesse o portal para montar e editar o seu site, o blog e o seu perfil. Primeiro acesso? Use o link do convite que chegou no seu e-mail."
      }
      footer={
        isTeam ? (
          <>
            É profissional? <Link href="/login?as=profissional">Entrar no portal</Link>
          </>
        ) : (
          <>
            Faz parte da equipe? <Link href="/login?as=equipe">Acesso da equipe</Link>
          </>
        )
      }
    >
      {linkError ? (
        <p role="alert" className="marketing-login-error">
          {linkError}
        </p>
      ) : null}
      <LoginForm />
      <p className="marketing-login-alt" style={{ marginTop: "-0.5rem" }}>
        <Link href="/login?modo=recuperar">Esqueci minha senha</Link>
      </p>
    </AuthFrame>
  );
}
