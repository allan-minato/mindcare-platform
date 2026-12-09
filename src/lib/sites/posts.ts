import { z } from "zod";

import { BLOG_LIST_LAYOUTS, BLOG_TEXT_SIZES } from "@/lib/sites/blog-page";

export const sitePostStatuses = ["draft", "published"] as const;
export type SitePostStatus = (typeof sitePostStatuses)[number];

export type SitePost = {
  id: string;
  site_id: string;
  slug: string;
  title: string;
  excerpt: string;
  body_markdown: string;
  cover_image_url: string | null;
  status: SitePostStatus;
  published_at: string | null;
  seo: Record<string, unknown>;
  position: number;
  created_at: string;
  updated_at: string;
};

const emptyToNull = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
};

const optionalHttpsUrl = z
  .string()
  .transform(emptyToNull)
  .refine((value) => value === null || /^https:\/\//.test(value), {
    message: "A imagem de capa precisa de um link https:// público.",
  });

export const sitePostFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Informe o título.")
    .max(200, "Título com no máximo 200 caracteres."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Informe o slug.")
    .max(120, "Slug com no máximo 120 caracteres.")
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
      message: "Use apenas letras minúsculas, números e hífens.",
    }),
  excerpt: z
    .string()
    .trim()
    .max(1000, "Resumo com no máximo 1.000 caracteres.")
    .default(""),
  body_markdown: z
    .string()
    .max(200000, "Corpo com no máximo 200.000 caracteres.")
    .default(""),
  cover_image_url: optionalHttpsUrl,
  status: z.enum(sitePostStatuses),
  seo_title: z
    .string()
    .trim()
    .max(200)
    .transform(emptyToNull),
  seo_description: z
    .string()
    .trim()
    .max(500)
    .transform(emptyToNull),
  /** Assunto do artigo (o selo acima do título no site). */
  category: z
    .string()
    .trim()
    .max(40, "Assunto com no máximo 40 caracteres.")
    .transform(emptyToNull),
});

export type SitePostFormValues = z.infer<typeof sitePostFormSchema>;

export const blogSettingsFormSchema = z.object({
  /** Vazio: o site usa "Textos sobre saúde mental". */
  title: z.string().trim().max(200).default(""),
  intro: z.string().trim().max(2000).default(""),
  /** Imagem do topo da página /blog. */
  image: z.enum(["profile", "custom", "none"]).default("profile"),
  image_url: z.string().trim().max(2000).default(""),
  title_size: z.enum(BLOG_TEXT_SIZES).catch("padrao"),
  intro_size: z.enum(BLOG_TEXT_SIZES).catch("padrao"),
  list_layout: z.enum(BLOG_LIST_LAYOUTS).catch("linhas"),
});

export type BlogSettingsFormValues = z.infer<typeof blogSettingsFormSchema>;

export function suggestPostSlug(title: string): string {
  return title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function parseSitePostForm(formData: FormData) {
  return sitePostFormSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    excerpt: String(formData.get("excerpt") ?? ""),
    body_markdown: String(formData.get("body_markdown") ?? ""),
    cover_image_url: String(formData.get("cover_image_url") ?? ""),
    status: String(formData.get("status") ?? "draft"),
    seo_title: String(formData.get("seo_title") ?? ""),
    seo_description: String(formData.get("seo_description") ?? ""),
    category: String(formData.get("category") ?? ""),
  });
}

export function parseBlogSettingsForm(formData: FormData) {
  return blogSettingsFormSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    intro: String(formData.get("intro") ?? ""),
    image: String(formData.get("image") ?? "profile"),
    image_url: String(formData.get("image_url") ?? ""),
    title_size: String(formData.get("title_size") ?? ""),
    intro_size: String(formData.get("intro_size") ?? ""),
    list_layout: String(formData.get("list_layout") ?? ""),
  });
}

export function postSeoFromForm(values: SitePostFormValues) {
  const seo: Record<string, string> = {};
  if (values.seo_title) seo.title = values.seo_title;
  if (values.seo_description) seo.description = values.seo_description;
  if (values.category) seo.category = values.category;
  return seo;
}
