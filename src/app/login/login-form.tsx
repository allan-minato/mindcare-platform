"use client";

import { useActionState } from "react";

import {
  requestPasswordReset,
  setAccountPassword,
  signIn,
  type PasswordResetRequestState,
  type SetPasswordState,
  type SignInState,
} from "@/app/login/actions";

const initialState: SignInState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(signIn, initialState);

  return (
    <form action={formAction} className="marketing-login-form">
      <label htmlFor="email">
        E-mail
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </label>
      <label htmlFor="password">
        Senha
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />
      </label>
      {state.error ? (
        <p role="alert" className="marketing-login-error">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="marketing-login-submit">
        {pending ? "Entrando…" : "Entrar"}
      </button>
    </form>
  );
}

const initialResetState: PasswordResetRequestState = {};

export function PasswordResetRequestForm() {
  const [state, formAction, pending] = useActionState(
    requestPasswordReset,
    initialResetState,
  );

  if (state.sent) {
    return (
      <p role="status" className="marketing-login-success">
        Pronto. Se este e-mail tiver uma conta, o link chega em alguns minutos.
        Confira também a caixa de spam.
      </p>
    );
  }

  return (
    <form action={formAction} className="marketing-login-form">
      <label htmlFor="reset-email">
        E-mail
        <input
          id="reset-email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </label>
      {state.error ? (
        <p role="alert" className="marketing-login-error">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="marketing-login-submit">
        {pending ? "Enviando…" : "Enviar link"}
      </button>
    </form>
  );
}

const initialPasswordState: SetPasswordState = {};

export function SetPasswordForm({
  email,
  submitLabel,
}: {
  email: string;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState(
    setAccountPassword,
    initialPasswordState,
  );

  return (
    <form action={formAction} className="marketing-login-form">
      {/* Ajuda o gerenciador de senhas a guardar a senha no e-mail certo. */}
      <input
        type="email"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <label htmlFor="password">
        Nova senha
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          aria-describedby="password-hint"
        />
      </label>
      <label htmlFor="confirm">
        Repita a senha
        <input
          id="confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />
      </label>
      <p id="password-hint" className="marketing-login-hint">
        Pelo menos 8 caracteres. Misture letras e números.
      </p>
      {state.error ? (
        <p role="alert" className="marketing-login-error">
          {state.error}
        </p>
      ) : null}
      <button type="submit" disabled={pending} className="marketing-login-submit">
        {pending ? "Salvando…" : submitLabel}
      </button>
    </form>
  );
}
