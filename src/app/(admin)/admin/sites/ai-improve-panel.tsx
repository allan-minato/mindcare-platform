"use client";

import { useActionState, useEffect, useRef, useState } from "react";

import {
  improveSiteModule,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import { AiProgressPanel } from "@/app/(admin)/admin/sites/ai-progress-panel";
import { IconSparkles } from "@/components/portal/icons";

const initialState: AiContentActionState = {};

const GENERIC_PROMPTS = [
  "Tom mais acolhedor e humano, menos técnico",
  "Textos mais diretos e fáceis de ler no celular",
  "Reforçar autoridade clínica com empatia",
];

/** Pedidos rápidos pensados para cada seção. */
const PROMPTS_BY_SECTION: Record<string, string[]> = {
  hero: [
    "Título mais específico, com o meu conceito característico",
    "Frase de apoio mais curta",
    "Tom mais acolhedor",
  ],
  about: [
    "Mais pessoal, em primeira pessoa",
    "Incluir o meu conceito característico",
    "Mais curto e direto",
  ],
  approach: [
    "Explicar a abordagem em linguagem simples",
    "Mostrar como isso aparece na prática",
  ],
  services: [
    "Deixar claro para quem é cada serviço",
    "Destacar o atendimento online",
  ],
  specialties: [
    "Ordenar pelo que mais atendo",
    "Nomes mais claros para o paciente",
  ],
  how_it_works: [
    "Explicar melhor como é a primeira sessão",
    "Etapas mais curtas",
  ],
  audience: [
    "Usar frases que o paciente pensa",
    "Mais acolhedor, sem gerar culpa",
  ],
  recognition: [
    "Diferenciais mais concretos",
    "Sem soar como propaganda",
  ],
  location: ["Explicar como funciona o atendimento online"],
  contact: ["Convite mais acolhedor para o primeiro contato"],
  education: ["Ordenar da formação mais recente para a mais antiga"],
  faq: [
    "Responder dúvidas comuns sobre valor, plano e duração",
    "Respostas mais curtas",
  ],
};

export type ImproveSectionOption = {
  moduleKey: string;
  label: string;
  /** Trecho do texto atual, para a pessoa ver o que vai ser refinado. */
  preview: string;
};

type AiImprovePanelProps = {
  siteId: string;
  portal: "admin" | "app";
  sections: ImproveSectionOption[];
  /** Seção já escolhida (ex.: vindo do botão da seção no editor). */
  initialModule?: string;
};

export function AiImprovePanel({
  siteId,
  portal,
  sections,
  initialModule,
}: AiImprovePanelProps) {
  const action = improveSiteModule.bind(null, siteId, portal);
  const [state, formAction, pending] = useActionState(action, initialState);
  const [instruction, setInstruction] = useState("");
  const [moduleKey, setModuleKey] = useState(
    sections.some((section) => section.moduleKey === initialModule)
      ? (initialModule as string)
      : (sections[0]?.moduleKey ?? "hero"),
  );

  // Vindo do botão de IA de uma seção no editor: leva a pessoa até aqui.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (initialModule) {
      rootRef.current
        ?.closest("#refinar")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("ai-improve-instruction")?.focus({ preventScroll: true });
    }
  }, [initialModule]);

  const current = sections.find((section) => section.moduleKey === moduleKey);
  const prompts = PROMPTS_BY_SECTION[moduleKey] ?? GENERIC_PROMPTS;

  function applyQuickPrompt(prompt: string) {
    setInstruction((value) => {
      const trimmed = value.trim();
      if (!trimmed) return prompt;
      if (trimmed.toLowerCase().includes(prompt.toLowerCase())) return value;
      return `${trimmed}. ${prompt}`;
    });
  }

  if (sections.length === 0) {
    return (
      <p className="portal-hint">
        Ainda não há seções preenchidas para refinar. Gere o conteúdo com os
        PDFs ou escreva no editor primeiro.
      </p>
    );
  }

  return (
    <div ref={rootRef} className="flex flex-col gap-4">
      {state.error ? (
        <p className="portal-error" role="alert">
          {state.error}
        </p>
      ) : null}

      <AiProgressPanel active={pending} mode="improve" />

      <form action={formAction} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-[minmax(14rem,0.55fr)_1fr] sm:items-start">
          <div className="grid gap-2.5">
            <div className="portal-label">
              <label htmlFor="ai-improve-module">Seção do site</label>
              <select
                id="ai-improve-module"
                className="portal-input"
                name="module_key"
                value={moduleKey}
                onChange={(event) => setModuleKey(event.target.value)}
                required
                disabled={pending}
              >
                {sections.map((section) => (
                  <option key={section.moduleKey} value={section.moduleKey}>
                    {section.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="ai-improve-current">
              <span className="ai-improve-current-label">Texto atual</span>
              <p className="ai-improve-current-text">
                {current?.preview || "Esta seção ainda está vazia."}
              </p>
            </div>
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
                rows={4}
                value={instruction}
                onChange={(event) => setInstruction(event.target.value)}
                className="portal-input"
                placeholder="Ex.: título mais específico, tom mais acolhedor, destacar o atendimento online…"
                disabled={pending}
              />
            </div>

            <div className="grid gap-1.5">
              <span className="text-xs font-semibold text-[var(--portal-muted)]">
                Sugestões para esta seção:
              </span>
              <div className="mc-ai-prompt-chips">
                {prompts.map((prompt) => (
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
            <span>{pending ? "Refinando a seção…" : "Melhorar com IA"}</span>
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
