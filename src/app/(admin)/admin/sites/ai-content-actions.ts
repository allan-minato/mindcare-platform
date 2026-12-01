"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireSiteEditor } from "@/lib/auth/site-access";
import {
  applyGenerationRun,
  deleteAiDocument,
  hasAppliedGeneration,
  isAiDocumentType,
  startGenerationRun,
  uploadAiDocument,
  type ApplySelection,
} from "@/lib/ai-content";
import type { ModuleKey } from "@/modules/registry";
import { isModuleKey } from "@/modules/registry";
import { createClient } from "@/lib/supabase/server";

export type AiContentActionState = {
  error?: string;
  success?: string;
  runId?: string;
};

function revalidateAiPaths(siteId: string, portal: "admin" | "app") {
  const base = portal === "admin" ? "/admin/sites" : "/app/sites";
  revalidatePath(`${base}/${siteId}`);
  revalidatePath(`${base}/${siteId}/ai`);
  revalidatePath(`/preview/${siteId}`);
}

async function currentUserId() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user?.id ?? null;
}

export async function uploadSiteAiDocument(
  siteId: string,
  portal: "admin" | "app",
  _state: AiContentActionState,
  formData: FormData,
): Promise<AiContentActionState> {
  await requireSiteEditor(siteId);
  const userId = await currentUserId();
  if (!userId) {
    return { error: "Sessão expirada. Entre novamente." };
  }

  const documentType = String(formData.get("document_type") ?? "");
  if (!isAiDocumentType(documentType)) {
    return { error: "Tipo de documento inválido." };
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return { error: "Selecione um arquivo PDF." };
  }

  const result = await uploadAiDocument({
    siteId,
    documentType,
    file,
    userId,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAiPaths(siteId, portal);
  return { success: "Documento enviado e texto extraído com sucesso." };
}

export async function deleteSiteAiDocument(
  siteId: string,
  portal: "admin" | "app",
  documentType: string,
): Promise<AiContentActionState> {
  await requireSiteEditor(siteId);
  if (!isAiDocumentType(documentType)) {
    return { error: "Tipo de documento inválido." };
  }

  const result = await deleteAiDocument({ siteId, documentType });
  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAiPaths(siteId, portal);
  return { success: "Documento removido." };
}

export async function generateSiteContent(
  siteId: string,
  portal: "admin" | "app",
  _state: AiContentActionState,
  _formData: FormData,
): Promise<AiContentActionState> {
  await requireSiteEditor(siteId);
  const userId = await currentUserId();
  if (!userId) {
    return { error: "Sessão expirada. Entre novamente." };
  }

  const result = await startGenerationRun({
    siteId,
    userId,
    action: "generate",
    scope: { level: "site" },
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAiPaths(siteId, portal);
  redirect(
    portal === "admin"
      ? `/admin/sites/${siteId}/ai/${result.run.id}`
      : `/app/sites/${siteId}/ai/${result.run.id}`,
  );
}

export async function improveSiteModule(
  siteId: string,
  portal: "admin" | "app",
  _state: AiContentActionState,
  formData: FormData,
): Promise<AiContentActionState> {
  await requireSiteEditor(siteId);
  const userId = await currentUserId();
  if (!userId) {
    return { error: "Sessão expirada. Entre novamente." };
  }

  const moduleKey = String(formData.get("module_key") ?? "");
  if (!isModuleKey(moduleKey)) {
    return { error: "Módulo inválido." };
  }

  const instruction = String(formData.get("instruction") ?? "").trim();
  if (!instruction) {
    return { error: "Descreva como deseja melhorar este conteúdo." };
  }

  const supabase = await createClient();
  const { data: page } = await supabase
    .from("site_pages")
    .select("id")
    .eq("site_id", siteId)
    .eq("path", "/")
    .maybeSingle();

  let currentContent: unknown = null;
  if (page) {
    const { data: section } = await supabase
      .from("site_sections")
      .select("content")
      .eq("page_id", page.id)
      .eq("module_key", moduleKey)
      .maybeSingle();
    currentContent = section?.content ?? null;
  }

  const result = await startGenerationRun({
    siteId,
    userId,
    action: "improve",
    scope: { level: "module", module_key: moduleKey },
    userInstruction: instruction,
    currentContent,
  });

  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAiPaths(siteId, portal);
  redirect(
    portal === "admin"
      ? `/admin/sites/${siteId}/ai/${result.run.id}`
      : `/app/sites/${siteId}/ai/${result.run.id}`,
  );
}

export async function applySiteGeneration(
  siteId: string,
  portal: "admin" | "app",
  runId: string,
  _state: AiContentActionState,
  formData: FormData,
): Promise<AiContentActionState> {
  await requireSiteEditor(siteId);

  const modules = formData
    .getAll("modules")
    .map(String)
    .filter((value): value is ModuleKey => isModuleKey(value));

  const selection: ApplySelection = {
    modules,
    applySeo: formData.get("apply_seo") === "on",
    applyProfessionalSuggestions:
      formData.get("apply_professional") === "on",
  };

  if (
    selection.modules.length === 0 &&
    !selection.applySeo &&
    !selection.applyProfessionalSuggestions
  ) {
    return { error: "Selecione ao menos um conteúdo para aplicar." };
  }

  // Primeira aplicação no portal, com o site nunca publicado: a próxima etapa
  // é escolher o modelo (já com o texto), antes de ajustar os textos.
  let goToModel = false;
  if (portal === "app") {
    const supabase = await createClient();
    const [{ data: siteRow }, appliedBefore] = await Promise.all([
      supabase
        .from("sites")
        .select("live_publication_id")
        .eq("id", siteId)
        .maybeSingle(),
      hasAppliedGeneration(siteId),
    ]);
    goToModel = !appliedBefore && !siteRow?.live_publication_id;
  }

  const result = await applyGenerationRun({ siteId, runId, selection });
  if (!result.ok) {
    return { error: result.error };
  }

  revalidateAiPaths(siteId, portal);
  // Depois de aplicar, a pessoa vai direto para o editor, que confirma o que
  // entrou. Ficar na revisão dava a impressão de que nada tinha acontecido.
  const appliedCount =
    selection.modules.length +
    (selection.applySeo ? 1 : 0) +
    (selection.applyProfessionalSuggestions ? 1 : 0);
  const base = portal === "admin" ? "/admin/sites" : "/app/sites";
  if (goToModel) {
    redirect(`${base}/${siteId}/modelo?aplicado=${appliedCount}`);
  }
  redirect(`${base}/${siteId}?vista=conteudo&aplicado=${appliedCount}`);
}
