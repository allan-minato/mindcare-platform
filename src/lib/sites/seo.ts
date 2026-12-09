import { firstParagraphDescription } from "@/lib/sites/blog-helpers";
import type { Metadata } from "next";
import { z } from "zod";

import {
  professionalDisplayName,
  type SiteDocument,
  type SiteDocumentBlogPost,
} from "@/lib/sites/document";
import {
  publicSiteOrigin,
  publicSiteUrl,
} from "@/lib/sites/host";
import { faqContentSchema } from "@/modules/schemas";

type PublishedCanonicalInput = {
  slug: string;
  primary_domain: string | null;
};

const emptyToNull = (value: string) => {
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
};

const optionalHttpsUrl = z
  .string()
  .transform(emptyToNull)
  .refine((value) => value === null || /^https:\/\//i.test(value), {
    message: "A URL precisa começar com https://.",
  });

export const seoServiceScopes = ["local", "online", "hybrid"] as const;
export type SeoServiceScope = (typeof seoServiceScopes)[number];

export const siteSeoFormSchema = z.object({
  title: z
    .string()
    .trim()
    .max(70, "Título com no máximo 70 caracteres.")
    .transform(emptyToNull),
  description: z
    .string()
    .trim()
    .max(170, "Descrição com no máximo 170 caracteres.")
    .transform(emptyToNull),
  og_image_url: optionalHttpsUrl,
  google_site_verification: z
    .string()
    .trim()
    .max(120)
    .transform(emptyToNull)
    .refine(
      (value) => value === null || /^[A-Za-z0-9_-]+$/.test(value),
      {
        message: "Use só o código de verificação do Google (sem tags HTML).",
      },
    ),
  service_scope: z.enum(seoServiceScopes).default("local"),
  locality: z
    .string()
    .trim()
    .max(80, "Cidade com no máximo 80 caracteres.")
    .transform(emptyToNull),
  region: z
    .string()
    .trim()
    .max(40, "Estado/UF com no máximo 40 caracteres.")
    .transform(emptyToNull),
  google_business_url: optionalHttpsUrl,
});

export type SiteSeoFormValues = z.infer<typeof siteSeoFormSchema>;

export type SiteSeoFields = {
  title: string | null;
  description: string | null;
  og_image_url: string | null;
  google_site_verification: string | null;
  /** null = ainda não definido no SEO; inferimos pelos modos do profissional. */
  service_scope: SeoServiceScope | null;
  locality: string | null;
  region: string | null;
  google_business_url: string | null;
};

export function isSeoServiceScope(value: unknown): value is SeoServiceScope {
  return (
    typeof value === "string" &&
    seoServiceScopes.some((scope) => scope === value)
  );
}

export type DocumentFaqItem = {
  question: string;
  answer: string;
};

export function siteSeoFromRecord(
  seo: Record<string, unknown> | null | undefined,
): SiteSeoFields {
  const source = seo && typeof seo === "object" ? seo : {};
  return {
    title: stringOrNull(source.title),
    description: stringOrNull(source.description),
    og_image_url: stringOrNull(source.og_image_url),
    google_site_verification: stringOrNull(source.google_site_verification),
    service_scope: isSeoServiceScope(source.service_scope)
      ? source.service_scope
      : null,
    locality: stringOrNull(source.locality),
    region: stringOrNull(source.region),
    google_business_url: stringOrNull(source.google_business_url),
  };
}

export function parseSiteSeoForm(formData: FormData) {
  return siteSeoFormSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    description: String(formData.get("description") ?? ""),
    og_image_url: String(formData.get("og_image_url") ?? ""),
    google_site_verification: String(
      formData.get("google_site_verification") ?? "",
    ),
    service_scope: String(formData.get("service_scope") ?? "local"),
    locality: String(formData.get("locality") ?? ""),
    region: String(formData.get("region") ?? ""),
    google_business_url: String(formData.get("google_business_url") ?? ""),
  });
}

/** Mescla campos de SEO do site preservando `blog` e demais chaves. */
export function mergeSiteSeo(
  current: Record<string, unknown>,
  values: SiteSeoFormValues,
): Record<string, unknown> {
  const next: Record<string, unknown> = { ...current };
  setOrDelete(next, "title", values.title);
  setOrDelete(next, "description", values.description);
  setOrDelete(next, "og_image_url", values.og_image_url);
  setOrDelete(next, "google_site_verification", values.google_site_verification);
  next.service_scope = values.service_scope;
  setOrDelete(next, "locality", values.locality);
  setOrDelete(next, "region", values.region);
  setOrDelete(next, "google_business_url", values.google_business_url);
  return next;
}

