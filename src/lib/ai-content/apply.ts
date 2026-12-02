import "server-only";

import {
  mapCanonicalToSiteDraft,
  type MappedDraft,
} from "@/lib/ai-content/map-to-site-draft";
import {
  conceptWarnings,
  identityWarnings,
  sectionReviewNotes,
  sensitiveCopyWarnings,
  type ProfileIdentity,
} from "@/lib/ai-content/identity-check";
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

/** O que já está no rascunho, para comparar com a sugestão na revisão. */
export type ReviewContext = {
  currentSections: Record<string, Record<string, unknown>>;
  currentSeo: { title: string | null; description: string | null };
  currentBio: string | null;
  identityWarnings: string[];
  conceptWarnings: string[];
  sensitiveWarnings: string[];
  /** Avisos agrupados pela seção onde aparecem (chave do módulo ou "seo"). */
  sectionNotes: Record<string, string[]>;
};

async function loadReviewContext(
  siteId: string,
  pkg: NonNullable<Awaited<ReturnType<typeof getRun>>>["canonical_package"],
): Promise<ReviewContext> {
  const supabase = await createClient();
  const [{ data: site }, { data: page }] = await Promise.all([
    supabase
      .from("sites")
      .select(
        "seo, professionals(full_name, professional_name, council, registration_number, bio)",
      )
      .eq("id", siteId)
      .maybeSingle(),
    supabase
      .from("site_pages")
      .select("id")
      .eq("site_id", siteId)
      .eq("path", "/")
      .maybeSingle(),
  ]);

  const currentSections: Record<string, Record<string, unknown>> = {};
  if (page) {
    const { data: rows } = await supabase
      .from("site_sections")
      .select("module_key, content")
      .eq("page_id", page.id);
    for (const row of rows ?? []) {
      if (row.content && typeof row.content === "object" && !currentSections[row.module_key]) {
        currentSections[row.module_key] = row.content as Record<string, unknown>;
      }
    }
  }

  const seo =
    site?.seo && typeof site.seo === "object" && !Array.isArray(site.seo)
      ? (site.seo as Record<string, unknown>)
      : {};
  const professionalRaw = site?.professionals as unknown;
  const professional = (
    Array.isArray(professionalRaw) ? professionalRaw[0] : professionalRaw
  ) as (ProfileIdentity & { bio?: string | null }) | null | undefined;

  return {
    currentSections,
    currentSeo: {
      title: typeof seo.title === "string" ? seo.title : null,
      description: typeof seo.description === "string" ? seo.description : null,
    },
    currentBio: professional?.bio ?? null,
    identityWarnings:
      pkg && professional ? identityWarnings(pkg, professional) : [],
    conceptWarnings: pkg ? conceptWarnings(pkg) : [],
    sensitiveWarnings: pkg ? sensitiveCopyWarnings(pkg) : [],
    sectionNotes: pkg ? sectionReviewNotes(pkg) : {},
  };
}

export async function previewMappedDraft(
  siteId: string,
  runId: string,
): Promise<
  | { ok: true; mapped: MappedDraft; review: ReviewContext }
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
    review: await loadReviewContext(siteId, run.canonical_package),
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

    // A sugestão entra por cima do conteúdo atual, mas campos que a IA
    // deixou vazios não apagam o que já existe. Preserva image_url e modes.
    const filled = Object.fromEntries(
      Object.entries(update.content).filter(([, value]) =>
        typeof value === "string"
          ? value.trim().length > 0
          : Array.isArray(value)
            ? value.length > 0
            : value != null,
      ),
    );
    const nextContent = {
      ...currentContent,
      ...filled,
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
      return { ok: false, error: "Falha ao aplicar o título e a descrição para o Google." };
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
