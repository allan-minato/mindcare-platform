import Link from "next/link";

import { updateBlogSettings } from "@/app/(admin)/admin/sites/blog-actions";
import { BlogPostList, type BlogListItem } from "@/app/(admin)/admin/sites/blog-post-list";
import { BlogSettingsForm } from "@/app/(admin)/admin/sites/blog-settings-form";
import { PortalSection } from "@/components/portal";
import { IconBookOpen, IconPlus } from "@/components/portal/icons";
import { PortalEmptyState } from "@/components/portal/portal-empty-state";
import { blogIdeas, readingStats } from "@/lib/sites/blog-helpers";
import { blogSettingsFromSiteSeo } from "@/lib/sites/post-queries";
import type { SitePost } from "@/lib/sites/posts";
import type { SiteDetail } from "@/lib/sites/schema";

type BlogStudioProps = {
  site: SiteDetail;
  posts: SitePost[];
  portal: "admin" | "app";
};

function stringItems(content: Record<string, unknown> | undefined, key: string): unknown[] {
  const value = content?.[key];
  return Array.isArray(value) ? value : [];
}

export function BlogStudio({ site, posts, portal }: BlogStudioProps) {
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
    ready: post.status === "published",
    updatedLabel: `Atualizado em ${new Date(post.updated_at).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "short",
    })}`,
    minutes: readingStats(post.body_markdown).minutes,
    href: `${base}/${post.id}`,
  }));

  return (
    <div className="blog-studio">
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

      {ideas.length > 0 ? (
        <section className="blog-ideas" aria-label="Ideias de artigos">
          <span className="mc-group-title">Ideias para os próximos artigos</span>
          <div className="mc-group">
            {ideas.map((idea) => (
              <Link
                key={idea}
                href={`${base}/new?titulo=${encodeURIComponent(idea)}`}
                className="mc-row mc-row-link"
              >
                <span className="mc-row-badge" aria-hidden="true">
                  <IconPlus size={14} />
                </span>
                <span className="mc-row-text">
                  <span className="mc-row-title">{idea}</span>
                </span>
              </Link>
            ))}
          </div>
          <p className="blog-ideas-foot">
            Tiradas das suas áreas de atuação e das perguntas frequentes do site.
            Toque numa ideia para começar o artigo com esse título.
          </p>
        </section>
      ) : null}

      <PortalSection
        title="Página do blog"
        description="O título e a introdução que aparecem no topo da lista de artigos do site."
      >
        <details className="blog-settings">
          <summary>
            <span className="blog-settings-current">{settings.title || "Blog"}</span>
            <span className="blog-settings-edit">Editar</span>
          </summary>
          <BlogSettingsForm
            action={updateBlogSettings.bind(null, site.id, portal)}
            initialTitle={settings.title}
            initialIntro={settings.intro}
          />
        </details>
      </PortalSection>
    </div>
  );
}
