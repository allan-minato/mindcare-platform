"use server";

import { revalidatePath } from "next/cache";

import { requireSiteEditor } from "@/lib/auth/site-access";
import { getPreviewDocument } from "@/lib/sites/preview";
import {
  blockingItems,
  buildPublishChecklist,
  type PublicationMode,
} from "@/lib/sites/publication-request";
import { getTextOverlap } from "@/lib/sites/variety";
import { createClient } from "@/lib/supabase/server";

export type PublishRequestState = { error?: string; sent?: boolean };

function revalidateSite(siteId: string) {
  revalidatePath(`/app/sites/${siteId}`, "layout");
  revalidatePath("/app");
  revalidatePath("/app/meu-site");
  revalidatePath("/admin");
  revalidatePath(`/admin/sites/${siteId}`);
}

/**
 * Envia o pedido de publicação. O checklist é recalculado aqui, a partir do
 * rascunho real, e vai junto como retrato do momento do envio.
 */
export async function sendPublicationRequest(
  siteId: string,
  _state: PublishRequestState,
  formData: FormData,
): Promise<PublishRequestState> {
  await requireSiteEditor(siteId);
  const mode: PublicationMode = formData.get("mode") === "team_finish" ? "team_finish" : "as_is";
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000);

  const [document, overlap] = await Promise.all([getPreviewDocument(siteId), getTextOverlap(siteId)]);
  if (!document) return { error: "Site não encontrado." };
  const checklist = buildPublishChecklist(document, {
    siteId,
    overlapSections: Object.keys(overlap).length,
  });
  const blocking = blockingItems(checklist, mode);
  if (blocking.length > 0) {
    return { error: `Antes de enviar, falta: ${blocking.map((item) => item.label.toLowerCase()).join(", ")}.` };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("request_site_publication", {
    p_site_id: siteId,
    p_mode: mode,
    p_note: note,
    p_checklist: checklist,
  });
  if (error) {
    return {
      error: /andamento/i.test(error.message)
        ? "Já existe um pedido de publicação em andamento para este site."
        : "Não foi possível enviar agora. Tente de novo em instantes.",
    };
  }
  revalidateSite(siteId);
  return { sent: true };
}

export async function cancelMyPublicationRequest(siteId: string, requestId: string): Promise<{ error?: string }> {
  await requireSiteEditor(siteId);
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_publication_request", { p_request_id: requestId });
  if (error) {
    return { error: "A equipe já começou a finalizar. Fale com a equipe MindCare para cancelar." };
  }
  revalidateSite(siteId);
  return {};
}

export async function approveMyPublicationRequest(siteId: string, requestId: string): Promise<{ error?: string }> {
  await requireSiteEditor(siteId);
  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_publication_request", { p_request_id: requestId });
  if (error) return { error: "Não foi possível aprovar agora. Tente de novo." };
  revalidateSite(siteId);
  return {};
}

/**
 * Ajusta modo e recado do pedido enquanto a equipe não começou. O checklist
 * é conferido de novo: "publicar como está" exige os itens essenciais.
 */
export async function updateMyPublicationRequest(
  siteId: string,
  requestId: string,
  _state: PublishRequestState,
  formData: FormData,
): Promise<PublishRequestState> {
  await requireSiteEditor(siteId);
  const mode: PublicationMode = formData.get("mode") === "team_finish" ? "team_finish" : "as_is";
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000);

  if (mode === "as_is") {
    const [document, overlap] = await Promise.all([getPreviewDocument(siteId), getTextOverlap(siteId)]);
    if (!document) return { error: "Site não encontrado." };
    const checklist = buildPublishChecklist(document, {
      siteId,
      overlapSections: Object.keys(overlap).length,
    });
    const blocking = blockingItems(checklist, mode);
    if (blocking.length > 0) {
      return {
        error: `Para publicar como está, falta: ${blocking.map((item) => item.label.toLowerCase()).join(", ")}.`,
      };
    }
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_publication_request", {
    p_request_id: requestId,
    p_mode: mode,
    p_note: note,
  });
  if (error) {
    return {
      error: /começou/i.test(error.message)
        ? "A equipe já começou a finalizar. Fale com a equipe MindCare para mudar o pedido."
        : "Não foi possível salvar agora. Tente de novo em instantes.",
    };
  }
  revalidateSite(siteId);
  return { sent: true };
}
