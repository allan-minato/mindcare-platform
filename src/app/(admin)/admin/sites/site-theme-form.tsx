"use client";

import { useRouter } from "next/navigation";
import {
  startTransition as startActionTransition,
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";

import { ImageUploadField } from "@/app/(admin)/admin/media/image-upload-field";
import { PhotoFocusField } from "@/app/(admin)/admin/sites/photo-focus-field";
import {
  type ThemeActionState,
  type ThemeSuggestionResult,
} from "@/app/(admin)/admin/sites/theme-actions";
import {
  ThemeShortcuts,
  type ThemeChoice,
} from "@/app/(admin)/admin/sites/theme-shortcuts";
import { LiveSitePreview } from "@/components/site-editor/live-site-preview";
import type { SiteDocument } from "@/lib/sites/document";
import { IconSparkles } from "@/components/portal/icons";
import { extractLogoColors, extractPhotoColors } from "@/lib/sites/logo-colors";
import {
  BACKGROUND_TONES,
  CUSTOM_PALETTE,
  DEFAULT_FONT_PAIR,
  DEFAULT_SHAPE,
  FONT_PAIR_META,
  SHAPE_META,
  SHAPE_VALUES,
  THEME_PALETTES,
  fontPairKeys,
  resolveSiteTheme,
  shapeKeys,
  type FontPairKey,
  type LogoDisplay,
  type ShapeKey,
  type SiteTheme,
} from "@/lib/sites/theme";
import { directionAccent, documentWithDirection } from "@/lib/templates/direction-document";
import type { SiteDirection } from "@/lib/templates/directions";
import type { TemplateKey } from "@/lib/templates/registry";
import { FONT_PAIR_FAMILIES } from "@/templates/fonts";
import { useActionToast } from "@/components/portal/toast";
import { useUnsavedChanges } from "@/components/portal/use-unsaved-changes";
import { layoutForNewPhoto, type PhotoModule } from "@/lib/sites/photo-layout";

type SiteThemeFormProps = {
  action: (
    state: ThemeActionState,
    formData: FormData,
  ) => Promise<ThemeActionState>;
  initial: SiteTheme;
  templateKey: TemplateKey;
  baseDocument: SiteDocument;
  siteId: string;
  previewHref: string;
  /** Sugestão por IA; ausente quando não há Dossiê de Marca processado. */
  suggestAction?: () => Promise<ThemeSuggestionResult>;
  /** Onde enviar os documentos da IA (mostrado quando não há dossiê). */
  aiHref?: string;
  /** Direções prontas (modelo/cores/fontes/formatos) no topo da tela. */
  directions?: SiteDirection[];
  applyDirection?: (directionJson: string) => Promise<{ error?: string }>;
  /** Escolha do modelo, logo abaixo das direções (antes da 1ª publicação). */
  modelSlot?: ReactNode;
  /** Fotos da abertura e do Sobre, editadas aqui junto com o resto. */
  photos?: SitePhotosConfig;
};

type PhotoState = { imageUrl: string; focus: { x: number; y: number } | null };

export type SitePhotosConfig = {
  /** null quando a seção não existe no site. */
  hero: PhotoState | null;
  about: PhotoState | null;
  /** Foto do perfil: a abertura usa quando não tem foto própria. */
  profilePhotoUrl: string;
  profileHref: string;
};

function samePhoto(a: PhotoState | null, b: PhotoState | null): boolean {
  if (!a || !b) return a === b;
  return (
    a.imageUrl.trim() === b.imageUrl.trim() &&
    (a.focus?.x ?? null) === (b.focus?.x ?? null) &&
    (a.focus?.y ?? null) === (b.focus?.y ?? null)
  );
}

const initialState: ThemeActionState = {};

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function SiteThemeForm({
  action,
  initial,
  templateKey,
  baseDocument,
  siteId,
  previewHref,
  suggestAction,
  aiHref,
  directions = [],
  applyDirection,
  modelSlot,
  photos,
}: SiteThemeFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const palettes = THEME_PALETTES[templateKey];
  const tones = BACKGROUND_TONES[templateKey];
  const initialResolved = resolveSiteTheme(templateKey, initial);

  // Valores salvos no rascunho: base para saber se há alterações e para
  // "Descartar". Após salvar, a página revalida e `initial` acompanha.
  const saved = {
    palette: initialResolved.paletteKey,
    customAccent: initial.accent ?? initialResolved.accent,
    fontPair: initialResolved.fontPair,
    logoUrl: initial.logo_url ?? "",
    logoDisplay: initial.logo_display,
    shape: initialResolved.shape,
    background: initialResolved.background.key,
  };

  const [palette, setPalette] = useState(saved.palette);
  const [customAccent, setCustomAccent] = useState(saved.customAccent);
  const [fontPair, setFontPair] = useState<FontPairKey>(saved.fontPair);
  const [logoUrl, setLogoUrl] = useState(saved.logoUrl);
  const [logoDisplay, setLogoDisplay] = useState<LogoDisplay>(
    saved.logoDisplay,
  );
  const [shape, setShape] = useState<ShapeKey>(saved.shape);
  const [background, setBackground] = useState(saved.background);
  const [heroPhoto, setHeroPhoto] = useState<PhotoState | null>(photos?.hero ?? null);
  const [aboutPhoto, setAboutPhoto] = useState<PhotoState | null>(photos?.about ?? null);
  const photosDirty =
    Boolean(photos) &&
    (!samePhoto(heroPhoto, photos?.hero ?? null) || !samePhoto(aboutPhoto, photos?.about ?? null));

  // Direção em prévia (não salva): a prévia ao lado mostra o site com ela.
  const router = useRouter();
  const [previewDirection, setPreviewDirection] = useState<SiteDirection | null>(null);
  const [applyingDirection, startApplyDirection] = useTransition();
  const [directionError, setDirectionError] = useState<string | null>(null);

  function confirmDirection() {
    if (!previewDirection || !applyDirection) return;
    const chosen = previewDirection;
    setDirectionError(null);
    startApplyDirection(async () => {
      const result = await applyDirection(JSON.stringify(chosen));
      if (result.error) {
        setDirectionError(result.error);
        return;
      }
      setPreviewDirection(null);
      router.refresh();
    });
  }

  const isDirty =
    palette !== saved.palette ||
    (palette === CUSTOM_PALETTE &&
      customAccent.toLowerCase() !== saved.customAccent.toLowerCase()) ||
    fontPair !== saved.fontPair ||
    logoUrl.trim() !== saved.logoUrl.trim() ||
    (logoUrl.trim() !== "" && logoDisplay !== saved.logoDisplay) ||
    shape !== saved.shape ||
    background !== saved.background ||
    photosDirty;

  function discardChanges() {
    setPalette(saved.palette);
    setCustomAccent(saved.customAccent);
    setFontPair(saved.fontPair);
    setLogoUrl(saved.logoUrl);
    setLogoDisplay(saved.logoDisplay);
    setShape(saved.shape);
    setBackground(saved.background);
    setHeroPhoto(photos?.hero ?? null);
    setAboutPhoto(photos?.about ?? null);
  }

  function applyChoice(choice: ThemeChoice) {
    setPalette(choice.palette);
    if (choice.palette === CUSTOM_PALETTE && choice.accent) {
      setCustomAccent(choice.accent);
    }
    setFontPair(choice.fontPair);
    setShape(choice.shape);
    setBackground(choice.background);
  }

  const formRef = useRef<HTMLFormElement>(null);
  // Salva sozinho poucos segundos depois de cada escolha (cor inválida espera).
  const changeKey = JSON.stringify([
    palette,
    customAccent,
    fontPair,
    logoUrl,
    logoDisplay,
    shape,
    background,
    heroPhoto,
    aboutPhoto,
  ]);
  const { shortcutLabel, shortcutTitle, autoSubmitted, markManualSave } = useUnsavedChanges(
    isDirty,
    pending,
    formRef,
    { changeKey, enabled: !(palette === CUSTOM_PALETTE && !HEX_COLOR.test(customAccent)) },
  );
  useActionToast(pending, state, () =>
    autoSubmitted.current ? null : "Identidade visual salva no rascunho",
  );

  // Cores sugeridas a partir do logo (lidas no navegador).
  const [logoColors, setLogoColors] = useState<{ url: string; colors: string[] }>({
    url: "",
    colors: [],
  });
  const trimmedLogo = logoUrl.trim();
  // Veio de "Resolver" (#fotos ou #logo): desce até o bloco e o destaca.
  // Também reage a uma troca de âncora sem sair da página.
  useEffect(() => {
    let timer: number | undefined;
    const highlight = () => {
      const id = window.location.hash.slice(1);
      if (id !== "fotos" && id !== "logo") return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const target = document.getElementById(id);
        if (!target) return;
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        target.classList.add("mc-section-attention");
        window.setTimeout(() => target.classList.remove("mc-section-attention"), 4500);
      }, 350);
    };
    highlight();
    window.addEventListener("hashchange", highlight);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", highlight);
    };
  }, []);

  useEffect(() => {
    if (!trimmedLogo) {
      return;
    }
    let cancelled = false;
    extractLogoColors(trimmedLogo).then((colors) => {
      if (!cancelled) {
        setLogoColors({ url: trimmedLogo, colors });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [trimmedLogo]);
  const suggestedColors =
    trimmedLogo && logoColors.url === trimmedLogo ? logoColors.colors : [];

  // Cores tiradas das fotos (abertura ou perfil, e Sobre).
  const photoSource = [
    heroPhoto?.imageUrl.trim() || photos?.profilePhotoUrl || "",
    aboutPhoto?.imageUrl.trim() || "",
  ]
    .filter(Boolean)
    .join("|");
  const [photoColors, setPhotoColors] = useState<{ key: string; colors: string[] }>({ key: "", colors: [] });
  useEffect(() => {
    if (!photoSource) return;
    let cancelled = false;
    Promise.all(photoSource.split("|").map((url) => extractPhotoColors(url))).then((lists) => {
      if (cancelled) return;
      // Juntas, as fotos podem repetir quase o mesmo tom: fica só um de cada.
      const rgb = (hex: string) => [1, 3, 5].map((index) => Number.parseInt(hex.slice(index, index + 2), 16));
      const unique: string[] = [];
      for (const hex of lists.flat()) {
        const [r, g, b] = rgb(hex);
        const close = unique.some((item) => {
          const [ir, ig, ib] = rgb(item);
          return Math.hypot(r - ir, g - ig, b - ib) < 48;
        });
        if (!close) unique.push(hex);
      }
      setPhotoColors({ key: photoSource, colors: unique.slice(0, 4) });
    });
    return () => {
      cancelled = true;
    };
  }, [photoSource]);
  const photoSuggested = photoSource && photoColors.key === photoSource ? photoColors.colors : [];

  function applyLogoColor(hex: string) {
    setPalette(CUSTOM_PALETTE);
    setCustomAccent(hex);
  }

  const customValid = HEX_COLOR.test(customAccent);
  const draftTheme: SiteTheme = useMemo(
    () => ({
      palette,
      accent: palette === CUSTOM_PALETTE && customValid ? customAccent : null,
      font_pair: fontPair,
      logo_url: logoUrl.trim() || null,
      logo_display: logoDisplay,
      shape,
      background,
    }),
    [
      palette,
      customAccent,
      customValid,
      fontPair,
      logoUrl,
      logoDisplay,
      shape,
      background,
    ],
  );
  const resolved = resolveSiteTheme(templateKey, draftTheme);

  // A prévia acompanha o bloco em edição: logo e foto da abertura mostram a
  // abertura; a foto do Sobre mostra o Sobre. Cores, fontes e fundo valem
  // para o site todo, então a prévia fica onde a pessoa deixou.
  const [previewFocus, setPreviewFocus] = useState<string | null>(null);
  function followInPreview(target: EventTarget | null) {
    const holder = (target as HTMLElement | null)?.closest?.("[data-preview-module]");
    const moduleKey = holder?.getAttribute("data-preview-module");
    if (!moduleKey) return;
    const section = baseDocument.pages
      .flatMap((page) => page.sections)
      .find((item) => item.module === moduleKey);
    if (section && section.key !== previewFocus) setPreviewFocus(section.key);
  }

  // A seção vai mudar de formato por causa da foto nova? (para avisar abaixo do envio)
  function photoLayoutSwitched(module: PhotoModule, photo: PhotoState | null) {
    if (!photo) return false;
    const section = baseDocument.pages
      .flatMap((page) => page.sections)
      .find((item) => item.module === module);
    if (!section) return false;
    const previous = section.content.image_url;
    return (
      layoutForNewPhoto(
        module,
        section.settings?.layout,
        typeof previous === "string" ? previous : "",
        photo.imageUrl,
      ) !== null
    );
  }

  const previewDocument: SiteDocument = useMemo(() => {
    const withPhotos: SiteDocument = photos
      ? {
          ...baseDocument,
          pages: baseDocument.pages.map((page) => ({
            ...page,
            sections: page.sections.map((section) => {
              const photo = section.module === "hero" ? heroPhoto : section.module === "about" ? aboutPhoto : null;
              if (!photo) return section;
              const settings = { ...(section.settings ?? {}) };
              if (photo.focus) settings.focus = photo.focus;
              else delete settings.focus;
              // Mesma regra do salvamento: foto nova tira a seção do formato sem foto.
              const layout = layoutForNewPhoto(
                section.module as PhotoModule,
                settings.layout,
                typeof section.content.image_url === "string" ? section.content.image_url : "",
                photo.imageUrl,
              );
              if (layout) settings.layout = layout;
              return { ...section, content: { ...section.content, image_url: photo.imageUrl.trim() }, settings };
            }),
          })),
        }
      : baseDocument;
    if (previewDirection) return documentWithDirection(withPhotos, previewDirection);
    return { ...withPhotos, site: { ...withPhotos.site, theme: draftTheme } };
  }, [baseDocument, draftTheme, photos, heroPhoto, aboutPhoto, previewDirection]);

  // Passos numerados: "Suas fotos" só aparece no portal do profissional.
  const steps = photos
    ? { logo: 1, photos: 2, color: 3, fonts: 4, shape: 5 }
    : { logo: 1, photos: 0, color: 2, fonts: 3, shape: 4 };

  const isDarkTemplate = templateKey === "premium";

  return (
    <div className="theme-workspace">
      <div className="theme-form">
      {directions.length > 0 && applyDirection ? (
        <section className="theme-directions" aria-labelledby="theme-directions-title">
          <div className="direction-head">
            <p id="theme-directions-title" className="direction-title">
              <IconSparkles size={14} />
              Direções prontas para você
            </p>
            <p className="portal-hint">
              Combinações completas pensadas para o seu perfil e pouco usadas pelos outros sites da
              plataforma. Toque para ver no seu site ao lado.
            </p>
          </div>
          <div className="theme-direction-list" role="radiogroup" aria-label="Direções prontas">
            {directions.map((direction) => {
              const isSelected = previewDirection?.id === direction.id;
              return (
                <button
                  key={direction.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className="model-option direction-option"
                  data-selected={isSelected ? "true" : undefined}
                  onClick={() => setPreviewDirection(isSelected ? null : direction)}
                >
                  <span
                    className="direction-swatch"
                    aria-hidden="true"
                    style={{ background: directionAccent(direction) }}
                  />
                  <span className="model-option-text">
                    <span className="model-option-name">{direction.title}</span>
                    <span className="direction-traits">
                      {direction.traits.slice(0, 3).map((trait) => (
                        <span key={trait}>{trait}</span>
                      ))}
                    </span>
                    <span
                      className="direction-rarity"
                      data-unique={direction.sameLook === 0 ? "true" : undefined}
                    >
                      {direction.sameLook === 0
                        ? "Combinação única entre os sites da plataforma"
                        : direction.sameLook === 1
                          ? "Só 1 outro site usa esta cor neste modelo"
                          : `${direction.sameLook} outros sites usam esta cor neste modelo`}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {previewDirection ? (
            <div className="theme-direction-bar" role="status">
              <span>
                Vendo <strong>{previewDirection.title}</strong> na prévia.
                {isDirty ? " Aplicar descarta as alterações não salvas abaixo." : ""}
              </span>
              <div className="theme-direction-actions">
                <button type="button" className="theme-direction-back" onClick={() => setPreviewDirection(null)}>
                  Voltar ao meu visual
                </button>
                <button
                  type="button"
                  className="portal-btn portal-btn-primary portal-btn-sm"
                  disabled={applyingDirection}
                  onClick={confirmDirection}
                >
                  {applyingDirection ? "Aplicando…" : "Aplicar esta direção"}
                </button>
              </div>
              {directionError ? (
                <p role="alert" className="portal-error">
                  {directionError}
                </p>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : null}

      {modelSlot}

      <form
        ref={formRef}
        onSubmit={(event) => {
          // Envia sem o reset automático do <form action>: ele descartaria o
          // que a pessoa digitar enquanto o rascunho está sendo salvo.
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          startActionTransition(() => formAction(data));
        }}
        className="theme-form-fields"
        onClickCapture={() => {
          // Mexeu no formulário: volta a mostrar o próprio visual na prévia.
          if (previewDirection) setPreviewDirection(null);
        }}
        onFocusCapture={(event) => followInPreview(event.target)}
        onPointerDownCapture={(event) => followInPreview(event.target)}
      >
        {state.error ? (
          <p role="alert" className="portal-error">
            {state.error}
          </p>
        ) : null}

        <input type="hidden" name="palette" value={palette} />
        <input
          type="hidden"
          name="accent"
          value={palette === CUSTOM_PALETTE ? customAccent : ""}
        />
        <input type="hidden" name="font_pair" value={fontPair} />
        <input type="hidden" name="logo_url" value={logoUrl} />
        <input type="hidden" name="logo_display" value={logoDisplay} />
        <input type="hidden" name="shape" value={shape} />
        <input type="hidden" name="background" value={background} />
        {photos ? (
          <input
            type="hidden"
            name="photos"
            value={JSON.stringify({
              ...(heroPhoto ? { hero: heroPhoto } : {}),
              ...(aboutPhoto ? { about: aboutPhoto } : {}),
            })}
          />
        ) : null}

        <ThemeShortcuts
          templateKey={templateKey}
          current={{
            palette,
            accent: palette === CUSTOM_PALETTE ? customAccent : null,
            fontPair,
            shape,
            background,
          }}
          onApply={applyChoice}
          suggestAction={suggestAction}
          aiHref={aiHref}
        />

        <fieldset id="logo" className="seo-fieldset theme-anchor" data-preview-module="hero" data-tour="logo">
          <legend className="seo-legend">
            <span className="seo-legend-step">{steps.logo}</span>
            Logo
          </legend>
          <p className="seo-legend-desc">
            Opcional. Com o logo, sugerimos as cores da sua marca no passo
            seguinte. Sem logo, o topo do site mostra o seu nome e a aba do
            navegador usa as suas iniciais.
          </p>
          <ImageUploadField
            label="Arquivo do logo"
            value={logoUrl}
            onChange={setLogoUrl}
            target={{ kind: "site", siteId }}
          />
          <p className="portal-hint theme-logo-hint">
            Prefira PNG com fundo transparente, na horizontal.
            {isDarkTemplate
              ? " Este template tem fundo escuro: use a versão clara do logo."
              : " Este template tem fundo claro: use a versão escura do logo."}
          </p>

          {logoUrl ? (
            <div
              className="seo-scope-options theme-logo-options"
              role="radiogroup"
              aria-label="Como mostrar o logo"
            >
              {(
                [
                  {
                    value: "logo_and_name" as const,
                    label: "Logo e nome",
                    hint: "Para logos só com símbolo",
                  },
                  {
                    value: "logo" as const,
                    label: "Só o logo",
                    hint: "Quando o nome já está no logo",
                  },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`seo-scope-option${
                    logoDisplay === option.value ? " is-active" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="logo_display_choice"
                    value={option.value}
                    checked={logoDisplay === option.value}
                    onChange={() => setLogoDisplay(option.value)}
                  />
                  <span className="seo-scope-option-label">{option.label}</span>
                  <span className="seo-scope-option-hint">{option.hint}</span>
                </label>
              ))}
            </div>
          ) : null}
        </fieldset>

        {photos ? (
          <fieldset id="fotos" className="seo-fieldset theme-anchor" data-tour="fotos">
            <legend className="seo-legend">
              <span className="seo-legend-step">{steps.photos}</span>
              Suas fotos
            </legend>
            <p className="seo-legend-desc">
              As fotos são o que mais deixa o site com a sua cara. Escolha a da abertura e a do Sobre
              e marque o rosto: todos os formatos recortam em volta desse ponto.
            </p>
            <div className="theme-photos">
              {heroPhoto ? (
                <div className="theme-photo" data-preview-module="hero">
                  <ImageUploadField
                    label="Foto da abertura"
                    value={heroPhoto.imageUrl}
                    target={{ kind: "site", siteId }}
                    onChange={(imageUrl) => setHeroPhoto({ ...heroPhoto, imageUrl })}
                  />
                  {photoLayoutSwitched("hero", heroPhoto) ? (
                    <p className="portal-hint">
                      A abertura estava no formato só com texto; passou para “Foto ao lado” para a
                      foto aparecer. Dá para trocar o formato em Seus textos.
                    </p>
                  ) : null}
                  {!heroPhoto.imageUrl.trim() ? (
                    <p className="portal-hint">
                      Sem foto própria, a abertura usa a foto do seu perfil.{" "}
                      <a href={photos.profileHref}>Trocar a foto do perfil</a>
                    </p>
                  ) : null}
                  {heroPhoto.imageUrl.trim() || photos.profilePhotoUrl ? (
                    <PhotoFocusField
                      imageUrl={heroPhoto.imageUrl.trim() || photos.profilePhotoUrl}
                      settings={heroPhoto.focus ? { focus: heroPhoto.focus } : {}}
                      onSettingsChange={(next) =>
                        setHeroPhoto({
                          ...heroPhoto,
                          focus: (next.focus as PhotoState["focus"] | undefined) ?? null,
                        })
                      }
                    />
                  ) : null}
                </div>
              ) : null}
              {aboutPhoto ? (
                <div className="theme-photo" data-preview-module="about">
                  <ImageUploadField
                    label="Foto da seção Sobre"
                    value={aboutPhoto.imageUrl}
                    target={{ kind: "site", siteId }}
                    onChange={(imageUrl) => setAboutPhoto({ ...aboutPhoto, imageUrl })}
                  />
                  {photoLayoutSwitched("about", aboutPhoto) ? (
                    <p className="portal-hint">
                      O Sobre estava no formato só com texto; passou para “Foto à esquerda” para a
                      foto aparecer. Dá para trocar o formato em Seus textos.
                    </p>
                  ) : null}
                  {aboutPhoto.imageUrl.trim() ? (
                    <PhotoFocusField
                      imageUrl={aboutPhoto.imageUrl.trim()}
                      settings={aboutPhoto.focus ? { focus: aboutPhoto.focus } : {}}
                      onSettingsChange={(next) =>
                        setAboutPhoto({
                          ...aboutPhoto,
                          focus: (next.focus as PhotoState["focus"] | undefined) ?? null,
                        })
                      }
                    />
                  ) : (
                    <p className="portal-hint">
                      Uma segunda foto, diferente da abertura, deixa o Sobre mais pessoal.
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          </fieldset>
        ) : null}

        <fieldset className="seo-fieldset" data-tour="cor">
          <legend className="seo-legend">
            <span className="seo-legend-step">{steps.color}</span>
            Cor da marca
          </legend>
          <p className="seo-legend-desc">
            Aparece em detalhes, títulos pequenos, links e botões. Use uma cor
            do seu logo, uma paleta pensada para este template ou a cor exata
            da sua marca.
          </p>

          {suggestedColors.length > 0 ? (
            <div className="theme-logo-colors">
              <span className="theme-logo-colors-label">Do seu logo</span>
              <div className="theme-logo-colors-list">
                {suggestedColors.map((hex) => {
                  const isActive =
                    palette === CUSTOM_PALETTE &&
                    customAccent.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      className={`theme-logo-color${isActive ? " is-active" : ""}`}
                      onClick={() => applyLogoColor(hex)}
                      aria-pressed={isActive}
                      title={`Usar ${hex}`}
                    >
                      <span
                        className="theme-logo-color-dot"
                        style={{ background: hex }}
                        aria-hidden="true"
                      />
                      {hex}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {photoSuggested.length > 0 ? (
            <div className="theme-logo-colors">
              <span className="theme-logo-colors-label">Das suas fotos</span>
              <div className="theme-logo-colors-list">
                {photoSuggested.map((hex) => {
                  const isActive =
                    palette === CUSTOM_PALETTE && customAccent.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      className={`theme-logo-color${isActive ? " is-active" : ""}`}
                      onClick={() => applyLogoColor(hex)}
                      aria-pressed={isActive}
                      title={`Usar ${hex}`}
                    >
                      <span className="theme-logo-color-dot" style={{ background: hex }} aria-hidden="true" />
                      {hex}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="theme-swatches" role="radiogroup" aria-label="Cor da marca">
            {palettes.map((item, index) => (
              <button
                key={item.key}
                type="button"
                role="radio"
                aria-checked={palette === item.key}
                className={`theme-swatch${palette === item.key ? " is-active" : ""}`}
                onClick={() => setPalette(item.key)}
              >
                <span
                  className="theme-swatch-color"
                  style={{ background: item.accent }}
                  aria-hidden="true"
                />
                <span className="theme-swatch-label">
                  {item.label}
                  {index === 0 ? (
                    <span className="theme-swatch-hint">padrão</span>
                  ) : null}
                </span>
              </button>
            ))}
            <button
              type="button"
              role="radio"
              aria-checked={palette === CUSTOM_PALETTE}
              className={`theme-swatch${palette === CUSTOM_PALETTE ? " is-active" : ""}`}
              onClick={() => setPalette(CUSTOM_PALETTE)}
            >
              <span
                className="theme-swatch-color theme-swatch-custom"
                style={
                  palette === CUSTOM_PALETTE && customValid
                    ? { background: customAccent }
                    : undefined
                }
                aria-hidden="true"
              />
              <span className="theme-swatch-label">Cor própria</span>
            </button>
          </div>

          {palette === CUSTOM_PALETTE ? (
            <div className="theme-custom-color">
              <label htmlFor="theme-accent-picker" className="text-sm font-medium">
                Cor da sua marca
              </label>
              <div className="theme-custom-color-row">
                <input
                  id="theme-accent-picker"
                  type="color"
                  value={customValid ? customAccent : "#000000"}
                  onChange={(event) => setCustomAccent(event.target.value)}
                  className="theme-color-input"
                />
                <input
                  aria-label="Código da cor (hexadecimal)"
                  value={customAccent}
                  onChange={(event) => setCustomAccent(event.target.value.trim())}
                  maxLength={7}
                  placeholder="#5b7fa6"
                  className="portal-input theme-hex-input"
                  spellCheck={false}
                />
              </div>
              {!customValid ? (
                <p className="portal-error">Use o formato #RRGGBB, por exemplo #5b7fa6.</p>
              ) : null}
            </div>
          ) : null}

          {resolved.adjusted && !resolved.isDefaultColor ? (
            <p className="theme-contrast-note">
              <span
                className="theme-contrast-chip"
                style={{ background: resolved.accentText }}
                aria-hidden="true"
              />
              Para manter os textos legíveis, títulos pequenos e links usam um
              tom {isDarkTemplate ? "mais claro" : "mais escuro"} dessa cor (
              {resolved.accentText}). Detalhes decorativos usam a cor original.
            </p>
          ) : null}
        </fieldset>

        <fieldset className="seo-fieldset">
          <legend className="seo-legend">
            <span className="seo-legend-step">{steps.fonts}</span>
            Tipografia
          </legend>
          <p className="seo-legend-desc">
            Combinações prontas de fonte para títulos e texto, testadas para
            leitura confortável.
          </p>
          <div className="theme-fonts" role="radiogroup" aria-label="Tipografia">
            {fontPairKeys.map((key) => {
              const meta = FONT_PAIR_META[key];
              const families = FONT_PAIR_FAMILIES[key];
              const isActive = fontPair === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-font${isActive ? " is-active" : ""}`}
                  onClick={() => setFontPair(key)}
                >
                  <span
                    className="theme-font-sample"
                    style={{ fontFamily: families.display }}
                    aria-hidden="true"
                  >
                    Aa
                  </span>
                  <span className="theme-font-text">
                    <span className="theme-font-label">
                      {meta.label}
                      {key === DEFAULT_FONT_PAIR[templateKey] ? (
                        <span className="theme-swatch-hint">padrão</span>
                      ) : null}
                    </span>
                    <span
                      className="theme-font-desc"
                      style={{ fontFamily: families.body }}
                    >
                      {meta.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="seo-fieldset">
          <legend className="seo-legend">
            <span className="seo-legend-step">{steps.shape}</span>
            Formato e fundo
          </legend>
          <p className="seo-legend-desc">
            O formato muda os cantos de botões, fotos e cartões. O fundo define
            o tom do site inteiro.
          </p>

          <span className="theme-group-label">Formato</span>
          <div className="theme-shapes" role="radiogroup" aria-label="Formato">
            {shapeKeys.map((key) => {
              const meta = SHAPE_META[key];
              const values = SHAPE_VALUES[templateKey][key];
              const isActive = shape === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-shape${isActive ? " is-active" : ""}`}
                  onClick={() => setShape(key)}
                  title={meta.description}
                >
                  <span className="theme-shape-sample" aria-hidden="true">
                    <span
                      className="theme-shape-card"
                      style={{ borderRadius: cappedRadius(values.card, 10) }}
                    />
                    <span
                      className="theme-shape-button"
                      style={{ borderRadius: cappedRadius(values.button, 999) }}
                    />
                  </span>
                  <span className="theme-swatch-label">
                    {meta.label}
                    {key === DEFAULT_SHAPE[templateKey] ? (
                      <span className="theme-swatch-hint">padrão</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>

          <span className="theme-group-label">Fundo</span>
          <div className="theme-tones" role="radiogroup" aria-label="Tom do fundo">
            {tones.map((tone, index) => {
              const isActive = background === tone.key;
              return (
                <button
                  key={tone.key}
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  className={`theme-swatch${isActive ? " is-active" : ""}`}
                  onClick={() => setBackground(tone.key)}
                >
                  <span
                    className="theme-swatch-color theme-tone-color"
                    style={{
                      background: `linear-gradient(135deg, ${tone.surface} 50%, ${tone.surfaceAlt} 50%)`,
                    }}
                    aria-hidden="true"
                  />
                  <span className="theme-swatch-label">
                    {tone.label}
                    {index === 0 ? (
                      <span className="theme-swatch-hint">padrão</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="mc-editor-savebar theme-savebar" data-tour="salvar" data-dirty={isDirty && !pending ? "true" : undefined} data-saving={pending ? "true" : undefined}>
          <div className="mc-editor-savebar-status">
            <span
              className={`mc-editor-savebar-dot${
                isDirty ? " mc-editor-savebar-dot-dirty" : ""
              }`}
              aria-hidden="true"
            />
            <span>
              {pending
                ? "Salvando no rascunho…"
                : isDirty
                  ? palette === CUSTOM_PALETTE && !customValid
                    ? "Cor inválida · corrija para salvar"
                    : "Alterações feitas · salvando em instantes"
                  : "Tudo salvo no rascunho"}
            </span>
          </div>
          <div className="theme-savebar-actions">
            <a href="#theme-preview" className="theme-savebar-preview">
              Ver prévia
            </a>
            {isDirty && !pending ? (
              <button
                type="button"
                onClick={discardChanges}
                className="theme-savebar-discard"
              >
                Descartar
              </button>
            ) : null}
            <button
              type="submit"
              disabled={
                pending ||
                !isDirty ||
                (palette === CUSTOM_PALETTE && !customValid)
              }
              onClick={markManualSave}
              className="portal-btn portal-btn-primary portal-btn-sm"
              title={`Salvar identidade visual agora (${shortcutTitle})`}
            >
              {pending ? "Salvando…" : "Salvar"}
              {pending ? null : (
                <kbd className="mc-savebar-kbd">{shortcutLabel}</kbd>
              )}
            </button>
          </div>
        </div>
      </form>
      </div>

      <div id="theme-preview" className="theme-preview" data-tour="previa">
        <LiveSitePreview
          document={previewDocument}
          fullPreviewHref={previewHref}
          focusSectionKey={previewFocus}
          badge={previewDirection ? `Prévia · ${previewDirection.title}` : undefined}
          fillHeight
        />
      </div>
    </div>
  );
}

/** Raio da miniatura do formato, limitado ao tamanho do desenho. */
function cappedRadius(value: string, max: number): string {
  const pixels = Number.parseInt(value, 10);
  if (!Number.isFinite(pixels) || pixels === 0) {
    return "0";
  }
  return `${Math.min(pixels, max)}px`;
}