export function seoFromDocument(document: SiteDocument): {
  title: string;
  description: string;
  ogImage: string | null;
  /** Imagem escolhida no SEO; null = usar a arte automática. */
  customOgImage: string | null;
  googleSiteVerification: string | null;
  serviceScope: SeoServiceScope;
  locality: string | null;
  region: string | null;
  googleBusinessUrl: string | null;
} {
  const fields = siteSeoFromRecord(document.site.seo);
  const name = professionalDisplayName(document.professional);
  const officeCity = officeCityFromProfessional(document.professional.office_address);
  const locality = fields.locality ?? officeCity;
  const region =
    fields.region ??
    officeRegionFromProfessional(document.professional.office_address);
  const serviceScope = resolveServiceScope(
    fields.service_scope,
    document.professional.attendance_modes,
  );

  let description = fields.description;
  if (!description) {
    description = defaultSeoDescription({
      name,
      locality,
      serviceScope,
    });
  }

  return {
    title: fields.title ?? name,
    description,
    ogImage:
      fields.og_image_url ??
      document.professional.photo_url?.trim() ??
      null,
    customOgImage: fields.og_image_url,
    googleSiteVerification: fields.google_site_verification,
    serviceScope,
    locality,
    region,
    googleBusinessUrl: fields.google_business_url,
  };
}

export function buildAreaServed(input: {
  serviceScope: SeoServiceScope;
  locality: string | null;
  region: string | null;
}): Record<string, unknown> | Record<string, unknown>[] | null {
  const { serviceScope, locality, region } = input;

  if (serviceScope === "online") {
    const areas: Record<string, unknown>[] = [
      {
        "@type": "Country",
        name: "Brasil",
      },
    ];
    if (locality || region) {
      areas.push({
        "@type": locality ? "City" : "State",
        name: locality ?? region,
        ...(locality && region
          ? {
              containedInPlace: {
                "@type": "State",
                name: region,
              },
            }
          : {}),
      });
    }
    return areas;
  }

  if (locality) {
    return {
      "@type": "City",
      name: locality,
      ...(region
        ? {
            containedInPlace: {
              "@type": "State",
              name: region,
            },
          }
        : {}),
    };
  }

  if (region) {
    return {
      "@type": "State",
      name: region,
      containedInPlace: {
        "@type": "Country",
        name: "Brasil",
      },
    };
  }

  if (serviceScope === "hybrid") {
    return {
      "@type": "Country",
      name: "Brasil",
    };
  }

  return null;
}

/** FAQ visível no snapshot (só seções publicadas entram no document). */
export function documentFaqItems(document: SiteDocument): DocumentFaqItem[] {
  const home = document.pages.find((page) => page.path === "/") ?? document.pages[0];
  if (!home) {
    return [];
  }

  const items: DocumentFaqItem[] = [];
  for (const section of home.sections) {
    if (section.module !== "faq") {
      continue;
    }
    const parsed = faqContentSchema.safeParse(section.content ?? {});
    if (!parsed.success) {
      continue;
    }
    for (const item of parsed.data.items) {
      if (item.question.trim() && item.answer.trim()) {
        items.push({
          question: item.question.trim(),
          answer: item.answer.trim(),
        });
      }
    }
  }
  return items;
}

export function socialProfileUrls(document: SiteDocument): string[] {
  const links = document.professional.social_links;
  if (!links || typeof links !== "object" || Array.isArray(links)) {
    return [];
  }
  const raw = links as Record<string, unknown>;
  const urls: string[] = [];
  for (const key of ["instagram", "linkedin", "website", "facebook", "youtube"]) {
    const value = stringOrNull(raw[key]);
    if (!value) {
      continue;
    }
    if (/^https?:\/\//i.test(value)) {
      urls.push(value);
    } else if (key === "instagram") {
      urls.push(`https://instagram.com/${value.replace(/^@/, "")}`);
    } else if (key === "linkedin") {
      urls.push(
        value.includes("linkedin.com")
          ? `https://${value.replace(/^https?:\/\//i, "")}`
          : `https://www.linkedin.com/in/${value}`,
      );
    }
  }
  return urls;
}

