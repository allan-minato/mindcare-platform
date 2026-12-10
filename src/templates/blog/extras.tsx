import { ownerPhotoWithFocus } from "@/lib/sites/blog-page";
import type { SiteDocument, SiteDocumentBlogPost } from "@/lib/sites/document";
import { professionalDisplayName } from "@/lib/sites/document";
import { formatCouncil, siteHref } from "@/templates/shared";

/**
 * Blocos do blog que valem para todos os modelos: quem escreveu, "Leia
 * também" e "Últimos artigos" na página inicial. Herdam fontes e cores do
 * modelo (`--lay-accent`, `--lay-radius`), então não destoam de nenhum.
 */

const dateFormat = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

function postDate(post: SiteDocumentBlogPost): string | null {
  if (!post.published_at) return null;
  const date = new Date(post.published_at);
  return Number.isNaN(date.getTime()) ? null : dateFormat.format(date);
}

function postTopic(post: SiteDocumentBlogPost): string | null {
  const value = post.seo.category;
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

/** Primeiras frases da bio, até ~220 caracteres. */
function shortBio(bio: string | null | undefined): string | null {
  const text = bio?.replace(/\s+/g, " ").trim();
  if (!text) return null;
  if (text.length <= 220) return text;
  const cut = text.slice(0, 220);
  const end = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
  return end > 80 ? cut.slice(0, end + 1) : `${cut.replace(/\s+\S*$/, "")}…`;
}

const longDate = new Intl.DateTimeFormat("pt-BR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});

/** "Atualizado em…" quando o artigo foi editado pelo menos um dia depois de publicado. */
export function postUpdatedLabel(post: SiteDocumentBlogPost): string | null {
  if (!post.updated_at || !post.published_at) return null;
  const updated = new Date(post.updated_at);
  const published = new Date(post.published_at);
  if (Number.isNaN(updated.getTime()) || Number.isNaN(published.getTime())) return null;
  if (updated.getTime() - published.getTime() < 24 * 60 * 60 * 1000) return null;
  return `Artigo atualizado em ${longDate.format(updated)}.`;
}

/** Nota de atualização solta (para modelos com quadro de autor próprio). */
export function BlogUpdatedNote({ post }: { post: SiteDocumentBlogPost }) {
  const label = postUpdatedLabel(post);
  return label ? <p className="blogx-updated">{label}</p> : null;
}

/** Quadro de quem escreveu, no fim do artigo. */
export function BlogAuthorBox({
  document,
  post,
  basePath = "",
}: {
  document: SiteDocument;
  post?: SiteDocumentBlogPost;
  basePath?: string;
}) {
  const updatedLabel = post ? postUpdatedLabel(post) : null;
  const pro = document.professional;
  const name = professionalDisplayName(pro);
  const credential = formatCouncil(pro);
  const role = [pro.specialty?.trim(), credential].filter(Boolean).join(" · ");
  const bio = shortBio(pro.bio);
  const aboutKey = document.pages
    .flatMap((page) => page.sections)
    .find((section) => section.module === "about")?.key;
  const photo = ownerPhotoWithFocus(document);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  return (
    <aside className="blogx-author" aria-label="Quem escreveu">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo.url} alt="" className="blogx-author-photo" style={photo.style} />
      ) : (
        <span className="blogx-author-photo blogx-author-initials" aria-hidden="true">
          {initials}
        </span>
      )}
      <div className="blogx-author-text">
        <span className="blogx-eyebrow">Quem escreveu</span>
        <strong className="blogx-author-name">{name}</strong>
        {role ? <span className="blogx-author-role">{role}</span> : null}
        {bio ? <p className="blogx-author-bio">{bio}</p> : null}
        {updatedLabel ? <p className="blogx-updated">{updatedLabel}</p> : null}
        <a href={siteHref(aboutKey ? `/#${aboutKey}` : "/", basePath)} className="blogx-link">
          Conhecer o meu trabalho <span aria-hidden="true">→</span>
        </a>
      </div>
    </aside>
  );
}

/** Até três outros artigos, primeiro os do mesmo assunto. */
export function BlogRelated({
  document,
  post,
  basePath = "",
}: {
  document: SiteDocument;
  post: SiteDocumentBlogPost;
  basePath?: string;
}) {
  const topic = postTopic(post)?.toLowerCase();
  const others = document.blog.posts.filter((item) => item.slug !== post.slug);
  const sameTopic = topic ? others.filter((item) => postTopic(item)?.toLowerCase() === topic) : [];
  const picks = [...sameTopic, ...others.filter((item) => !sameTopic.includes(item))].slice(0, 3);
  if (picks.length === 0) return null;

  return (
    <section className="blogx-related" aria-label="Leia também">
      <span className="blogx-eyebrow">Leia também</span>
      <PostCards posts={picks} basePath={basePath} />
    </section>
  );
}

