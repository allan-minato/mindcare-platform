import "server-only";

import { createHash, randomUUID } from "crypto";

import {
  MAX_DOC_CHARS_IN_PROMPT,
  AI_DOCUMENT_FORMATS,
  AI_DOCUMENT_TYPE_LABELS,
  aiDocumentFormatFromName,
  type AiDocumentType,
  MAX_AI_DOCUMENT_BYTES,
  SITE_AI_DOCUMENTS_BUCKET,
  aiDocumentTypes,
} from "@/lib/ai-content/constants";
import { extractDocumentText } from "@/lib/ai-content/extract";
import type {
  ActiveDocumentsByType,
  SiteAiDocument,
} from "@/lib/ai-content/types";
import { createClient } from "@/lib/supabase/server";

export type DocumentMutationResult =
  | { ok: true; document: SiteAiDocument }
  | { ok: false; error: string };

function asDocument(row: Record<string, unknown>): SiteAiDocument {
  return row as unknown as SiteAiDocument;
}

export async function listActiveAiDocuments(
  siteId: string,
): Promise<ActiveDocumentsByType> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("site_ai_documents")
    .select("*")
    .eq("site_id", siteId)
    .neq("status", "superseded")
    .order("created_at", { ascending: false });

  if (error || !data) {
    return {};
  }

  const byType: ActiveDocumentsByType = {};
  for (const row of data) {
    const doc = asDocument(row);
    if (!byType[doc.document_type]) {
      byType[doc.document_type] = doc;
    }
  }
  return byType;
}

export function documentsReadyForGenerate(
  docs: ActiveDocumentsByType,
): boolean {
  return aiDocumentTypes.every((type) => {
    const doc = docs[type];
    return doc?.status === "extracted" && Boolean(doc.extracted_text);
  });
}

export function missingDocumentLabels(docs: ActiveDocumentsByType): string[] {
  return aiDocumentTypes
    .filter((type) => {
      const doc = docs[type];
      return !doc || doc.status !== "extracted";
    })
    .map((type) => AI_DOCUMENT_TYPE_LABELS[type]);
}

export async function uploadAiDocument(params: {
  siteId: string;
  documentType: AiDocumentType;
  file: File;
  userId: string;
}): Promise<DocumentMutationResult> {
  const { siteId, documentType, file, userId } = params;

  if (!file || file.size === 0) {
    return { ok: false, error: "Selecione um arquivo PDF ou Word." };
  }
  if (file.size > MAX_AI_DOCUMENT_BYTES) {
    return { ok: false, error: "O arquivo deve ter no máximo 10 MB." };
  }
  if (!aiDocumentFormatFromName(file.name)) {
    return { ok: false, error: "Envie um arquivo PDF ou Word (.docx ou .doc)." };
  }

  // Cópia dedicada: unpdf/pdfjs podem "detach" o ArrayBuffer durante a extração.
  const bytes = new Uint8Array(await file.arrayBuffer());
  const bytesForUpload = bytes.slice();
  const checksum = createHash("sha256").update(bytes).digest("hex");
  const extracted = await extractDocumentText(bytes, file.name);
  if (!extracted.format) {
    return { ok: false, error: extracted.ok ? "Formato não reconhecido." : extracted.error };
  }
  const format = AI_DOCUMENT_FORMATS[extracted.format];

  const storagePath = `sites/${siteId}/${documentType}/${randomUUID()}.${format.extension}`;
  const supabase = await createClient();

  const { error: uploadError } = await supabase.storage
    .from(SITE_AI_DOCUMENTS_BUCKET)
    .upload(storagePath, bytesForUpload, {
      contentType: format.mime,
      upsert: false,
    });

  if (uploadError) {
    return { ok: false, error: "Não foi possível enviar o documento." };
  }

  const { data: previous } = await supabase
    .from("site_ai_documents")
    .select("id, storage_path")
    .eq("site_id", siteId)
    .eq("document_type", documentType)
    .neq("status", "superseded");

  if (previous && previous.length > 0) {
    await supabase
      .from("site_ai_documents")
      .update({ status: "superseded" })
      .in(
        "id",
        previous.map((row) => row.id),
      );

    for (const row of previous) {
      await supabase.storage
        .from(SITE_AI_DOCUMENTS_BUCKET)
        .remove([row.storage_path]);
    }
  }

  const insertPayload = {
    site_id: siteId,
    document_type: documentType,
    status: extracted.ok ? ("extracted" as const) : ("extraction_failed" as const),
    storage_path: storagePath,
    original_filename: file.name.slice(0, 260) || null,
    mime_type: format.mime,
    byte_size: file.size,
    checksum_sha256: checksum,
    extracted_text: extracted.ok ? extracted.text : null,
    extracted_char_count: extracted.ok ? extracted.charCount : null,
    extraction_truncated: extracted.ok ? extracted.truncated : false,
    extraction_error: extracted.ok ? null : extracted.error,
    uploaded_by: userId,
  };

  const { data: inserted, error: insertError } = await supabase
    .from("site_ai_documents")
    .insert(insertPayload)
    .select("*")
    .single();

  if (insertError || !inserted) {
    await supabase.storage.from(SITE_AI_DOCUMENTS_BUCKET).remove([storagePath]);
    return { ok: false, error: "Não foi possível registrar o documento." };
  }

  if (!extracted.ok) {
    return {
      ok: false,
      error: extracted.error,
    };
  }

  return { ok: true, document: asDocument(inserted) };
}

export async function deleteAiDocument(params: {
  siteId: string;
  documentType: AiDocumentType;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("site_ai_documents")
    .select("id, storage_path")
    .eq("site_id", params.siteId)
    .eq("document_type", params.documentType)
    .neq("status", "superseded");

  if (error) {
    return { ok: false, error: "Não foi possível excluir o documento." };
  }

  if (!rows || rows.length === 0) {
    return { ok: true };
  }

  await supabase
    .from("site_ai_documents")
    .update({ status: "superseded" })
    .in(
      "id",
      rows.map((row) => row.id),
    );

  await supabase.storage
    .from(SITE_AI_DOCUMENTS_BUCKET)
    .remove(rows.map((row) => row.storage_path));

  return { ok: true };
}

export function promptTextFromDocument(doc: SiteAiDocument): string {
  const text = doc.extracted_text ?? "";
  if (text.length <= MAX_DOC_CHARS_IN_PROMPT) {
    return text;
  }
  return `${text.slice(0, MAX_DOC_CHARS_IN_PROMPT)}\n\n[…texto truncado…]`;
}
