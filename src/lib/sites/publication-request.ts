import "server-only";

import { sensitivePhrases } from "@/lib/ai-content/identity-check";
import type { SiteDocument } from "@/lib/sites/document";
import { siteSeoFromRecord } from "@/lib/sites/seo";
import { createClient } from "@/lib/supabase/server";

/**
 * Pedido de publicação: o profissional avisa que terminou (ou pede que a
 * equipe finalize). Publicar continua sendo da equipe MindCare.
 */

export const OPEN_REQUEST_STATUSES = ["pending", "in_progress", "awaiting_approval", "approved"] as const;
export type PublicationRequestStatus =
  | (typeof OPEN_REQUEST_STATUSES)[number]
  | "published"
  | "cancelled";
export type PublicationMode = "as_is" | "team_finish";

/** Prazo prometido na tela para a equipe publicar. */
export const PUBLISH_SLA_LABEL = "até 2 dias úteis";

export type PublicationRequest = {
  id: string;
  siteId: string;
  mode: PublicationMode;
  status: PublicationRequestStatus;
  note: string | null;
  teamNote: string | null;
  checklist: PublishChecklist | null;
  createdAt: string;
  updatedAt: string;
};

export const PUBLICATION_STATUS_META: Record<
  PublicationRequestStatus,
  { label: string; professional: string }
> = {
  pending: { label: "Enviado", professional: `Enviado · a equipe publica em ${PUBLISH_SLA_LABEL}` },
  in_progress: { label: "Em finalização", professional: "A equipe MindCare está finalizando o seu site" },
  awaiting_approval: { label: "Aguardando aprovação", professional: "Ajustes da equipe · aguardando a sua aprovação" },
  approved: { label: "Aprovado", professional: "Aprovado · a equipe vai publicar" },
  published: { label: "Publicado", professional: "Publicado" },
  cancelled: { label: "Cancelado", professional: "Pedido cancelado" },
};

export const PUBLICATION_MODE_LABEL: Record<PublicationMode, string> = {
  as_is: "Publicar como está",
  team_finish: "A equipe finaliza",
};

export function isOpenRequest(request: PublicationRequest | null): request is PublicationRequest {
  return Boolean(request && (OPEN_REQUEST_STATUSES as readonly string[]).includes(request.status));
}

type RequestRow = {
  id: string;
  site_id: string;
  mode: string;
  status: string;
  note: string | null;
  team_note: string | null;
  checklist: unknown;
  created_at: string;
  updated_at: string;
};

