import "server-only";

import {
  mapCanonicalToSiteDraft,
  type MappedDraft,
} from "@/lib/ai-content/map-to-site-draft";
import { getRun } from "@/lib/ai-content/runs";
import type { FieldDecision } from "@/lib/ai-content/types";
import type { ModuleKey } from "@/modules/registry";
import { createClient } from "@/lib/supabase/server";

export type ApplySelection = {
  /** module_keys a aplicar no rascunho */
  modules: ModuleKey[];
  applySeo: boolean;
  /** Sugestões de perfil — só com confirmação explícita */
  applyProfessionalSuggestions: boolean;
};

export async function previewMappedDraft(
  siteId: string,
  runId: string,
): Promise<
  | { ok: true; mapped: MappedDraft }
  | { ok: false; error: string }
> {
  const run = await getRun(siteId, runId);
  if (!run?.canonical_package) {
    return { ok: false, error: "Geração não encontrada ou incompleta." };
  }
  if (run.status !== "completed" && run.status !== "completed_with_gaps") {
    return { ok: false, error: "A geração ainda não está pronta para revisão." };
  }

  return {
    ok: true,
    mapped: mapCanonicalToSiteDraft(run.canonical_package),
  };
}

export async function applyGenerationRun(params: {
  siteId: string;
  runId: string;
  selection: ApplySelection;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const run = await getRun(params.siteId, params.runId);
  if (!run?.canonical_package) {
    return { ok: false, error: "Geração não encontrada ou incompleta." };
  }
  if (run.status !== "completed" && run.status !== "completed_with_gaps") {
    return { ok: false, error: "A geração ainda não está pronta." };
  }

  const mapped = mapCanonicalToSiteDraft(run.canonical_package, {
    moduleKeys: params.selection.modules,
    includeSeo: params.selection.applySeo,
    includeProfessionalSuggestions: params.selection.applyProfessionalSuggestions,
  });

  const supabase = await createClient();

  const { data: page, error: pageError } = await supabase
    .from("site_pages")
    .select("id")
    .eq("site_id", params.siteId)
    .eq("path", "/")
    .maybeSingle();

  if (pageError || !page) {
    return { ok: false, error: "Página inicial do site não encontrada." };
  }

  const { data: sections, error: sectionsError } = await supabase
    .from("site_sections")
    .select("id, module_key, content, settings")
    .eq("page_id", page.id);

  if (sectionsError || !sections) {
    return { ok: false, error: "Não foi possível carregar as seções." };
  }

  const decisions: Record<string, FieldDecision> = {
    ...(run.field_decisions ?? {}),
  };
  const now = new Date().toISOString();

  for (const update of mapped.sections) {
    const section = sections.find((row) => row.module_key === update.module_key);
    if (!section) {
      continue;
    }

    const currentContent =
      section.content && typeof section.content === "object"
        ? (section.content as Record<string, unknown>)
        : {};

    // Preserva image_url e settings existentes.
    const nextContent = {
      ...update.content,
      ...(typeof currentContent.image_url === "string"
        ? { image_url: currentContent.image_url }
        : {}),
      ...(Array.isArray(currentContent.modes) && update.module_key === "location"
        ? { modes: currentContent.modes }
        : {}),
    };

    const { error } = await supabase
      .from("site_sections")
      .update({ content: nextContent })
      .eq("id", section.id);

    if (error) {
      return {
        ok: false,
        error: `Falha ao aplicar o módulo ${update.module_key}.`,
      };
    }

    for (const path of update.applied_paths) {
      decisions[path] = { status: "applied", decided_at: now };
    }
  }

  if (params.selection.applySeo && mapped.seo) {
    const { data: site } = await supabase
      .from("sites")
      .select("seo")
      .eq("id", params.siteId)
      .maybeSingle();

    const currentSeo =
      site?.seo && typeof site.seo === "object" && !Array.isArray(site.seo)
        ? (site.seo as Record<string, unknown>)
        : {};

    const nextSeo = {
      ...currentSeo,
      ...(mapped.seo.title ? { title: mapped.seo.title } : {}),
      ...(mapped.seo.description
        ? { description: mapped.seo.description }
        : {}),
    };

    const { error } = await supabase
      .from("sites")
      .update({ seo: nextSeo })
      .eq("id", params.siteId);

    if (error) {
      return { ok: false, error: "Falha ao aplicar o SEO sugerido." };
    }

    for (const path of mapped.seo.applied_paths) {
      decisions[path] = { status: "applied", decided_at: now };
    }
  }

  if (params.selection.applyProfessionalSuggestions && mapped.professional) {
    const { data: site } = await supabase
      .from("sites")
      .select("professional_id")
      .eq("id", params.siteId)
      .maybeSingle();

    if (site?.professional_id) {
      const patch: Record<string, unknown> = {};
      if (mapped.professional.bio) patch.bio = mapped.professional.bio;
      if (mapped.professional.specialty) {
        patch.specialty = mapped.professional.specialty;
      }
      if (mapped.professional.education) {
        patch.education = mapped.professional.education;
      }

      if (Object.keys(patch).length > 0) {
        const { error } = await supabase
          .from("professionals")
          .update(patch)
          .eq("id", site.professional_id);

        if (error) {
          return {
            ok: false,
            error:
              "Falha ao aplicar sugestões de perfil. Dados factuais (CRP etc.) não são alterados pela IA.",
          };
        }

        for (const path of mapped.professional.applied_paths) {
          decisions[path] = { status: "applied", decided_at: now };
        }
      }
    }
  }

  await supabase
    .from("content_generation_runs")
    .update({ field_decisions: decisions })
    .eq("id", params.runId);

  return { ok: true };
}
