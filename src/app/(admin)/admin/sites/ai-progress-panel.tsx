"use client";

import { useEffect, useState } from "react";

const GENERATE_STEPS = [
  { at: 0, label: "Lendo e consolidando os documentos…" },
  { at: 8, label: "Cruzando marca, identidade e paciente ideal…" },
  { at: 18, label: "Gerando textos das seções do site…" },
  { at: 35, label: "Ajustando tom de voz e estrutura…" },
  { at: 50, label: "Finalizando sugestões para revisão…" },
] as const;

const IMPROVE_STEPS = [
  { at: 0, label: "Analisando o conteúdo atual…" },
  { at: 6, label: "Aplicando sua instrução…" },
  { at: 15, label: "Reescrevendo a sugestão…" },
  { at: 28, label: "Finalizando para revisão…" },
] as const;

type AiProgressPanelProps = {
  active: boolean;
  mode?: "generate" | "improve";
  /** Estimativa visual em segundos (a barra tende a este valor). */
  estimatedSeconds?: number;
};

function formatElapsed(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function AiProgressPanel({
  active,
  mode = "generate",
  estimatedSeconds = mode === "generate" ? 55 : 25,
}: AiProgressPanelProps) {
  if (!active) {
    return null;
  }

  return (
    <AiProgressActive mode={mode} estimatedSeconds={estimatedSeconds} />
  );
}

function AiProgressActive({
  mode,
  estimatedSeconds,
}: {
  mode: "generate" | "improve";
  estimatedSeconds: number;
}) {
  const [elapsed, setElapsed] = useState(0);
  const steps = mode === "generate" ? GENERATE_STEPS : IMPROVE_STEPS;

  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsed((value) => value + 1);
    }, 1000);

    return () => window.clearInterval(id);
  }, []);

  const currentStep =
    [...steps].reverse().find((step) => elapsed >= step.at) ?? steps[0]!;

  // Barra assintótica: chega perto de 92% na estimativa, sem fingir 100% cedo.
  const progress = Math.min(
    92,
    Math.round((1 - Math.exp(-elapsed / (estimatedSeconds * 0.55))) * 100),
  );

  return (
    <div
      className="ai-progress-panel"
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="ai-progress-panel-head">
        <span className="ai-progress-spinner" aria-hidden />
        <div className="ai-progress-copy">
          <p className="ai-progress-title">
            {mode === "generate"
              ? "Gerando conteúdos com IA"
              : "Melhorando conteúdo com IA"}
          </p>
          <p className="ai-progress-step">{currentStep.label}</p>
        </div>
        <p className="ai-progress-timer">
          <span className="ai-progress-timer-value">{formatElapsed(elapsed)}</span>
          <span className="ai-progress-timer-hint">
            ~{estimatedSeconds}s estimados
          </span>
        </p>
      </div>

      <div
        className="ai-progress-track"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        role="progressbar"
      >
        <div
          className="ai-progress-fill"
          style={{ width: `${progress}%` }}
        />
      </div>

      <p className="ai-progress-footnote">
        Isso pode levar cerca de {Math.round(estimatedSeconds / 10) * 10} segundos.
        Mantenha esta aba aberta — em seguida você revisará as sugestões antes de
        aplicar ao site.
      </p>
    </div>
  );
}
