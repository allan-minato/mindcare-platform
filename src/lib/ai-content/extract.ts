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

/** Marcador de página do PDF (não conta como texto lido). */
const PAGE_MARKER = /^--- Página \d+ ---$/gm;

function toResult(raw: string, kind = "PDF"): ExtractPdfResult {
  const text = normalizeExtractedText(raw);
  const charCount = text.length;
  const contentChars = text.replace(PAGE_MARKER, "").replace(/\s+/g, " ").trim().length;

  if (contentChars < MIN_EXTRACTED_CHARS) {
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

type PdfTextItem = { str?: string; transform?: number[]; height?: number; hasEOL?: boolean };
type PdfLine = { text: string; size: number; y: number };

const BULLET = /^[•●▪◦‣∙·■□➢➤►–-]\s*/;

/** Agrupa os pedaços de texto de uma página em linhas (mesma altura na página). */
function pdfPageLines(items: PdfTextItem[]): PdfLine[] {
  const lines: PdfLine[] = [];
  let current: PdfLine | null = null;
  for (const item of items) {
    const str = item.str ?? "";
    const y = item.transform?.[5] ?? 0;
    const size = Math.abs(item.height || item.transform?.[3] || 0);
    if (current && Math.abs(current.y - y) > Math.max(2, current.size * 0.5)) {
      lines.push(current);
      current = null;
    }
    if (!current) current = { text: "", size: 0, y };
    current.text += str;
    if (str.trim()) current.size = Math.max(current.size, size);
    if (item.hasEOL) {
      lines.push(current);
      current = null;
    }
  }
  if (current) lines.push(current);
  return lines
    .map((line) => ({ ...line, text: line.text.replace(/\s+/g, " ").trim() }))
    .filter((line) => line.text);
}

/**
 * Lê o PDF página a página, mantendo a estrutura em markdown: marcador de
 * página, títulos (fonte bem maior que o corpo), listas e parágrafos.
 */
async function extractPdfStructured(bytes: Uint8Array): Promise<string> {
  const pdf = await getDocumentProxy(bytes);
  const pages: PdfLine[][] = [];
  for (let number = 1; number <= pdf.numPages; number += 1) {
    const page = await pdf.getPage(number);
    const content = await page.getTextContent();
    pages.push(pdfPageLines(content.items as PdfTextItem[]));
  }

  // Tamanho do corpo do texto: a mediana ponderada pela quantidade de letras.
  const sizes = pages
    .flat()
    .filter((line) => line.size > 0)
    .flatMap((line) => Array<number>(Math.min(line.text.length, 400)).fill(line.size))
    .sort((a, b) => a - b);
  const body = sizes.length ? sizes[Math.floor(sizes.length / 2)] : 0;

  const out: string[] = [];
  pages.forEach((lines, index) => {
    out.push(`--- Página ${index + 1} ---`);
    let previous: PdfLine | null = null;
    for (const line of lines) {
      const ratio = body > 0 ? line.size / body : 1;
      const short = line.text.length <= 120;
      // Espaço grande entre linhas: novo parágrafo.
      if (previous && Math.abs(previous.y - line.y) > Math.max(previous.size, line.size) * 1.8) {
        out.push("");
      }
      if (short && ratio >= 1.7) out.push("", `# ${line.text}`, "");
      else if (short && ratio >= 1.25) out.push("", `## ${line.text}`, "");
      else if (BULLET.test(line.text)) out.push(`- ${line.text.replace(BULLET, "")}`);
      else out.push(line.text);
      previous = line;
    }
    out.push("");
  });
  return out.join("\n");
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

  // Cada leitor recebe a própria cópia (o pdfjs pode "desligar" o buffer).
  try {
    const text = await extractPdfStructured(bytes.slice());
    const result = toResult(text);
    if (result.ok) {
      return result;
    }
    errors.push(result.error);
  } catch (error) {
    console.error("[ai-content] structured pdf extraction failed:", error);
    errors.push(`estruturado: ${error instanceof Error ? error.message : "erro desconhecido"}`);
  }

  try {
    const text = await extractWithUnpdf(bytes.slice());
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
    const text = await extractWithPdfParse(bytes.slice());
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

function decodeEntities(text: string) {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCharCode(Number(code)))
    .replace(/&amp;/g, "&");
}

function stripTags(html: string) {
  return decodeEntities(html.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, ""))
    .replace(/\s+/g, " ")
    .trim();
}

/** HTML simples do mammoth (títulos, parágrafos, listas, tabelas) em markdown. */
export function wordHtmlToMarkdown(html: string): string {
  let md = html.replace(/<img[^>]*>/gi, "");
  md = md.replace(/<table[^>]*>([\s\S]*?)<\/table>/gi, (_, table: string) => {
    const rows = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((row) =>
      [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((cell) =>
        stripTags(cell[1]).replace(/\|/g, "/"),
      ),
    );
    if (rows.length === 0) return "";
    const width = Math.max(...rows.map((row) => row.length));
    const line = (cells: string[]) =>
      `| ${Array.from({ length: width }, (_, i) => cells[i] ?? "").join(" | ")} |`;
    return `\n\n${[line(rows[0]), line(Array(width).fill("---")), ...rows.slice(1).map(line)].join("\n")}\n\n`;
  });
  md = md.replace(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi, (_, level: string, inner: string) =>
    `\n\n${"#".repeat(Number(level))} ${stripTags(inner)}\n\n`,
  );
  // Muitos documentos não usam os estilos de título do Word: o título é um
  // parágrafo inteiro em negrito. O nível vem do jeito de escrever.
  let firstHeading = true;
  md = md.replace(
    /<p[^>]*>\s*<(strong|b)>((?:(?!<\/?p[\s>])[\s\S])*?)<\/\1>\s*<\/p>/gi,
    (whole: string, _tag: string, inner: string) => {
      const text = stripTags(inner);
      if (!text || text.length > 120 || /[:.;,]$/.test(text)) return whole;
      const upper = text === text.toLocaleUpperCase("pt-BR") && /[A-ZÀ-Ú]/.test(text);
      let level = 4;
      if (firstHeading) level = 1;
      else if (upper && /^(BLOCO|PARTE|SEÇÃO|CAPÍTULO|MÓDULO)\b/.test(text)) level = 2;
      else if (/^\d+\.\d+(\.\d+)?\s/.test(text)) level = 3;
      else if (upper) level = 3;
      firstHeading = false;
      return `\n\n${"#".repeat(level)} ${text}\n\n`;
    },
  );
  md = md.replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, (_, inner: string) => `\n- ${stripTags(inner)}`);
  md = md.replace(/<(strong|b)>([\s\S]*?)<\/\1>/gi, (_, _tag: string, inner: string) => {
    const text = stripTags(inner);
    return text ? `**${text}**` : "";
  });
  md = md.replace(/<\/p>|<\/[uo]l>/gi, "\n\n").replace(/<br\s*\/?>/gi, "\n");
  md = decodeEntities(md.replace(/<[^>]+>/g, ""));
  return md
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .join("\n");
}

async function extractDocx(bytes: Uint8Array): Promise<ExtractPdfResult> {
  try {
    const mammoth = await import("mammoth");
    const buffer = Buffer.from(bytes);
    try {
      const html = await mammoth.convertToHtml({ buffer });
      const structured = toResult(wordHtmlToMarkdown(html.value ?? ""), "Word");
      if (structured.ok) return structured;
    } catch (error) {
      console.error("[ai-content] docx structured extraction failed:", error);
    }
    const result = await mammoth.extractRawText({ buffer });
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