/** Canonical preferindo domínio personalizado principal verificado. */
export function publishedCanonicalUrl(
  published: PublishedCanonicalInput,
  path = "/",
): string {
  const normalizedPath =
    !path || path === "/"
      ? "/"
      : path.startsWith("/")
        ? path
        : `/${path}`;

  if (published.primary_domain) {
    const origin = `https://${published.primary_domain.replace(/\/$/, "")}`;
    return normalizedPath === "/" ? `${origin}/` : `${origin}${normalizedPath}`;
  }

  const platform = publicSiteUrl(published.slug).replace(/\/$/, "");
  return normalizedPath === "/" ? `${platform}/` : `${platform}${normalizedPath}`;
}

/**
 * Imagem do link compartilhado (og:image): a escolhida no SEO ou, sem ela,
 * a arte automática gerada com a identidade visual do site.
 */
export function shareImageFor(
  published: PublishedCanonicalInput & { document: SiteDocument },
): string {
  return (
    seoFromDocument(published.document).customOgImage ??
    publishedCanonicalUrl(published, "/share-image")
  );
}

export function hostCanonicalUrl(host: string, path = "/"): string {
  const normalized = host.trim().toLowerCase();
  const origin =
    normalized.endsWith(".localhost") || normalized === "localhost"
      ? `http://${normalized}:3000`
      : publicSiteOrigin(normalized);
  const normalizedPath =
    !path || path === "/"
      ? "/"
      : path.startsWith("/")
        ? path
        : `/${path}`;
  return normalizedPath === "/" ? `${origin}/` : `${origin}${normalizedPath}`;
}

export function buildPageMetadata(input: {
  title: string;
  description: string;
  canonical: string;
  ogImage?: string | null;
  googleSiteVerification?: string | null;
  type?: "website" | "article";
  /** Ícone da aba (logo ou monograma da identidade visual). */
  icon?: string | null;
}): Metadata {
  const images = input.ogImage
    ? [{ url: input.ogImage, alt: input.title }]
    : undefined;

  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.canonical },
    icons: input.icon ? { icon: input.icon, apple: input.icon } : undefined,
    openGraph: {
      title: input.title,
      description: input.description,
      url: input.canonical,
      type: input.type ?? "website",
      images,
      locale: "pt_BR",
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: input.title,
      description: input.description,
      images: input.ogImage ? [input.ogImage] : undefined,
    },
    verification: input.googleSiteVerification
      ? { google: input.googleSiteVerification }
      : undefined,
  };
}

export function postSeoMetadata(
  document: SiteDocument,
  post: SiteDocumentBlogPost,
): {
  title: string;
  description: string;
  ogImage: string | null;
  coverImage: string | null;
} {
  const siteSeo = seoFromDocument(document);
  const seoTitle =
    typeof post.seo.title === "string" && post.seo.title.trim()
      ? post.seo.title.trim()
      : post.title;
  const seoDescription =
    typeof post.seo.description === "string" && post.seo.description.trim()
      ? post.seo.description.trim()
      : post.excerpt?.trim() ||
        firstParagraphDescription(post.body_markdown) ||
        siteSeo.description;

  return {
    title: seoTitle,
    description: seoDescription,
    ogImage: post.cover_image_url?.trim() || siteSeo.ogImage,
    coverImage: post.cover_image_url?.trim() || null,
  };
}

export type SeoChecklistGroup = "basico" | "descoberta" | "conteudo";

export type SeoChecklistItem = {
  id: string;
  label: string;
  ok: boolean;
  hint?: string;
  group: SeoChecklistGroup;
  /** Onde resolver quando incompleto (âncora na própria SEO ou outra aba). */
  resolveHref?: string;
  /** Depende da equipe MindCare (publicar, domínio): fica fora da nota. */
  owner?: "team";
};

/** Resumo do checklist: nota só com o que o profissional consegue fazer. */
export function summarizeSeoChecklist(items: SeoChecklistItem[]) {
  const own = items.filter((item) => item.owner !== "team");
  const done = own.filter((item) => item.ok).length;
  const total = own.length;
  return {
    done,
    total,
    percent: total === 0 ? 100 : Math.round((done / total) * 100),
    next: own.find((item) => !item.ok) ?? null,
  };
}

export type SeoChecklistSectionInput = {
  module_key: string;
  is_visible: boolean;
  content: Record<string, unknown>;
};

