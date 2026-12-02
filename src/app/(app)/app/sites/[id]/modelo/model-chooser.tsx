"use client";

import { useActionState, useMemo, useState } from "react";

import type { ChooseModelState } from "@/app/(app)/app/sites/[id]/modelo/actions";
import { IconArrowRight, IconSparkles } from "@/components/portal/icons";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type { SiteDocument } from "@/lib/sites/document";
import { THEME_PALETTES } from "@/lib/sites/theme";
import { DESIGN_DEFAULT, type SiteDirection } from "@/lib/templates/directions";
import { templateArticle, type TemplateKey } from "@/lib/templates/registry";

type Option = { key: TemplateKey; name: string; description: string };
type Selection = { kind: "direction"; id: string } | { kind: "model"; key: TemplateKey };
type Action = (state: ChooseModelState, formData: FormData) => Promise<ChooseModelState>;

const initialState: ChooseModelState = {};

/** Em outro modelo, fica só o que é da marca (logo); cores e fontes são do modelo. */
function brandOnlyTheme(document: SiteDocument): Record<string, unknown> {
  const theme = (document.site.theme ?? {}) as Record<string, unknown>;
  return { logo_url: theme.logo_url ?? null, logo_display: theme.logo_display ?? null };
}

/** O site inteiro como ficaria com a direção: modelo, cores, fontes e formatos. */
function documentWithDirection(document: SiteDocument, direction: SiteDirection): SiteDocument {
  return {
    ...document,
    site: {
      ...document.site,
      template: { ...document.site.template, key: direction.template },
      theme: {
        ...brandOnlyTheme(document),
        palette: direction.palette,
        font_pair: direction.fontPair,
        shape: direction.shape,
        background: direction.background,
      },
    },
    pages: document.pages.map((page) => ({
      ...page,
      sections: page.sections.map((section) => {
        const layout = direction.layouts[section.module];
        if (!layout) return section;
        const settings = { ...(section.settings ?? {}) };
        if (layout === DESIGN_DEFAULT) delete settings.layout;
        else settings.layout = layout;
        return { ...section, settings };
      }),
    })),
  };
}

function directionAccent(direction: SiteDirection): string {
  return THEME_PALETTES[direction.template].find((item) => item.key === direction.palette)?.accent ?? "#444";
}

