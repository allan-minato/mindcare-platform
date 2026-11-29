"use client";

import { useActionState } from "react";

import {
  improveSiteModule,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import { AiProgressPanel } from "@/app/(admin)/admin/sites/ai-progress-panel";
import { moduleKeys, moduleLabel } from "@/modules/registry";

const initialState: AiContentActionState = {};

type AiImprovePanelProps = {
  siteId: string;
  portal: "admin" | "app";
};

export function AiImprovePanel({ siteId, portal }: AiImprovePanelProps) {
  const action = improveSiteModule.bind(null, siteId, portal);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="portal-card flex flex-col gap-3">
      <p className="text-sm text-[var(--portal-muted)]">
        Melhore um módulo já preenchido (com ou sem os PDFs). A sugestão passa por
        revisão antes de alterar o rascunho.
      </p>
      {state.error ? (
        <p className="portal-form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      <AiProgressPanel active={pending} mode="improve" />
      <form action={formAction} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-sm">
          <span>Módulo</span>
          <select
            className="portal-input"
            name="module_key"
            defaultValue="hero"
            required
            disabled={pending}
          >
            {moduleKeys.map((key) => (
              <option key={key} value={key}>
                {moduleLabel(key)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          <span>Instrução</span>
          <textarea
            name="instruction"
            required
            rows={3}
            className="portal-input"
            placeholder="Ex.: tom mais acolhedor, menos técnico, destaque a TCC…"
            disabled={pending}
          />
        </label>
        <button type="submit" className="portal-button w-fit" disabled={pending}>
          {pending ? "Gerando…" : "Melhorar com IA"}
        </button>
      </form>
    </div>
  );
}
