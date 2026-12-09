"use client";

import Link from "next/link";
import {
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

import {
  IconExternalLink,
  IconMonitor,
  IconSmartphone,
} from "@/components/portal/icons";
import type {
  SiteDocument,
  SiteDocumentBlogPost,
} from "@/lib/sites/document";
import { BlogListRenderer, BlogPostRenderer } from "@/templates/blog/render";
import { TemplateRenderer } from "@/templates/render";
import { SegmentedTab } from "@/components/portal/segmented-tab";
import { useNarrowScreen } from "@/components/portal/use-narrow-screen";

export type PreviewDevice = "desktop" | "mobile";

type LiveSitePreviewProps = {
  document: SiteDocument;
  /** Quando informado, renderiza o artigo do blog em vez da home do site. */
  post?: SiteDocumentBlogPost | null;
  /** "blog" mostra a página com a lista de artigos (/blog). */
  view?: "home" | "blog";
  /** Base `/preview/{siteId}` para links do template. Padrão: `fullPreviewHref`. */
  previewBasePath?: string;
  fullPreviewHref?: string;
  focusSectionKey?: string | null;
  /** Seletor CSS de um trecho para acompanhar (tem prioridade sobre a seção). */
  focusSelector?: string | null;
  badge?: string;
  className?: string;
  /**
   * No desktop, a caixa usa toda a altura livre da janela (em vez de uma
   * tela 16:10). Para páginas em que a prévia é o centro, como o Visual.
   */
  fillHeight?: boolean;
  /**
   * Com `fillHeight`, desce até o pé da tela a partir de onde a prévia
   * começa na página: a prévia inteira fica visível sem rolar.
   */
  fillToScreenBottom?: boolean;
};

/** iPhone 14/15 logical viewport */
const MOBILE = {
  width: 390,
  height: 844,
  bezel: 12,
} as const;

const DESKTOP_WIDTH = 1280;
/**
 * Proporção da caixa da prévia no desktop: uma tela de notebook (16:10,
 * 1280 × 800). Antes a caixa ocupava a coluna toda e virava uma faixa alta.
 */
const DESKTOP_SCREEN_ASPECT = 0.625;
/** Espaço da janela reservado ao topo do portal e à barra da prévia. */
const DESKTOP_CHROME_RESERVE = 170;
/** Respiro entre o menu fixo do site e a seção em foco. */
const FOCUS_TOP_GAP = 32;

const ZOOM_MIN = 0.4;
const ZOOM_MAX = 1.25;
const ZOOM_STEP = 0.1;

export function LiveSitePreview({
  document,
  post = null,
  view = "home",
  previewBasePath,
  fullPreviewHref,
  focusSectionKey,
  focusSelector,
  badge = "Prévia ao vivo",
  className,
  fillHeight = false,
  fillToScreenBottom = false,
}: LiveSitePreviewProps) {
  // No celular a prévia abre como celular; quem escolher outro modo mantém a escolha.
  const [chosenDevice, setDevice] = useState<PreviewDevice | null>(null);
  const narrow = useNarrowScreen();
  const device: PreviewDevice = chosenDevice ?? (narrow ? "mobile" : "desktop");
  const [fitScale, setFitScale] = useState(0.4);
  const [zoom, setZoom] = useState(1);
  // Caixa do desktop: no mínimo uma tela 16:10; cresce até a altura da
  // janela para mostrar inteira a seção em edição.
  const [desktopBox, setDesktopBox] = useState({ base: 450, max: 720 });
  /** Altura (em px do site) para mostrar a seção em foco inteira; 0 sem foco. */
  const [focusHeight, setFocusHeight] = useState(0);
  const deferredDocument = useDeferredValue(document);
  const deferredPost = useDeferredValue(post);
  const linkBasePath = previewBasePath ?? fullPreviewHref;
  const frameRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const phoneOuterWidth = MOBILE.width + MOBILE.bezel * 2;
  const phoneOuterHeight = MOBILE.height + MOBILE.bezel * 2;

  useLayoutEffect(() => {
    const frame = frameRef.current;
    if (!frame) {
      return;
    }

    const updateScale = () => {
      const pad = device === "mobile" ? 32 : 16;
      const availableW = Math.max(160, frame.clientWidth - pad);
      const availableH = Math.max(200, frame.clientHeight - pad);

      if (device === "mobile") {
        const byW = availableW / phoneOuterWidth;
        const byH = availableH / phoneOuterHeight;
        setFitScale(Math.min(1, Math.max(0.28, Math.min(byW, byH))));
        return;
      }

      const fit = Math.min(1, Math.max(0.25, availableW / DESKTOP_WIDTH));
      // Altura de uma tela de computador para essa largura, sem passar da janela.
      const frameTop = frame.getBoundingClientRect().top + window.scrollY;
      const maxH =
        fillToScreenBottom && frame.offsetParent
          ? Math.max(420, window.innerHeight - frameTop - 24)
          : Math.max(200, window.innerHeight - DESKTOP_CHROME_RESERVE);

      setDesktopBox({
        base: Math.round(
          fillHeight ? maxH : Math.min(DESKTOP_WIDTH * fit * DESKTOP_SCREEN_ASPECT, maxH),
        ),
        max: Math.round(maxH),
      });
      setFitScale(fit);
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(frame);
    // A altura máxima no desktop depende da janela, não só da coluna.
    window.addEventListener("resize", updateScale);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, [device, fillHeight, fillToScreenBottom, phoneOuterHeight, phoneOuterWidth]);

  useEffect(() => {
    if (!focusSectionKey && !focusSelector) {
      return;
    }
    const root = contentRef.current;
    const scrollBox = scrollRef.current;
    if (!root || !scrollBox) {
      return;
    }
    const target = root.querySelector<HTMLElement>(
      focusSelector || `#${CSS.escape(focusSectionKey ?? "")}`,
    );
    if (!target) {
      return;
    }
    // As medidas da tela vêm com o zoom da prévia; a rolagem é em px do
    // site. Converte antes de somar (sem isso a seção parava fora do lugar).
    const boxRect = scrollBox.getBoundingClientRect();
    const zoomed = scrollBox.offsetHeight > 0 ? boxRect.height / scrollBox.offsetHeight : 1;
    // O menu do topo do site fica fixo ao rolar (no celular passa de 120px):
    // a seção para logo abaixo dele, senão o começo dela fica escondido.
    const stickyTop = Array.from(
      root.querySelectorAll<HTMLElement>("header, [class$='-top'], [class*='-top ']"),
    ).find((element) => getComputedStyle(element).position === "sticky");
    const gap = (stickyTop?.offsetHeight ?? 0) + FOCUS_TOP_GAP;
    const top =
      (target.getBoundingClientRect().top - boxRect.top) / (zoomed || 1) +
      scrollBox.scrollTop -
      gap;
    scrollBox.scrollTo({ top, behavior: "smooth" });
    // A caixa cresce para a seção caber inteira (medida após o desenho).
    // Altura que a caixa precisa (px do site): o trecho acima da seção que
    // fica à vista (folga do topo, ou o menu do site quando ela está no
    // começo da página), a própria seção e um respiro embaixo.
    const timer = window.setTimeout(() => {
      const contentTop = root.getBoundingClientRect().top;
      const offset = (target.getBoundingClientRect().top - contentTop) / (zoomed || 1);
      const lead = Math.max(0, Math.min(gap, offset));
      setFocusHeight(lead + target.offsetHeight + 32);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [focusSectionKey, focusSelector, deferredDocument, deferredPost, device, zoom]);

  useEffect(() => {
    const root = contentRef.current;
    if (!root || !linkBasePath) {
      return;
    }

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const anchor = (event.target as Element | null)?.closest?.("a");
      if (!anchor || !(anchor instanceof HTMLAnchorElement)) {
        return;
      }
      if (anchor.target === "_blank" || anchor.hasAttribute("download")) {
        return;
      }

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) {
        return;
      }
      if (
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("tel:") ||
        href.startsWith("javascript:")
      ) {
        return;
      }

      const previewUrl = resolvePreviewHref(href, linkBasePath);
      if (!previewUrl) {
        return;
      }

      event.preventDefault();
      window.open(previewUrl, "_blank", "noopener,noreferrer");
    };

    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, [linkBasePath, deferredDocument, deferredPost, device]);

  const scale = fitScale * zoom;
  const zoomPercent = Math.round(zoom * 100);
  const desktopFrameH = Math.round(
    Math.min(
      desktopBox.max,
      Math.max(
        desktopBox.base,
        (focusSectionKey || focusSelector) && focusHeight ? focusHeight * scale : 0,
      ),
    ),
  );
  const desktopSiteVh = Math.round(desktopFrameH / scale);
  // Altura de "tela" que o site enxerga (100vh): a de um notebook (1280 × 800),
  // fixa. Assim a abertura tem o tamanho real de uma tela, e a caixa crescer
  // para mostrar outra seção não muda o desenho do site.
  const desktopViewportH = Math.min(
    desktopSiteVh,
    Math.round(DESKTOP_WIDTH * DESKTOP_SCREEN_ASPECT),
  );

  return (
    <div className={`flex h-full min-h-0 flex-col gap-2 ${className ?? ""}`}>
      <div className="live-preview-chrome flex flex-wrap items-center justify-between gap-2 px-1 py-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="portal-chip portal-chip-live">
            <span
              aria-hidden
              className="inline-block h-1.5 w-1.5 rounded-full bg-current"
            />
            {badge}
          </span>
          <div className="flex rounded-lg border border-[var(--portal-line-strong)] bg-white p-0.5 text-xs">
            <SegmentedTab size="sm"
              active={device === "desktop"}
              onClick={() => setDevice("desktop")}
            >
              <IconMonitor size={13} />
              <span>Desktop</span>
            </SegmentedTab>
            <SegmentedTab size="sm"
              active={device === "mobile"}
              onClick={() => setDevice("mobile")}
            >
              <IconSmartphone size={13} />
              <span>Mobile</span>
            </SegmentedTab>
          </div>
          <div className="live-preview-zoom flex items-center gap-0.5 rounded-lg border border-[var(--portal-line-strong)] bg-white p-0.5 text-xs">
            <ZoomButton
              label="Diminuir zoom"
              disabled={zoom <= ZOOM_MIN + 0.001}
              onClick={() =>
                setZoom((current) =>
                  Math.max(ZOOM_MIN, roundZoom(current - ZOOM_STEP)),
                )
              }
            >
              −
            </ZoomButton>
            <button
              type="button"
              title="Ajustar à tela"
              onClick={() => setZoom(1)}
              className="min-w-11 rounded px-1.5 py-1 font-semibold tabular-nums text-[var(--portal-ink-soft)] hover:bg-[var(--portal-paper-subtle)]"
            >
              {zoomPercent}%
            </button>
            <ZoomButton
              label="Aumentar zoom"
              disabled={zoom >= ZOOM_MAX - 0.001}
              onClick={() =>
                setZoom((current) =>
                  Math.min(ZOOM_MAX, roundZoom(current + ZOOM_STEP)),
                )
              }
            >
              +
            </ZoomButton>
          </div>
        </div>
        {fullPreviewHref ? (
          <Link
            href={fullPreviewHref}
            target="_blank"
            rel="noreferrer"
            className="portal-btn portal-btn-ghost portal-btn-sm"
          >
            <span>Tela cheia</span>
            <IconExternalLink size={13} />
          </Link>
        ) : null}
      </div>

      <div
        ref={frameRef}
        className={`relative min-h-0 overflow-hidden rounded-xl border border-[var(--portal-line-strong)] ${
          device === "mobile"
            ? "flex-1 overflow-auto bg-[radial-gradient(ellipse_at_center,#2d2b28_0%,#181614_60%,#100e0c_100%)]"
            : "live-preview-desk p-2"
        }`}
      >
        {device === "mobile" ? (
          <div className="flex min-h-full items-center justify-center p-4">
            <div
              className="overflow-hidden"
              style={{
                width: phoneOuterWidth * scale,
                height: phoneOuterHeight * scale,
              }}
            >
              <div
                style={
                  {
                    width: phoneOuterWidth,
                    height: phoneOuterHeight,
                    zoom: scale,
                  } as CSSProperties
                }
              >
                <PhoneShell>
                  <div className="relative h-full w-full">
                    <style>{phonePreviewCss}</style>
                    <div
                      ref={scrollRef}
                      data-site-scroll-root
                      className="live-preview-phone isolate z-0 h-full w-full overflow-x-hidden overflow-y-auto overscroll-contain bg-white [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                      style={
                        {
                          width: MOBILE.width,
                          height: MOBILE.height,
                          ["--site-vh" as string]: `${MOBILE.height}px`,
                          ["--site-safe-top" as string]: "52px",
                          ["--site-safe-bottom" as string]: "20px",
                        } satisfies CSSProperties
                      }
                    >
                      <div ref={contentRef}>
                        <PreviewContent
                          document={deferredDocument}
                          post={deferredPost}
                          view={view}
                          basePath={linkBasePath}
                        />
                      </div>
                    </div>
                    <PhoneNotch />
                    <PhoneStatusBar />
                    <PhoneHomeIndicator />
                  </div>
                </PhoneShell>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-h-0 w-full items-start justify-center overflow-auto">
            <div
              className="overflow-hidden rounded-lg shadow-md ring-1 ring-black/10"
              style={{
                width: DESKTOP_WIDTH * scale,
                height: desktopFrameH,
                transition: "height 0.25s ease",
              }}
            >
              <div
                ref={scrollRef}
                data-site-scroll-root
                className="overflow-x-hidden overflow-y-auto bg-white [scrollbar-width:thin]"
                style={
                  {
                    width: DESKTOP_WIDTH,
                    height: desktopSiteVh,
                    zoom: scale,
                    ["--site-vh" as string]: `${desktopViewportH}px`,
                  } as CSSProperties
                }
              >
                <div ref={contentRef} style={{ width: DESKTOP_WIDTH }}>
                  <PreviewContent
                    document={deferredDocument}
                    post={deferredPost}
                    view={view}
                    basePath={linkBasePath}
                    banner={
                      <div
                        className="live-preview-banner"
                      >
                        Prévia ao vivo · desktop 1280px
                      </div>
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PhoneShell({ children }: { children: ReactNode }) {
  return (
    <div
      className="relative box-border rounded-[3rem] bg-zinc-950 p-3 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.75),inset_0_0_0_1px_rgba(255,255,255,0.08)]"
      style={{
        width: MOBILE.width + MOBILE.bezel * 2,
        height: MOBILE.height + MOBILE.bezel * 2,
      }}
    >
      <div className="h-full w-full overflow-hidden rounded-[2.35rem] bg-black ring-1 ring-white/10">
        {children}
      </div>
    </div>
  );
}

function PhoneNotch() {
  return (
    <div
      className="pointer-events-none absolute left-1/2 top-[10px] z-[100] h-[28px] w-[110px] -translate-x-1/2 rounded-full bg-black shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
      aria-hidden
    />
  );
}

function PhoneStatusBar() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 top-0 z-[100] flex h-11 items-end justify-between px-7 pb-1.5 text-[12px] font-semibold tracking-tight text-zinc-900"
      aria-hidden
    >
      <span>9:41</span>
      <span className="flex items-center gap-1.5">
        <span className="inline-block h-2.5 w-[17px] rounded-sm border border-current" />
        <span className="inline-block h-2.5 w-1.5 rounded-[1px] bg-current" />
      </span>
    </div>
  );
}

function PhoneHomeIndicator() {
  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[100] flex h-6 items-end justify-center pb-2"
      aria-hidden
    >
      <div className="h-1 w-32 rounded-full bg-zinc-900/80" />
    </div>
  );
}

function PreviewContent({
  document,
  post,
  view,
  basePath,
  banner,
}: {
  document: SiteDocument;
  post: SiteDocumentBlogPost | null | undefined;
  view: "home" | "blog";
  basePath?: string;
  banner?: ReactNode;
}) {
  if (post) {
    return (
      <BlogPostRenderer
        document={document}
        post={post}
        mode="preview"
        basePath={basePath}
        banner={banner ?? null}
      />
    );
  }

  if (view === "blog") {
    return (
      <BlogListRenderer
        document={document}
        mode="preview"
        basePath={basePath}
        banner={banner ?? null}
      />
    );
  }

  return (
    <TemplateRenderer
      document={document}
      basePath={basePath}
      banner={banner}
    />
  );
}

const phonePreviewCss = `
.live-preview-phone header,
.live-preview-phone [class*="-header"] {
  backdrop-filter: none !important;
  -webkit-backdrop-filter: none !important;
}
`;

function roundZoom(value: number) {
  return Math.round(value * 100) / 100;
}

function resolvePreviewHref(href: string, previewBase: string): string | null {
  const base = previewBase.replace(/\/$/, "");
  if (href === "/" || href === base) {
    return base;
  }
  if (href.startsWith("/#")) {
    return `${base}${href.slice(1)}`;
  }
  if (href.startsWith("/blog")) {
    return `${base}${href}`;
  }
  if (
    href === base ||
    href.startsWith(`${base}/`) ||
    href.startsWith(`${base}#`)
  ) {
    return href;
  }
  return null;
}


function ZoomButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded px-2 py-1 text-sm font-semibold text-[var(--portal-ink-soft)] transition hover:bg-[var(--portal-paper-subtle)] disabled:cursor-not-allowed disabled:opacity-35"
    >
      {children}
    </button>
  );
}
