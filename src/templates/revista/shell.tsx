import { Fraunces, Inter_Tight } from "next/font/google";
import type { CSSProperties } from "react";

import { resolveDocumentTheme } from "@/lib/sites/theme";
import { CurrentYear } from "@/templates/current-year";
import { siteLayoutCss } from "@/templates/layouts-css";
import { RevistaInteractions } from "@/templates/revista/interactions";
import { scrollRevealCss } from "@/templates/scroll-reveal-css";
import {
  footerBrandBlurb,
  footerNavItems,
  formatCouncil,
  instagramHref,
  instagramLabel,
  previewBannerCss,
  professionalDisplayName,
  siteHref,
  siteNavItems,
  whatsappHref,
  type TemplateShellProps,
} from "@/templates/shared";
import { SiteMobileNav } from "@/templates/site-mobile-nav";
import { siteMobileNavCss } from "@/templates/site-mobile-nav-css";
import { SmoothAnchors } from "@/templates/smooth-anchors";
import { siteLogoCss, siteThemeCss } from "@/templates/theme-css";

const display = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-revista-display",
});

const body = Inter_Tight({
  subsets: ["latin"],
  variable: "--font-revista-body",
});

/**
 * Modelo Revista: o site como uma matéria sobre o profissional. Títulos
 * grandes em serifa expressiva, fotografia em destaque com recortes
 * editoriais, seções com composições diferentes entre si e os artigos do
 * blog na página inicial, para construir autoridade pelo conteúdo.
 */
export function RevistaShell({ document, banner, basePath = "", children }: TemplateShellProps) {
  const name = professionalDisplayName(document.professional);
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const council = formatCouncil(document.professional);
  const specialty = document.professional.specialty?.trim();
  const navItems = siteNavItems(document, basePath);
  const footerNav = footerNavItems(document, basePath);
  const theme = resolveDocumentTheme(document);
  const logoOnly = Boolean(theme.logoUrl) && theme.logoDisplay === "logo";
  const instagram = instagramHref(document.professional.social_links);
  const instagramText = instagramLabel(document.professional.social_links);
  const email = document.professional.email?.trim();
  const role = [specialty, council].filter(Boolean).join(" · ");
  const cta = whatsapp ? { href: whatsapp, label: "Agendar conversa" } : null;

  return (
    <div id="top" className={`${display.variable} ${body.variable} revista-root min-h-full`}>
      <style>{`${previewBannerCss}${scrollRevealCss}${siteMobileNavCss}${siteLogoCss}${revistaCss}${siteLayoutCss}${siteThemeCss(document)}`}</style>
      <SmoothAnchors />
      <RevistaInteractions />
      {banner}

      <div className="rv-top">
        <header className="rv-header">
          <div className="rv-wrap rv-header-inner">
            <a href={siteHref("/", basePath)} className="rv-brand" aria-label={logoOnly ? name : undefined}>
              {theme.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={theme.logoUrl} alt={logoOnly ? name : ""} className="site-logo rv-brand-logo" />
              ) : null}
              {logoOnly ? null : (
                <span className="rv-brand-text">
                  <span className="rv-brand-name">{name}</span>
                  {role ? <span className="rv-brand-role">{role}</span> : null}
                </span>
              )}
            </a>
            {navItems.length > 0 ? (
              <nav className="rv-nav" aria-label="Seções" data-rv-nav>
                {navItems.map((item) => (
                  <a key={item.href} href={item.href}>
                    {item.label}
                  </a>
                ))}
              </nav>
            ) : null}
            <div className="rv-header-actions">
              {whatsapp ? (
                <a href={whatsapp} className="rv-btn rv-btn-sm rv-header-cta" target="_blank" rel="noreferrer">
                  Agendar conversa
                </a>
              ) : null}
              <SiteMobileNav items={navItems} cta={cta} />
            </div>
          </div>
          <span className="rv-progress" aria-hidden="true" />
        </header>
      </div>

      <main>{children}</main>

      <footer className="rv-footer" data-rv-end>
        <div className="rv-wrap">
          <div className="rv-footer-grid">
            <div className="rv-footer-about">
              <p className="rv-footer-label">{name}</p>
              <p className="rv-footer-blurb">{footerBrandBlurb(document.professional)}</p>
            </div>
            {footerNav.length > 0 ? (
              <nav className="rv-footer-col" aria-label="Rodapé">
                <p className="rv-footer-label">Navegação</p>
                {footerNav.map((item) => (
                  <a key={`${item.label}-${item.href}`} href={item.href}>
                    {item.label}
                  </a>
                ))}
              </nav>
            ) : null}
            {whatsapp || instagram || email ? (
              <div className="rv-footer-col">
                <p className="rv-footer-label">Contato</p>
                {whatsapp ? (
                  <a href={whatsapp} target="_blank" rel="noreferrer">
                    WhatsApp
                  </a>
                ) : null}
                {instagram && instagramText ? (
                  <a href={instagram} target="_blank" rel="noreferrer">
                    {instagramText}
                  </a>
                ) : null}
                {email ? <a href={`mailto:${email}`}>{email}</a> : null}
              </div>
            ) : null}
          </div>
          <p
            className="rv-wordmark"
            aria-hidden="true"
            style={{ "--rv-wordmark-len": Math.max(name.length, 6) } as CSSProperties}
          >
            {name}
          </p>
          <div className="rv-footer-bottom">
            <span>
              © <CurrentYear /> {name}
              {council ? ` · ${council}` : ""}
            </span>
            <a href="#top" className="rv-footer-top-link">
              Voltar ao topo ↑
            </a>
          </div>
        </div>
      </footer>

      {whatsapp ? (
        <div className="rv-float" aria-hidden="false">
          <a href={whatsapp} className="rv-float-btn" target="_blank" rel="noreferrer">
            <span className="rv-float-dot" aria-hidden="true" />
            Agendar conversa
          </a>
        </div>
      ) : null}
    </div>
  );
}

