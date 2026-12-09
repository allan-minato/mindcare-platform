"use client";

import Link from "next/link";
import { useState, useTransition } from "react";

import type { ThemeSuggestionResult } from "@/app/(admin)/admin/sites/theme-actions";
import { IconSparkles } from "@/components/portal/icons";
import {
  BACKGROUND_TONES,
  CUSTOM_PALETTE,
  FONT_PAIR_META,
  SHAPE_META,
  SHAPE_VALUES,
  STYLE_PRESETS,
  THEME_PALETTES,
  type FontPairKey,
  type ShapeKey,
} from "@/lib/sites/theme";
import type { ThemeSuggestion } from "@/lib/sites/theme-suggestion";
import type { TemplateKey } from "@/lib/templates/registry";
import { FONT_PAIR_FAMILIES } from "@/templates/fonts";

export type ThemeChoice = {
  palette: string;
  accent: string | null;
  fontPair: FontPairKey;
  shape: ShapeKey;
  background: string;
};

type ThemeShortcutsProps = {
  templateKey: TemplateKey;
  current: ThemeChoice;
  onApply: (choice: ThemeChoice) => void;
  /** Ausente quando o site não tem o Dossiê de Marca processado. */
  suggestAction?: () => Promise<ThemeSuggestionResult>;
  aiHref?: string;
};

function accentFor(templateKey: TemplateKey, palette: string, accent: string | null) {
  if (palette === CUSTOM_PALETTE && accent) {
    return accent;
  }
  const palettes = THEME_PALETTES[templateKey];
  return (palettes.find((item) => item.key === palette) ?? palettes[0]).accent;
}

function sameChoice(a: ThemeChoice, b: ThemeChoice) {
  return (
    a.palette === b.palette &&
    (a.palette !== CUSTOM_PALETTE ||
      (a.accent ?? "").toLowerCase() === (b.accent ?? "").toLowerCase()) &&
    a.fontPair === b.fontPair &&
    a.shape === b.shape &&
    a.background === b.background
  );
}

/** Miniatura do estilo: fundo, cor, fonte e cantos do jeito que ficam no site. */
function StyleSample({
  templateKey,
  choice,
}: {
  templateKey: TemplateKey;
  choice: ThemeChoice;
}) {
  const tones = BACKGROUND_TONES[templateKey];
  const tone = tones.find((item) => item.key === choice.background) ?? tones[0];
  const radius = SHAPE_VALUES[templateKey][choice.shape];
  const accent = accentFor(templateKey, choice.palette, choice.accent);
  const isDark = templateKey === "premium";
  const cap = (value: string, max: number) =>
    value === "0" ? "0" : `${Math.min(Number.parseInt(value, 10) || 0, max)}px`;

  return (
    <span
      className="theme-preset-sample"
      style={{ background: tone.surface, color: isDark ? "#f3ebe0" : "#171717" }}
      aria-hidden="true"
    >
      <span
        className="theme-preset-aa"
        style={{ fontFamily: FONT_PAIR_FAMILIES[choice.fontPair].display }}
      >
        Aa
      </span>
      <span className="theme-preset-bits">
        <span
          className="theme-preset-card"
          style={{ background: tone.surfaceAlt, borderRadius: cap(radius.card, 8) }}
        />
        <span
          className="theme-preset-button"
          style={{ background: accent, borderRadius: cap(radius.button, 999) }}
        />
      </span>
    </span>
  );
}

