"use server";

import { revalidatePath } from "next/cache";

import { requireAdminRole } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

function revalidateRequest(siteId: string) {
  revalidatePath("/admin");
  revalidatePath(`/admin/sites/${siteId}`);
  revalidatePath(`/app/sites/${siteId}`, "layout");
  revalidatePath("/app");
  revalidatePath("/app/meu-site");
}

/** Equipe: começar a finalizar, ou devolver para o profissional aprovar. */
export async function setPublicationRequestStatus(
  siteId: string,
  requestId: string,
  status: "in_progress" | "awaiting_approval",
  teamNote: string,
): Promise<{ error?: string }> {
  await requireAdminRole("editor");
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_publication_request_status", {
    p_request_id: requestId,
    p_status: status,
    p_team_note: teamNote.trim().slice(0, 1000),
  });
  if (error) {
    return {
      error: /Conte ao profissional/.test(error.message)
        ? "Escreva em poucas linhas o que a equipe ajustou."
        : "Não foi possível atualizar o pedido.",
    };
  }
  revalidateRequest(siteId);
  return {};
}

export async function cancelPublicationRequestAsTeam(
  siteId: string,
  requestId: string,
): Promise<{ error?: string }> {
  await requireAdminRole("editor");
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_publication_request", { p_request_id: requestId });
  if (error) return { error: "Não foi possível cancelar o pedido." };
  revalidateRequest(siteId);
  return {};
}
