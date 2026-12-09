"use client";

import { useActionState } from "react";

import { type BlogActionState } from "@/app/(admin)/admin/sites/blog-actions";
import { useActionToast } from "@/components/portal/toast";

type BlogSettingsFormProps = {
  action: (
    state: BlogActionState,
    formData: FormData,
  ) => Promise<BlogActionState>;
  initialTitle: string;
  initialIntro: string;
};

const initialState: BlogActionState = {};

export function BlogSettingsForm({
  action,
  initialTitle,
  initialIntro,
}: BlogSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  useActionToast(pending, state, "Página do blog salva");

  return (
    <form action={formAction} className="grid gap-4">
      {state.error ? (
        <p role="alert" className="portal-error">
          {state.error}
        </p>
      ) : null}
      <div className="portal-label">
        <label htmlFor="blog-title">Título da página Blog</label>
        <input
          id="blog-title"
          name="title"
          required
          defaultValue={initialTitle}
          placeholder="Ex.: Reflexões sobre saúde mental"
          className="portal-input"
        />
        <p className="portal-hint">
          Dê um nome com a sua cara. Sem um nome próprio, o site mostra só “Blog”.
        </p>
        {state.fieldErrors?.title?.[0] ? (
          <p className="portal-error">{state.fieldErrors.title[0]}</p>
        ) : null}
      </div>
      <div className="portal-label">
        <label htmlFor="blog-intro">Introdução</label>
        <textarea
          id="blog-intro"
          name="intro"
          rows={3}
          defaultValue={initialIntro}
          placeholder="Ex.: Textos curtos sobre ansiedade, sono e rotina, para quem quer entender antes de procurar ajuda."
          className="portal-input"
        />
      </div>
      <div>
        <button
          type="submit"
          disabled={pending}
          className="portal-btn portal-btn-primary"
        >
          {pending ? "Salvando…" : "Salvar página do blog"}
        </button>
      </div>
    </form>
  );
}
