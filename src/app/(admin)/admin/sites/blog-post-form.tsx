"use client";

import { useActionState, useMemo, useState, type ReactNode } from "react";

import { type BlogActionState } from "@/app/(admin)/admin/sites/blog-actions";
import { buildLiveBlogPost } from "@/components/site-editor/build-live-blog-post";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import { Markdown } from "@/lib/markdown";
import type { SiteDocument, SiteDocumentBlogPost } from "@/lib/sites/document";
import { suggestPostSlug, type SitePost } from "@/lib/sites/posts";
import { useActionToast } from "@/components/portal/toast";

type MobileTab = "edit" | "preview";

type BlogPostFormProps = {
  action: (
    state: BlogActionState,
    formData: FormData,
  ) => Promise<BlogActionState>;
  post?: SitePost | null;
  deleteAction?: () => Promise<BlogActionState>;
  cancelHref: string;
  previewDocument: SiteDocument;
  previewBasePath: string;
  fullPreviewHref?: string;
  header?: ReactNode;
};

const initialState: BlogActionState = {};

export function BlogPostForm({
  action,
  post,
  deleteAction,
  cancelHref,
  previewDocument,
  previewBasePath,
  fullPreviewHref,
  header,
}: BlogPostFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  useActionToast(pending, state, "Artigo salvo");
  const [mobileTab, setMobileTab] = useState<MobileTab>("edit");
  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(
    post?.cover_image_url ?? "",
  );
  const [body, setBody] = useState(post?.body_markdown ?? "");
  const [seoTitle, setSeoTitle] = useState(
    typeof post?.seo.title === "string" ? post.seo.title : "",
  );
  const [seoDescription, setSeoDescription] = useState(
    typeof post?.seo.description === "string" ? post.seo.description : "",
  );
  const [deleteState, setDeleteState] = useState<BlogActionState>({});
  const [deleting, setDeleting] = useState(false);

  const basePost = useMemo<SiteDocumentBlogPost | null>(() => {
    if (!post) {
      return null;
    }
    return {
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      body_markdown: post.body_markdown,
      cover_image_url: post.cover_image_url,
      published_at: post.published_at,
      seo: post.seo,
    };
  }, [post]);

  const livePost = useMemo(
    () =>
      buildLiveBlogPost(
        {
          title,
          slug,
          excerpt,
          body_markdown: body,
          cover_image_url: coverImageUrl,
          seo_title: seoTitle,
          seo_description: seoDescription,
        },
        basePost,
      ),
    [
      title,
      slug,
      excerpt,
      body,
      coverImageUrl,
      seoTitle,
      seoDescription,
      basePost,
    ],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-center gap-2 border-b border-[var(--portal-line)] bg-white px-5 py-2 lg:hidden">
        <TabButton
          active={mobileTab === "edit"}
          onClick={() => setMobileTab("edit")}
        >
          Editar artigo
        </TabButton>
        <TabButton
          active={mobileTab === "preview"}
          onClick={() => setMobileTab("preview")}
        >
          Prévia ao vivo
        </TabButton>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(22rem,29rem)_minmax(0,1fr)] xl:grid-cols-[minmax(25rem,33rem)_minmax(0,1fr)]">
        <div
          className={`min-h-0 overflow-y-auto px-5 pb-8 pt-5 sm:px-6 ${
            mobileTab === "edit" ? "block" : "hidden lg:block"
          }`}
        >
          <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
            {header}

            <form action={formAction} className="portal-section">
              {state.error ? (
                <p role="alert" className="portal-error">
                  {state.error}
                </p>
              ) : null}

              <Field
                id="title"
                label="Título do artigo"
                error={state.fieldErrors?.title?.[0]}
              >
                <input
                  id="title"
                  name="title"
                  required
                  value={title}
                  onChange={(event) => {
                    const next = event.target.value;
                    setTitle(next);
                    if (!slugTouched) {
                      setSlug(suggestPostSlug(next));
                    }
                  }}
                  className="portal-input"
                />
              </Field>

              <Field
                id="slug"
                label="Slug da URL"
                error={state.fieldErrors?.slug?.[0]}
              >
                <input
                  id="slug"
                  name="slug"
                  required
                  value={slug}
                  onChange={(event) => {
                    setSlugTouched(true);
                    setSlug(event.target.value);
                  }}
                  className="portal-input"
                />
              </Field>

              <Field
                id="excerpt"
                label="Resumo (exibido na listagem)"
                error={state.fieldErrors?.excerpt?.[0]}
              >
                <textarea
                  id="excerpt"
                  name="excerpt"
                  rows={3}
                  value={excerpt}
                  onChange={(event) => setExcerpt(event.target.value)}
                  className="portal-input"
                />
              </Field>

              <Field
                id="cover_image_url"
                label="Imagem de capa (URL pública)"
                error={state.fieldErrors?.cover_image_url?.[0]}
              >
                <input
                  id="cover_image_url"
                  name="cover_image_url"
                  value={coverImageUrl}
                  onChange={(event) => setCoverImageUrl(event.target.value)}
                  className="portal-input"
                  placeholder="https://exemplo.com/foto-de-capa.jpg"
                />
                <p className="portal-hint">
                  Aparece no card da listagem e no topo do artigo.
                </p>
              </Field>

              <Field
                id="body_markdown"
                label="Conteúdo (Markdown)"
                error={state.fieldErrors?.body_markdown?.[0]}
              >
                <textarea
                  id="body_markdown"
                  name="body_markdown"
                  rows={14}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  className="portal-input font-mono text-[13px] leading-relaxed"
                />
                <details className="seo-guide mt-1">
                  <summary>Prévia rápida do Markdown</summary>
                  <div className="px-4 pb-4 pt-1">
                    {body.trim() ? (
                      <div className="site-md-preview text-sm text-[var(--portal-ink-soft)]">
                        <Markdown source={body} />
                      </div>
                    ) : (
                      <p className="portal-hint">
                        Digite o conteúdo acima para visualizar a formatação.
                      </p>
                    )}
                  </div>
                </details>
              </Field>

              <Field id="status" label="Status do artigo">
                <select
                  id="status"
                  name="status"
                  defaultValue={post?.status ?? "draft"}
                  className="portal-input"
                >
                  <option value="draft">Rascunho</option>
                  <option value="published">
                    Pronto para publicar no site
                  </option>
                </select>
                <p className="portal-hint">
                  Posts prontos entram no ar na próxima publicação do site.
                </p>
              </Field>

              <div className="grid gap-4 sm:grid-cols-2">
                <Field id="seo_title" label="SEO · título">
                  <input
                    id="seo_title"
                    name="seo_title"
                    value={seoTitle}
                    onChange={(event) => setSeoTitle(event.target.value)}
                    className="portal-input"
                  />
                </Field>
                <Field id="seo_description" label="SEO · descrição">
                  <input
                    id="seo_description"
                    name="seo_description"
                    value={seoDescription}
                    onChange={(event) => setSeoDescription(event.target.value)}
                    className="portal-input"
                  />
                </Field>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={pending}
                  className="portal-btn portal-btn-primary"
                >
                  {pending ? "Salvando…" : "Salvar post"}
                </button>
                <a href={cancelHref} className="portal-btn portal-btn-ghost">
                  Voltar
                </a>
              </div>
            </form>

            {deleteAction ? (
              <div className="portal-card border-[rgba(168,42,42,0.22)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="m-0 text-sm font-semibold text-[var(--portal-danger)]">
                      Zona de exclusão
                    </p>
                    <p className="portal-hint">
                      Remove este artigo permanentemente do rascunho.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={async () => {
                      if (
                        !window.confirm(
                          "Excluir este post permanentemente do rascunho?",
                        )
                      ) {
                        return;
                      }
                      setDeleting(true);
                      const result = await deleteAction();
                      setDeleteState(result);
                      setDeleting(false);
                    }}
                    className="portal-btn portal-btn-danger portal-btn-sm"
                  >
                    {deleting ? "Excluindo…" : "Excluir post"}
                  </button>
                </div>
                {deleteState.error ? (
                  <p className="portal-error mt-3">{deleteState.error}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div
          className={`min-h-[70vh] border-t border-[var(--portal-line)] bg-[var(--portal-paper-subtle)] px-3 pb-3 pt-1 lg:sticky lg:top-[58px] lg:h-[calc(100dvh-58px)] lg:max-h-[calc(100dvh-58px)] lg:border-t-0 lg:border-l ${
            mobileTab === "preview" ? "block" : "hidden lg:block"
          }`}
        >
          <LiveSitePreview
            document={previewDocument}
            post={livePost}
            previewBasePath={previewBasePath}
            fullPreviewHref={fullPreviewHref}
            badge="Blog · ao vivo"
            className="h-full"
          />
        </div>
      </div>

      <style>{`
        .site-md-preview h2 { font-size: 1.2rem; font-weight: 600; margin: 1.15rem 0 0.45rem; }
        .site-md-preview h3 { font-size: 1.02rem; font-weight: 600; margin: 0.9rem 0 0.35rem; }
        .site-md-preview p, .site-md-preview li { line-height: 1.65; margin: 0.5rem 0; }
        .site-md-preview ul { padding-left: 1.2rem; list-style: disc; }
        .site-md-preview ol { padding-left: 1.2rem; list-style: decimal; }
        .site-md-preview blockquote { border-left: 2px solid var(--portal-sage); padding-left: 0.85rem; color: var(--portal-muted); margin: 0.75rem 0; }
        .site-md-preview a { text-decoration: underline; }
        .site-md-preview code { font-size: 0.85em; background: rgba(0,0,0,0.06); padding: 0.1em 0.3em; border-radius: 4px; }
      `}</style>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg px-3 py-1.5 text-sm font-semibold transition"
      style={
        active
          ? { background: "#161412", color: "#fffdf9" }
          : { color: "#6e675e" }
      }
    >
      {children}
    </button>
  );
}

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="portal-label">
      <label htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="portal-error">{error}</p> : null}
    </div>
  );
}
