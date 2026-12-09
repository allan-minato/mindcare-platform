"use client";

import { useActionState } from "react";

import {
  releaseProfessionalAccess,
  type InviteProfessionalState,
} from "@/app/(admin)/admin/professionals/invite-actions";

const initialState: InviteProfessionalState = {};

const NEXT_STEPS = [
  "Chega um e-mail com o link \"Ativar minha conta\".",
  "No link, a pessoa cria a senha.",
  "Completa o cadastro: nome, registro, especialidade e atendimento.",
  "No Início, envia os 3 documentos (PDF ou Word) e a IA monta a primeira versão do site.",
];

export function ReleaseAccessForm() {
  const [state, action, pending] = useActionState(releaseProfessionalAccess, initialState);

  return (
    <div className="setup-wizard mc-card-rise">
      <form action={action} className="grid gap-3">
        <div className="portal-label">
          <label htmlFor="release-email">E-mail do profissional</label>
          <input
            id="release-email"
            name="email"
            type="email"
            required
            autoComplete="off"
            placeholder="nome@clinica.com.br"
            className="portal-input"
          />
          {state.fieldErrors?.email?.[0] ? (
            <p className="portal-error">{state.fieldErrors.email[0]}</p>
          ) : null}
        </div>
        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}
        <div>
          <button type="submit" disabled={pending} className="portal-btn portal-btn-primary">
            {pending ? "Enviando convite…" : "Liberar e enviar convite"}
          </button>
        </div>
      </form>
      <div className="setup-summary">
        <span className="setup-summary-eyebrow">O que acontece depois</span>
        <ol style={{ margin: 0, paddingLeft: "1.1rem", display: "grid", gap: "0.25rem" }}>
          {NEXT_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </div>
  );
}