const revistaCss = `
.revista-root {
  container-type: inline-size;
  container-name: site;
  --rv-bg: #f4f3ef;
  --rv-bg-rgb: 244 243 239;
  --rv-surface: #e9e7e1;
  --rv-ink: #142321;
  --rv-muted: #56615f;
  --rv-line: rgba(20, 35, 33, 0.14);
  --rv-line-strong: rgba(20, 35, 33, 0.32);
  --rv-deep: #142321;
  --rv-on-deep: #f3f1ea;
  --rv-deep-muted: rgba(243, 241, 234, 0.7);
  --rv-deep-line: rgba(243, 241, 234, 0.16);
  --rv-accent: #b4532f;
  --rv-accent-rgb: 180 83 47;
  --rv-accent-on-dark: #e5936f;
  --rv-on-accent: #ffffff;
  --rv-radius-btn: 0;
  --rv-radius-card: 0;
  --rv-radius-pill: 0;
  --rv-ease: cubic-bezier(0.16, 1, 0.3, 1);
  --rv-gutter: 1.25rem;
  --lay-display: var(--font-revista-display), Georgia, serif;
  --lay-accent: var(--rv-accent);
  --lay-on-accent: var(--rv-on-accent);
  --lay-radius: var(--rv-radius-card);
  --site-nav-bg: var(--rv-bg);
  --site-nav-ink: var(--rv-ink);
  --site-nav-muted: var(--rv-muted);
  --site-nav-line: var(--rv-line);
  --site-nav-accent: var(--rv-accent);
  --site-nav-soft: rgb(var(--rv-accent-rgb) / 0.08);
  background: var(--rv-bg);
  color: var(--rv-ink);
  font-family: var(--font-revista-body), "Segoe UI", sans-serif;
  font-size: 1rem;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}
.revista-root a { color: inherit; }
.revista-root :focus-visible { outline: 2px solid var(--rv-accent); outline-offset: 3px; }
.revista-root ::selection { background: rgb(var(--rv-accent-rgb) / 0.22); }
.rv-wrap { width: min(1240px, calc(100% - 2 * var(--rv-gutter))); margin-inline: auto; }
.rv-narrow { width: min(820px, calc(100% - 2 * var(--rv-gutter))); margin-inline: auto; }
.rv-display {
  font-family: var(--font-revista-display), Georgia, serif;
  font-optical-sizing: auto;
  font-weight: 400;
  letter-spacing: -0.02em;
}

/* Topo */
.rv-top { position: sticky; top: 0; z-index: 30; }
.rv-header {
  position: relative;
  background: rgb(var(--rv-bg-rgb) / 0.9);
  backdrop-filter: saturate(150%) blur(14px);
  -webkit-backdrop-filter: saturate(150%) blur(14px);
  border-bottom: 1px solid var(--rv-line);
  padding-top: var(--site-safe-top, env(safe-area-inset-top, 0px));
}
.rv-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  min-height: 4.25rem;
}
.rv-brand {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  min-width: 0;
  text-decoration: none;
}
.rv-brand-logo.site-logo { height: 2.3rem; }
.rv-brand-text { display: grid; min-width: 0; }
.rv-brand-name {
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: 1.28rem;
  line-height: 1.1;
  letter-spacing: -0.015em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rv-brand-role {
  display: none;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--rv-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.rv-nav { display: none; align-items: center; gap: 1.9rem; }
.rv-nav a {
  position: relative;
  padding: 0.35rem 0;
  font-size: 0.9rem;
  text-decoration: none;
  color: var(--rv-muted);
  transition: color 0.2s ease;
}
.rv-nav a::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: currentColor;
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.45s var(--rv-ease);
}
.rv-nav a:hover, .rv-nav a[aria-current="true"] { color: var(--rv-ink); }
.rv-nav a:hover::after, .rv-nav a[aria-current="true"]::after { transform: scaleX(1); }
.rv-header-actions { display: flex; align-items: center; gap: 0.75rem; }
.rv-header-cta { display: none !important; }
.rv-progress {
  position: absolute;
  left: 0;
  bottom: -1px;
  height: 2px;
  width: 100%;
  background: var(--rv-accent);
  transform: scaleX(var(--rv-progress, 0));
  transform-origin: left;
  pointer-events: none;
}

/* Botões e links */
.rv-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.65rem;
  min-height: 3.25rem;
  padding: 0 1.6rem;
  border: 1px solid var(--rv-accent);
  border-radius: var(--rv-radius-btn);
  background: var(--rv-accent);
  color: var(--rv-on-accent) !important;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  text-decoration: none;
  transition: transform 0.35s var(--rv-ease), background 0.25s ease, box-shadow 0.35s ease;
}
.rv-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 14px 30px -18px rgb(var(--rv-accent-rgb) / 0.9);
}
.rv-btn-arrow { transition: transform 0.35s var(--rv-ease); }
.rv-btn:hover .rv-btn-arrow { transform: translateX(4px); }
.rv-btn-sm { min-height: 2.6rem; padding: 0 1.1rem; font-size: 0.86rem; }
.rv-btn-ink {
  background: var(--rv-ink);
  border-color: var(--rv-ink);
  color: var(--rv-bg) !important;
}
.rv-btn-light {
  background: var(--rv-on-deep);
  border-color: var(--rv-on-deep);
  color: var(--rv-deep) !important;
}
.rv-link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding-bottom: 0.2rem;
  border-bottom: 1px solid var(--rv-line-strong);
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  transition: border-color 0.25s ease, color 0.25s ease;
}
.rv-link:hover { border-color: var(--rv-accent); color: var(--rv-accent); }

/* Rodapé */
.rv-footer {
  background: var(--rv-deep);
  color: var(--rv-on-deep);
  padding: 4.5rem 0 1.5rem;
  overflow: hidden;
  border-top: 1px solid var(--rv-deep-line);
}
.rv-footer-grid { display: grid; gap: 2.5rem; }
.rv-footer-label {
  margin: 0 0 0.9rem;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--rv-deep-muted);
}
.rv-footer-blurb { margin: 0; max-width: 34ch; color: var(--rv-deep-muted); line-height: 1.7; }
.rv-footer-col { display: grid; align-content: start; gap: 0.55rem; }
.rv-footer-col a { text-decoration: none; width: fit-content; transition: color 0.2s ease; }
.rv-footer-col a:hover { color: var(--rv-accent-on-dark); }
.rv-wordmark {
  margin: 4rem 0 0;
  font-family: var(--font-revista-display), Georgia, serif;
  font-size: min(10.5rem, calc((100cqi - 2 * var(--rv-gutter)) / (var(--rv-wordmark-len, 14) * 0.45)));
  line-height: 0.88;
  letter-spacing: -0.045em;
  white-space: nowrap;
  color: transparent;
  -webkit-text-stroke: 1px rgba(243, 241, 234, 0.42);
}
.rv-footer-bottom {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: 1.75rem;
  padding-top: 1.25rem;
  border-top: 1px solid var(--rv-deep-line);
  font-size: 0.82rem;
  color: var(--rv-deep-muted);
}
.rv-footer-top-link { text-decoration: none; }
.rv-footer-top-link:hover { color: var(--rv-on-deep); }

/* Contato flutuante (telas menores): fica no fim do documento e "gruda"
   na base da tela, por isso funciona igual no site e na prévia do editor. */
.rv-float {
  position: sticky;
  bottom: 0;
  z-index: 25;
  height: 0;
  pointer-events: none;
}
.rv-float-btn {
  position: absolute;
  right: 1rem;
  bottom: calc(1rem + env(safe-area-inset-bottom, 0px));
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  min-height: 3rem;
  padding: 0 1.25rem;
  border-radius: 999px;
  background: var(--rv-ink);
  color: var(--rv-bg) !important;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  box-shadow: 0 18px 40px -16px rgba(0, 0, 0, 0.55);
  opacity: 0;
  transform: translateY(1.5rem);
  transition: opacity 0.4s ease, transform 0.5s var(--rv-ease);
  pointer-events: none;
}
.rv-float-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 999px;
  background: var(--rv-accent-on-dark);
  box-shadow: 0 0 0 4px rgb(var(--rv-accent-rgb) / 0.3);
}
.rv-float-on .rv-float-btn { opacity: 1; transform: none; pointer-events: auto; }

@container site (min-width: 640px) {
  .revista-root > * { --rv-gutter: 2rem; }
  .rv-brand-role { display: block; }
  .rv-footer-grid { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr) minmax(0, 1fr); }
}
@container site (min-width: 960px) {
  .revista-root > * { --rv-gutter: 3.5rem; }
  .rv-nav { display: flex; }
  .rv-header-cta { display: inline-flex !important; }
  .rv-header-actions .site-mobile-nav { display: none; }
  .rv-float { display: none; }
  .rv-header-inner { min-height: 4.75rem; }
}
@media (prefers-reduced-motion: reduce) {
  .revista-root *, .revista-root *::before, .revista-root *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}
`;