function mapRequest(row: RequestRow): PublicationRequest {
  return {
    id: row.id,
    siteId: row.site_id,
    mode: row.mode === "team_finish" ? "team_finish" : "as_is",
    status: row.status as PublicationRequestStatus,
    note: row.note,
    teamNote: row.team_note,
    checklist:
      row.checklist && typeof row.checklist === "object" && Array.isArray((row.checklist as PublishChecklist).items)
        ? (row.checklist as PublishChecklist)
        : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const REQUEST_COLUMNS = "id, site_id, mode, status, note, team_note, checklist, created_at, updated_at";

/** O pedido mais recente do site (aberto ou não), ou null. */
export async function getLatestPublicationRequest(siteId: string): Promise<PublicationRequest | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("publication_requests")
    .select(REQUEST_COLUMNS)
    .eq("site_id", siteId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  return mapRequest(data as RequestRow);
}

/** Quantos pedidos do site já foram publicados (1 = primeira vez no ar). */
export async function countPublishedRequests(siteId: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("publication_requests")
    .select("id", { count: "exact", head: true })
    .eq("site_id", siteId)
    .eq("status", "published");
  if (error) return 0;
  return count ?? 0;
}

export type QueuedPublicationRequest = PublicationRequest & {
  siteName: string;
  professionalName: string;
  /** Dias desde o envio (0 = hoje). */
  ageDays: number;
  /** Dias úteis desde o envio (seg. a sex.), para o prazo prometido. */
  businessDays: number;
};

/** Prazo prometido ao profissional, em dias úteis. */
export const PUBLISH_SLA_BUSINESS_DAYS = 2;

function businessDaysBetween(from: Date, to: Date): number {
  let days = 0;
  const cursor = new Date(from);
  cursor.setHours(0, 0, 0, 0);
  const end = new Date(to);
  end.setHours(0, 0, 0, 0);
  while (cursor < end) {
    cursor.setDate(cursor.getDate() + 1);
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) days += 1;
  }
  return days;
}

/** Fila da equipe: pedidos em aberto, do mais antigo ao mais novo. */
export async function listOpenPublicationRequests(): Promise<QueuedPublicationRequest[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("publication_requests")
    .select(`${REQUEST_COLUMNS}, sites(name, professionals(full_name, professional_name))`)
    .in("status", [...OPEN_REQUEST_STATUSES])
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  const now = Date.now();
  return (data as Array<RequestRow & { sites: unknown }>).map((row) => {
    const site = (Array.isArray(row.sites) ? row.sites[0] : row.sites) as
      | { name?: string; professionals?: unknown }
      | null;
    const professional = (Array.isArray(site?.professionals) ? site?.professionals[0] : site?.professionals) as
      | { full_name?: string | null; professional_name?: string | null }
      | null
      | undefined;
    return {
      ...mapRequest(row),
      siteName: site?.name ?? "Site",
      professionalName: professional?.professional_name?.trim() || professional?.full_name?.trim() || "",
      ageDays: Math.max(0, Math.floor((now - new Date(row.created_at).getTime()) / 86_400_000)),
      businessDays: businessDaysBetween(new Date(row.created_at), new Date(now)),
    };
  });
}

// ---------------------------------------------------------------------------
// Checklist
// ---------------------------------------------------------------------------

export type ChecklistLevel = "obrigatorio" | "recomendado" | "opcional";

export type ChecklistItem = {
  key: string;
  level: ChecklistLevel;
  label: string;
  ok: boolean;
  /** O que fazer quando falta (texto curto, no tom de sugestão). */
  hint: string;
  /** Onde resolver, no portal do profissional. */
  href: string;
  /** A equipe consegue resolver sem a pessoa (textos, formatos, Google). */
  teamCanDo: boolean;
};

export type PublishChecklist = { items: ChecklistItem[]; computedAt: string };

function str(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

/** Cada texto de uma seção com o caminho até ele (ex.: "items.3.answer"). */
function textFields(content: unknown, prefix = ""): Array<{ path: string; text: string }> {
  if (typeof content === "string") {
    return /^(https?:\/\/|\/media\/)/.test(content) ? [] : [{ path: prefix, text: content }];
  }
  if (Array.isArray(content)) {
    return content.flatMap((value, index) => textFields(value, prefix ? `${prefix}.${index}` : String(index)));
  }
  if (content && typeof content === "object") {
    return Object.entries(content).flatMap(([key, value]) => textFields(value, prefix ? `${prefix}.${key}` : key));
  }
  return [];
}

/** Texto visível do site, para o verificador de ética. */
function siteText(document: SiteDocument): string {
  const home = document.pages.find((page) => page.path === "/") ?? document.pages[0];
  const parts: string[] = [];
  const walk = (value: unknown) => {
    if (typeof value === "string") parts.push(value);
    else if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") Object.values(value).forEach(walk);
  };
  for (const section of home?.sections ?? []) walk(section.content);
  return parts.filter((part) => !/^(https?:\/\/|\/media\/)/.test(part)).join(" \n ");
}

export function buildPublishChecklist(
  document: SiteDocument,
  options: {
    siteId: string;
    overlapSections: number;
    /** Seção com trecho parecido com outro site, para abrir direto nela. */
    overlapKey?: string;
  },
): PublishChecklist {
  const base = `/app/sites/${options.siteId}`;
  const professional = document.professional;
  const home = document.pages.find((page) => page.path === "/") ?? document.pages[0];
  const section = (module: string) => home?.sections.find((item) => item.module === module);
  const heroImage = str(section("hero")?.content.image_url) || str(professional.photo_url);
  const aboutBody = str(section("about")?.content.body);
  const aboutImage = str(section("about")?.content.image_url);
  const faqItems = Array.isArray(section("faq")?.content.items) ? (section("faq")?.content.items as unknown[]) : [];
  const theme = (document.site.theme ?? {}) as Record<string, unknown>;
  const seo = siteSeoFromRecord(document.site.seo);
  const ethics = sensitivePhrases(siteText(document));
  // Seção e campo exatos do primeiro trecho fora das regras, para abrir nele.
  let ethicsAt: { key: string; path: string } | null = null;
  for (const item of home?.sections ?? []) {
    const hit = textFields(item.content).find((field) => sensitivePhrases(field.text).length > 0);
    if (hit) {
      ethicsAt = { key: item.key, path: hit.path };
      break;
    }
  }
  const editorAt = (key: string | undefined, path?: string) => {
    if (!key) return `${base}?vista=conteudo`;
    const query = new URLSearchParams({ vista: "conteudo", abrir: key });
    if (path) query.set("campo", path);
    return `${base}?${query.toString()}`;
  };

  const items: ChecklistItem[] = [
    {
      key: "name",
      level: "obrigatorio",
      label: "Seu nome profissional",
      ok: Boolean(str(professional.professional_name) || str(professional.full_name)),
      hint: "Informe como você quer aparecer no site.",
      href: "/app/profile?campo=professional_name",
      teamCanDo: false,
    },
    {
      key: "registration",
      level: "obrigatorio",
      label: "Registro profissional (CRP ou CRM)",
      ok: Boolean(str(professional.council) && str(professional.registration_number)),
      hint: "O registro precisa aparecer no site. Só você pode informar.",
      href: "/app/profile?campo=registration_number",
      teamCanDo: false,
    },
    {
      key: "contact",
      level: "obrigatorio",
      label: "Um contato para os pacientes",
      ok: Boolean(str(professional.whatsapp) || str(professional.email)),
      hint: "WhatsApp ou e-mail: é por onde os pacientes vão falar com você.",
      href: "/app/profile?campo=whatsapp",
      teamCanDo: false,
    },
    {
      key: "ethics",
      level: "obrigatorio",
      label: "Textos dentro das regras de publicidade",
      ok: ethics.length === 0,
      hint:
        ethics.length > 0
          ? `Revise: ${ethics[0].reason.toLowerCase()} ("${ethics[0].excerpt}").`
          : "Sem promessas de resultado nem depoimentos.",
      href: editorAt(ethicsAt?.key, ethicsAt?.path),
      teamCanDo: true,
    },
    {
      key: "hero_photo",
      level: "recomendado",
      label: "Foto na abertura",
      ok: Boolean(heroImage),
      hint: "Uma foto sua na abertura gera mais confiança logo de cara.",
      href: `${base}/visual#fotos`,
      teamCanDo: false,
    },
    {
      key: "about",
      level: "recomendado",
      label: "Texto do Sobre",
      ok: aboutBody.length >= 120,
      hint: "Conte um pouco da sua história e do seu jeito de atender.",
      href: editorAt(section("about")?.key),
      teamCanDo: true,
    },
    {
      key: "faq",
      level: "recomendado",
      label: "Perguntas frequentes",
      ok: faqItems.length >= 2,
      hint: "Duas ou mais respostas tiram dúvidas antes do primeiro contato.",
      href: editorAt(section("faq")?.key),
      teamCanDo: true,
    },
    {
      key: "google",
      level: "recomendado",
      label: "Título para o Google",
      ok: Boolean(seo.title),
      hint: "Escreva como o paciente procura, com a sua especialidade e cidade.",
      href: `${base}/seo`,
      teamCanDo: true,
    },
    {
      key: "original_text",
      level: "recomendado",
      label: "Textos com as suas palavras",
      ok: options.overlapSections === 0,
      hint: "Há trechos parecidos com os de outro site da plataforma.",
      href: editorAt(options.overlapKey),
      teamCanDo: true,
    },
    {
      key: "logo",
      level: "opcional",
      label: "Logo",
      ok: Boolean(str(theme.logo_url)),
      hint: "Sem logo, o topo do site mostra o seu nome.",
      href: `${base}/visual#logo`,
      teamCanDo: false,
    },
    {
      key: "about_photo",
      level: "opcional",
      label: "Segunda foto, no Sobre",
      ok: Boolean(aboutImage),
      hint: "Uma foto diferente da abertura deixa o Sobre mais pessoal.",
      href: `${base}/visual#fotos`,
      teamCanDo: false,
    },
    {
      key: "blog",
      level: "opcional",
      label: "Um artigo no blog",
      ok: document.blog.posts.length > 0,
      hint: "Artigos ajudam a ser encontrado no Google com o tempo.",
      href: `${base}/blog/new`,
      teamCanDo: false,
    },
  ];
  return { items, computedAt: new Date().toISOString() };
}

export type PublishSummary = {
  state: "draft" | "pending" | "in_progress" | "awaiting_approval" | "approved" | "live";
  essentialsDone: number;
  essentialsTotal: number;
  href: string;
  missing: Array<{ key: string; label: string; href: string }>;
};

/** Resumo para o menu e a faixa do topo: estado do pedido e itens essenciais. */
export function buildPublishSummary(input: {
  siteId: string;
  checklist: PublishChecklist;
  latest: PublicationRequest | null;
  isLive: boolean;
  hasPendingChanges: boolean;
}): PublishSummary {
  const essentials = input.checklist.items.filter((item) => item.level === "obrigatorio");
  const open = isOpenRequest(input.latest) ? input.latest : null;
  const state: PublishSummary["state"] = open
    ? (open.status as PublishSummary["state"])
    : input.isLive && !input.hasPendingChanges
      ? "live"
      : "draft";
  return {
    state,
    essentialsDone: essentials.filter((item) => item.ok).length,
    essentialsTotal: essentials.length,
    href: `/app/sites/${input.siteId}/publicar`,
    missing: essentials
      .filter((item) => !item.ok)
      .map((item) => ({ key: item.key, label: item.label, href: item.href })),
  };
}

/**
 * Pode enviar? Obrigatórios precisam estar ok, a não ser que a equipe vá
 * finalizar e o que falta seja algo que ela resolve (ex.: reescrever um
 * texto fora das regras), sempre com a aprovação do profissional depois.
 */
export function blockingItems(checklist: PublishChecklist, mode: PublicationMode): ChecklistItem[] {
  return checklist.items.filter(
    (item) => item.level === "obrigatorio" && !item.ok && !(mode === "team_finish" && item.teamCanDo),
  );
}