export function ThemeShortcuts({
  templateKey,
  current,
  onApply,
  suggestAction,
  aiHref,
}: ThemeShortcutsProps) {
  const [suggestion, setSuggestion] = useState<ThemeSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, startTransition] = useTransition();

  function requestSuggestion() {
    if (!suggestAction) {
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await suggestAction();
      if (result.ok) {
        setSuggestion(result.suggestion);
      } else {
        setSuggestion(null);
        setError(result.error);
      }
    });
  }

  const suggestedChoice: ThemeChoice | null = suggestion
    ? {
        palette: suggestion.palette,
        accent: suggestion.accent,
        fontPair: suggestion.font_pair,
        shape: suggestion.shape,
        background: suggestion.background,
      }
    : null;
  const suggestionApplied = suggestedChoice
    ? sameChoice(suggestedChoice, current)
    : false;

  return (
    <section className="theme-shortcuts" aria-label="Atalhos de estilo" data-tour="estilos">
      <div className="theme-shortcuts-head">
        <span className="theme-shortcuts-title">Comece por um estilo pronto</span>
        <span className="theme-shortcuts-desc">
          Aplica cor, fonte, formato e fundo de uma vez. Depois ajuste o que
          quiser nos passos abaixo.
        </span>
      </div>

      <div className="theme-presets" role="group" aria-label="Estilos prontos">
        {STYLE_PRESETS[templateKey].map((preset, index) => {
          const choice: ThemeChoice = {
            palette: preset.palette,
            accent: null,
            fontPair: preset.font_pair,
            shape: preset.shape,
            background: preset.background,
          };
          const isActive = sameChoice(choice, current);
          return (
            <button
              key={preset.key}
              type="button"
              className={`theme-preset${isActive ? " is-active" : ""}`}
              aria-pressed={isActive}
              onClick={() => onApply(choice)}
            >
              <StyleSample templateKey={templateKey} choice={choice} />
              <span className="theme-preset-text">
                <span className="theme-preset-label">
                  {preset.label}
                  {index === 0 ? <span className="theme-swatch-hint">original</span> : null}
                </span>
                <span className="theme-preset-desc">{preset.description}</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="theme-ai">
        {suggestAction ? (
          <button
            type="button"
            className="theme-ai-button"
            onClick={requestSuggestion}
            disabled={loading}
          >
            <IconSparkles size={15} />
            {loading
              ? "Lendo o seu Dossiê de Marca…"
              : suggestion
                ? "Sugerir de novo"
                : "Sugerir a partir do Dossiê de Marca"}
          </button>
        ) : (
          <p className="theme-ai-empty">
            <IconSparkles size={14} />
            <span>
              Com o Dossiê de Marca enviado, a IA sugere o estilo que combina
              com a sua marca.
              {aiHref ? (
                <>
                  {" "}
                  <Link href={aiHref}>Enviar os documentos</Link>
                </>
              ) : null}
            </span>
          </p>
        )}

        {error ? <p className="portal-error">{error}</p> : null}

        {suggestion && suggestedChoice ? (
          <div className="theme-ai-result" role="status">
            <StyleSample templateKey={templateKey} choice={suggestedChoice} />
            <div className="theme-ai-result-text">
              <span className="theme-ai-result-title">Sugestão da IA</span>
              <span className="theme-ai-result-specs">
                {suggestion.palette === CUSTOM_PALETTE
                  ? `Cor ${suggestion.accent}`
                  : THEME_PALETTES[templateKey].find(
                      (item) => item.key === suggestion.palette,
                    )?.label}
                {" · "}
                {FONT_PAIR_META[suggestion.font_pair].label}
                {" · "}
                {SHAPE_META[suggestion.shape].label}
                {" · Fundo "}
                {BACKGROUND_TONES[templateKey]
                  .find((tone) => tone.key === suggestion.background)
                  ?.label.toLowerCase()}
              </span>
              {suggestion.summary ? (
                <span className="theme-ai-result-summary">{suggestion.summary}</span>
              ) : null}
              <div className="theme-ai-result-actions">
                {suggestionApplied ? (
                  <span className="theme-ai-applied">
                    Aplicada na prévia. Salve para manter.
                  </span>
                ) : (
                  <button
                    type="button"
                    className="portal-btn portal-btn-primary portal-btn-sm"
                    onClick={() => onApply(suggestedChoice)}
                  >
                    Aplicar sugestão
                  </button>
                )}
                <button
                  type="button"
                  className="portal-btn portal-btn-ghost portal-btn-sm"
                  onClick={() => setSuggestion(null)}
                >
                  Dispensar
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
