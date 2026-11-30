export const SITE_AI_DOCUMENTS_BUCKET = "site-ai-documents";

/** Ordem da mentoria: 1 Dossiê, 2 Ficha do Paciente Ideal, 3 Mapa de Identidade. */
export const aiDocumentTypes = [
  "brand_dossier",
  "ideal_patient",
  "professional_identity",
] as const;

export type AiDocumentType = (typeof aiDocumentTypes)[number];

export const AI_DOCUMENT_TYPE_LABELS: Record<AiDocumentType, string> = {
  brand_dossier: "Dossiê de Marca e Posicionamento",
  professional_identity: "Mapa de Identidade Profissional",
  ideal_patient: "Ficha do Paciente Ideal",
};

export const MAX_AI_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const ALLOWED_AI_DOCUMENT_MIME = "application/pdf" as const;
export const MIN_EXTRACTED_CHARS = 200;
/** Orçamento aproximado de caracteres por documento no prompt (~tokens/4). */
export const MAX_DOC_CHARS_IN_PROMPT = 28_000;
export const OPENAI_CONTENT_MODEL = "gpt-4.1";
export const MAX_GENERATION_RUNS_PER_SITE_PER_DAY = 8;

export function isAiDocumentType(value: string): value is AiDocumentType {
  return aiDocumentTypes.some((type) => type === value);
}
