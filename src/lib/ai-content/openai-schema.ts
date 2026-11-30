/** JSON Schema estrito para Responses API (sem transforms Zod). */
export const canonicalContentJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "schema_version",
    "locale",
    "voice",
    "professional_facts",
    "positioning",
    "audience",
    "site_copy",
    "missing_fields",
    "provenance",
  ],
  properties: {
    schema_version: { type: "number", const: 1 },
    locale: { type: "string", const: "pt-BR" },
    voice: {
      type: "object",
      additionalProperties: false,
      required: ["tone_keywords", "style_notes", "words_to_avoid"],
      properties: {
        tone_keywords: {
          type: "array",
          maxItems: 12,
          items: { type: "string", maxLength: 80 },
        },
        style_notes: { type: ["string", "null"], maxLength: 2000 },
        words_to_avoid: {
          type: "array",
          maxItems: 20,
          items: { type: "string", maxLength: 80 },
        },
      },
    },
    professional_facts: {
      type: "object",
      additionalProperties: false,
      required: [
        "display_name",
        "credentials_summary",
        "education",
        "approaches",
        "specialties",
        "philosophy",
        "differentials",
        "trajectory_summary",
      ],
      properties: {
        display_name: { type: ["string", "null"], maxLength: 200 },
        credentials_summary: { type: ["string", "null"], maxLength: 200 },
        education: {
          type: "array",
          maxItems: 20,
          items: { type: "string", maxLength: 300 },
        },
        approaches: {
          type: "array",
          maxItems: 15,
          items: { type: "string", maxLength: 200 },
        },
        specialties: {
          type: "array",
          maxItems: 20,
          items: { type: "string", maxLength: 120 },
        },
        philosophy: { type: ["string", "null"], maxLength: 5000 },
        differentials: {
          type: "array",
          maxItems: 15,
          items: { type: "string", maxLength: 300 },
        },
        trajectory_summary: { type: ["string", "null"], maxLength: 5000 },
      },
    },
    positioning: {
      type: "object",
      additionalProperties: false,
      required: [
        "brand_promise",
        "perception_goals",
        "messaging_pillars",
        "signature_concept",
      ],
      properties: {
        brand_promise: { type: ["string", "null"], maxLength: 2000 },
        signature_concept: {
          type: "object",
          additionalProperties: false,
          required: ["name", "explanation"],
          properties: {
            name: { type: ["string", "null"], maxLength: 120 },
            explanation: { type: ["string", "null"], maxLength: 600 },
          },
        },
        perception_goals: {
          type: "array",
          maxItems: 12,
          items: { type: "string", maxLength: 300 },
        },
        messaging_pillars: {
          type: "array",
          maxItems: 8,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["title", "body"],
            properties: {
              title: { type: "string", maxLength: 200 },
              body: { type: "string", maxLength: 5000 },
            },
          },
        },
      },
    },
    audience: {
      type: "object",
      additionalProperties: false,
      required: ["summary", "pains", "goals", "motivations", "objections"],
      properties: {
        summary: { type: ["string", "null"], maxLength: 5000 },
        pains: {
          type: "array",
          maxItems: 15,
          items: { type: "string", maxLength: 400 },
        },
        goals: {
          type: "array",
          maxItems: 15,
          items: { type: "string", maxLength: 400 },
        },
        motivations: {
          type: "array",
          maxItems: 15,
          items: { type: "string", maxLength: 400 },
        },
        objections: {
          type: "array",
          maxItems: 15,
          items: { type: "string", maxLength: 400 },
        },
      },
    },
    site_copy: {
      type: "object",
      additionalProperties: false,
      required: [
        "hero",
        "about",
        "approach_pillars",
        "services",
        "specialties_items",
        "how_it_works_steps",
        "audience_section",
        "recognition_items",
        "location_body",
        "contact_note",
        "education_items",
        "faq",
        "seo",
        "professional_suggestions",
        "section_titles",
      ],
      properties: {
        section_titles: {
          type: "object",
          additionalProperties: false,
          required: ["approach", "services", "specialties", "how_it_works", "recognition", "location"],
          properties: {
            approach: { type: ["string", "null"], maxLength: 120 },
            services: { type: ["string", "null"], maxLength: 120 },
            specialties: { type: ["string", "null"], maxLength: 120 },
            how_it_works: { type: ["string", "null"], maxLength: 120 },
            recognition: { type: ["string", "null"], maxLength: 120 },
            location: { type: ["string", "null"], maxLength: 120 },
          },
        },
        hero: {
          type: "object",
          additionalProperties: false,
          required: ["headline", "support", "badges"],
          properties: {
            headline: { type: ["string", "null"], maxLength: 200 },
            support: { type: ["string", "null"], maxLength: 2000 },
            badges: {
              type: "array",
              maxItems: 8,
              items: { type: "string", maxLength: 80 },
            },
          },
        },
        about: {
          type: "object",
          additionalProperties: false,
          required: ["title", "body", "credential"],
          properties: {
            title: { type: ["string", "null"], maxLength: 200 },
            body: { type: ["string", "null"], maxLength: 10000 },
            credential: { type: ["string", "null"], maxLength: 200 },
          },
        },
        approach_pillars: {
          type: "array",
          maxItems: 8,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["title", "body"],
            properties: {
              title: { type: "string", maxLength: 200 },
              body: { type: "string", maxLength: 5000 },
            },
          },
        },
        services: {
          type: "array",
          maxItems: 12,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["title", "body"],
            properties: {
              title: { type: "string", maxLength: 200 },
              body: { type: "string", maxLength: 5000 },
            },
          },
        },
        specialties_items: {
          type: "array",
          maxItems: 20,
          items: { type: "string", maxLength: 120 },
        },
        how_it_works_steps: {
          type: "array",
          maxItems: 8,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["title", "body"],
            properties: {
              title: { type: "string", maxLength: 200 },
              body: { type: "string", maxLength: 5000 },
            },
          },
        },
        audience_section: {
          type: "object",
          additionalProperties: false,
          required: ["title", "body"],
          properties: {
            title: { type: ["string", "null"], maxLength: 200 },
            body: { type: ["string", "null"], maxLength: 5000 },
          },
        },
        recognition_items: {
          type: "array",
          maxItems: 10,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["title", "detail"],
            properties: {
              title: { type: "string", maxLength: 200 },
              detail: { type: "string", maxLength: 1000 },
            },
          },
        },
        location_body: { type: ["string", "null"], maxLength: 5000 },
        contact_note: { type: ["string", "null"], maxLength: 2000 },
        education_items: {
          type: "array",
          maxItems: 20,
          items: { type: "string", maxLength: 300 },
        },
        faq: {
          type: "array",
          maxItems: 12,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["question", "answer"],
            properties: {
              question: { type: "string", maxLength: 300 },
              answer: { type: "string", maxLength: 5000 },
            },
          },
        },
        seo: {
          type: "object",
          additionalProperties: false,
          required: ["title", "description"],
          properties: {
            // Folga acima do limite final: um maxLength estrito faz o modelo
            // cortar o texto no meio. fitSeoText ajusta depois da validação.
            title: { type: ["string", "null"], maxLength: 120 },
            description: { type: ["string", "null"], maxLength: 300 },
          },
        },
        professional_suggestions: {
          type: "object",
          additionalProperties: false,
          required: ["bio", "specialty", "education"],
          properties: {
            bio: { type: ["string", "null"], maxLength: 10000 },
            specialty: { type: ["string", "null"], maxLength: 200 },
            education: {
              type: "array",
              maxItems: 20,
              items: { type: "string", maxLength: 300 },
            },
          },
        },
      },
    },
    missing_fields: {
      type: "array",
      items: { type: "string", maxLength: 200 },
    },
    provenance: {
      type: "array",
      maxItems: 80,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["path", "source_document_types", "evidence_quotes"],
        properties: {
          path: { type: "string", maxLength: 200 },
          source_document_types: {
            type: "array",
            items: {
              type: "string",
              enum: [
                "brand_dossier",
                "professional_identity",
                "ideal_patient",
              ],
            },
          },
          evidence_quotes: {
            type: "array",
            maxItems: 5,
            items: { type: "string", maxLength: 500 },
          },
        },
      },
    },
  },
} as const;
