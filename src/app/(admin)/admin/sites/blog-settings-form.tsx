"use client";

import { useActionState, useMemo, useRef, useState } from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { type BlogActionState } from "@/app/(admin)/admin/sites/blog-actions";
import { SegmentedControl } from "@/components/portal/segmented-tabs";
import { useActionToast } from "@/components/portal/toast";
import { useUnsavedChanges } from "@/components/portal/use-unsaved-changes";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import {
  BLOG_LIST_LAYOUT_OPTIONS,
  type BlogListLayout,
  type BlogPageLook,
  type BlogTextSize,
  ownerPhoto,
} from "@/lib/sites/blog-page";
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
  initialLook: BlogPageLook;
  /** Documento da prévia; sem ele, o formulário aparece sem a prévia ao vivo. */
  previewDocument?: SiteDocument | null;
  previewBasePath: string;
};

const initialState: BlogActionState = {};

const SIZE_OPTIONS: { value: BlogTextSize; label: string }[] = [
  { value: "menor", label: "Menor" },
  { value: "padrao", label: "Padrão" },
  { value: "maior", label: "Maior" },
];

export function BlogSettingsForm({
  action,
  siteId,
  initialTitle,
  initialIntro,
  initialImage,
  initialImageUrl,
  initialLook,
  previewDocument,
  previewBasePath,
}: BlogSettingsFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  // "Blog" é o padrão antigo do banco: no formulário vira campo vazio.
  const [title, setTitle] = useState(initialTitle === "Blog" ? "" : initialTitle);
  const [intro, setIntro] = useState(initialIntro);
  const [image, setImage] = useState<ImageMode>(initialImage);
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [titleSize, setTitleSize] = useState<BlogTextSize>(initialLook.titleSize);
  const [introSize, setIntroSize] = useState<BlogTextSize>(initialLook.introSize);
  const [listLayout, setListLayout] = useState<BlogListLayout>(initialLook.listLayout);
  const profilePhoto = previewDocument ? ownerPhoto(previewDocument) : null;
  // Compara com o que está salvo (as props voltam atualizadas depois de salvar).
  const dirty =
    title.trim() !== (initialTitle === "Blog" ? "" : initialTitle).trim() ||
    intro.trim() !== initialIntro.trim() ||
    image !== initialImage ||
    imageUrl !== initialImageUrl ||
    titleSize !== initialLook.titleSize ||
    introSize !== initialLook.introSize ||
    listLayout !== initialLook.listLayout;

  // Salva sozinho poucos segundos depois de cada mudança, como nos outros editores.
  const formRef = useRef<HTMLFormElement>(null);
  const { shortcutLabel, shortcutTitle, autoSubmitted, markManualSave } = useUnsavedChanges(
    dirty,
    pending,
    formRef,
    {
      changeKey: JSON.stringify([title, intro, image, imageUrl, titleSize, introSize, listLayout]),
    },
  );
  useActionToast(pending, state, () =>
    autoSubmitted.current ? null : "Página do blog salva no rascunho",
  );

  function discardChanges() {
    setTitle(initialTitle === "Blog" ? "" : initialTitle);
    setIntro(initialIntro);
    setImage(initialImage);
    setImageUrl(initialImageUrl);
    setTitleSize(initialLook.titleSize);
    setIntroSize(initialLook.introSize);
    setListLayout(initialLook.listLayout);
  }

  const document = useMemo(() => {
    if (!previewDocument) return null;
    const seo = previewDocument.site.seo as Record<string, unknown>;
    const currentBlog =
      seo.blog && typeof seo.blog === "object" ? (seo.blog as Record<string, unknown>) : {};
    return {
      ...previewDocument,
      site: {
        ...previewDocument.site,
        seo: {
          ...seo,
          blog: {
            ...currentBlog,
            image,
            image_url: imageUrl,
            title_size: titleSize,
            intro_size: introSize,
            list_layout: listLayout,
          },
        },
      },
      blog: { ...previewDocument.blog, title: title.trim() || "Blog", intro: intro.trim() },
    } satisfies SiteDocument;
  }, [previewDocument, title, intro, image, imageUrl, titleSize, introSize, listLayout]);

  return (
    <div className="blog-page-editor" data-unsaved={dirty ? "true" : undefined}>
      <form ref={formRef} action={formAction} className="blog-page-form">
        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}
        <input type="hidden" name="image" value={image} />
        <input type="hidden" name="image_url" value={imageUrl} />
        <input type="hidden" name="title_size" value={titleSize} />
        <input type="hidden" name="intro_size" value={introSize} />
        <input type="hidden" name="list_layout" value={listLayout} />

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
          <div className="blog-size-row">
            <span className="blog-size-label">Tamanho</span>
            <SegmentedControl<BlogTextSize>
              label="Tamanho do título"
              size="sm"
              value={titleSize}
              onChange={setTitleSize}
              options={SIZE_OPTIONS}
            />
          </div>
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
            profilePhoto ? (
              <div className="blog-photo-current">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={profilePhoto} alt="" />
                <p className="portal-hint">A mesma foto do início do site.</p>
              </div>
            ) : (
              <p className="portal-hint">
                Você ainda não tem foto no site. Envie uma em “Outra imagem” ou deixe sem imagem.
              </p>
            )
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
          <div className="blog-size-row">
            <span className="blog-size-label">Tamanho</span>
            <SegmentedControl<BlogTextSize>
              label="Tamanho do texto de apresentação"
              size="sm"
              value={introSize}
              onChange={setIntroSize}
              options={SIZE_OPTIONS}
            />
          </div>
        </div>

        <div className="portal-label" data-tour="blog-lista">
          <span>Como os artigos aparecem</span>
          <SegmentedControl<BlogListLayout>
            label="Como os artigos aparecem"
            size="sm"
            value={listLayout}
            onChange={setListLayout}
            options={BLOG_LIST_LAYOUT_OPTIONS.map(({ value, label }) => ({ value, label }))}
          />
          <p className="portal-hint">
            {BLOG_LIST_LAYOUT_OPTIONS.find((option) => option.value === listLayout)?.hint}
          </p>
        </div>

        <div
          className="mc-editor-savebar theme-savebar"
          data-tour="blog-salvar"
          data-dirty={dirty && !pending ? "true" : undefined} data-saving={pending ? "true" : undefined}
        >
          <div className="mc-editor-savebar-status">
            <span
              className={`mc-editor-savebar-dot${dirty ? " mc-editor-savebar-dot-dirty" : ""}`}
              aria-hidden="true"
            />
            <span>
              {pending
                ? "Salvando no rascunho…"
                : dirty
                  ? "Alterações feitas · salvando em instantes"
                  : "Tudo salvo no rascunho"}
            </span>
          </div>
          <div className="theme-savebar-actions">
            {dirty && !pending ? (
              <button type="button" onClick={discardChanges} className="theme-savebar-discard">
                Descartar
              </button>
            ) : null}
            <button
              type="submit"
              disabled={pending || !dirty}
              onClick={markManualSave}
              className="portal-btn portal-btn-primary portal-btn-sm"
              title={`Salvar página do blog agora (${shortcutTitle})`}
            >
              {pending ? "Salvando…" : "Salvar"}
              {pending ? null : <kbd className="mc-savebar-kbd">{shortcutLabel}</kbd>}
            </button>
          </div>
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