export function ModelChooser({
  current,
  recommended,
  reason,
  baseDocument,
  previewHref,
  options,
  directions,
  action,
  directionAction,
}: {
  current: TemplateKey;
  recommended: TemplateKey;
  reason: string;
  baseDocument: SiteDocument;
  previewHref: string;
  options: Option[];
  directions: SiteDirection[];
  action: Action;
  directionAction: Action;
}) {
  const [modelState, modelFormAction, modelPending] = useActionState(action, initialState);
  const [directionState, directionFormAction, directionPending] = useActionState(directionAction, initialState);
  const [selection, setSelection] = useState<Selection>(
    directions[0] ? { kind: "direction", id: directions[0].id } : { kind: "model", key: recommended },
  );
  const [showModels, setShowModels] = useState(directions.length === 0);

  const selectedDirection =
    selection.kind === "direction" ? directions.find((item) => item.id === selection.id) ?? null : null;
  const selectedKey: TemplateKey = selectedDirection?.template ?? (selection.kind === "model" ? selection.key : recommended);
  const selectedName = options.find((option) => option.key === selectedKey)?.name ?? "";

  // Mesma página com outra direção ou outro modelo. O logo sempre acompanha.
  const previewDocument = useMemo<SiteDocument>(() => {
    if (selectedDirection) return documentWithDirection(baseDocument, selectedDirection);
    return {
      ...baseDocument,
      site: {
        ...baseDocument.site,
        template: { ...baseDocument.site.template, key: selectedKey },
        theme: selectedKey === current ? baseDocument.site.theme : brandOnlyTheme(baseDocument),
      },
    };
  }, [baseDocument, selectedDirection, selectedKey, current]);

  const pending = modelPending || directionPending;
  const error = selectedDirection ? directionState.error : modelState.error;

  return (
    <form action={selectedDirection ? directionFormAction : modelFormAction} className="model-chooser">
      <input type="hidden" name="template_key" value={selectedKey} />
      <input type="hidden" name="current_key" value={current} />
      {selectedDirection ? (
        <input type="hidden" name="direction" value={JSON.stringify(selectedDirection)} />
      ) : null}

      <div className="model-chooser-side">
        {directions.length > 0 ? (
          <section className="direction-group" aria-labelledby="direction-title">
            <div className="direction-head">
              <p id="direction-title" className="direction-title">
                <IconSparkles size={14} />
                Direções prontas para você
              </p>
              <p className="portal-hint">
                Modelo, cores, fontes e formato das seções pensados para o seu perfil e pouco usados
                pelos outros sites da plataforma. O seu site começa diferente.
              </p>
            </div>
            <div className="model-chooser-options" role="radiogroup" aria-label="Direções prontas">
              {directions.map((direction, index) => {
                const isSelected = selection.kind === "direction" && selection.id === direction.id;
                return (
                  <button
                    key={direction.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className="model-option direction-option"
                    data-selected={isSelected ? "true" : undefined}
                    style={{ animationDelay: `${0.08 * index}s` }}
                    onClick={() => setSelection({ kind: "direction", id: direction.id })}
                  >
                    <span
                      className="direction-swatch"
                      aria-hidden="true"
                      style={{ background: directionAccent(direction) }}
                    />
                    <span className="model-option-text">
                      <span className="model-option-name">
                        {direction.title}
                        {direction.recommended ? (
                          <span className="model-option-badge">
                            <IconSparkles size={11} />
                            Recomendada
                          </span>
                        ) : null}
                      </span>
                      <span className="direction-traits">
                        {direction.traits.slice(0, 4).map((trait) => (
                          <span key={trait}>{trait}</span>
                        ))}
                      </span>
                      <span className="direction-rarity" data-unique={direction.sameLook === 0 ? "true" : undefined}>
                        {direction.sameLook === 0
                          ? "Combinação única entre os sites da plataforma"
                          : direction.sameLook === 1
                            ? "Só 1 outro site usa este modelo nesta cor"
                            : `${direction.sameLook} outros sites usam este modelo nesta cor`}
                      </span>
                      {direction.recommended && direction.template === recommended ? (
                        <span className="model-option-reason">{reason}</span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              className="direction-toggle"
              aria-expanded={showModels}
              onClick={() => setShowModels((value) => !value)}
            >
              {showModels ? "Esconder os modelos" : "Prefiro escolher só o modelo"}
            </button>
          </section>
        ) : null}

        {showModels ? (
          <div className="model-chooser-options" role="radiogroup" aria-label="Modelos do site">
            {options.map((option, index) => {
              const isSelected = selection.kind === "model" && option.key === selection.key;
              const isRecommended = option.key === recommended;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className="model-option"
                  data-selected={isSelected ? "true" : undefined}
                  style={{ animationDelay: `${0.06 * index}s` }}
                  onClick={() => setSelection({ kind: "model", key: option.key })}
                >
                  <span className="model-option-radio" aria-hidden="true" />
                  <span className="model-option-text">
                    <span className="model-option-name">
                      {option.name}
                      {isRecommended && directions.length === 0 ? (
                        <span className="model-option-badge">
                          <IconSparkles size={11} />
                          Recomendado para você
                        </span>
                      ) : null}
                    </span>
                    <span className="model-option-desc">{option.description}</span>
                    {isRecommended && directions.length === 0 ? (
                      <span className="model-option-reason">{reason}</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="portal-error">
            {error}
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
              {pending
                ? "Salvando…"
                : selectedDirection
                  ? "Usar esta direção e continuar"
                  : `Usar ${templateArticle(selectedKey)} ${selectedName} e continuar`}
            </span>
            <IconArrowRight size={16} />
          </button>
          <span className="portal-hint">
            Tudo continua editável: depois você ajusta textos, formato de cada seção, cores e logo.
          </span>
        </div>
      </div>

      <div className="model-chooser-preview">
        <LiveSitePreview
          document={previewDocument}
          fullPreviewHref={previewHref}
          badge={selectedDirection ? `Prévia · ${selectedDirection.title}` : `Prévia · ${selectedName}`}
        />
      </div>
    </form>
  );
}
