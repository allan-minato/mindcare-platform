"use client";

import { useActionState, useState } from "react";

import {
  improveSiteModule,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import { AiProgressPanel } from "@/app/(admin)/admin/sites/ai-progress-panel";
import { IconSparkles } from "@/components/portal/icons";
import { moduleKeys, moduleLabel } from "@/modules/registry";

const initialState: AiContentActionState = {};

const QUICK_PROMPTS = [
  "Tom mais acolhedor e humano, menos técnico",
  "Textos mais diretos e fáceis de ler no celular",
  "Destacar atendimento online com clareza",
  "Fortalecer clareza sobre como funciona a 1ª sessão",
  "Reforçar autoridade clínica com empatia",
];

type AiImprovePanelProps = {
  siteId: string;
  portal: "admin" | "app";
};

export function AiImprovePanel({ siteId, portal }: AiImprovePanelProps) {
  const action = improveSiteModule.bind(null, siteId, portal);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [instruction, setInstruction] = useState("");

  function applyQuickPrompt(prompt: string) {
    setInstruction((current) => {
      const trimmed = current.trim();
      if (!trimmed) return prompt;
      if (trimmed.toLowerCase().includes(prompt.toLowerCase())) return current;
      return `${trimmed}. ${prompt}`;
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="portal-hint">
        Refine qualquer seção já preenchida — funciona com ou sem os 3 PDFs. A
        sugestão abre em uma tela de revisão para você decidir se aplica ao
        rascunho.
      </p>

      {state.error ? (
        <p className="portal-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <AiProgressPanel active={pending} mode="improve" />

      <form action={formAction} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(14rem,0.55fr)_1fr] sm:items-start">
          <div className="portal-label">
            <label htmlFor="ai-improve-module">Módulo do site</label>
            <select
              id="ai-improve-module"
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
            <p className="portal-hint">
              A IA lê o texto atual deste módulo e aplica sua instrução.
            </p>
          </div>

          <div className="grid gap-2.5">
            <div className="portal-label">
              <label htmlFor="ai-improve-instruction">
                O que você gostaria de ajustar?
              </label>
              <textarea
                id="ai-improve-instruction"
                name="instruction"
                required
                rows={3}
                value={instruction}
                onChange={(event) => setInstruction(event.target.value)}
                className="portal-input"
                placeholder="Ex.: tom mais acolhedor, menos técnico, destaque a TCC e o atendimento online…"
                disabled={pending}
              />
            </div>

            <div className="grid gap-1.5">
              <span className="text-xs font-semibold text-[var(--portal-muted)]">
                Sugestões rápidas:
              </span>
              <div className="mc-ai-prompt-chips">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    disabled={pending}
                    onClick={() => applyQuickPrompt(prompt)}
                    className="mc-ai-prompt-chip"
                  >
                    + {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="portal-btn portal-btn-primary"
            disabled={pending || !instruction.trim()}
          >
            <IconSparkles size={15} />
            <span>{pending ? "Refinando módulo…" : "Melhorar com IA"}</span>
          </button>
          {instruction ? (
            <button
              type="button"
              disabled={pending}
              onClick={() => setInstruction("")}
              className="portal-btn portal-btn-ghost portal-btn-sm"
            >
              Limpar
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}
