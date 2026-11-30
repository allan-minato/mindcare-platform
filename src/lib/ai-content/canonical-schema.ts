import { z } from "zod";

import { aiDocumentTypes } from "@/lib/ai-content/constants";

/** Strings opcionais sem transform — exigência do Structured Outputs da OpenAI. */
const nullableString = (max: number) => z.string().max(max).nullable();

const stringList = (itemMax: number, maxItems = 20) =>
  z.array(z.string().max(itemMax)).max(maxItems);

const titleBody = z.object({
  title: z.string().max(200),
  body: z.string().max(5000),
});

const documentTypeSchema = z.enum(aiDocumentTypes);

export const provenanceEntrySchema = z.object({
  source_document_types: z.array(documentTypeSchema),
  evidence_quotes: z.array(z.string().max(500)).max(5),
});

/**
 * Schema enviado à OpenAI (sem .transform / .default / .optional ambíguos).
 * Campos ausentes devem vir como null ou [].
 */
export const canonicalContentPackageSchema = z.object({
  schema_version: z.literal(1),
  locale: z.literal("pt-BR"),
  voice: z.object({
    tone_keywords: stringList(80, 12),
    style_notes: nullableString(2000),
    words_to_avoid: stringList(80, 20),
  }),
  professional_facts: z.object({
    display_name: nullableString(200),
    credentials_summary: nullableString(200),
    education: stringList(300, 20),
    approaches: stringList(200, 15),
    specialties: stringList(120, 20),
    philosophy: nullableString(5000),
    differentials: stringList(300, 15),
    trajectory_summary: nullableString(5000),
  }),
  positioning: z.object({
    brand_promise: nullableString(2000),
    /** Conceito próprio do profissional (ex.: uma expressão que ele usa). */
    signature_concept: z
      .object({
        name: nullableString(120),
        explanation: nullableString(600),
      })
      // Gerações antigas não têm o campo.
      .optional(),
    perception_goals: stringList(300, 12),
    messaging_pillars: z.array(titleBody).max(8),
  }),
  audience: z.object({
    summary: nullableString(5000),
    pains: stringList(400, 15),
    goals: stringList(400, 15),
    motivations: stringList(400, 15),
    objections: stringList(400, 15),
  }),
  site_copy: z.object({
    /** Títulos próprios das seções (regra 25). Gerações antigas não têm. */
    section_titles: z
      .object({
        approach: nullableString(120),
        services: nullableString(120),
        specialties: nullableString(120),
        how_it_works: nullableString(120),
        recognition: nullableString(120),
        location: nullableString(120),
      })
      .optional(),
    hero: z.object({
      headline: nullableString(200),
      support: nullableString(2000),
      badges: stringList(80, 8),
    }),
    about: z.object({
      title: nullableString(200),
      body: nullableString(10000),
      credential: nullableString(200),
    }),
    approach_pillars: z.array(titleBody).max(8),
    services: z.array(titleBody).max(12),
    specialties_items: stringList(120, 20),
    how_it_works_steps: z.array(titleBody).max(8),
    audience_section: z.object({
      title: nullableString(200),
      body: nullableString(5000),
    }),
    recognition_items: z
      .array(
        z.object({
          title: z.string().max(200),
          detail: z.string().max(1000),
        }),
      )
      .max(10),
    location_body: nullableString(5000),
    contact_note: nullableString(2000),
    education_items: stringList(300, 20),
    faq: z
      .array(
        z.object({
          question: z.string().max(300),
          answer: z.string().max(5000),
        }),
      )
      .max(12),
    seo: z.object({
      title: nullableString(120),
      description: nullableString(300),
    }),
    professional_suggestions: z.object({
      bio: nullableString(10000),
      specialty: nullableString(200),
      education: stringList(300, 20),
    }),
  }),
  missing_fields: z.array(z.string().max(200)),
  // OpenAI strict mode não gosta bem de records abertos; usamos lista tipada.
  provenance: z
    .array(
      z.object({
        path: z.string().max(200),
        source_document_types: z.array(documentTypeSchema),
        evidence_quotes: z.array(z.string().max(500)).max(5),
      }),
    )
    .max(80),
});

export type CanonicalContentPackage = z.infer<
  typeof canonicalContentPackageSchema
>;

/** Converte provenance em mapa path → entry (uso interno após a IA). */
export function provenanceToMap(
  packageData: CanonicalContentPackage,
): Record<string, z.infer<typeof provenanceEntrySchema>> {
  const map: Record<string, z.infer<typeof provenanceEntrySchema>> = {};
  for (const entry of packageData.provenance) {
    map[entry.path] = {
      source_document_types: entry.source_document_types,
      evidence_quotes: entry.evidence_quotes,
    };
  }
  return map;
}

export function emptyStringsToNull(
  value: string | null | undefined,
): string | null {
  if (value == null) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export const SEO_TITLE_MAX = 60;
export const SEO_DESCRIPTION_MAX = 155;

/**
 * Encaixa um texto de SEO no limite sem deixá-lo cortado no meio:
 * prefere terminar na última frase completa; senão, na última palavra
 * inteira, sem pontuação ou conectivo pendurado no fim.
 */
const DANGLING_WORD =
  /^(a|o|as|os|e|ou|de|da|do|das|dos|em|na|no|nas|nos|ao|aos|à|às|para|por|pelo|pela|com|sem|que|um|uma|entre|sobre|seu|sua|seus|suas|mais|como)$/i;

function trimAtWord(text: string, max: number): string {
  const words = text.slice(0, max + 1).split(" ");
  if (text.length > max) {
    words.pop();
  }
  while (words.length > 1 && DANGLING_WORD.test(words[words.length - 1] ?? "")) {
    words.pop();
  }
  return words.join(" ").replace(/[\s,;:—–-]+$/, "");
}

export function fitSeoText(value: string | null, max: number): string | null {
  const text = emptyStringsToNull(value);
  if (text === null || text.length <= max) {
    return text;
  }

  // Títulos no formato "Tema | Nome": preserva o último trecho (em geral o nome).
  const segments = text.split(" | ");
  const last = segments[segments.length - 1] ?? "";
  if (segments.length > 1 && last.length < max / 2) {
    const head = trimAtWord(segments.slice(0, -1).join(" | "), max - last.length - 3);
    if (head.length > 0) {
      return `${head} | ${last}`;
    }
  }

  const slice = text.slice(0, max);
  const sentenceEnd = Math.max(
    slice.lastIndexOf(". "),
    slice.lastIndexOf("! "),
    slice.lastIndexOf("? "),
  );
  if (sentenceEnd >= max * 0.6) {
    return slice.slice(0, sentenceEnd + 1);
  }

  return `${trimAtWord(text, max - 1)}…`;
}

export function fitPackageSeo(
  packageData: CanonicalContentPackage,
): CanonicalContentPackage {
  const { seo } = packageData.site_copy;
  return {
    ...packageData,
    site_copy: {
      ...packageData.site_copy,
      seo: {
        title: fitSeoText(seo.title, SEO_TITLE_MAX),
        description: fitSeoText(seo.description, SEO_DESCRIPTION_MAX),
      },
    },
  };
}

export const generationScopeSchema = z.discriminatedUnion("level", [
  z.object({ level: z.literal("site") }),
  z.object({
    level: z.literal("module"),
    module_key: z.string().min(1).max(50),
  }),
  z.object({
    level: z.literal("field"),
    path: z.string().min(1).max(200),
  }),
]);

export type GenerationScope = z.infer<typeof generationScopeSchema>;
