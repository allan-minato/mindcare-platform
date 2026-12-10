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
/** Formatos aceitos: PDF e Word (DOCX atual e DOC antigo, 97–2003). */
export const AI_DOCUMENT_FORMATS = {
  pdf: { mime: "application/pdf", extension: "pdf" },
  docx: {
    mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    extension: "docx",
  },
  doc: { mime: "application/msword", extension: "doc" },
} as const;
export type AiDocumentFormat = keyof typeof AI_DOCUMENT_FORMATS;
/** Valor do atributo `accept` do campo de arquivo. */
export const AI_DOCUMENT_ACCEPT = [
  ".pdf",
  ".docx",
  ".doc",
  ...Object.values(AI_DOCUMENT_FORMATS).map((format) => format.mime),
].join(",");
/** Formato pela extensão do nome do arquivo (o navegador nem sempre manda o tipo). */
export function aiDocumentFormatFromName(name: string): AiDocumentFormat | null {
  const lower = name.toLowerCase();
  if (lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".docx")) return "docx";
  if (lower.endsWith(".doc")) return "doc";
  return null;
}
export const MIN_EXTRACTED_CHARS = 200;
/** Orçamento aproximado de caracteres por documento no prompt (~tokens/4). */
export const MAX_DOC_CHARS_IN_PROMPT = 60_000;
export const OPENAI_CONTENT_MODEL = "gpt-4.1";
export const MAX_GENERATION_RUNS_PER_SITE_PER_DAY = 8;

export function isAiDocumentType(value: string): value is AiDocumentType {
  return aiDocumentTypes.some((type) => type === value);
}
