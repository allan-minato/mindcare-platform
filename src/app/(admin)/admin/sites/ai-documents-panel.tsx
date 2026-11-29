"use client";

import { useActionState } from "react";

import {
  deleteSiteAiDocument,
  generateSiteContent,
  uploadSiteAiDocument,
  type AiContentActionState,
} from "@/app/(admin)/admin/sites/ai-content-actions";
import { AiProgressPanel } from "@/app/(admin)/admin/sites/ai-progress-panel";
import {
  AI_DOCUMENT_TYPE_LABELS,
  aiDocumentTypes,
  type AiDocumentType,
} from "@/lib/ai-content/constants";
import type { ActiveDocumentsByType } from "@/lib/ai-content/types";

const initialState: AiContentActionState = {};

type AiDocumentsPanelProps = {
  siteId: string;
  portal: "admin" | "app";
  documents: ActiveDocumentsByType;
  readyToGenerate: boolean;
  missingLabels: string[];
};

function statusLabel(status: string | undefined) {
  switch (status) {
    case "extracted":
      return "Pronto";
    case "extraction_failed":
      return "Falha na extração";
    case "uploaded":
      return "Enviado";
    default:
      return "Pendente";
  }
}

export function AiDocumentsPanel({
  siteId,
  portal,
  documents,
  readyToGenerate,
  missingLabels,
}: AiDocumentsPanelProps) {
  const uploadAction = uploadSiteAiDocument.bind(null, siteId, portal);
  const generateAction = generateSiteContent.bind(null, siteId, portal);
  const [uploadState, uploadFormAction, uploadPending] = useActionState(
    uploadAction,
    initialState,
  );
  const [generateState, generateFormAction, generatePending] = useActionState(
    generateAction,
    initialState,
  );

  return (
    <div className="flex flex-col gap-6">
      {(uploadState.error || generateState.error) && (
        <p className="portal-form-error" role="alert">
          {uploadState.error ?? generateState.error}
        </p>
      )}
      {(uploadState.success || generateState.success) && (
        <p className="text-sm text-[var(--portal-success,#176b3a)]" role="status">
          {uploadState.success ?? generateState.success}
        </p>
      )}

      <div className="grid gap-4">
        {aiDocumentTypes.map((type) => (
          <DocumentSlot
            key={type}
            siteId={siteId}
            portal={portal}
            type={type}
            document={documents[type]}
            uploadFormAction={uploadFormAction}
            uploadPending={uploadPending || generatePending}
          />
        ))}
      </div>

      <div className="portal-card portal-card-quiet flex flex-col gap-3">
        <p className="text-sm text-[var(--portal-muted)]">
          {readyToGenerate
            ? "Os três documentos estão prontos. A IA interpretará os materiais em conjunto e gerará sugestões para revisão — nada é publicado automaticamente."
            : `Ainda faltam: ${missingLabels.join(", ") || "documentos válidos"}. Você pode continuar editando o site manualmente enquanto isso.`}
        </p>
        <AiProgressPanel active={generatePending} mode="generate" />
        <form action={generateFormAction}>
          <button
            type="submit"
            className="portal-button"
            disabled={!readyToGenerate || generatePending}
          >
            {generatePending ? "Gerando…" : "Gerar conteúdos com IA"}
          </button>
        </form>
        {!generatePending ? (
          <p className="text-xs text-[var(--portal-muted)]">
            A geração costuma levar cerca de 30 a 60 segundos. Ao gerar, trechos
            dos documentos são enviados à OpenAI sob a política de privacidade da
            plataforma. Dados factuais (CRP, WhatsApp etc.) nunca são inventados
            nem alterados automaticamente.
          </p>
        ) : null}
      </div>
    </div>
  );
}

function DocumentSlot({
  siteId,
  portal,
  type,
  document,
  uploadFormAction,
  uploadPending,
}: {
  siteId: string;
  portal: "admin" | "app";
  type: AiDocumentType;
  document: ActiveDocumentsByType[AiDocumentType];
  uploadFormAction: (payload: FormData) => void;
  uploadPending: boolean;
}) {
  return (
    <div className="portal-card flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-medium">{AI_DOCUMENT_TYPE_LABELS[type]}</h3>
          <p className="text-sm text-[var(--portal-muted)]">
            Status: {statusLabel(document?.status)}
            {document?.original_filename
              ? ` · ${document.original_filename}`
              : ""}
            {document?.extracted_char_count
              ? ` · ${document.extracted_char_count.toLocaleString("pt-BR")} caracteres`
              : ""}
          </p>
          {document?.extraction_error ? (
            <p className="portal-form-error mt-1 text-sm">
              {document.extraction_error}
            </p>
          ) : null}
        </div>
        {document ? (
          <form
            action={async () => {
              await deleteSiteAiDocument(siteId, portal, type);
            }}
          >
            <button type="submit" className="portal-button-ghost text-sm">
              Remover
            </button>
          </form>
        ) : null}
      </div>

      <form action={uploadFormAction} className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="document_type" value={type} />
        <label className="flex min-w-[220px] flex-1 flex-col gap-1 text-sm">
          <span>PDF (até 10 MB)</span>
          <input
            type="file"
            name="file"
            accept="application/pdf,.pdf"
            required
            className="portal-input"
          />
        </label>
        <button type="submit" className="portal-button" disabled={uploadPending}>
          {document ? "Substituir" : "Enviar"}
        </button>
      </form>
    </div>
  );
}