export type SeoChecklistResolvePaths = {
  editor: string;
  blog: string;
  domains?: string | null;
  professional?: string | null;
};

export function buildSeoChecklist(input: {
  seo: Record<string, unknown>;
  document: SiteDocument | null;
  sections?: SeoChecklistSectionInput[];
  hasVerifiedDomain: boolean;
  isLive: boolean;
  hasPendingChanges?: boolean;
  resolve?: SeoChecklistResolvePaths;
}): SeoChecklistItem[] {
  const fields = siteSeoFromRecord(input.seo);
  const posts = input.document?.blog.posts ?? [];
  const postsWithoutExcerpt = posts.filter((post) => !post.excerpt?.trim());
  const postsWithoutCover = posts.filter((post) => !post.cover_image_url);
  const officeCity = input.document
    ? officeCityFromProfessional(input.document.professional.office_address)
    : null;
  const serviceScope = resolveServiceScope(
    fields.service_scope,
    input.document?.professional.attendance_modes,
  );
  const hasLocality = Boolean(fields.locality || officeCity);
  const locationOk =
    serviceScope === "online" || serviceScope === "hybrid" || hasLocality;
  const socialCount = input.document ? socialProfileUrls(input.document).length : 0;
  const faqState = resolveFaqChecklist(input.sections, input.document);
  const paths = input.resolve;

  return [
    {
      id: "title",
      label: "Título para o Google",
      ok: Boolean(fields.title),
      hint: fields.title
        ? undefined
        : "Sem título próprio, o Google mostra só o seu nome.",
      group: "basico",
      resolveHref: paths ? "#busca" : undefined,
    },
    {
      id: "description",
      label: "Descrição para o Google",
      ok: Boolean(fields.description),
      hint: fields.description
        ? undefined
        : "Uma ou duas frases sobre o atendimento e para quem é.",
      group: "basico",
      resolveHref: paths ? "#busca" : undefined,
    },
    {
      id: "og",
      label: "Imagem de compartilhamento",
      // Sem imagem própria, o site usa a arte automática com a sua marca.
      ok: true,
      hint: fields.og_image_url
        ? "Usando a sua imagem no WhatsApp e redes."
        : "Usando a arte automática com nome, foto e cores do site.",
      group: "basico",
      resolveHref: paths ? "#compartilhar" : undefined,
    },
    {
      id: "live",
      label: input.hasPendingChanges
        ? "Últimas mudanças publicadas"
        : "Site publicado",
      ok: input.isLive && !input.hasPendingChanges,
      hint: input.hasPendingChanges
        ? "Há mudanças no rascunho. O Google só vê a versão nova depois que a equipe MindCare publicar."
        : input.isLive
          ? "O que está no ar é o que o Google vê."
          : "O Google só encontra o site depois que a equipe MindCare publicar.",
      group: "basico",
      resolveHref: paths?.domains ? paths.editor : undefined,
      owner: "team",
    },
    {
      id: "domain",
      label: "Domínio próprio conectado",
      ok: input.hasVerifiedDomain,
      hint: input.hasVerifiedDomain
        ? "O Google vê o site no seu endereço próprio."
        : "Conectado pela equipe MindCare. Até lá, o site usa o endereço da plataforma.",
      group: "basico",
      resolveHref: paths?.domains || undefined,
      owner: "team",
    },
    {
      id: "locality",
      label:
        serviceScope === "online"
          ? "Atendimento online definido"
          : "Cidade / região de atendimento",
      ok: locationOk,
      hint: locationOk
        ? serviceScope === "online" && hasLocality
          ? "Online no Brasil · cidade usada como base (opcional)."
          : undefined
        : "Informe a cidade, ou escolha “Só online” se não atende presencialmente.",
      group: "descoberta",
      resolveHref: paths ? "#onde" : undefined,
    },
    {
      id: "faq",
      label: "Perguntas frequentes no site",
      ok: faqState.ok,
      hint: faqState.hint,
      group: "descoberta",
      resolveHref: paths?.editor,
    },
    {
      id: "social",
      label: "Redes sociais no perfil",
      ok: socialCount > 0,
      hint:
        socialCount > 0
          ? undefined
          : "Instagram ou LinkedIn no perfil ajudam o Google a confirmar quem você é.",
      group: "descoberta",
      resolveHref: paths?.professional ? `${paths.professional}?campo=instagram` : undefined,
    },
    {
      id: "gmb",
      label: "Perfil no Google Meu Negócio",
      ok: Boolean(fields.google_business_url),
      hint: fields.google_business_url
        ? undefined
        : "Opcional, mas ajuda bastante a aparecer no Google Maps e em recomendações locais.",
      group: "descoberta",
      resolveHref: paths ? "#onde" : undefined,
    },
    {
      id: "posts-excerpt",
      label: "Artigos com resumo",
      ok: posts.length === 0 || postsWithoutExcerpt.length === 0,
      hint:
        postsWithoutExcerpt.length > 0
          ? `${postsWithoutExcerpt.length === 1 ? "1 artigo" : `${postsWithoutExcerpt.length} artigos`} sem resumo.`
          : undefined,
      group: "conteudo",
      resolveHref: paths?.blog,
    },
    {
      id: "posts-cover",
      label: "Artigos com imagem de capa",
      ok: posts.length === 0 || postsWithoutCover.length === 0,
      hint:
        postsWithoutCover.length > 0
          ? `${postsWithoutCover.length === 1 ? "1 artigo" : `${postsWithoutCover.length} artigos`} sem imagem de capa.`
          : undefined,
      group: "conteudo",
      resolveHref: paths?.blog,
    },
  ];
}

