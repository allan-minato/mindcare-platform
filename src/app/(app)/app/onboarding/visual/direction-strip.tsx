"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";

import type { SwitchDirectionState } from "@/app/(app)/app/onboarding/visual/actions";
import { IconCheck, IconSparkles } from "@/components/portal/icons";
import { directionAccent } from "@/lib/templates/direction-document";
import type { SiteDirection } from "@/lib/templates/directions";

type Action = (state: SwitchDirectionState, formData: FormData) => Promise<SwitchDirectionState>;

/**
 * Topo do Visual: as direções prontas (modelo + cores + fontes + formatos).
 * A recomendada já vem aplicada; um toque troca, e o ajuste fino fica abaixo.
 */
export function DirectionStrip({
  directions,
  currentId,
  action,
  templates,
  currentTemplate,
  templateAction,
}: {
  directions: SiteDirection[];
  currentId: string | null;
  action: Action;
  templates: { key: string; name: string; description: string }[];
  currentTemplate: string;
  templateAction: Action;
}) {
  const [state, formAction, directionPending] = useActionState(action, {});
  const [templateState, templateFormAction, templatePending] = useActionState(templateAction, {});
  const pending = directionPending || templatePending;
  const error = state.error ?? templateState.error;
  const router = useRouter();

  // Direção ou modelo aplicado: recarrega a tela para o formulário e a prévia virem com ele.
  useEffect(() => {
    if (state.appliedId) router.refresh();
  }, [state, router]);
  useEffect(() => {
    if (templateState.appliedId) router.refresh();
  }, [templateState, router]);

  return (
    <section className="direction-strip" aria-labelledby="direction-strip-title" data-tour="direcoes">
      <div className="direction-strip-head">
        <div>
          <p className="direction-strip-eyebrow">
            <IconSparkles size={13} /> Direções prontas para você
          </p>
          <h2 id="direction-strip-title">Comece por uma combinação pronta</h2>
          <p>
            Modelo, cores, fontes e formato das seções, pensados para o seu perfil e pouco usados
            pelos outros sites. Trocar mantém seus textos, fotos e logo.
          </p>
        </div>
      </div>
      <form action={formAction} className="direction-strip-options">
        {directions.map((direction) => {
          const inUse = direction.id === currentId;
          return (
            <button
              key={direction.id}
              type="submit"
              name="direction"
              value={JSON.stringify(direction)}
              className="direction-strip-card"
              data-current={inUse ? "true" : undefined}
              aria-pressed={inUse}
              disabled={pending || inUse}
            >
              <span
                className="direction-swatch"
                aria-hidden="true"
                style={{ background: directionAccent(direction) }}
              />
              <span className="direction-strip-card-text">
                <span className="direction-strip-card-title">{direction.title}</span>
                <span className="direction-strip-card-meta">
                  {inUse ? (
                    <span className="direction-strip-tag" data-kind="current">
                      <IconCheck size={11} /> Em uso
                    </span>
                  ) : null}
                  {direction.recommended ? (
                    <span className="direction-strip-tag">Recomendada</span>
                  ) : null}
                  <span className="direction-strip-traits">
                    {direction.traits.slice(0, 2).join(" · ")}
                  </span>
                </span>
              </span>
            </button>
          );
        })}
      </form>
      <div className="direction-strip-models" data-tour="modelos">
        <p className="direction-strip-models-title">
          Ou escolha você mesmo o modelo{" "}
          <span>(com as cores e fontes originais dele, para ajustar abaixo)</span>
        </p>
        <form action={templateFormAction} className="direction-strip-model-list">
          {templates.map((template) => {
            const inUse = template.key === currentTemplate && !currentId;
            return (
              <button
                key={template.key}
                type="submit"
                name="template_key"
                value={template.key}
                className="direction-strip-model"
                data-current={inUse ? "true" : undefined}
                aria-pressed={inUse}
                title={template.description}
                disabled={pending || inUse}
              >
                {inUse ? <IconCheck size={12} /> : null}
                {template.name}
              </button>
            );
          })}
        </form>
      </div>
      {pending ? (
        <p className="direction-strip-status" role="status">
          Aplicando…
        </p>
      ) : error ? (
        <p className="portal-error" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
