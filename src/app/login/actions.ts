"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { resolvePostLoginPath } from "@/lib/auth/professional";
import { createClient } from "@/lib/supabase/server";

export type SignInState = {
  error?: string;
};

export async function signIn(
  _state: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (email.length === 0 || password.length === 0) {
    return { error: "Informe e-mail e senha." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: "E-mail ou senha inválidos." };
  }

  const destination = await resolvePostLoginPath();
  if (destination === "/login") {
    await supabase.auth.signOut();
    return { error: "Esta conta não tem acesso ao painel nem ao portal." };
  }

  revalidatePath("/", "layout");
  redirect(destination);
}

export type PasswordResetRequestState = {
  error?: string;
  sent?: boolean;
};

/** Envia o link para criar uma senha nova (cai em /auth/confirm → /ativar-conta). */
export async function requestPasswordReset(
  _state: PasswordResetRequestState,
  formData: FormData,
): Promise<PasswordResetRequestState> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Informe um e-mail válido." };
  }

  const supabase = await createClient();
  const origin = await requestOrigin();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=/ativar-conta`,
  });

  if (error && /rate limit|too many/i.test(error.message)) {
    return { error: "Muitos pedidos em pouco tempo. Tente de novo em alguns minutos." };
  }

  // Mesma resposta exista ou não a conta: não revela quais e-mails têm acesso.
  return { sent: true };
}

export type SetPasswordState = {
  error?: string;
};

/** Primeiro acesso (convite) ou recuperação: grava a senha da conta logada pelo link. */
export async function setAccountPassword(
  _state: SetPasswordState,
  formData: FormData,
): Promise<SetPasswordState> {
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (password.length < 8) {
    return { error: "Use pelo menos 8 caracteres." };
  }
  if (password !== confirm) {
    return { error: "As duas senhas não são iguais." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "O link expirou. Peça um novo link para continuar." };
  }

  const { error } = await supabase.auth.updateUser({
    password,
    data: { password_set_at: new Date().toISOString() },
  });

  if (error) {
    if (/should be different|same/i.test(error.message)) {
      return { error: "Escolha uma senha diferente da anterior." };
    }
    if (/weak|short|characters/i.test(error.message)) {
      return { error: "Senha fraca. Misture letras e números e use pelo menos 8 caracteres." };
    }
    return { error: "Não foi possível salvar a senha. Tente de novo." };
  }

  const destination = await resolvePostLoginPath();
  if (destination === "/login") {
    await supabase.auth.signOut();
    return { error: "Esta conta ainda não tem acesso ao portal. Fale com a equipe MindCare." };
  }

  revalidatePath("/", "layout");
  redirect(destination);
}

async function requestOrigin() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto =
    headerList.get("x-forwarded-proto") ??
    (host?.startsWith("localhost") || host?.startsWith("127.0.0.1") ? "http" : "https");
  return host ? `${proto}://${host}` : (process.env.NEXT_PUBLIC_SITE_URL ?? "");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