function resolveFaqChecklist(
  sections: SeoChecklistSectionInput[] | undefined,
  document: SiteDocument | null,
): { ok: boolean; hint?: string } {
  if (sections && sections.length > 0) {
    const faqSections = sections.filter((section) => section.module_key === "faq");
    if (faqSections.length === 0) {
      return {
        ok: false,
        hint: "Ative “Perguntas frequentes” no editor e escreva de 3 a 5 dúvidas reais.",
      };
    }
    const visible = faqSections.filter((section) => section.is_visible);
    if (visible.length === 0) {
      return {
        ok: false,
        hint: "A seção “Perguntas frequentes” está oculta. Deixe visível no editor.",
      };
    }
    const hasItems = visible.some((section) => {
      const parsed = faqContentSchema.safeParse(section.content ?? {});
      return parsed.success && parsed.data.items.length > 0;
    });
    if (!hasItems) {
      return {
        ok: false,
        hint: "A seção “Perguntas frequentes” está sem perguntas. Adicione respostas curtas.",
      };
    }
    return { ok: true };
  }

  const publishedItems = document ? documentFaqItems(document) : [];
  if (publishedItems.length === 0) {
    return {
      ok: false,
      hint: "Ative “Perguntas frequentes” no editor e escreva de 3 a 5 dúvidas reais.",
    };
  }
  return { ok: true };
}

function setOrDelete(
  target: Record<string, unknown>,
  key: string,
  value: string | null,
) {
  if (value) {
    target[key] = value;
  } else {
    delete target[key];
  }
}

export function resolveServiceScope(
  stored: SeoServiceScope | null,
  attendanceModes: string[] | null | undefined,
): SeoServiceScope {
  if (stored) {
    return stored;
  }
  const modes = new Set(attendanceModes ?? []);
  const online = modes.has("online");
  const inPerson = modes.has("in_person");
  if (online && !inPerson) {
    return "online";
  }
  if (online && inPerson) {
    return "hybrid";
  }
  return "local";
}

function defaultSeoDescription(input: {
  name: string;
  locality: string | null;
  serviceScope: SeoServiceScope;
}): string {
  const { name, locality, serviceScope } = input;
  if (serviceScope === "online") {
    return locality
      ? `Atendimento clínico online com ${name}. Base em ${locality}.`
      : `Atendimento clínico online com ${name} em todo o Brasil.`;
  }
  if (serviceScope === "hybrid") {
    return locality
      ? `Atendimento clínico presencial e online com ${name} (${locality}).`
      : `Atendimento clínico presencial e online com ${name}.`;
  }
  return locality
    ? `Atendimento clínico com ${name} em ${locality}.`
    : `Atendimento clínico com ${name}.`;
}

export function officeCityFromProfessional(value: unknown): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  return stringOrNull((value as Record<string, unknown>).city);
}

export function officeRegionFromProfessional(value: unknown): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const raw = value as Record<string, unknown>;
  return stringOrNull(raw.state ?? raw.region);
}

function stringOrNull(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}
