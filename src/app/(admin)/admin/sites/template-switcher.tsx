"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { IconChevronDown, IconLock, IconSparkles } from "@/components/portal/icons";
import { templateArticle, type TemplateKey } from "@/lib/templates/registry";

export type TemplateSwitcherConfig = {
  current: TemplateKey;
  recommended?: TemplateKey;
  reason?: string;
  options: Array<{ key: TemplateKey; name: string; description: string }>;
  /** Site já publicado: o modelo só muda com a equipe. */
  locked: boolean;
  /** O site tem cores/fonte escolhidas (não passam para outro modelo). */
  hasCustomTheme: boolean;
  save: (templateKey: TemplateKey) => Promise<{ error?: string }>;
};

/**
 * Troca de modelo dentro do editor. Escolher um modelo muda só a prévia ao
 * lado; "Usar este modelo" confirma e salva. Assim dá para experimentar
 * sem compromisso enquanto edita os textos.
 */
export function TemplateSwitcher({
  config,
  preview,
  onPreview,
}: {
  config: TemplateSwitcherConfig;
  /** Modelo mostrado na prévia agora (pode ser só um teste). */
  preview: TemplateKey;
  onPreview: (key: TemplateKey) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saving, startSaving] = useTransition();
  const rootRef = useRef<HTMLDivElement>(null);
  const currentName = config.options.find((o) => o.key === config.current)?.name ?? "";
  const previewName = config.options.find((o) => o.key === preview)?.name ?? "";

  function close() {
    setOpen(false);
    setError(null);
    onPreview(config.current);
  }

  // Clique fora ou Esc fecha e volta a prévia para o modelo atual.
  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
    // close usa só setters e props estáveis durante o painel aberto.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (config.locked) {
    return (
      <span
        className="template-switch template-switch-locked"
        title="Para trocar o modelo depois da publicação, fale com a equipe MindCare."
      >
        <IconLock size={12} />
        Modelo: {currentName}
      </span>
    );
  }

  function save() {
    setError(null);
    startSaving(async () => {
      const result = await config.save(preview);
      if (result.error) {
        setError(result.error);
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div ref={rootRef} className="template-switch-wrap">
      <button
        type="button"
        className="template-switch"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => (open ? close() : setOpen(true))}
      >
        Modelo: <strong>{open ? previewName : currentName}</strong>
        <IconChevronDown size={14} />
      </button>

      {open ? (
        <div className="template-switch-panel" role="dialog" aria-label="Trocar o modelo do site">
          <p className="template-switch-hint">
            Toque num modelo para ver na prévia ao lado. Nada muda até você confirmar.
          </p>
          <div className="template-switch-options" role="radiogroup" aria-label="Modelos">
            {config.options.map((option) => {
              const selected = option.key === preview;
              return (
                <button
                  key={option.key}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className="template-switch-option"
                  data-selected={selected ? "true" : undefined}
                  onClick={() => onPreview(option.key)}
                >
                  <span className="model-option-radio" aria-hidden="true" />
                  <span className="template-switch-option-text">
                    <span className="template-switch-option-name">
                      {option.name}
                      {option.key === config.current ? (
                        <span className="template-switch-tag">Em uso</span>
                      ) : null}
                      {option.key === config.recommended ? (
                        <span className="model-option-badge">
                          <IconSparkles size={10} />
                          Recomendado
                        </span>
                      ) : null}
                    </span>
                    <span className="template-switch-option-desc">{option.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {config.recommended && config.reason ? (
            <p className="template-switch-reason">{config.reason}</p>
          ) : null}
          {preview !== config.current && config.hasCustomTheme ? (
            <p className="template-switch-warn">
              As cores e a fonte que você escolheu valem para {templateArticle(config.current)}{" "}
              {currentName}. {templateArticle(preview) === "a" ? "Na" : "No"} {previewName}, o
              site começa com o visual padrão do modelo. O logo continua.
            </p>
          ) : null}
          {error ? (
            <p role="alert" className="portal-error">
              {error}
            </p>
          ) : null}
          <div className="template-switch-actions">
            <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" onClick={close}>
              Cancelar
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-primary portal-btn-sm"
              disabled={saving || preview === config.current}
              onClick={save}
            >
              {saving ? "Salvando…" : `Usar ${templateArticle(preview)} ${previewName}`}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
