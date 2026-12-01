"use client";

import { useActionState, useMemo, useState } from "react";

import type { ChooseModelState } from "@/app/(app)/app/sites/[id]/modelo/actions";
import { IconArrowRight, IconSparkles } from "@/components/portal/icons";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type { SiteDocument } from "@/lib/sites/document";
import { templateArticle, type TemplateKey } from "@/lib/templates/registry";

type Option = { key: TemplateKey; name: string; description: string };

const initialState: ChooseModelState = {};

/** Em outro modelo, fica só o que é da marca (logo); cores e fontes são do modelo. */
function brandOnlyTheme(document: SiteDocument): Record<string, unknown> {
  const theme = (document.site.theme ?? {}) as Record<string, unknown>;
  return { logo_url: theme.logo_url ?? null, logo_display: theme.logo_display ?? null };
}

export function ModelChooser({
  current,
  recommended,
  reason,
  baseDocument,
  previewHref,
  options,
  action,
}: {
  current: TemplateKey;
  recommended: TemplateKey;
  reason: string;
  baseDocument: SiteDocument;
  previewHref: string;
  options: Option[];
  action: (state: ChooseModelState, formData: FormData) => Promise<ChooseModelState>;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);
  // Abre no recomendado: a pessoa já vê a sugestão com o próprio texto.
  const [selected, setSelected] = useState<TemplateKey>(recommended);

  // Mesma página, outro modelo. O logo acompanha; as cores personalizadas
  // valem só para o modelo atual, e nos outros vale o visual padrão deles.
  const previewDocument = useMemo<SiteDocument>(
    () => ({
      ...baseDocument,
      site: {
        ...baseDocument.site,
        template: { ...baseDocument.site.template, key: selected },
        theme: selected === current ? baseDocument.site.theme : brandOnlyTheme(baseDocument),
      },
    }),
    [baseDocument, selected, current],
  );

  const selectedName = options.find((option) => option.key === selected)?.name ?? "";

  return (
    <form action={formAction} className="model-chooser">
      <input type="hidden" name="template_key" value={selected} />
      <input type="hidden" name="current_key" value={current} />

      <div className="model-chooser-side">
        <div className="model-chooser-options" role="radiogroup" aria-label="Modelos do site">
          {options.map((option, index) => {
            const isSelected = option.key === selected;
            const isRecommended = option.key === recommended;
            return (
              <button
                key={option.key}
                type="button"
                role="radio"
                aria-checked={isSelected}
                className="model-option"
                data-selected={isSelected ? "true" : undefined}
                style={{ animationDelay: `${0.08 * index}s` }}
                onClick={() => setSelected(option.key)}
              >
                <span className="model-option-radio" aria-hidden="true" />
                <span className="model-option-text">
                  <span className="model-option-name">
                    {option.name}
                    {isRecommended ? (
                      <span className="model-option-badge">
                        <IconSparkles size={11} />
                        Recomendado para você
                      </span>
                    ) : null}
                  </span>
                  <span className="model-option-desc">{option.description}</span>
                  {isRecommended ? <span className="model-option-reason">{reason}</span> : null}
                </span>
              </button>
            );
          })}
        </div>

        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}

        <div className="model-chooser-cta">
          <button
            type="submit"
            className="ai-launch-btn model-chooser-btn"
            data-busy={pending ? "true" : undefined}
            disabled={pending}
          >
            <span className="ai-launch-btn-shine" aria-hidden="true" />
            <span>
              {pending ? "Salvando…" : `Usar ${templateArticle(selected)} ${selectedName} e continuar`}
            </span>
            <IconArrowRight size={16} />
          </button>
          <span className="portal-hint">
            Depois, você ajusta os textos com a prévia ao lado e escolhe cores
            e logo em Identidade visual.
          </span>
        </div>
      </div>

      <div className="model-chooser-preview">
        <LiveSitePreview
          document={previewDocument}
          fullPreviewHref={previewHref}
          badge={`Prévia · ${selectedName}`}
        />
      </div>
    </form>
  );
}
