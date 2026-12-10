import "server-only";

import { randomUUID } from "crypto";

import {
  MAX_GENERATION_RUNS_PER_SITE_PER_DAY,
  SITE_AI_DOCUMENTS_BUCKET,
  aiDocumentTypes,
  type AiDocumentType,
} from "@/lib/ai-content/constants";
import { extractDocumentText } from "@/lib/ai-content/extract";
import {
  documentsReadyForGenerate,
  listActiveAiDocuments,
  promptTextFromDocument,
} from "@/lib/ai-content/documents";
import { generateCanonicalPackage, type PromptDocument } from "@/lib/ai-content/openai";
import {
  generationScopeSchema,
  type GenerationScope,
} from "@/lib/ai-content/canonical-schema";
import type {
  SiteAiDocument,
  AiGenerationAction,
  ContentGenerationRun,
  FieldDecision,
} from "@/lib/ai-content/types";
import { createClient } from "@/lib/supabase/server";

function asRun(row: Record<string, unknown>): ContentGenerationRun {
  return {
    ...(row as unknown as ContentGenerationRun),
    scope: generationScopeSchema.parse(row.scope ?? { level: "site" }),
    canonical_package: (row.canonical_package as ContentGenerationRun["canonical_package"]) ?? null,
    field_decisions:
      (row.field_decisions as Record<string, FieldDecision>) ?? {},
    error: (row.error as ContentGenerationRun["error"]) ?? null,
    document_ids: Array.isArray(row.document_ids)
      ? (row.document_ids as string[])
      : [],
    missing_fields: Array.isArray(row.missing_fields)
      ? (row.missing_fields as string[])
      : [],
    input_snapshot:
      row.input_snapshot && typeof row.input_snapshot === "object"
        ? (row.input_snapshot as Record<string, unknown>)
        : {},
  };
}

export async function listRecentRuns(
  siteId: string,
  limit = 10,
): Promise<ContentGenerationRun[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("content_generation_runs")
    .select("*")
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .limit(limit);

  return (data ?? []).map((row) => asRun(row));
}

export async function getRun(
  siteId: string,
  runId: string,
): Promise<ContentGenerationRun | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("content_generation_runs")
    .select("*")
    .eq("site_id", siteId)
    .eq("id", runId)
    .maybeSingle();

  return data ? asRun(data) : null;
}

/** Gerações (completas e refinamentos) feitas hoje para o site. */
export async function countRunsToday(siteId: string): Promise<number> {
  const supabase = await createClient();
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  const { count } = await supabase
    .from("content_generation_runs")
    .select("id", { count: "exact", head: true })
    .eq("site_id", siteId)
    .gte("created_at", since.toISOString());
  return count ?? 0;
}

async function assertRateLimit(siteId: string) {
  const count = await countRunsToday(siteId);
  if (count >= MAX_GENERATION_RUNS_PER_SITE_PER_DAY) {
    return {
      ok: false as const,
      error: `Limite diário de ${MAX_GENERATION_RUNS_PER_SITE_PER_DAY} gerações atingido para este site.`,
    };
  }
  return { ok: true as const };
}

/**
 * Dados oficiais do profissional do site (fonte da verdade para nome,
 * registro, cidade e modalidades). Só fatos; nenhum contato pessoal.
 */
async function loadProfileFacts(
  siteId: string,
): Promise<Record<string, unknown> | undefined> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("sites")
    .select(
      "professionals(full_name, professional_name, council, registration_number, specialty, office_address, attendance_modes)",
    )
    .eq("id", siteId)
    .maybeSingle();
  const raw = data?.professionals as unknown;
  const professional = (Array.isArray(raw) ? raw[0] : raw) as
    | Record<string, unknown>
    | null
    | undefined;
  if (!professional) {
    return undefined;
  }
  const office =
    professional.office_address && typeof professional.office_address === "object"
      ? (professional.office_address as Record<string, unknown>)
      : {};
  const facts: Record<string, unknown> = {
    name: professional.professional_name || professional.full_name || null,
    council: professional.council ?? null,
    registration_number: professional.registration_number ?? null,
    specialty: professional.specialty ?? null,
    city: office.city ?? null,
    state: office.state ?? null,
    attendance_modes: professional.attendance_modes ?? [],
  };
  return Object.fromEntries(
    Object.entries(facts).filter(
      ([, value]) =>
        value !== null &&
        value !== "" &&
        !(Array.isArray(value) && value.length === 0),
    ),
  );
}

export type StartGenerationParams = {
  siteId: string;
  userId: string;
  action: AiGenerationAction;
  scope?: GenerationScope;
  userInstruction?: string;
  currentContent?: unknown;
};

/** Baixa o arquivo original do documento (null se não der). */
async function downloadDocument(doc: SiteAiDocument): Promise<Uint8Array | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from(SITE_AI_DOCUMENTS_BUCKET)
    .download(doc.storage_path);
  if (error || !data) return null;
  return new Uint8Array(await data.arrayBuffer());
}

