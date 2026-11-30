import "server-only";

import type { CanonicalContentPackage } from "@/lib/ai-content/canonical-schema";
import type { ModuleKey } from "@/modules/registry";
import { normalizeSectionPayload } from "@/modules/registry";

export type SectionDraftUpdate = {
  module_key: ModuleKey;
  content: Record<string, unknown>;
  /** Paths canônicos aplicados nesta atualização */
  applied_paths: string[];
};

export type SeoDraftSuggestion = {
  title?: string;
  description?: string;
  applied_paths: string[];
};

export type ProfessionalSuggestion = {
  bio?: string;
  specialty?: string;
  education?: string[];
  applied_paths: string[];
};

export type MappedDraft = {
  sections: SectionDraftUpdate[];
  seo: SeoDraftSuggestion | null;
  professional: ProfessionalSuggestion | null;
};

const SPECIALTY_MAX = 60;

function nonEmpty(value: string | null | undefined): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Converte o pacote canônico em atualizações tipadas para o rascunho.
 * Não grava no banco — só prepara payloads validados pelos schemas dos módulos.
 */
export function mapCanonicalToSiteDraft(
  pkg: CanonicalContentPackage,
  options?: {
    /** Se informado, só mapeia estes module_keys */
    moduleKeys?: ModuleKey[];
    includeProfessionalSuggestions?: boolean;
    includeSeo?: boolean;
  },
): MappedDraft {
  const includeProfessional = options?.includeProfessionalSuggestions ?? true;
  const includeSeo = options?.includeSeo ?? true;
  const filter = options?.moduleKeys
    ? new Set(options.moduleKeys)
    : null;

  const sections: SectionDraftUpdate[] = [];
  const copy = pkg.site_copy;
  const titles = copy.section_titles;
  const titleFor = (key: keyof NonNullable<typeof titles>, fallback: string) =>
    titles?.[key]?.trim() || fallback;

  const push = (
    module_key: ModuleKey,
    content: Record<string, unknown>,
    applied_paths: string[],
  ) => {
    if (filter && !filter.has(module_key)) {
      return;
    }
    const normalized = normalizeSectionPayload(module_key, content, {});
    if (!normalized.success) {
      return;
    }
    // Só o título não é conteúdo: sem texto ou itens, a seção não entra.
    const hasContent = Object.entries(normalized.data.content).some(([key, value]) => {
      if (key === "title") return false;
      if (typeof value === "string") return value.trim().length > 0;
      if (Array.isArray(value)) return value.length > 0;
      return value != null;
    });
    if (!hasContent) {
      return;
    }
    sections.push({
      module_key,
      content: normalized.data.content,
      applied_paths,
    });
  };

  push(
    "hero",
    {
      headline: copy.hero.headline ?? "",
      support: copy.hero.support ?? "",
      badges: copy.hero.badges,
      image_url: "",
    },
    ["site_copy.hero"],
  );

  push(
    "about",
    {
      title: copy.about.title ?? "",
      body: copy.about.body ?? "",
      credential: copy.about.credential ?? "",
      image_url: "",
    },
    ["site_copy.about"],
  );

  push(
    "approach",
    {
      title: titleFor("approach", "Abordagem"),
      pillars: copy.approach_pillars,
    },
    ["site_copy.approach_pillars"],
  );

  push(
    "services",
    {
      title: titleFor("services", "Serviços"),
      items: copy.services,
    },
    ["site_copy.services"],
  );

  push(
    "specialties",
    {
      title: titleFor("specialties", "Áreas de atuação"),
      items: copy.specialties_items.length
        ? copy.specialties_items
        : pkg.professional_facts.specialties,
    },
    ["site_copy.specialties_items", "professional_facts.specialties"],
  );

  push(
    "how_it_works",
    {
      title: titleFor("how_it_works", "Como funciona"),
      steps: copy.how_it_works_steps,
    },
    ["site_copy.how_it_works_steps"],
  );

  push(
    "audience",
    {
      title: copy.audience_section.title ?? "Para quem é",
      body: copy.audience_section.body ?? pkg.audience.summary ?? "",
    },
    ["site_copy.audience_section", "audience.summary"],
  );

  push(
    "recognition",
    {
      title: titleFor("recognition", "Diferenciais"),
      items: copy.recognition_items.length
        ? copy.recognition_items
        : pkg.professional_facts.differentials.map((title) => ({
            title,
            detail: "",
          })),
    },
    ["site_copy.recognition_items", "professional_facts.differentials"],
  );

  push(
    "location",
    {
      title: titleFor("location", "Atendimento"),
      body: copy.location_body ?? "",
      modes: [],
    },
    ["site_copy.location_body"],
  );

  push(
    "contact",
    {
      title: "Contato",
      city: "",
      note: copy.contact_note ?? "",
    },
    ["site_copy.contact_note"],
  );

  const educationItems =
    copy.education_items.length > 0
      ? copy.education_items
      : pkg.professional_facts.education;
  push(
    "education",
    {
      title: "Formação",
      items: educationItems,
    },
    ["site_copy.education_items", "professional_facts.education"],
  );

  push(
    "faq",
    {
      title: "Perguntas frequentes",
      items: copy.faq,
    },
    ["site_copy.faq"],
  );

  let seo: SeoDraftSuggestion | null = null;
  if (includeSeo && (nonEmpty(copy.seo.title) || nonEmpty(copy.seo.description))) {
    seo = {
      title: copy.seo.title ?? undefined,
      description: copy.seo.description ?? undefined,
      applied_paths: ["site_copy.seo"],
    };
  }

  let professional: ProfessionalSuggestion | null = null;
  if (includeProfessional) {
    const raw = copy.professional_suggestions;
    // O campo "especialidade" do perfil é um rótulo curto (ex.: "Psicologia
    // Clínica"); frases longas vão melhor na bio e são descartadas aqui.
    const specialty =
      raw.specialty && raw.specialty.trim().length <= SPECIALTY_MAX
        ? raw.specialty.trim()
        : null;
    const suggestions = { ...raw, specialty };
    const hasSuggestion =
      nonEmpty(suggestions.bio) ||
      nonEmpty(suggestions.specialty) ||
      suggestions.education.length > 0;
    if (hasSuggestion) {
      professional = {
        bio: suggestions.bio ?? undefined,
        specialty: suggestions.specialty ?? undefined,
        education:
          suggestions.education.length > 0
            ? suggestions.education
            : undefined,
        applied_paths: ["site_copy.professional_suggestions"],
      };
    }
  }

  return { sections, seo, professional };
}
