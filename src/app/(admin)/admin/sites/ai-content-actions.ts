"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireSiteEditor } from "@/lib/auth/site-access";
import {
  applyGenerationRun,
  deleteAiDocument,
  hasAppliedGeneration,
  isAiDocumentType,
  mapCanonicalToSiteDraft,
  startGenerationRun,
  uploadAiDocument,
  type ApplySelection,
} from "@/lib/ai-content";
import {
  aiReviewHref,
  isAppLikePortal,
  type ContentPortal,
} from "@/lib/onboarding/portal";
import type { ModuleKey } from "@/modules/registry";
import { isModuleKey } from "@/modules/registry";
import {
  getLatestPublicationRequest,
  isOpenRequest,
} from "@/lib/sites/publication-request";
import { prepareVisualStep } from "@/lib/onboarding/visual-start";
import { getMyProfessional } from "@/lib/professionals/queries";
import { createClient } from "@/lib/supabase/server";

export type AiContentActionState = {
  error?: string;
  success?: string;
  runId?: string;
};

function revalidateAiPaths(siteId: string, portal: ContentPortal) {
  if (portal === "onboarding") {
    revalidatePath("/app/onboarding", "layout");
    revalidatePath(`/app/sites/${siteId}`);
  } else {
    const base = portal === "admin" ? "/admin/sites" : "/app/sites";
    revalidatePath(`${base}/${siteId}`);
    revalidatePath(`${base}/${siteId}/ai`);
  }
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
  portal: ContentPortal,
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
  portal: ContentPortal,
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
  portal: ContentPortal,
  _state: AiContentActionState,
  _formData: FormData,
): Promise<AiContentActionState> {
  await requireSiteEditor(siteId);
  const userId = await currentUserId();
  if (!userId) {
    return { error: "Sessão expirada. Entre novamente." };
  }

  // Com o pedido de publicação aberto, a equipe está finalizando: o
  // profissional não troca os textos por baixo (a equipe pode gerar).
  if (portal !== "admin" && isOpenRequest(await getLatestPublicationRequest(siteId))) {
    return {
      error: "Seu site está com a equipe MindCare. Para não mudar os textos enquanto ela finaliza, a geração com IA volta depois da publicação.",
    };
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

  // Primeira geração no onboarding: as seções ainda estão vazias, então não
  // há o que comparar. Entra direto no rascunho (mesma seleção padrão da tela
  // de revisão) e a pessoa revisa em "Seus textos", com a prévia ao lado.
  if (portal === "onboarding" && (await canAutoApplyFirstGeneration(siteId))) {
    const pkg = result.run.canonical_package;
    const mapped = pkg ? mapCanonicalToSiteDraft(pkg) : null;
    if (mapped && mapped.sections.length > 0) {
      const applied = await applyGenerationRun({
        siteId,
        runId: result.run.id,
        selection: {
          modules: mapped.sections.map((section) => section.module_key),
          applySeo: Boolean(mapped.seo),
          applyProfessionalSuggestions: false,
        },
      });
      if (applied.ok) {
        await prepareVisualStep(siteId);
        revalidateAiPaths(siteId, portal);
        redirect("/app/onboarding/visual");
      }
      // Falhou ao aplicar: segue para a revisão, como antes.
    }
  }

  revalidateAiPaths(siteId, portal);
  redirect(aiReviewHref(portal, siteId, result.run.id));
}

/**
 * Só aplica sozinho quando nada foi escrito pela pessoa: nenhuma proposta
 * aplicada antes, site nunca publicado, e ela não escolheu escrever sem a IA
 * nem passou por "Seus textos".
 */
async function canAutoApplyFirstGeneration(siteId: string) {
  const professional = await getMyProfessional();
  const progress = professional?.onboarding_progress ?? {};
  if (progress.manual || progress.texts) return false;
  const supabase = await createClient();
  const [{ data: siteRow }, appliedBefore] = await Promise.all([
    supabase.from("sites").select("live_publication_id").eq("id", siteId).maybeSingle(),
    hasAppliedGeneration(siteId),
  ]);
  return !appliedBefore && !siteRow?.live_publication_id;
}

export async function applySiteGeneration(
  siteId: string,
  portal: ContentPortal,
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
  if (isAppLikePortal(portal)) {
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
  const appliedCount =
    selection.modules.length +
    (selection.applySeo ? 1 : 0) +
    (selection.applyProfessionalSuggestions ? 1 : 0);

  if (portal === "onboarding") {
    // Depois da proposta aplicada, o próximo passo é sempre o visual (que já
    // chega com a direção recomendada aplicada na primeira vez).
    await prepareVisualStep(siteId);
    redirect("/app/onboarding/visual");
  }

  const base = portal === "admin" ? "/admin/sites" : "/app/sites";
  if (goToModel) {
    redirect(`${base}/${siteId}/modelo?aplicado=${appliedCount}`);
  }
  redirect(`${base}/${siteId}?vista=conteudo&aplicado=${appliedCount}`);
}