async function richPromptDocuments(
  docs: Partial<Record<AiDocumentType, SiteAiDocument>>,
  fallback: PromptDocument[],
): Promise<PromptDocument[]> {
  const supabase = await createClient();
  const results = await Promise.all(
    fallback.map(async (item): Promise<PromptDocument> => {
      const doc = docs[item.type];
      if (!doc) return item;
      try {
        const bytes = await downloadDocument(doc);
        if (!bytes) return item;
        const pdfBytes = bytes.slice();
        const extracted = await extractDocumentText(bytes, doc.original_filename ?? "");
        const text = extracted.ok ? extracted.promptText : item.text;
        // Guarda a leitura nova: os ajustes de seção também passam a usá-la.
        if (extracted.ok && extracted.text !== doc.extracted_text) {
          await supabase
            .from("site_ai_documents")
            .update({
              extracted_text: extracted.text,
              extracted_char_count: extracted.charCount,
              extraction_truncated: extracted.truncated,
            })
            .eq("id", doc.id);
        }
        return {
          type: item.type,
          text,
          pdfBase64:
            extracted.format === "pdf" ? Buffer.from(pdfBytes).toString("base64") : undefined,
        };
      } catch (error) {
        console.error("[ai-content] re-read document failed:", error);
        return item;
      }
    }),
  );
  return results;
}

export async function startGenerationRun(
  params: StartGenerationParams,
): Promise<
  | { ok: true; run: ContentGenerationRun }
  | { ok: false; error: string }
> {
  const scope = params.scope ?? { level: "site" as const };
  const rate = await assertRateLimit(params.siteId);
  if (!rate.ok) {
    return rate;
  }

  const docs = await listActiveAiDocuments(params.siteId);
  const needsDocuments =
    params.action === "generate" ||
    (params.action === "regenerate" && scope.level === "site");

  if (needsDocuments && !documentsReadyForGenerate(docs)) {
    return {
      ok: false,
      error:
        "Envie e valide os três PDFs (marca, paciente ideal e identidade) antes de gerar o site completo.",
    };
  }

  const documentIds = aiDocumentTypes
    .map((type) => docs[type]?.id)
    .filter((id): id is string => Boolean(id));

  const textDocs: PromptDocument[] = aiDocumentTypes.flatMap((type) => {
    const doc = docs[type];
    if (!doc?.extracted_text) return [];
    return [{ type, text: promptTextFromDocument(doc) }];
  });
  // Site completo (uma vez por site): relê os arquivos com a leitura
  // estruturada e manda o PDF original junto. Ajustes de seção/campo, que
  // acontecem a cada clique, usam só o texto já guardado (custo baixo).
  const promptDocs = needsDocuments ? await richPromptDocuments(docs, textDocs) : textDocs;

  if (
    params.action === "improve" &&
    promptDocs.length === 0 &&
    params.currentContent === undefined
  ) {
    return {
      ok: false,
      error: "Informe o conteúdo atual ou envie os documentos para melhorar com IA.",
    };
  }

  const supabase = await createClient();
  const idempotencyKey = `${params.action}-${Date.now()}-${randomUUID().slice(0, 8)}`;

  const { data: created, error: createError } = await supabase
    .from("content_generation_runs")
    .insert({
      site_id: params.siteId,
      action: params.action,
      status: "processing",
      scope,
      idempotency_key: idempotencyKey,
      document_ids: documentIds,
      input_snapshot: {
        user_instruction: params.userInstruction ?? null,
        current_content: params.currentContent ?? null,
        draft_hash: null,
      },
      created_by: params.userId,
      started_at: new Date().toISOString(),
    })
    .select("*")
    .single();

  if (createError || !created) {
    if (createError?.code === "23505") {
      return {
        ok: false,
        error: "Já existe uma geração em andamento para este site.",
      };
    }
    return { ok: false, error: "Não foi possível iniciar a geração." };
  }

  const generated = await generateCanonicalPackage({
    action: params.action,
    scope,
    documents: promptDocs,
    currentContent: params.currentContent,
    userInstruction: params.userInstruction,
    profile: await loadProfileFacts(params.siteId),
  });

  if (!generated.ok) {
    const { data: failed } = await supabase
      .from("content_generation_runs")
      .update({
        status: "failed",
        error: { message: generated.error },
        finished_at: new Date().toISOString(),
      })
      .eq("id", created.id)
      .select("*")
      .single();

    void failed;
    return {
      ok: false,
      error: generated.error,
    };
  }

  const missing = generated.package.missing_fields ?? [];
  const status =
    missing.length > 0 ? "completed_with_gaps" : "completed";

  const { data: completed, error: updateError } = await supabase
    .from("content_generation_runs")
    .update({
      status,
      canonical_package: generated.package,
      missing_fields: missing,
      model: generated.model,
      finished_at: new Date().toISOString(),
      error: null,
    })
    .eq("id", created.id)
    .select("*")
    .single();

  if (updateError || !completed) {
    return {
      ok: false,
      error: "A geração concluiu, mas falhou ao salvar o resultado.",
    };
  }

  return { ok: true, run: asRun(completed) };
}

/**
 * Se alguma proposta da IA já foi aplicada ao rascunho deste site. Enquanto
 * não, "Textos e seções" começa pelos documentos da mentoria.
 */
export async function hasAppliedGeneration(siteId: string): Promise<boolean> {
  const runs = await listRecentRuns(siteId, 30);
  return runs.some((run) =>
    Object.values(run.field_decisions ?? {}).some(
      (decision) => decision.status === "applied",
    ),
  );
}
