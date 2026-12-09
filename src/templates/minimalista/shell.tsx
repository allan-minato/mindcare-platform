import { siteLayoutCss } from "@/templates/layouts-css";
import { Instrument_Sans, Instrument_Serif } from "next/font/google";

import { resolveDocumentTheme } from "@/lib/sites/theme";
import { CurrentYear } from "@/templates/current-year";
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
  splitPrimaryNavItems,
  whatsappHref,
  type TemplateShellProps,
} from "@/templates/shared";
import { SiteMobileNav } from "@/templates/site-mobile-nav";
import { siteMobileNavCss } from "@/templates/site-mobile-nav-css";
import { SmoothAnchors } from "@/templates/smooth-anchors";
import { siteLogoCss, siteThemeCss } from "@/templates/theme-css";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-minimalista-display",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-minimalista-body",
});

/**
 * Modelo Minimalista: editorial "suíço". Grade larga, rótulos numerados à
 * esquerda, conteúdo à direita, filetes finos e muito respiro.
 */
export function MinimalistaShell({
  document,
  banner,
  basePath = "",
  children,
}: TemplateShellProps) {
  const name = professionalDisplayName(document.professional);
  const whatsapp = whatsappHref(document.professional.whatsapp);
  const council = formatCouncil(document.professional);
  const navItems = siteNavItems(document, basePath);
  const { blog: blogItem, menuItems } = splitPrimaryNavItems(navItems);
  const footerNav = footerNavItems(document, basePath);
  const theme = resolveDocumentTheme(document);
  const logoOnly = Boolean(theme.logoUrl) && theme.logoDisplay === "logo";
  const instagram = instagramHref(document.professional.social_links);
  const instagramText = instagramLabel(document.professional.social_links);
  const email = document.professional.email?.trim();

  return (
    <div className={`${display.variable} ${body.variable} minimalista-root min-h-full`}>
      <style>{`${previewBannerCss}${scrollRevealCss}${siteMobileNavCss}${minimalistaCss}${siteLayoutCss}${siteLogoCss}${siteThemeCss(document)}`}</style>
      <SmoothAnchors />
      {banner}
      <div className="minimalista-top">
        <header className="minimalista-header">
          <div className="mn-wrap minimalista-header-inner">
            <a
              href={siteHref("/", basePath)}
              className={`minimalista-brand${theme.logoUrl ? " has-logo" : ""}`}
            >
              {theme.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={theme.logoUrl} alt={logoOnly ? name : ""} className="site-logo" />
              ) : null}
              {logoOnly ? null : <span>{name}</span>}
            </a>
            {navItems.length > 0 ? (
              <nav className="minimalista-nav" aria-label="Seções">
                {navItems.map((item) => (
                  <a key={item.href} href={item.href}>
                    {item.label}
                  </a>
                ))}
              </nav>
            ) : null}
            <div className="minimalista-header-actions">
              {whatsapp ? (
                <a href={whatsapp} className="mn-btn mn-btn-sm minimalista-cta" target="_blank" rel="noreferrer">
                  Agendar
                </a>
              ) : null}
              <SiteMobileNav items={menuItems} />
            </div>
          </div>
        </header>
        {blogItem || whatsapp ? (
          <div className="minimalista-mobile-bar" aria-label="Ações rápidas">
            <div className="mn-wrap minimalista-mobile-bar-inner">
              {blogItem ? (
                <a href={blogItem.href} className="minimalista-mobile-bar-blog">
                  Blog
                </a>
              ) : (
                <span />
              )}
              {whatsapp ? (
                <a href={whatsapp} className="mn-btn mn-btn-sm" target="_blank" rel="noreferrer">
                  Agendar
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <main className="mn-main">{children}</main>

      <footer className="minimalista-footer">
        <div className="mn-wrap mn-footer-grid">
          <div className="mn-footer-col">
            <div className="minimalista-footer-brand">
              {theme.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={theme.logoUrl} alt="" aria-hidden="true" className="minimalista-logo-mono" />
              ) : null}
              <p className="minimalista-footer-name">{name}</p>
            </div>
            <p className="mn-footer-blurb">{footerBrandBlurb(document.professional)}</p>
          </div>
          {footerNav.length > 0 ? (
            <nav className="mn-footer-col mn-footer-links" aria-label="Rodapé">
              <span className="mn-footer-head">Navegação</span>
              {footerNav.map((item) => (
                <a key={`${item.label}-${item.href}`} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
          ) : null}
          <div className="mn-footer-col mn-footer-links">
            <span className="mn-footer-head">Contato</span>
            {whatsapp ? (
              <a href={whatsapp} target="_blank" rel="noreferrer">
                WhatsApp
              </a>
            ) : null}
            {email ? <a href={`mailto:${email}`}>{email}</a> : null}
            {instagram && instagramText ? (
              <a href={instagram} target="_blank" rel="noreferrer">
                {instagramText}
              </a>
            ) : null}
          </div>
        </div>
        <div className="mn-wrap">
          {theme.logoUrl ? (
            // Marca de fim, como o ■ no fim de um artigo.
            <span className="minimalista-endmark" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={theme.logoUrl} alt="" />
            </span>
          ) : null}
          <p className="mn-footer-bottom">
            © <CurrentYear /> {name}
            {council ? ` · ${council}` : ""}
          </p>
        </div>
      </footer>
    </div>
  );
}

const minimalistaCss = `
.minimalista-root {
  container-type: inline-size;
  container-name: site;
  --mn-bg: #fafafa;
  --mn-bg-rgb: 250 250 250;
  --mn-ink: #171717;
  --mn-muted: #6b6b6b;
  --mn-line: #e4e4e4;
  --mn-accent: #171717;
  --mn-on-accent: #ffffff;
  --mn-kicker: var(--mn-muted);
  --mn-alt: color-mix(in srgb, var(--mn-bg) 93%, var(--mn-ink));
  --site-nav-bg: var(--mn-nav-bg, #ffffff);
  --site-nav-ink: var(--mn-ink);
  --site-nav-muted: var(--mn-muted);
  --site-nav-line: var(--mn-line);
  --site-nav-accent: var(--mn-accent);
  --site-nav-soft: rgba(0, 0, 0, 0.05);
  background: var(--mn-bg);
  color: var(--mn-ink);
  font-family: var(--font-minimalista-body), "Segoe UI", sans-serif;
  counter-reset: mn-section;
}
.minimalista-root a { color: inherit; }
.mn-wrap {
  width: min(1160px, calc(100% - 3rem));
  margin-inline: auto;
}
/* Coluna estreita (blog e textos longos) */
.minimalista-wrap {
  width: min(760px, calc(100% - 3rem));
  margin-inline: auto;
}

/* Topo */
.minimalista-top {
  position: sticky;
  top: 0;
  z-index: 20;
}
.minimalista-header {
  border-bottom: 1px solid var(--mn-line);
  background: rgb(var(--mn-bg-rgb) / 0.92);
  backdrop-filter: saturate(160%) blur(12px);
  -webkit-backdrop-filter: saturate(160%) blur(12px);
  padding-top: var(--site-safe-top, env(safe-area-inset-top, 0px));
}
.minimalista-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  min-height: 4.25rem;
}
.minimalista-brand {
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 1.35rem;
  text-decoration: none;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.minimalista-brand.has-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
}
.minimalista-nav {
  display: none;
  gap: 2rem;
}
.minimalista-nav a {
  position: relative;
  color: var(--mn-muted);
  text-decoration: none;
  font-size: 0.88rem;
  transition: color 0.2s ease;
}
.minimalista-nav a:hover { color: var(--mn-ink); }
.minimalista-header-actions {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.minimalista-cta { display: none !important; }
.minimalista-mobile-bar {
  border-bottom: 1px solid var(--mn-line);
  background: rgb(var(--mn-bg-rgb) / 0.97);
}
.minimalista-mobile-bar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 3rem;
}
.minimalista-mobile-bar-blog {
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
}

/* Botões e links */
.mn-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.85rem 1.4rem;
  border-radius: var(--mn-radius-btn, 0);
  background: var(--mn-accent);
  color: var(--mn-on-accent) !important;
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.mn-btn:hover { opacity: 0.88; }
.mn-btn-sm { padding: 0.5rem 1rem; font-size: 0.82rem; }
.mn-btn-outline {
  background: transparent;
  color: var(--mn-ink) !important;
  box-shadow: inset 0 0 0 1px var(--mn-ink);
}
.mn-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.92rem;
  font-weight: 600;
  text-decoration: none;
  border-bottom: 1px solid currentColor;
  padding-bottom: 0.1rem;
}
.mn-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
  margin-top: 2.25rem;
}

/* Abertura */
.mn-hero {
  padding: 4.5rem 0 4rem;
  border-bottom: 1px solid var(--mn-line);
}
.mn-hero-grid {
  display: grid;
  gap: 3rem;
  align-items: end;
}
.mn-hero-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.5rem;
  margin: 0 0 2rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--mn-line);
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--mn-kicker);
}
.mn-hero-title {
  margin: 0;
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: clamp(2.8rem, 7cqi, 5.4rem);
  line-height: 0.98;
  font-weight: 400;
  letter-spacing: -0.03em;
}
.mn-hero-title em { font-style: italic; }
.mn-hero-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1.5rem;
  margin: 2rem 0 0;
  padding: 0;
  list-style: none;
  font-size: 0.88rem;
  color: var(--mn-muted);
}
.mn-hero-badges li::before {
  content: "— ";
  color: var(--mn-ink);
}
.mn-hero-media {
  margin: 0;
}
.mn-hero-media img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--mn-radius-card, 0);
}
.mn-hero-media figcaption {
  margin-top: 0.7rem;
  font-size: 0.8rem;
  color: var(--mn-muted);
}

/* Seções com rótulo numerado à esquerda */
.mn-sec {
  counter-increment: mn-section;
  padding: 5.5rem 0;
  border-bottom: 1px solid var(--mn-line);
}
.mn-sec-alt { background: var(--mn-alt); }
.mn-sec-grid {
  display: grid;
  gap: 1.25rem;
}
.mn-sec-label {
  margin: 0;
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  font-size: 0.78rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--mn-kicker);
}
.mn-sec-label::before {
  content: counter(mn-section, decimal-leading-zero);
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 1.05rem;
  letter-spacing: 0;
  color: var(--mn-ink);
}
.minimalista-kicker {
  margin: 0 0 1rem;
  font-size: 0.75rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--mn-kicker);
}
.minimalista-title {
  margin: 0;
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: clamp(2rem, 4.2cqi, 3.2rem);
  line-height: 1.08;
  font-weight: 400;
  letter-spacing: -0.025em;
  max-width: 20ch;
}
.minimalista-lead,
.minimalista-body,
.minimalista-muted {
  color: var(--mn-muted);
}
.minimalista-lead {
  margin: 1.5rem 0 0;
  font-size: 1.15rem;
  line-height: 1.65;
  max-width: 36rem;
}
.minimalista-body {
  margin: 1.5rem 0 0;
  font-size: 1.05rem;
  line-height: 1.8;
  white-space: pre-wrap;
  max-width: 40rem;
}
/* Blog e páginas simples continuam usando estas classes */
.minimalista-section {
  padding: 5rem 0;
  border-bottom: 1px solid var(--mn-line);
}

/* Linhas: número · título · texto */
.mn-rows {
  margin: 2.75rem 0 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--mn-ink);
}
.mn-rows li {
  display: grid;
  gap: 0.4rem;
  padding: 1.4rem 0;
  border-bottom: 1px solid var(--mn-line);
}
.mn-row-num {
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 1rem;
  color: var(--mn-muted);
}
.mn-row-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 600;
  line-height: 1.4;
}
.mn-row-body {
  margin: 0;
  font-size: 0.98rem;
  line-height: 1.7;
  color: var(--mn-muted);
}

/* Cartões (serviços) */
.mn-cards {
  display: grid;
  gap: 1px;
  margin: 2.75rem 0 0;
  padding: 0;
  list-style: none;
  background: var(--mn-line);
  border: 1px solid var(--mn-line);
  border-radius: var(--mn-radius-card, 0);
  overflow: hidden;
}
.mn-cards li {
  display: grid;
  align-content: start;
  gap: 0.6rem;
  padding: 1.75rem;
  background: var(--mn-bg);
}
.mn-sec-alt .mn-cards li { background: var(--mn-alt); }

/* Etapas */
.mn-steps {
  display: grid;
  gap: 2rem;
  margin: 2.75rem 0 0;
  padding: 0;
  list-style: none;
}
.mn-steps li {
  display: grid;
  gap: 0.6rem;
  padding-top: 1.2rem;
  border-top: 1px solid var(--mn-ink);
}
.mn-step-num {
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 2.6rem;
  line-height: 1;
}

/* Etiquetas */
.minimalista-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 2.25rem;
}
.minimalista-tag {
  padding: 0.5rem 0.9rem;
  border: 1px solid var(--mn-line);
  border-radius: var(--mn-radius-btn, 0);
  font-size: 0.92rem;
  color: var(--mn-ink);
  background: var(--mn-bg);
}

/* Frase de destaque */
.mn-statement {
  margin: 0;
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: clamp(1.7rem, 3.6cqi, 2.6rem);
  line-height: 1.25;
  letter-spacing: -0.015em;
  max-width: 28ch;
}

.mn-statement-long {
  font-size: clamp(1.35rem, 2.6cqi, 1.8rem);
  line-height: 1.45;
  max-width: 38ch;
}

/* Perguntas frequentes */
.mn-faq {
  margin-top: 2.75rem;
  border-top: 1px solid var(--mn-ink);
}
.mn-faq details {
  border-bottom: 1px solid var(--mn-line);
}
.mn-faq summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.35rem 0;
  font-size: 1.05rem;
  font-weight: 600;
  cursor: pointer;
  list-style: none;
}
.mn-faq summary::-webkit-details-marker { display: none; }
.mn-faq summary::after {
  content: "+";
  flex: none;
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 1.6rem;
  font-weight: 400;
  line-height: 1;
  transition: transform 0.2s ease;
}
.mn-faq details[open] summary::after { transform: rotate(45deg); }
.mn-faq details > p {
  margin: 0 0 1.4rem;
  max-width: 44rem;
  font-size: 0.98rem;
  line-height: 1.75;
  color: var(--mn-muted);
}

/* Contato */
.mn-contact {
  padding: 6rem 0;
  background: var(--mn-ink);
  color: var(--mn-bg);
  counter-increment: mn-section;
}
.mn-contact .mn-sec-label,
.mn-contact .minimalista-muted,
.mn-contact .minimalista-body { color: color-mix(in srgb, var(--mn-bg) 70%, transparent); }
.mn-contact .mn-sec-label::before { color: var(--mn-bg); }
.mn-contact-title {
  margin: 0;
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: clamp(2.4rem, 6cqi, 4.4rem);
  line-height: 1;
  font-weight: 400;
  letter-spacing: -0.03em;
  max-width: 16ch;
}
.mn-contact .mn-btn {
  background: var(--mn-bg);
  color: var(--mn-ink) !important;
}
.mn-contact .mn-link { color: var(--mn-bg); }
.minimalista-contact-head {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.mn-contact .minimalista-logo-mono {
  filter: grayscale(1) brightness(0) invert(1);
  opacity: 0.85;
}

/* Rodapé */
.minimalista-footer {
  padding: 4rem 0 2rem;
}
.mn-footer-grid {
  display: grid;
  gap: 2.5rem;
}
.mn-footer-col {
  display: grid;
  gap: 0.6rem;
  align-content: start;
}
.minimalista-footer-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.minimalista-footer-name {
  margin: 0;
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 1.4rem;
}
.mn-footer-blurb {
  margin: 0;
  max-width: 24rem;
  font-size: 0.9rem;
  line-height: 1.6;
  color: var(--mn-muted);
}
.mn-footer-head {
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--mn-muted);
}
.mn-footer-links a {
  text-decoration: none;
  font-size: 0.92rem;
}
.mn-footer-links a:hover { text-decoration: underline; text-underline-offset: 0.2em; }
.mn-footer-bottom {
  margin: 1.5rem 0 0;
  font-size: 0.8rem;
  color: var(--mn-muted);
}

/* Logo discreto, em tons de cinza */
.minimalista-logo-mono {
  display: block;
  height: 2rem;
  width: auto;
  max-width: 6rem;
  object-fit: contain;
  filter: grayscale(1);
  opacity: 0.8;
}
.minimalista-footer-brand .minimalista-logo-mono { height: 1.6rem; }
.minimalista-endmark {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin-top: 3rem;
}
.minimalista-endmark::before,
.minimalista-endmark::after {
  content: "";
  flex: 1;
  height: 1px;
  background: var(--mn-line);
}
.minimalista-endmark img {
  height: 1.1rem;
  width: auto;
  max-width: 3rem;
  object-fit: contain;
  filter: grayscale(1);
  opacity: 0.55;
}

@container site (min-width: 768px) {
  .minimalista-nav { display: flex; }
  .minimalista-cta { display: inline-flex !important; }
  .minimalista-mobile-bar { display: none; }
  .site-mobile-nav { display: none; }
  .mn-hero { padding: 6rem 0 5rem; }
  .mn-hero-grid[data-has-image="true"] { grid-template-columns: 1.35fr 0.65fr; }
  .mn-sec-grid { grid-template-columns: 14rem minmax(0, 1fr); gap: 3rem; }
  .mn-sec-label { position: sticky; top: 6rem; padding-top: 0.6rem; }
  .mn-rows li { grid-template-columns: 3rem minmax(0, 0.9fr) minmax(0, 1.4fr); gap: 1.5rem; align-items: baseline; }
  .mn-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  /* Número ímpar de cartões: o último ocupa a linha toda, sem célula vazia. */
  .mn-cards li:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .mn-steps { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2.5rem 3rem; }
  .mn-footer-grid { grid-template-columns: 1.6fr 1fr 1fr; }
}
@container site (max-width: 767px) {
  .mn-sec { padding: 4rem 0; }
  .mn-contact { padding: 4.5rem 0; }
}

/* Formatos de seção escolhidos no editor */
.mn-hero[data-layout="fundo"] { position: relative; overflow: hidden; color: #fff; border-bottom: 0; }
.mn-hero[data-layout="fundo"] .mn-hero-grid { grid-template-columns: minmax(0, 1fr) !important; min-height: min(78vh, 46rem); align-items: end; }
.mn-hero[data-layout="fundo"] .mn-hero-grid > div:first-child { position: relative; z-index: 2; max-width: 44rem; }
.mn-hero[data-layout="fundo"] .mn-hero-media { position: absolute; inset: 0; z-index: 1; }
.mn-hero[data-layout="fundo"] .mn-hero-media img { width: 100%; height: 100%; aspect-ratio: auto; border-radius: 0; }
.mn-hero[data-layout="fundo"] .mn-hero-media::after {
  content: ""; position: absolute; inset: 0;
  background: linear-gradient(0deg, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0.35) 55%, rgba(0, 0, 0, 0.15) 100%);
}
.mn-hero[data-layout="fundo"] .mn-hero-media figcaption { display: none; }
.mn-hero[data-layout="fundo"] .mn-hero-meta { color: rgba(255, 255, 255, 0.8); border-color: rgba(255, 255, 255, 0.3); }
.mn-hero[data-layout="fundo"] .minimalista-lead,
.mn-hero[data-layout="fundo"] .mn-hero-badges { color: rgba(255, 255, 255, 0.82); }
.mn-hero[data-layout="fundo"] .mn-hero-badges li::before { color: #fff; }
.mn-hero[data-layout="fundo"] .mn-btn { background: #fff; color: #111 !important; }
.mn-hero[data-layout="centro"] .mn-hero-grid { grid-template-columns: minmax(0, 1fr) !important; justify-items: center; text-align: center; }
.mn-hero[data-layout="centro"] .mn-hero-meta,
.mn-hero[data-layout="centro"] .mn-actions,
.mn-hero[data-layout="centro"] .mn-hero-badges { justify-content: center; }
.mn-hero[data-layout="centro"] .minimalista-lead { margin-inline: auto; }
.mn-hero[data-layout="centro"] .mn-hero-title { max-width: 18ch; margin-inline: auto; }

.mn-about[data-layout="foto-esquerda"] > img { order: -1; }

.mn-cards[data-layout="lista"] { grid-template-columns: minmax(0, 1fr) !important; gap: 0; background: transparent; border: 0; border-top: 1px solid var(--mn-ink); border-radius: 0; }
.mn-cards[data-layout="lista"] li { padding: 1.4rem 0; background: transparent !important; border-bottom: 1px solid var(--mn-line); }
.mn-cards[data-layout="colunas"] { gap: 2.5rem; background: transparent; border: 0; border-radius: 0; }
.mn-cards[data-layout="colunas"] li { padding: 1.2rem 0 0; background: transparent !important; border-top: 1px solid var(--mn-ink); }
@container site (min-width: 768px) {
  .mn-about[data-layout="foto-esquerda"][data-has-image="true"] { grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr); }
  .mn-cards[data-layout="colunas"] { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .mn-cards[data-layout="colunas"] li:last-child:nth-child(odd) { grid-column: auto; }
}

/* Tokens dos formatos de lista e formatos novos (círculo, foto larga) */
.minimalista-root { --lay-display: var(--font-minimalista-display), Georgia, serif; --lay-accent: var(--mn-accent); --lay-on-accent: var(--mn-on-accent); --lay-radius: var(--mn-radius-card, 0px); }
.mn-hero[data-layout="circulo"] .mn-hero-grid { grid-template-columns: minmax(0, 1fr) !important; justify-items: center; text-align: center; }
.mn-hero[data-layout="circulo"] .mn-hero-media { order: -1; width: 10rem; }
.mn-hero[data-layout="circulo"] .mn-hero-media img { aspect-ratio: 1; border-radius: 999px; }
.mn-hero[data-layout="circulo"] .mn-hero-media figcaption { display: none; }
.mn-hero[data-layout="circulo"] .mn-hero-meta,
.mn-hero[data-layout="circulo"] .mn-actions,
.mn-hero[data-layout="circulo"] .mn-hero-badges { justify-content: center; }
.mn-hero[data-layout="circulo"] .minimalista-lead,
.mn-hero[data-layout="circulo"] .mn-hero-title { margin-inline: auto; }
/* Abertura: texto, foto larga no meio e o resto do texto */
.mn-hero[data-layout="texto-foto-texto"] .mn-hero-grid { grid-template-columns: minmax(0, 1fr) !important; max-width: 60rem; margin-inline: auto; row-gap: 0; }
.mn-hero[data-layout="texto-foto-texto"] .mn-hero-grid > div:first-child { display: contents; }
.mn-hero[data-layout="texto-foto-texto"] .mn-hero-grid > div:first-child > * { order: 2; }
.mn-hero[data-layout="texto-foto-texto"] .mn-hero-grid > div:first-child > :is(.mn-hero-meta, .mn-hero-title) { order: 0; }
.mn-hero[data-layout="texto-foto-texto"] .mn-hero-media { order: 1; width: 100%; margin: 1.8rem 0 2rem; }
.mn-hero[data-layout="texto-foto-texto"] .mn-hero-media img { aspect-ratio: 16 / 9; height: auto; max-height: none; }

.mn-about[data-layout="foto-larga"] { grid-template-columns: minmax(0, 1fr) !important; }
.mn-about[data-layout="foto-larga"] > img { order: -1; aspect-ratio: 21 / 9; }
.mn-about[data-layout="texto-foto-texto"] { grid-template-columns: minmax(0, 1fr) !important; gap: 2rem; }
.mn-about[data-layout="texto-foto-texto"] > img { aspect-ratio: 16 / 9; }
`;
