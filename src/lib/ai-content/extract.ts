import "server-only";

import { extractText, getDocumentProxy } from "unpdf";

import {
  type AiDocumentFormat,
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

function toResult(raw: string, kind = "PDF"): ExtractPdfResult {
  const text = normalizeExtractedText(raw);
  const charCount = text.length;

  if (charCount < MIN_EXTRACTED_CHARS) {
    return {
      ok: false,
      error:
        kind === "PDF"
          ? "Não foi possível ler texto suficiente deste PDF. Envie um arquivo com texto selecionável (sem ser só imagem digitalizada)."
          : `Não foi possível ler texto suficiente deste arquivo ${kind}. Confira se o texto está no documento (e não só em imagens).`,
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

/** Assinatura real do arquivo, sem confiar no nome nem no tipo enviado. */
export function sniffDocumentFormat(bytes: Uint8Array): AiDocumentFormat | "zip" | null {
  const b = (index: number) => bytes[index] ?? 0;
  // %PDF
  if (b(0) === 0x25 && b(1) === 0x50 && b(2) === 0x44 && b(3) === 0x46) return "pdf";
  // OLE2 (Word 97–2003): D0 CF 11 E0 A1 B1 1A E1
  if (b(0) === 0xd0 && b(1) === 0xcf && b(2) === 0x11 && b(3) === 0xe0) return "doc";
  // ZIP (DOCX é um zip): PK\x03\x04
  if (b(0) === 0x50 && b(1) === 0x4b && b(2) === 0x03 && b(3) === 0x04) return "zip";
  return null;
}

async function extractDocx(bytes: Uint8Array): Promise<ExtractPdfResult> {
  try {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
    return toResult(result.value ?? "", "Word");
  } catch (error) {
    console.error("[ai-content] docx extraction failed:", error);
    return {
      ok: false,
      error: "Não foi possível ler este arquivo Word. Tente salvar de novo como .docx ou exportar em PDF.",
    };
  }
}

async function extractDoc(bytes: Uint8Array): Promise<ExtractPdfResult> {
  try {
    const { default: WordExtractor } = await import("word-extractor");
    const extractor = new WordExtractor();
    const document = await extractor.extract(Buffer.from(bytes));
    const parts = [document.getBody(), document.getFootnotes(), document.getEndnotes()];
    return toResult(parts.filter(Boolean).join("\n\n"), "Word");
  } catch (error) {
    console.error("[ai-content] doc extraction failed:", error);
    return {
      ok: false,
      error: "Não foi possível ler este arquivo .doc. Tente salvar como .docx ou exportar em PDF.",
    };
  }
}

export type ExtractDocumentResult = ExtractPdfResult & { format: AiDocumentFormat | null };

/**
 * Lê o texto de um documento da mentoria (PDF, DOCX ou DOC). O formato vem
 * da assinatura do arquivo; o nome só desempata o zip (DOCX).
 */
export async function extractDocumentText(
  bytes: Uint8Array,
  fileName: string,
): Promise<ExtractDocumentResult> {
  const sniffed = sniffDocumentFormat(bytes);
  const format: AiDocumentFormat | null =
    sniffed === "zip" ? (fileName.toLowerCase().endsWith(".docx") ? "docx" : null) : sniffed;

  if (!format) {
    return {
      ok: false,
      format: null,
      error: "O arquivo não parece ser um PDF ou Word válido.",
    };
  }
  if (format === "pdf") return { ...(await extractPdfText(bytes)), format };
  if (format === "docx") return { ...(await extractDocx(bytes)), format };
  return { ...(await extractDoc(bytes)), format };
}
