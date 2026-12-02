"use client";

import { useActionState, type ReactNode } from "react";

import type { ChooseTemplateState } from "@/app/(app)/app/sites/[id]/visual/template-actions";

type TemplateChoice = {
  key: string;
  name: string;
  description: string;
  thumb: ReactNode;
};

const initialState: ChooseTemplateState = {};

/**
 * Escolha do modelo antes da primeira publicação. Os textos continuam os
 * mesmos; muda o desenho do site (layout, fontes e tons de base).
 */
export function TemplatePicker({
  current,
  options,
  action,
}: {
  current: string;
  options: TemplateChoice[];
  action: (state: ChooseTemplateState, formData: FormData) => Promise<ChooseTemplateState>;
}) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <section className="portal-section template-picker-section" aria-labelledby="template-picker-title">
      <div className="portal-section-head">
        <h2 id="template-picker-title" className="portal-section-title">
          Modelo do site
        </h2>
        <p className="portal-section-desc">
          Os textos ficam iguais; muda o desenho. Dá para trocar à vontade até a
          primeira publicação.
        </p>
      </div>
      <form action={formAction} className="template-picker">
        {options.map((option) => {
          const selected = option.key === current;
          return (
            <button
              key={option.key}
              type="submit"
              name="template_key"
              value={option.key}
              aria-pressed={selected}
              disabled={pending || selected}
              className="template-option"
            >
              {option.thumb}
              <span className="template-option-name">
                {option.name}
                {selected ? <span className="template-option-badge">Em uso</span> : null}
              </span>
              <span className="template-option-desc">{option.description}</span>
            </button>
          );
        })}
      </form>
      {state.error ? (
        <p role="alert" className="portal-error">
          {state.error}
        </p>
      ) : null}
    </section>
  );
}
