"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { PublishRequestState } from "@/app/(app)/app/sites/[id]/publicar/actions";
import { requireSiteEditor } from "@/lib/auth/site-access";
import { requireProfessionalProfile } from "@/lib/auth/professional";
import { getPreviewDocument } from "@/lib/sites/preview";
import {
  blockingItems,
  buildPublishChecklist,
  type PublicationMode,
} from "@/lib/sites/publication-request";
import { getTextOverlap } from "@/lib/sites/variety";
import { createClient } from "@/lib/supabase/server";

/** Envia o pedido de publicação e conclui o onboarding. */
export async function sendPublicationRequestOnboarding(
  siteId: string,
  _state: PublishRequestState,
  formData: FormData,
): Promise<PublishRequestState> {
  await requireSiteEditor(siteId);
  const profile = await requireProfessionalProfile();
  const mode: PublicationMode =
    formData.get("mode") === "team_finish" ? "team_finish" : "as_is";
  const note = String(formData.get("note") ?? "").trim().slice(0, 1000);

  const [document, overlap] = await Promise.all([
    getPreviewDocument(siteId),
    getTextOverlap(siteId),
  ]);
  if (!document) return { error: "Site não encontrado." };
  const checklist = buildPublishChecklist(document, {
    siteId,
    overlapSections: Object.keys(overlap).length,
  });
  const blocking = blockingItems(checklist, mode);
  if (blocking.length > 0) {
    return {
      error: `Antes de enviar, falta: ${blocking
        .map((item) => item.label.toLowerCase())
        .join(", ")}.`,
    };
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

  const { error: completeError } = await supabase
    .from("professionals")
    .update({
      onboarding_completed_at: new Date().toISOString(),
      onboarding_progress: {
        model: true,
        texts: true,
        visual: true,
        seo: true,
        publish: true,
      },
    })
    .eq("id", profile.professionalId);

  if (completeError) {
    return {
      error:
        "Pedido enviado, mas não foi possível liberar o portal. Recarregue a página.",
    };
  }

  revalidatePath(`/app/sites/${siteId}`, "layout");
  revalidatePath("/app", "layout");
  redirect("/app");
}