/** "Últimos artigos" na página inicial; some quando ainda não há artigos. */
export function BlogLatest({
  document,
  basePath = "",
}: {
  document: SiteDocument;
  basePath?: string;
}) {
  const { blog } = document;
  if (!blog.enabled || blog.posts.length === 0) return null;
  const title = blog.title && blog.title !== "Blog" ? blog.title : "Últimos artigos";

  return (
    <section id="blog" className="blogx-latest">
      <div className="blogx-latest-inner">
        <header className="blogx-latest-head">
          <div>
            <span className="blogx-eyebrow">Blog</span>
            <h2 className="blogx-latest-title">{title}</h2>
            {blog.intro ? <p className="blogx-latest-intro">{blog.intro}</p> : null}
          </div>
          <a href={siteHref("/blog", basePath)} className="blogx-link">
            Todos os artigos <span aria-hidden="true">→</span>
          </a>
        </header>
        <PostCards posts={blog.posts.slice(0, 3)} basePath={basePath} />
      </div>
    </section>
  );
}

function PostCards({ posts, basePath }: { posts: SiteDocumentBlogPost[]; basePath: string }) {
  return (
    <div className="blogx-cards" data-count={posts.length}>
      {posts.map((item) => {
        const date = postDate(item);
        const topic = postTopic(item);
        return (
          <a key={item.slug} href={siteHref(`/blog/${item.slug}`, basePath)} className="blogx-card">
            {item.cover_image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.cover_image_url} alt="" className="blogx-card-cover" loading="lazy" />
            ) : null}
            <span className="blogx-card-meta">{[topic, date].filter(Boolean).join(" · ")}</span>
            <strong className="blogx-card-title">{item.title}</strong>
            {item.excerpt ? <span className="blogx-card-excerpt">{item.excerpt}</span> : null}
          </a>
        );
      })}
    </div>
  );
}

/**
 * Onde entra "Últimos artigos" na página inicial: antes das dúvidas, ou do
 * contato quando não há dúvidas. Sem nenhum dos dois, vai no fim.
 */
export function latestPostsAnchor(sections: Array<{ key: string; module: string }>): string | null {
  return (
    sections.find((section) => section.module === "faq")?.key ??
    sections.find((section) => section.module === "contact")?.key ??
    null
  );
}

export const blogExtrasCss = `
.blogx-eyebrow {
  display: block;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--lay-accent, currentColor);
}
.blogx-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-weight: 600;
  color: inherit;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--lay-accent, currentColor) 55%, transparent);
  text-underline-offset: 4px;
}
.blogx-link:hover { text-decoration-color: currentColor; }

.blogx-author {
  display: flex;
  gap: 1.25rem;
  align-items: flex-start;
  margin: 3rem 0 0;
  padding: 1.5rem;
  border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  border-radius: var(--lay-radius, 14px);
  background: color-mix(in srgb, var(--lay-accent, currentColor) 6%, transparent);
}
.blogx-author-photo {
  flex: none;
  width: 4.5rem;
  height: 4.5rem;
  border-radius: 999px;
  object-fit: cover;
}
.blogx-author-initials {
  display: grid;
  place-items: center;
  background: var(--lay-accent, currentColor);
  color: var(--lay-on-accent, #fff);
  font-weight: 700;
  font-size: 1.2rem;
}
.blogx-author-text { display: grid; gap: 0.3rem; min-width: 0; }
.blogx-author-name { font-family: var(--lay-display, inherit); font-size: 1.25rem; font-weight: 500; line-height: 1.25; }
.blogx-author-role { font-size: 0.9rem; opacity: 0.72; }
.blogx-author-bio { margin: 0.35rem 0 0.25rem; font-size: 0.95rem; line-height: 1.6; opacity: 0.86; }
@media (max-width: 560px) {
  .blogx-author { flex-direction: column; }
}

.blogx-updated { margin: 0.2rem 0; font-size: 0.85rem; opacity: 0.7; }
.blogx-related { margin: 3rem 0 0; display: grid; gap: 1rem; }

.blogx-cards {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}
.blogx-card {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1.15rem;
  border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  border-radius: var(--lay-radius, 14px);
  background: color-mix(in srgb, currentColor 3%, transparent);
  color: inherit;
  text-decoration: none;
  transition: border-color 0.2s ease, transform 0.2s ease;
}
.blogx-card:hover {
  border-color: var(--lay-accent, currentColor);
  transform: translateY(-2px);
}
.blogx-card-cover {
  width: calc(100% + 2.3rem);
  margin: -1.15rem -1.15rem 0.4rem;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: var(--lay-radius, 14px) var(--lay-radius, 14px) 0 0;
}
.blogx-card-meta {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--lay-accent, currentColor);
}
.blogx-card-meta:empty { display: none; }
.blogx-card-title { font-family: var(--lay-display, inherit); font-size: 1.2rem; font-weight: 500; line-height: 1.3; }
.blogx-card-excerpt {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 0.92rem;
  line-height: 1.55;
  opacity: 0.78;
}

.blogx-latest { padding: clamp(3rem, 7vw, 5.5rem) 0; }
.blogx-latest-inner {
  width: min(100% - 2.5rem, 1200px - 6rem);
  margin-inline: auto;
  display: grid;
  gap: 1.75rem;
}
.blogx-latest-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 2rem;
}
.blogx-latest-title {
  margin: 0.4rem 0 0;
  font-family: var(--lay-display, inherit);
  font-weight: 500;
  font-size: clamp(1.7rem, 3.4vw, 2.5rem);
  line-height: 1.12;
}
.blogx-latest-intro { margin: 0.6rem 0 0; max-width: 42rem; opacity: 0.8; line-height: 1.6; }
`;
