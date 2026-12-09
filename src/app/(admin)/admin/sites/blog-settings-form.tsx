"use client";

import { useActionState, useMemo, useState } from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { type BlogActionState } from "@/app/(admin)/admin/sites/blog-actions";
import { SegmentedControl } from "@/components/portal/segmented-tabs";
import { useActionToast } from "@/components/portal/toast";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type { SiteDocument } from "@/lib/sites/document";
import { BLOG_DEFAULT_TITLE } from "@/templates/blog/index-page";

type ImageMode = "profile" | "custom" | "none";

type BlogSettingsFormProps = {
  action: (
    state: BlogActionState,
    formData: FormData,
  ) => Promise<BlogActionState>;
  siteId: string;
  initialTitle: string;
  initialIntro: string;
  initialImage: ImageMode;
  initialImageUrl: string;
  /** Documento da prévia; sem ele, o formulário aparece sem a prévia ao vivo. */
  previewDocument?: SiteDocument | null;
  previewBasePath: string;
};

const initialState: BlogActionState = {};

export function BlogSettingsForm({
  action,
  siteId,
  initialTitle,
  initialIntro,
  initialImage,
  initialImageUrl,
  previewDocument,
  previewBasePath,
}: BlogSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  useActionToast(pending, state, "Página do blog salva");

  // "Blog" é o padrão antigo do banco: no formulário vira campo vazio.
  const [title, setTitle] = useState(initialTitle === "Blog" ? "" : initialTitle);
  const [intro, setIntro] = useState(initialIntro);
  const [image, setImage] = useState<ImageMode>(initialImage);
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const hasProfilePhoto = Boolean(previewDocument?.professional.photo_url);
  // Compara com o que está salvo (as props voltam atualizadas depois de salvar).
  const dirty =
    title.trim() !== (initialTitle === "Blog" ? "" : initialTitle).trim() ||
    intro.trim() !== initialIntro.trim() ||
    image !== initialImage ||
    imageUrl !== initialImageUrl;

  const document = useMemo(() => {
    if (!previewDocument) return null;
    const seo = previewDocument.site.seo as Record<string, unknown>;
    const currentBlog =
      seo.blog && typeof seo.blog === "object" ? (seo.blog as Record<string, unknown>) : {};
    return {
      ...previewDocument,
      site: {
        ...previewDocument.site,
        seo: { ...seo, blog: { ...currentBlog, image, image_url: imageUrl } },
      },
      blog: { ...previewDocument.blog, title: title.trim() || "Blog", intro: intro.trim() },
    } satisfies SiteDocument;
  }, [previewDocument, title, intro, image, imageUrl]);

  return (
    <div className="blog-page-editor" data-unsaved={dirty ? "true" : undefined}>
      <form action={formAction} className="blog-page-form">
        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}
        <input type="hidden" name="image" value={image} />
        <input type="hidden" name="image_url" value={imageUrl} />

        <div className="portal-label" data-tour="blog-titulo">
          <label htmlFor="blog-title">Título</label>
          <input
            id="blog-title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={BLOG_DEFAULT_TITLE}
            className="portal-input"
          />
          <p className="portal-hint">
            Em branco, o site usa “{BLOG_DEFAULT_TITLE}”.
          </p>
          {state.fieldErrors?.title?.[0] ? (
            <p className="portal-error">{state.fieldErrors.title[0]}</p>
          ) : null}
        </div>

        <div className="portal-label" data-tour="blog-imagem">
          <span>Imagem do topo</span>
          <SegmentedControl<ImageMode>
            label="Imagem do topo"
            size="sm"
            value={image}
            onChange={setImage}
            options={[
              { value: "profile", label: "Sua foto" },
              { value: "custom", label: "Outra imagem" },
              { value: "none", label: "Sem imagem" },
            ]}
          />
          {image === "profile" ? (
            <p className="portal-hint">
              {hasProfilePhoto
                ? "Usa a foto do seu perfil, a mesma do início do site."
                : "Você ainda não tem foto no perfil. Envie uma em “Outra imagem” ou deixe sem imagem."}
            </p>
          ) : null}
          {image === "custom" ? (
            <>
              <ImageUploadField
                label="Imagem"
                value={imageUrl}
                onChange={setImageUrl}
                target={{ kind: "site", siteId }}
              />
              <p className="portal-hint">
                Uma foto sua trabalhando, lendo ou no consultório funciona bem. Formato deitado.
              </p>
            </>
          ) : null}
        </div>

        <div className="portal-label" data-tour="blog-apresentacao">
          <label htmlFor="blog-intro">Texto de apresentação</label>
          <textarea
            id="blog-intro"
            name="intro"
            rows={4}
            value={intro}
            onChange={(event) => setIntro(event.target.value)}
            placeholder="Ex.: Textos que partem do que você vive no dia a dia e chegam à explicação, sem fórmulas prontas."
            className="portal-input"
          />
          <p className="portal-hint">Aparece logo abaixo da imagem. Duas ou três frases bastam.</p>
        </div>

        <div data-tour="blog-salvar">
          <button
            type="submit"
            disabled={pending}
            className="portal-btn portal-btn-primary"
          >
            {pending ? "Salvando…" : "Salvar página do blog"}
          </button>
        </div>
      </form>

      {document ? (
        <div className="blog-page-preview" data-tour="blog-previa">
          <LiveSitePreview
            document={document}
            view="blog"
            previewBasePath={previewBasePath}
            fullPreviewHref={`${previewBasePath}/blog`}
            badge="Prévia da página do blog"
            fillHeight
            fillToScreenBottom
          />
        </div>
      ) : null}
    </div>
  );
}
