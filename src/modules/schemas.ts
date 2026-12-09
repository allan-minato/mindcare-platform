import { z } from "zod";

const titleBodyItem = z.object({
  title: z.string().trim().min(1, "Informe o título do item.").max(200),
  body: z.string().trim().min(1, "Informe o texto do item.").max(5000),
});

const optionalHttpsUrl = z
  .string()
  .trim()
  .default("")
  .refine(
    (value) =>
      value.length === 0 ||
      /^https:\/\//.test(value) ||
      /^\/media\//.test(value),
    {
      message:
        "A URL da imagem precisa ser https:// ou um caminho /media/….",
    },
  );

/**
 * Lista de textos curtos (selos, temas, formações). Linhas em branco são
 * descartadas ao salvar: o botão "Adicionar" cria uma linha vazia e o
 * salvamento automático não pode falhar enquanto ela ainda não foi preenchida.
 */
function stringList(max: number) {
  return z.preprocess(
    (value) =>
      Array.isArray(value)
        ? value.filter((item) => typeof item !== "string" || item.trim() !== "")
        : value,
    z.array(z.string().trim().min(1).max(max)).default([]),
  );
}

export const heroContentSchema = z.object({
  headline: z.string().trim().max(200).default(""),
  support: z.string().trim().max(2000).default(""),
  badges: stringList(80),
  image_url: optionalHttpsUrl,
});

export const recognitionContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  items: z
    .array(
      z.object({
        title: z.string().trim().min(1, "Informe o título.").max(200),
        detail: z.string().trim().max(1000).default(""),
      }),
    )
    .default([]),
});

export const aboutContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  body: z.string().trim().max(10000).default(""),
  credential: z.string().trim().max(200).default(""),
  image_url: optionalHttpsUrl,
});

export const approachContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  pillars: z.array(titleBodyItem).default([]),
});

export const servicesContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  items: z.array(titleBodyItem).default([]),
});

export const specialtiesContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  items: stringList(120),
});

/** Formato da seção escolhido no editor (ver modules/layouts.ts). */
/** Ponto da foto que fica sempre visível (em % da largura e da altura). */
const photoFocusSchema = z.object({
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
});
export const heroSettingsSchema = z.object({
  layout: z.enum(["lado", "fundo", "centro", "circulo", "texto-foto-texto"]).optional(),
  focus: photoFocusSchema.optional(),
});
export const aboutSettingsSchema = z.object({
  layout: z
    .enum(["foto-esquerda", "foto-direita", "foto-larga", "texto-foto-texto", "texto"])
    .optional(),
  focus: photoFocusSchema.optional(),
});
export const servicesSettingsSchema = z.object({
  layout: z.enum(["cartoes", "lista", "colunas", "numerada"]).optional(),
});
/** Diferenciais e abordagem. */
export const itemsSettingsSchema = z.object({
  layout: z.enum(["cartoes", "lista", "colunas", "numerada"]).optional(),
});
export const stepsSettingsSchema = z.object({
  layout: z.enum(["linha", "colunas", "cartoes"]).optional(),
});
export const faqSettingsSchema = z.object({
  layout: z.enum(["abre-fecha", "aberta"]).optional(),
});

export const specialtiesSettingsSchema = z.object({
  display: z.enum(["tags", "cards"]).default("tags"),
});

export const howItWorksContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  steps: z.array(titleBodyItem).default([]),
});

export const locationContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  body: z.string().trim().max(5000).default(""),
  modes: z.array(z.enum(["in_person", "online"])).default([]),
});

export const audienceContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  body: z.string().trim().max(5000).default(""),
});

export const contactContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  city: z.string().trim().max(120).default(""),
  note: z.string().trim().max(2000).default(""),
});

export const educationContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  items: stringList(300),
});

export const faqContentSchema = z.object({
  title: z.string().trim().max(200).default(""),
  items: z
    .array(
      z.object({
        question: z.string().trim().min(1, "Informe a pergunta.").max(300),
        answer: z.string().trim().min(1, "Informe a resposta.").max(5000),
      }),
    )
    .default([]),
});

export const emptySettingsSchema = z.object({}).default({});
