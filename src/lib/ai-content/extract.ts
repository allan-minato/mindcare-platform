import "server-only";

import { extractText, getDocumentProxy } from "unpdf";

import {
  MAX_DOC_CHARS_IN_PROMPT,
  MIN_EXTRACTED_CHARS,
} from "@/lib/ai-content/constants";

export type ExtractPdfResult =
  | {
      ok: true;
      text: string;
      charCount: number;
      truncated: boolean;
      promptText: string;
    }
  | { ok: false; error: string };

function normalizeExtractedText(raw: string) {
  return raw
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function toResult(raw: string): ExtractPdfResult {
  const text = normalizeExtractedText(raw);
  const charCount = text.length;

  if (charCount < MIN_EXTRACTED_CHARS) {
    return {
      ok: false,
      error:
        "Não foi possível ler texto suficiente deste PDF. Envie um arquivo com texto selecionável (sem ser só imagem digitalizada).",
    };
  }

  const truncated = charCount > MAX_DOC_CHARS_IN_PROMPT;
  const promptText = truncated
    ? `${text.slice(0, MAX_DOC_CHARS_IN_PROMPT)}\n\n[…texto truncado para o orçamento de contexto…]`
    : text;

  return {
    ok: true,
    text,
    charCount,
    truncated,
    promptText,
  };
}

async function extractWithUnpdf(bytes: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(bytes);
  const result = await extractText(pdf, { mergePages: true });
  const text = result.text as string | string[];
  if (typeof text === "string") {
    return text;
  }
  if (Array.isArray(text)) {
    return text.join("\n");
  }
  return "";
}

async function extractWithPdfParse(bytes: Uint8Array): Promise<string> {
  const { PDFParse } = await import("pdf-parse");
  const parser = new PDFParse({ data: Buffer.from(bytes) });
  try {
    const result = await parser.getText();
    return result.text ?? "";
  } finally {
    await parser.destroy();
  }
}

export async function extractPdfText(
  bytes: Uint8Array,
): Promise<ExtractPdfResult> {
  if (bytes.byteLength < 5) {
    return { ok: false, error: "Arquivo PDF vazio ou inválido." };
  }

  const header = String.fromCharCode(
    bytes[0] ?? 0,
    bytes[1] ?? 0,
    bytes[2] ?? 0,
    bytes[3] ?? 0,
    bytes[4] ?? 0,
  );
  if (!header.startsWith("%PDF")) {
    return {
      ok: false,
      error: "O arquivo enviado não parece ser um PDF válido.",
    };
  }

  const errors: string[] = [];

  try {
    const text = await extractWithUnpdf(bytes);
    const result = toResult(text);
    if (result.ok) {
      return result;
    }
    errors.push(result.error);
  } catch (error) {
    const detail =
      error instanceof Error && error.message
        ? error.message
        : "erro desconhecido";
    console.error("[ai-content] unpdf extraction failed:", error);
    errors.push(`unpdf: ${detail}`);
  }

  try {
    const text = await extractWithPdfParse(bytes);
    const result = toResult(text);
    if (result.ok) {
      return result;
    }
    errors.push(result.error);
  } catch (error) {
    const detail =
      error instanceof Error && error.message
        ? error.message
        : "erro desconhecido";
    console.error("[ai-content] pdf-parse extraction failed:", error);
    errors.push(`pdf-parse: ${detail}`);
  }

  return {
    ok: false,
    error: `Falha ao extrair o texto do PDF. ${errors[errors.length - 1] ?? "Tente reexportar o arquivo com texto selecionável."}`,
  };
}
