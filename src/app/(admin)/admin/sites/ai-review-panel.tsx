"use client";

import { useActionState } from "react";
import Link from "next/link";

import {
  applySiteGeneration,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import type { MappedDraft } from "@/lib/ai-content/map-to-site-draft";
import { moduleLabel, type ModuleKey } from "@/modules/registry";

const initialState: AiContentActionState = {};

type AiReviewPanelProps = {
  siteId: string;
  portal: "admin" | "app";
  runId: string;
  status: string;
  missingFields: string[];
  mapped: MappedDraft;
  editorHref: string;
};

function previewText(content: Record<string, unknown>) {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(content)) {
    if (key === "image_url" || key === "modes") continue;
    if (typeof value === "string" && value.trim()) {
      parts.push(value.trim());
    } else if (Array.isArray(value) && value.length > 0) {
      parts.push(
        value
          .map((item) => {
            if (typeof item === "string") return item;
            if (item && typeof item === "object") {
              const obj = item as Record<string, unknown>;
              return [obj.title, obj.body ?? obj.detail, obj.question]
                .filter((v) => typeof v === "string" && v.trim())
                .join(" — ");
            }
            return "";
          })
          .filter(Boolean)
          .join(" · "),
      );
    }
  }
  const text = parts.join("\n\n");
  return text.length > 420 ? `${text.slice(0, 420)}…` : text;
}

export function AiReviewPanel({
  siteId,
  portal,
  runId,
  status,
  missingFields,
  mapped,
  editorHref,
}: AiReviewPanelProps) {
  const action = applySiteGeneration.bind(null, siteId, portal, runId);
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="flex flex-col gap-6">
      {state.error ? (
        <p className="portal-form-error" role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <div className="portal-card portal-card-quiet flex flex-col gap-2">
          <p className="text-sm text-[var(--portal-success,#176b3a)]" role="status">
            {state.success}
          </p>
          <Link href={editorHref} className="portal-button w-fit">
            Abrir editor
          </Link>
        </div>
      ) : null}

      <p className="text-sm text-[var(--portal-muted)]">
        Status da geração: <strong>{status}</strong>. Selecione o que deseja
        aplicar ao rascunho. Nada entra no ar sem publicação manual.
      </p>

      {missingFields.length > 0 ? (
        <div className="portal-card portal-card-quiet">
          <p className="text-sm font-medium">Campos ausentes nos documentos</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-[var(--portal-muted)]">
            {missingFields.slice(0, 12).map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <form action={formAction} className="flex flex-col gap-4">
        {mapped.sections.map((section) => (
          <label
            key={section.module_key}
            className="portal-card flex cursor-pointer gap-3"
          >
            <input
              type="checkbox"
              name="modules"
              value={section.module_key}
              defaultChecked
              className="mt-1"
            />
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="font-medium">
                {moduleLabel(section.module_key as ModuleKey)}
              </span>
              <span className="whitespace-pre-wrap text-sm text-[var(--portal-muted)]">
                {previewText(section.content)}
              </span>
            </span>
          </label>
        ))}

        {mapped.seo ? (
          <label className="portal-card flex cursor-pointer gap-3">
            <input type="checkbox" name="apply_seo" defaultChecked className="mt-1" />
            <span className="flex flex-col gap-1">
              <span className="font-medium">SEO (título e descrição)</span>
              <span className="text-sm text-[var(--portal-muted)]">
                {mapped.seo.title ?? "—"}
                {"\n"}
                {mapped.seo.description ?? ""}
              </span>
            </span>
          </label>
        ) : null}

        {mapped.professional ? (
          <label className="portal-card flex cursor-pointer gap-3">
            <input type="checkbox" name="apply_professional" className="mt-1" />
            <span className="flex flex-col gap-1">
              <span className="font-medium">
                Sugestões de perfil (bio / especialidade / formação)
              </span>
              <span className="text-sm text-[var(--portal-muted)]">
                Desmarcado por padrão. A IA nunca altera CRP, WhatsApp ou registro
                automaticamente.
              </span>
              {mapped.professional.bio ? (
                <span className="whitespace-pre-wrap text-sm">
                  {mapped.professional.bio.slice(0, 360)}
                  {mapped.professional.bio.length > 360 ? "…" : ""}
                </span>
              ) : null}
            </span>
          </label>
        ) : null}

        <div className="flex flex-wrap gap-3">
          <button type="submit" className="portal-button" disabled={pending}>
            {pending ? "Aplicando…" : "Aplicar selecionados ao rascunho"}
          </button>
          <Link href={editorHref} className="portal-button-ghost">
            Voltar ao editor
          </Link>
        </div>
      </form>
    </div>
  );
}
