import Link from "next/link";

import { updateBlogSettings } from "@/app/(admin)/admin/sites/blog-actions";
import { BlogPostList, type BlogListItem } from "@/app/(admin)/admin/sites/blog-post-list";
import { BlogSettingsForm } from "@/app/(admin)/admin/sites/blog-settings-form";
import { BlogIdeas } from "@/app/(admin)/admin/sites/blog-ideas";
import {
  IconBookOpen,
  IconMessageCircle,
  IconSearch,
  IconUser,
} from "@/components/portal/icons";
import { SegmentedTabs } from "@/components/portal/segmented-tabs";
import { PortalEmptyState } from "@/components/portal/portal-empty-state";
import { blogIdeas, readingStats } from "@/lib/sites/blog-helpers";
import { blogSettingsFromSiteSeo } from "@/lib/sites/post-queries";
import type { SiteDocument } from "@/lib/sites/document";
import type { SitePost } from "@/lib/sites/posts";
import type { SiteDetail } from "@/lib/sites/schema";
import { BlogMenuNotice } from "@/components/portal/blog-menu-notice";

type BlogStudioProps = {
  site: SiteDetail;
  posts: SitePost[];
  portal: "admin" | "app";
  previewDocument?: SiteDocument | null;
};

function stringItems(content: Record<string, unknown> | undefined, key: string): unknown[] {
  const value = content?.[key];
  return Array.isArray(value) ? value : [];
}

/**
 * Situação do artigo para quem escreve. "No site" vale quando o site foi
 * publicado depois da última edição do artigo pronto.
 */
function postState(post: SitePost, sitePublishedAt: string | null): BlogListItem["state"] {
  if (post.status !== "published") return "draft";
  if (!sitePublishedAt) return "ready";
  const live = new Date(post.updated_at).getTime() <= new Date(sitePublishedAt).getTime();
  if (live) return "live";
  // Já foi ao ar antes (tem data de publicação anterior ao site) e mudou depois.
  return post.published_at &&
    new Date(post.published_at).getTime() <= new Date(sitePublishedAt).getTime()
    ? "changed"
    : "ready";
}

/** Dias desde o artigo mais novo (null sem artigos). */
function daysSinceNewest(posts: SitePost[]): number | null {
  const now = Date.now();
  if (posts.length === 0) return null;
  const newest = Math.max(...posts.map((post) => new Date(post.created_at).getTime()));
  return Math.max(0, Math.floor((now - newest) / 86_400_000));
}

function rhythmText(days: number | null): { tone: "ok" | "nudge"; text: string } {
  if (days === null) {
    return { tone: "nudge", text: "Comece com um artigo sobre a dúvida que você mais ouve no consultório." };
  }
  const when = days === 0 ? "hoje" : days === 1 ? "ontem" : `há ${days} dias`;
  return days <= 30
    ? { tone: "ok", text: `Último artigo escrito ${when}. Bom ritmo: um por mês já mantém o site vivo no Google.` }
    : { tone: "nudge", text: `Último artigo escrito ${when}. Que tal um novo? Um por mês já mantém o site vivo no Google.` };
}

const WHY = [
  {
    icon: IconSearch,
    title: "Encontram você no Google",
    text: "Quem pesquisa “o que é burnout” pode cair no seu texto, e não no de outra pessoa.",
  },
  {
    icon: IconUser,
    title: "Conhecem como você pensa",
    text: "O paciente chega à primeira conversa já sabendo do seu jeito de cuidar.",
  },
  {
    icon: IconMessageCircle,
    title: "Viram contato",
    text: "Quem lê já está no seu site, a um clique de falar com você.",
  },
];

export function BlogStudio({ site, posts, portal, previewDocument }: BlogStudioProps) {
  const base = `${portal === "admin" ? "/admin/sites" : "/app/sites"}/${site.id}/blog`;
  const settings = blogSettingsFromSiteSeo(site.seo);
  const sections = site.home_page?.sections ?? [];
  const content = (key: string) =>
    sections.find((section) => section.module_key === key)?.content as
      | Record<string, unknown>
      | undefined;

  const areas = stringItems(content("specialties"), "items").filter(
    (item): item is string => typeof item === "string",
  );
  const faqQuestions = stringItems(content("faq"), "items")
    .map((item) =>
      item && typeof item === "object" ? (item as Record<string, unknown>).question : null,
    )
    .filter((question): question is string => typeof question === "string");
  const ideas = blogIdeas({
    areas,
    faqQuestions,
    existingTitles: posts.map((post) => post.title),
  });

  const items: BlogListItem[] = posts.map((post) => ({
    id: post.id,
    title: post.title,
    excerpt: post.excerpt,
    coverUrl: post.cover_image_url,
    topic:
      typeof post.seo.category === "string" && post.seo.category.trim()
        ? post.seo.category.trim()
        : null,
    ready: post.status === "published",
    state: postState(post, site.published_at),
    updatedLabel: `Atualizado em ${new Date(post.updated_at).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
    })}`,
    minutes: readingStats(post.body_markdown).minutes,
    href: `${base}/${post.id}`,
  }));

  const rhythm = rhythmText(daysSinceNewest(posts));

  const articles = (
    <div className="blog-studio">
      <section className="blog-why" aria-label="Por que escrever artigos">
        <ul className="blog-why-list">
          {WHY.map(({ icon: Icon, title, text }) => (
            <li key={title}>
              <span className="blog-why-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <span className="blog-why-text">
                <strong>{title}</strong>
                <span>{text}</span>
              </span>
            </li>
          ))}
        </ul>
        <p className="blog-why-rhythm" data-tone={rhythm.tone}>
          {rhythm.text}
        </p>
      </section>
      {posts.length === 0 ? (
        <PortalEmptyState
          icon={IconBookOpen}
          title="Escreva o seu primeiro artigo"
          description="Artigos ajudam o seu site a ser encontrado no Google e mostram como você pensa e trabalha."
          action={
            <Link href={`${base}/new`} className="portal-btn portal-btn-primary portal-btn-sm">
              Escrever artigo
            </Link>
          }
        />
      ) : (
        <BlogPostList items={items} />
      )}
      {ideas.length > 0 ? <BlogIdeas ideas={ideas} base={base} /> : null}
    </div>
  );

  const pageSettings = (
    <div className="blog-studio">
      <p className="blog-page-lead">
        O topo da página que lista os seus artigos no site: título, imagem e um texto de
        apresentação.
      </p>
      <BlogSettingsForm
        action={updateBlogSettings.bind(null, site.id, portal)}
        siteId={site.id}
        initialTitle={settings.title}
        initialIntro={settings.intro}
        initialImage={settings.image}
        initialImageUrl={settings.imageUrl}
        initialLook={settings.look}
        previewDocument={previewDocument}
        previewBasePath={`/preview/${site.id}`}
      />
    </div>
  );

  const published = posts.filter((post) => post.status === "published");
  const drafts = posts.filter((post) => post.status !== "published");

  return (
    <>
      <BlogMenuNotice
        publishedCount={published.length}
        draftCount={drafts.length}
        draftHref={drafts[0] ? `${base}/${drafts[0].id}` : undefined}
        newHref={`${base}/new`}
      />
      <SegmentedTabs
      label="Blog"
      tabs={[
        { key: "artigos", label: "Artigos", count: posts.length || undefined, content: articles },
        { key: "pagina", label: "Página do blog", content: pageSettings },
      ]}
      />
    </>
  );
}
