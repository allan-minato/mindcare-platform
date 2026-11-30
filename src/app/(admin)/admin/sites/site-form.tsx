"use client";

import { useActionState, useMemo, useState, type ReactNode } from "react";

import { type SiteActionState } from "@/app/(admin)/admin/sites/actions";
import { CreateSiteWorkspace } from "@/components/site-editor/create-site-workspace";
import {
  suggestSiteName,
  suggestSlug,
  type EligibleProfessional,
  type SiteTemplateOption,
} from "@/lib/sites/schema";
import { isTemplateKey, type TemplateKey } from "@/lib/templates/registry";

type SiteFormProps = {
  action: (
    state: SiteActionState,
    formData: FormData,
  ) => Promise<SiteActionState>;
  professionals: EligibleProfessional[];
  templates: SiteTemplateOption[];
  initialProfessionalId?: string;
  header?: ReactNode;
};

const initialState: SiteActionState = {};

export function SiteForm({
  action,
  professionals,
  templates,
  initialProfessionalId,
  header,
}: SiteFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const defaultProfessionalId =
    initialProfessionalId &&
    professionals.some((item) => item.id === initialProfessionalId)
      ? initialProfessionalId
      : (professionals[0]?.id ?? "");

  const initialProfessional = professionals.find(
    (item) => item.id === defaultProfessionalId,
  );

  const [professionalId, setProfessionalId] = useState(defaultProfessionalId);
  const [templateKey, setTemplateKey] = useState<TemplateKey>(
    templates[0]?.key ?? "acolhedor",
  );
  const [name, setName] = useState(
    initialProfessional ? suggestSiteName(initialProfessional) : "",
  );
  const [slug, setSlug] = useState(
    initialProfessional
      ? suggestSlug(suggestSiteName(initialProfessional))
      : "",
  );
  const [slugTouched, setSlugTouched] = useState(false);

  const selectedProfessional = useMemo(
    () => professionals.find((item) => item.id === professionalId),
    [professionalId, professionals],
  );

  if (professionals.length === 0) {
    return (
      <div className="portal-page">
        <div className="portal-card portal-card-quiet">
          <div className="portal-empty">
            <p className="portal-section-title">Nenhum profissional elegível</p>
            <p>
              Cadastre um profissional ativo ou inativo antes de criar um site.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <div className="portal-page">
        <p className="portal-hint">Nenhum template ativo disponível.</p>
      </div>
    );
  }

  return (
    <CreateSiteWorkspace
      professionals={professionals}
      templates={templates}
      professionalId={professionalId}
      templateKey={templateKey}
      slug={slug}
      header={header}
    >
      <form action={formAction} className="portal-section">
        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}

        <div className="portal-label">
          <label htmlFor="professional_id">Profissional</label>
          <select
            id="professional_id"
            name="professional_id"
            required
            value={professionalId}
            onChange={(event) => {
              const nextId = event.target.value;
              setProfessionalId(nextId);
              const next = professionals.find((item) => item.id === nextId);
              if (!next) {
                return;
              }
              const suggestedName = suggestSiteName(next);
              setName(suggestedName);
              if (!slugTouched) {
                setSlug(suggestSlug(suggestedName));
              }
            }}
            className="portal-input"
          >
            {professionals.map((professional) => (
              <option key={professional.id} value={professional.id}>
                {professional.professional_name?.trim() ||
                  professional.full_name}
                {professional.professional_name
                  ? ` (${professional.full_name})`
                  : ""}
              </option>
            ))}
          </select>
          {state.fieldErrors?.professional_id?.[0] ? (
            <p className="portal-error">
              {state.fieldErrors.professional_id[0]}
            </p>
          ) : null}
        </div>

        <div className="portal-label">
          <label htmlFor="template_key">Template visual</label>
          <select
            id="template_key"
            name="template_key"
            required
            value={templateKey}
            onChange={(event) => {
              const next = event.target.value;
              if (isTemplateKey(next)) {
                setTemplateKey(next);
              }
            }}
            className="portal-input"
          >
            {templates.map((template) => (
              <option key={template.key} value={template.key}>
                {template.name}
              </option>
            ))}
          </select>
          {selectedProfessional ? (
            <p className="portal-hint">
              A prévia à direita atualiza automaticamente com o template e o
              profissional.
            </p>
          ) : null}
          {state.fieldErrors?.template_key?.[0] ? (
            <p className="portal-error">{state.fieldErrors.template_key[0]}</p>
          ) : null}
        </div>

        <div className="portal-label">
          <label htmlFor="name">Nome do site</label>
          <input
            id="name"
            name="name"
            required
            value={name}
            onChange={(event) => {
              const nextName = event.target.value;
              setName(nextName);
              if (!slugTouched) {
                setSlug(suggestSlug(nextName));
              }
            }}
            className="portal-input"
          />
          {state.fieldErrors?.name?.[0] ? (
            <p className="portal-error">{state.fieldErrors.name[0]}</p>
          ) : null}
        </div>

        <div className="portal-label">
          <label htmlFor="slug">Slug (endereço interno)</label>
          <input
            id="slug"
            name="slug"
            required
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value.toLowerCase());
            }}
            className="portal-input"
          />
          <p className="portal-hint">
            Letras minúsculas, números e hífens. Usado na URL da plataforma.
          </p>
          {state.fieldErrors?.slug?.[0] ? (
            <p className="portal-error">{state.fieldErrors.slug[0]}</p>
          ) : null}
        </div>

        <div className="pt-1">
          <button
            type="submit"
            disabled={pending}
            className="portal-btn portal-btn-primary"
          >
            {pending ? "Criando site…" : "Criar site"}
          </button>
        </div>
      </form>
    </CreateSiteWorkspace>
  );
}
