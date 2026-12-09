import { siteLayoutCss } from "@/templates/layouts-css";
import { Cormorant_Garamond, Source_Sans_3 } from "next/font/google";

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

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-premium-display",
});

const body = Source_Sans_3({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-premium-body",
});

/**
 * Modelo Premium: editorial de luxo, fundo escuro e dourado. Cabeçalhos com
 * ornamento, numerais romanos, linha do tempo e painel de contato com brasão.
 */
export function PremiumShell({ document, banner, basePath = "", children }: TemplateShellProps) {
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
    <div className={`${display.variable} ${body.variable} premium-root min-h-full`}>
      <style>{`${previewBannerCss}${scrollRevealCss}${siteMobileNavCss}${premiumCss}${siteLayoutCss}${siteLogoCss}${siteThemeCss(document)}`}</style>
      <SmoothAnchors />
      {banner}
      <div className="premium-top">
        <header className="premium-header">
          <div className="premium-wrap premium-header-inner">
            <a
              href={siteHref("/", basePath)}
              className={`premium-brand${theme.logoUrl ? " has-logo" : ""}`}
            >
              {theme.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={theme.logoUrl} alt={logoOnly ? name : ""} className="site-logo" />
              ) : null}
              {logoOnly ? null : <span>{name}</span>}
            </a>
            {navItems.length > 0 ? (
              <nav className="premium-nav" aria-label="Seções">
                {navItems.map((item) => (
                  <a key={item.href} href={item.href}>
                    {item.label}
                  </a>
                ))}
              </nav>
            ) : null}
            <div className="premium-header-actions">
              {whatsapp ? (
                <a href={whatsapp} className="premium-cta" target="_blank" rel="noreferrer">
                  Agendar
                  <span aria-hidden="true">→</span>
                </a>
              ) : null}
              <SiteMobileNav items={menuItems} />
            </div>
          </div>
        </header>
        {blogItem || whatsapp ? (
          <div className="premium-mobile-bar" aria-label="Ações rápidas">
            <div className="premium-wrap premium-mobile-bar-inner">
              {blogItem ? (
                <a href={blogItem.href} className="premium-mobile-bar-blog">
                  Blog
                </a>
              ) : (
                <span />
              )}
              {whatsapp ? (
                <a href={whatsapp} className="premium-mobile-bar-cta" target="_blank" rel="noreferrer">
                  Agendar
                  <span aria-hidden="true">→</span>
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>

      <main>{children}</main>

      <footer className="premium-footer">
        {theme.logoUrl ? (
          // Brasão centralizado, entre filetes dourados.
          <div className="premium-wrap premium-crest premium-crest-center" aria-hidden="true">
            <span className="premium-crest-line" />
            <span className="premium-crest-plate">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={theme.logoUrl} alt="" />
            </span>
            <span className="premium-crest-line" />
          </div>
        ) : null}
        <div className="premium-wrap pr-footer-grid">
          <div className="pr-footer-col">
            <p className="premium-footer-name">{name}</p>
            <p className="pr-footer-blurb">{footerBrandBlurb(document.professional)}</p>
          </div>
          {footerNav.length > 0 ? (
            <nav className="pr-footer-col pr-footer-links" aria-label="Rodapé">
              <span className="pr-footer-head">Navegação</span>
              {footerNav.map((item) => (
                <a key={`${item.label}-${item.href}`} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
          ) : null}
          <div className="pr-footer-col pr-footer-links">
            <span className="pr-footer-head">Contato</span>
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
        <div className="premium-wrap pr-footer-bottom">
          © <CurrentYear /> {name}
          {council ? ` · ${council}` : ""}
        </div>
      </footer>
    </div>
  );
}

const premiumCss = `
.premium-root {
  container-type: inline-size;
  container-name: site;
  --pr-bg: #0a0a0a;
  --pr-bg-rgb: 10 10 10;
  --pr-surface: #121212;
  --pr-ink: #f3ebe0;
  --pr-muted: #b8a990;
  --pr-line: rgb(var(--pr-accent-rgb) / 0.22);
  --pr-accent: #c9a86c;
  --pr-accent-rgb: 201 168 108;
  --pr-on-accent: #0a0a0a;
  --site-nav-bg: var(--pr-surface);
  --site-nav-ink: var(--pr-ink);
  --site-nav-muted: var(--pr-muted);
  --site-nav-line: rgb(var(--pr-accent-rgb) / 0.45);
  --site-nav-accent: var(--pr-accent);
  --site-nav-soft: rgb(var(--pr-accent-rgb) / 0.1);
  background: var(--pr-bg);
  color: var(--pr-ink);
  font-family: var(--font-premium-body), "Segoe UI", sans-serif;
  font-weight: 300;
}
.premium-root a { color: inherit; }
.premium-wrap {
  width: min(1160px, calc(100% - 2.5rem));
  margin-inline: auto;
}
.pr-narrow { width: min(780px, calc(100% - 2.5rem)); }
.pr-center { text-align: center; }

/* Topo */
.premium-top {
  position: sticky;
  top: 0;
  z-index: 20;
}
.premium-header {
  padding-top: var(--site-safe-top, env(safe-area-inset-top, 0px));
  background: rgb(var(--pr-bg-rgb) / 0.9);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid rgb(var(--pr-accent-rgb) / 0.16);
}
.premium-header-inner {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 1rem;
  min-height: 4.75rem;
}
.premium-brand {
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 1.15rem;
  font-weight: 500;
  color: var(--pr-accent) !important;
  text-decoration: none;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
}
.premium-brand.has-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  min-width: 0;
}
/* Logo do menu numa placa clara: logos escuros somem no fundo preto. */
.premium-brand .site-logo {
  box-sizing: border-box;
  padding: 0.3rem 0.55rem;
  border-radius: var(--pr-radius-card, 4px);
  background: #f3ebe0;
  box-shadow: 0 0 0 1px rgb(var(--pr-accent-rgb) / 0.55);
}
.premium-nav {
  display: none;
  align-items: center;
  justify-content: center;
  gap: 1.8rem;
}
.premium-nav a {
  color: var(--pr-muted);
  text-decoration: none;
  font-size: 0.78rem;
  font-weight: 400;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  transition: color 0.2s ease;
}
.premium-nav a:hover { color: var(--pr-accent); }
.premium-header-actions {
  display: flex;
  align-items: center;
  justify-self: end;
  gap: 0.55rem;
}
.premium-root .site-mobile-nav-toggle {
  color: var(--pr-accent);
  border-color: var(--pr-accent);
  background: rgb(var(--pr-accent-rgb) / 0.08);
}
.premium-cta {
  display: none;
  align-items: center;
  gap: 0.45rem;
  border: 1px solid var(--pr-accent);
  border-radius: var(--pr-radius-btn, 999px);
  color: var(--pr-accent) !important;
  text-decoration: none;
  font-size: 0.74rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  padding: 0.6rem 1.1rem;
  transition: background 0.2s ease, color 0.2s ease;
}
.premium-cta:hover {
  background: var(--pr-accent);
  color: var(--pr-on-accent) !important;
}
.premium-mobile-bar {
  border-bottom: 1px solid rgb(var(--pr-accent-rgb) / 0.16);
  background: rgb(var(--pr-bg-rgb) / 0.96);
}
.premium-mobile-bar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 3.1rem;
}
.premium-mobile-bar-blog {
  color: var(--pr-accent) !important;
  text-decoration: none;
  font-size: 0.78rem;
  font-weight: 500;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.premium-mobile-bar-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  border-radius: var(--pr-radius-btn, 999px);
  background: var(--pr-accent);
  color: var(--pr-on-accent) !important;
  text-decoration: none;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 0.5rem 0.95rem;
}

/* Botões */
.pr-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 2rem;
}
.pr-actions-center { justify-content: center; }
.pr-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.95rem 1.6rem;
  border-radius: var(--pr-radius-btn, 999px);
  background: linear-gradient(135deg, #e8d5a8 0%, var(--pr-accent) 55%, #a8854d 100%);
  color: var(--pr-on-accent) !important;
  text-decoration: none;
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  box-shadow: 0 12px 30px -16px rgb(var(--pr-accent-rgb) / 0.9);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.pr-btn:hover { transform: translateY(-2px); }
.pr-btn-ghost {
  background: transparent;
  color: var(--pr-accent) !important;
  box-shadow: inset 0 0 0 1px rgb(var(--pr-accent-rgb) / 0.6);
}
.premium-button { /* compatibilidade */
  display: inline-flex;
  margin-top: 1.75rem;
}

/* Abertura */
.premium-hero {
  position: relative;
  padding: 3.5rem 0 0;
  overflow: hidden;
  background:
    radial-gradient(ellipse 55% 70% at 85% 40%, rgb(var(--pr-accent-rgb) / 0.1), transparent 55%),
    linear-gradient(180deg, #0d0d0d 0%, var(--pr-bg) 100%);
}
.premium-hero-grid {
  display: grid;
  gap: 2.5rem;
  align-items: end;
}
.premium-hero-copy {
  position: relative;
  z-index: 1;
  padding-bottom: 3rem;
}
.pr-hero-kicker {
  display: inline-flex;
  align-items: center;
  gap: 0.8rem;
  margin: 0 0 1.4rem;
  color: var(--pr-accent);
  font-size: 0.74rem;
  font-weight: 500;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
.pr-hero-kicker::before {
  content: "";
  width: 2.5rem;
  height: 1px;
  background: var(--pr-accent);
}
.premium-hero-title {
  margin: 0;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: clamp(2.8rem, 6cqi, 4.8rem);
  line-height: 1.02;
  font-weight: 400;
  letter-spacing: -0.025em;
  background: linear-gradient(135deg, #f0e0b8 0%, var(--pr-accent) 45%, #9a7a45 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  max-width: 16ch;
}
.premium-hero-support {
  margin-top: 1.4rem;
  max-width: 32rem;
}
.premium-hero-features {
  display: flex;
  flex-wrap: wrap;
  margin: 2.25rem 0 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--pr-line);
  border-bottom: 1px solid var(--pr-line);
}
.premium-hero-feature {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.85rem 1rem 0.85rem 0;
  color: var(--pr-accent);
  font-size: 0.76rem;
  font-weight: 500;
}
.premium-hero-feature + .premium-hero-feature {
  border-left: 1px solid var(--pr-line);
  padding-left: 1rem;
}
.premium-hero-feature-icon {
  width: 1.05rem;
  height: 1.05rem;
  flex-shrink: 0;
  opacity: 0.88;
}
.premium-hero-signoff { margin-top: 2rem; }
.premium-hero-signature {
  margin: 0;
  font-family: var(--font-premium-display), Georgia, serif;
  font-style: italic;
  font-size: clamp(1.8rem, 3cqi, 2.4rem);
  color: var(--pr-accent);
  line-height: 1;
}
.premium-hero-media-wrap {
  position: relative;
  isolation: isolate;
}
.premium-hero-media-wrap::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    linear-gradient(90deg, rgb(var(--pr-bg-rgb) / 0.65) 0%, transparent 45%),
    linear-gradient(180deg, transparent 60%, rgb(var(--pr-bg-rgb) / 0.9) 100%);
}
.premium-hero-media {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 4;
  max-height: min(80vh, 680px);
  object-fit: cover;
  object-position: center top;
  filter: saturate(0.85) contrast(1.06) brightness(0.86);
}
.premium-hero-seal {
  position: absolute;
  left: 0.75rem;
  bottom: 14%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 7.2rem;
  height: 7.2rem;
  padding: 0.85rem;
  border-radius: 50%;
  border: 1.5px solid var(--pr-accent);
  background: rgb(var(--pr-bg-rgb) / 0.72);
  box-shadow: 0 0 0 5px rgb(var(--pr-bg-rgb) / 0.4);
  color: var(--pr-accent);
  text-align: center;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 0.62rem;
  font-weight: 500;
  letter-spacing: 0.06em;
  line-height: 1.25;
  text-transform: uppercase;
  transform: rotate(-8deg);
}

/* Seções */
.premium-section {
  padding: 6rem 0;
  border-top: 1px solid rgb(var(--pr-accent-rgb) / 0.1);
}
.pr-alt { background: var(--pr-surface); }
.pr-head {
  display: grid;
  gap: 0.2rem;
  margin-bottom: 3rem;
}
.pr-head-center {
  justify-items: center;
  text-align: center;
}
.pr-head-center .premium-title { margin-inline: auto; }
.pr-ornament {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.9rem;
}
.pr-ornament i {
  width: 2.2rem;
  height: 1px;
  background: rgb(var(--pr-accent-rgb) / 0.6);
}
.pr-ornament b {
  width: 0.45rem;
  height: 0.45rem;
  background: var(--pr-accent);
  transform: rotate(45deg);
}
.premium-kicker {
  margin: 0 0 0.9rem;
  color: var(--pr-accent);
  font-size: 0.72rem;
  font-weight: 500;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}
.premium-title {
  margin: 0;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: clamp(2.1rem, 4cqi, 3.2rem);
  line-height: 1.1;
  font-weight: 400;
  letter-spacing: -0.015em;
  color: var(--pr-ink);
  max-width: 22ch;
}
.premium-lead,
.premium-body,
.premium-muted { color: var(--pr-muted); }
.premium-lead {
  margin: 1.25rem 0 0;
  font-size: 1.05rem;
  line-height: 1.75;
  max-width: 36rem;
}
.premium-body {
  margin: 1.25rem 0 0;
  font-size: 1.04rem;
  line-height: 1.85;
  white-space: pre-wrap;
}
.pr-center .premium-body { margin-inline: auto; }

.pr-item-title {
  margin: 0;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 1.4rem;
  line-height: 1.25;
  font-weight: 500;
  color: var(--pr-ink);
}
.pr-item-body {
  margin: 0.6rem 0 0;
  font-size: 0.97rem;
  line-height: 1.75;
  color: var(--pr-muted);
}
.pr-numeral {
  display: block;
  margin-bottom: 0.9rem;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 2.6rem;
  font-style: italic;
  line-height: 1;
  color: var(--pr-accent);
}
.pr-numeral-sm { font-size: 2rem; }

.pr-numerals {
  display: grid;
  gap: 2.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pr-numerals li {
  padding-top: 1.5rem;
  border-top: 1px solid var(--pr-line);
}

.pr-columns {
  display: grid;
  gap: 2.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.pr-cards {
  display: grid;
  gap: 1.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pr-cards li {
  position: relative;
  padding: 2rem 1.75rem;
  border-radius: var(--pr-radius-card, 0);
  background: linear-gradient(180deg, rgb(var(--pr-accent-rgb) / 0.06), transparent 70%);
  border: 1px solid var(--pr-line);
  transition: border-color 0.25s ease, transform 0.25s ease;
}
.pr-cards li::before {
  content: "";
  position: absolute;
  top: -1px;
  left: 1.75rem;
  width: 3rem;
  height: 2px;
  background: var(--pr-accent);
}
.pr-cards li:hover {
  border-color: rgb(var(--pr-accent-rgb) / 0.55);
  transform: translateY(-3px);
}

.pr-about {
  display: grid;
  gap: 3.5rem;
  align-items: center;
}
.pr-framed {
  position: relative;
  margin: 0;
}
.pr-framed::before {
  content: "";
  position: absolute;
  inset: 1.1rem -1.1rem -1.1rem 1.1rem;
  border: 1px solid rgb(var(--pr-accent-rgb) / 0.6);
  border-radius: var(--pr-radius-card, 0);
}
.pr-framed img {
  position: relative;
  display: block;
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: var(--pr-radius-card, 0);
  filter: saturate(0.85) brightness(0.92);
}
.pr-dropcap::first-letter {
  float: left;
  margin: 0.35rem 0.6rem 0 0;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 4.2rem;
  line-height: 0.8;
  color: var(--pr-accent);
}
.pr-credential {
  margin: 1.75rem 0 0;
  padding-top: 1rem;
  border-top: 1px solid var(--pr-line);
  color: var(--pr-accent);
  font-size: 0.78rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.pr-diamonds {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.8rem 2rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pr-diamonds li {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  font-size: 1rem;
  color: var(--pr-ink);
}
.pr-diamonds li::before {
  content: "";
  flex: none;
  width: 0.4rem;
  height: 0.4rem;
  background: var(--pr-accent);
  transform: rotate(45deg);
}
.pr-diamonds-list {
  display: grid;
  justify-content: start;
  gap: 0.9rem;
}

.pr-timeline {
  position: relative;
  display: grid;
  gap: 2.25rem;
  margin: 0;
  padding: 0;
  list-style: none;
}
.pr-timeline li {
  position: relative;
  padding-left: 3.75rem;
}
.pr-timeline li::before {
  content: "";
  position: absolute;
  left: 1.25rem;
  top: 2.75rem;
  bottom: -2.25rem;
  width: 1px;
  background: var(--pr-line);
}
.pr-timeline li:last-child::before { display: none; }
.pr-timeline-dot {
  position: absolute;
  left: 0;
  top: 0;
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 999px;
  border: 1px solid var(--pr-accent);
  color: var(--pr-accent);
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 1.15rem;
}

.premium-tags {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.65rem;
  margin-top: 1.75rem;
}
.premium-tag {
  border: 1px solid rgb(var(--pr-accent-rgb) / 0.4);
  color: var(--pr-accent);
  padding: 0.45rem 0.95rem;
  font-size: 0.84rem;
  border-radius: var(--pr-radius-pill, 999px);
}

.pr-quote {
  position: relative;
  margin: 0 auto;
  font-family: var(--font-premium-display), Georgia, serif;
  font-style: italic;
  font-size: clamp(1.6rem, 3cqi, 2.2rem);
  line-height: 1.4;
  color: var(--pr-ink);
  max-width: 34ch;
}
.pr-quote-long {
  font-size: clamp(1.3rem, 2.4cqi, 1.65rem);
  line-height: 1.55;
  max-width: 44ch;
}
.pr-quote::before,
.pr-quote::after {
  font-size: 1.4em;
  line-height: 0;
  color: var(--pr-accent);
}
.pr-quote::before { content: "“"; margin-right: 0.1em; }
.pr-quote::after { content: "”"; margin-left: 0.1em; }

.pr-faq { border-top: 1px solid var(--pr-line); }
.pr-faq details { border-bottom: 1px solid var(--pr-line); }
.pr-faq summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.4rem 0;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 1.3rem;
  color: var(--pr-ink);
  cursor: pointer;
  list-style: none;
}
.pr-faq summary::-webkit-details-marker { display: none; }
.pr-faq summary::after {
  content: "+";
  flex: none;
  color: var(--pr-accent);
  font-size: 1.6rem;
  line-height: 1;
  transition: transform 0.2s ease;
}
.pr-faq details[open] summary { color: var(--pr-accent); }
.pr-faq details[open] summary::after { transform: rotate(45deg); }
.pr-faq details > p {
  margin: 0 0 1.5rem;
  color: var(--pr-muted);
  font-size: 0.98rem;
  line-height: 1.8;
}

.pr-contact {
  background:
    radial-gradient(ellipse 60% 80% at 50% 0%, rgb(var(--pr-accent-rgb) / 0.12), transparent 70%),
    var(--pr-bg);
}
.pr-contact-panel {
  display: grid;
  justify-items: center;
  text-align: center;
  padding: 3.5rem 2rem;
  border: 1px solid var(--pr-line);
  border-radius: var(--pr-radius-card, 0);
  background: rgb(var(--pr-bg-rgb) / 0.6);
}
.pr-contact-panel .premium-crest { width: min(28rem, 100%); }
.pr-contact-title { margin-inline: auto; }
.pr-contact-panel .premium-body { max-width: 34rem; }

/* Rodapé */
.premium-footer {
  padding: 3.5rem 0 1.75rem;
  background: #050505;
  border-top: 1px solid rgb(var(--pr-accent-rgb) / 0.16);
}
.pr-footer-grid {
  display: grid;
  gap: 2.25rem;
}
.pr-footer-col {
  display: grid;
  gap: 0.55rem;
  align-content: start;
}
.premium-footer-name {
  margin: 0;
  font-family: var(--font-premium-display), Georgia, serif;
  font-size: 1.4rem;
  color: var(--pr-accent);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.pr-footer-blurb {
  margin: 0;
  max-width: 24rem;
  color: var(--pr-muted);
  font-size: 0.9rem;
  line-height: 1.65;
}
.pr-footer-head {
  color: var(--pr-accent);
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}
.pr-footer-links a {
  color: var(--pr-muted);
  text-decoration: none;
  font-size: 0.9rem;
}
.pr-footer-links a:hover { color: var(--pr-accent); }
.pr-footer-bottom {
  margin-top: 2.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid rgb(var(--pr-accent-rgb) / 0.12);
  color: var(--pr-muted);
  font-size: 0.8rem;
}

/* Logo como brasão: placa clara com filetes dourados */
.premium-crest {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.premium-crest-left {
  margin-bottom: 1.75rem;
  max-width: 22rem;
}
.premium-crest-center { margin-bottom: 2.25rem; }
.premium-crest-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgb(var(--pr-accent-rgb) / 0.6), transparent);
}
.premium-crest-left .premium-crest-line {
  background: linear-gradient(90deg, rgb(var(--pr-accent-rgb) / 0.6), transparent);
}
.premium-crest-plate {
  display: inline-grid;
  place-items: center;
  flex: none;
  padding: 0.75rem 1rem;
  border-radius: var(--pr-radius-card, 4px);
  background: #f3ebe0;
  box-shadow: 0 0 0 1px rgb(var(--pr-accent-rgb) / 0.7), 0 0 0 5px rgb(var(--pr-accent-rgb) / 0.12);
}
.premium-crest-plate img {
  display: block;
  height: 2.6rem;
  width: auto;
  max-width: 8rem;
  object-fit: contain;
}

@container site (min-width: 900px) {
  .premium-header-inner { grid-template-columns: 1fr auto 1fr; }
  .premium-nav { display: flex; }
  .premium-cta { display: inline-flex; }
  .premium-mobile-bar { display: none; }
  .site-mobile-nav { display: none; }
  .premium-hero { padding: 2.5rem 0 0; }
  .premium-hero[data-has-image="true"] .premium-hero-grid {
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
    gap: 2rem;
  }
  .premium-hero-copy { padding-bottom: 4rem; }
  .pr-numerals { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .pr-columns { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 0; }
  .pr-columns li { padding: 0 2rem; border-left: 1px solid var(--pr-line); }
  .pr-columns li:first-child { padding-left: 0; border-left: none; }
  .pr-columns li:nth-child(3n + 4) { padding-left: 0; border-left: none; }
  .pr-columns li:nth-child(n + 4) { margin-top: 2.5rem; }
  .pr-cards { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pr-cards li:last-child:nth-child(odd) { grid-column: 1 / -1; }
  .pr-about[data-has-image="true"] { grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr); }
  .pr-timeline { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2.5rem 3rem; }
  .pr-timeline li::before { display: none; }
  .pr-footer-grid { grid-template-columns: 1.6fr 1fr 1fr; }
}
@container site (max-width: 899px) {
  .premium-section { padding: 4.5rem 0; }
  .pr-framed::before { inset: 0.75rem -0.75rem -0.75rem 0.75rem; }
  .pr-contact-panel { padding: 2.5rem 1.25rem; }
}

/* Formatos de seção escolhidos no editor */
.premium-hero[data-layout="fundo"] { padding-bottom: 0; }
.premium-hero[data-layout="fundo"] .premium-hero-grid { grid-template-columns: minmax(0, 1fr) !important; min-height: min(82vh, 48rem); align-items: end; }
.premium-hero[data-layout="fundo"] .premium-hero-copy { position: relative; z-index: 2; max-width: 40rem; }
.premium-hero[data-layout="fundo"] .premium-hero-media-wrap { position: absolute; inset: 0; z-index: 1; }
.premium-hero[data-layout="fundo"] .premium-hero-media { height: 100%; max-height: none; aspect-ratio: auto; }
.premium-hero[data-layout="fundo"] .premium-hero-media-wrap::after {
  background:
    linear-gradient(90deg, rgb(var(--pr-bg-rgb) / 0.9) 0%, rgb(var(--pr-bg-rgb) / 0.55) 55%, rgb(var(--pr-bg-rgb) / 0.2) 100%),
    linear-gradient(180deg, transparent 60%, rgb(var(--pr-bg-rgb) / 0.95) 100%);
}
.premium-hero[data-layout="fundo"] .premium-hero-seal { left: auto; right: 2rem; }
.premium-hero[data-layout="centro"] .premium-hero-grid { grid-template-columns: minmax(0, 1fr) !important; justify-items: center; text-align: center; }
.premium-hero[data-layout="centro"] .premium-hero-copy { max-width: 46rem; }
.premium-hero[data-layout="centro"] .premium-hero-title,
.premium-hero[data-layout="centro"] .premium-hero-support { margin-inline: auto; }
.premium-hero[data-layout="centro"] .pr-actions,
.premium-hero[data-layout="centro"] .premium-hero-features { justify-content: center; }

.pr-about[data-layout="texto"] { width: min(780px, calc(100% - 2.5rem)); }
.pr-about[data-layout="foto-direita"] > .pr-framed { order: 2; }

.pr-cards[data-layout="lista"] { grid-template-columns: minmax(0, 1fr) !important; gap: 0; border-top: 1px solid var(--pr-line); }
.pr-cards[data-layout="lista"] li { padding: 1.6rem 0; border: 0; border-bottom: 1px solid var(--pr-line); border-radius: 0; background: transparent; }
.pr-cards[data-layout="lista"] li::before { display: none; }
.pr-cards[data-layout="lista"] li:hover { transform: none; }
.pr-cards[data-layout="colunas"] li { padding: 1.5rem 0 0; border: 0; border-radius: 0; background: transparent; }
.pr-cards[data-layout="colunas"] li::before { left: 0; }
.pr-cards[data-layout="colunas"] li:hover { transform: none; }
@container site (min-width: 900px) {
  .pr-about[data-layout="foto-direita"][data-has-image="true"] { grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); }
  .pr-cards[data-layout="colunas"] { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2.5rem; }
  .pr-cards[data-layout="colunas"] li:last-child:nth-child(odd) { grid-column: auto; }
}

/* Tokens dos formatos de lista e formatos novos (círculo, foto larga) */
.premium-root { --lay-display: var(--font-premium-display), Georgia, serif; --lay-accent: var(--pr-accent); --lay-on-accent: var(--pr-on-accent); --lay-radius: var(--pr-radius-card, 0px); }
/* Formatos em uma coluna ficam centralizados, como os títulos do modelo. */
.premium-root .site-lay.site-lay:is([data-lay="lista"], [data-lay="numerada"], [data-lay="linha"]) { max-width: 52rem; margin-inline: auto; }
.premium-hero[data-layout="circulo"] .premium-hero-grid { grid-template-columns: minmax(0, 1fr) !important; justify-items: center; text-align: center; }
.premium-hero[data-layout="circulo"] .premium-hero-media-wrap { order: -1; width: 11rem; border-radius: 999px; overflow: hidden; box-shadow: 0 0 0 1px var(--pr-accent), 0 0 0 7px rgb(var(--pr-accent-rgb) / 0.12); }
.premium-hero[data-layout="circulo"] .premium-hero-media-wrap::after,
.premium-hero[data-layout="circulo"] .premium-hero-seal { display: none; }
.premium-hero[data-layout="circulo"] .premium-hero-media { aspect-ratio: 1; max-height: none; }
.premium-hero[data-layout="circulo"] .premium-hero-copy { max-width: 46rem; }
.premium-hero[data-layout="circulo"] .premium-hero-title,
.premium-hero[data-layout="circulo"] .premium-hero-support { margin-inline: auto; }
.premium-hero[data-layout="circulo"] .pr-actions,
.premium-hero[data-layout="circulo"] .premium-hero-features { justify-content: center; }
.premium-hero[data-layout="circulo"] { padding-top: 4rem; }
/* Abertura: texto, foto larga no meio e o resto do texto */
.premium-hero[data-layout="texto-foto-texto"] .premium-hero-grid { grid-template-columns: minmax(0, 1fr) !important; max-width: 60rem; margin-inline: auto; row-gap: 0; }
.premium-hero[data-layout="texto-foto-texto"] .premium-hero-copy { display: contents; }
.premium-hero[data-layout="texto-foto-texto"] .premium-hero-copy > * { order: 2; }
.premium-hero[data-layout="texto-foto-texto"] .premium-hero-copy > :is(.pr-hero-kicker, .premium-hero-title) { order: 0; }
.premium-hero[data-layout="texto-foto-texto"] .premium-hero-media-wrap { order: 1; width: 100%; margin: 1.8rem 0 2rem; }
.premium-hero[data-layout="texto-foto-texto"] .premium-hero-media { aspect-ratio: 16 / 9; height: auto; max-height: none; }
.premium-hero[data-layout="texto-foto-texto"] .premium-hero-seal { display: none; }

.pr-about[data-layout="foto-larga"] { grid-template-columns: minmax(0, 1fr) !important; }
.pr-about[data-layout="foto-larga"] > .pr-framed { order: -1; }
.pr-about[data-layout="foto-larga"] > .pr-framed img { aspect-ratio: 21 / 9; }
.pr-about[data-layout="texto-foto-texto"] { grid-template-columns: minmax(0, 1fr) !important; max-width: 56rem; gap: 2.4rem; }
.pr-about[data-layout="texto-foto-texto"] > .pr-framed img { aspect-ratio: 16 / 9; }
`;
