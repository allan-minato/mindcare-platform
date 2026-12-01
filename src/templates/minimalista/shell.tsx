import { Instrument_Sans, Instrument_Serif } from "next/font/google";

import {
  footerNavItems,
  formatCouncil,
  previewBannerCss,
  professionalDisplayName,
  siteHref,
  siteNavItems,
  splitPrimaryNavItems,
  whatsappHref,
  type TemplateShellProps,
} from "@/templates/shared";
import { scrollRevealCss } from "@/templates/scroll-reveal-css";
import {
  SiteMobileNav,
  siteMobileNavCss,
} from "@/templates/site-mobile-nav";
import { SmoothAnchors } from "@/templates/smooth-anchors";
import { siteLogoCss, siteThemeCss } from "@/templates/theme-css";
import { resolveDocumentTheme } from "@/lib/sites/theme";

const display = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-minimalista-display",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-minimalista-body",
});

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

  return (
    <div
      className={`${display.variable} ${body.variable} minimalista-root min-h-full`}
    >
      <style>{`${previewBannerCss}${scrollRevealCss}${siteMobileNavCss}${minimalistaCss}${siteLogoCss}${siteThemeCss(document)}`}</style>
      <SmoothAnchors />
      {banner}
      <div className="minimalista-top">
        <header className="minimalista-header">
          <div className="minimalista-wrap minimalista-header-inner">
            <a
              href={siteHref("/", basePath)}
              className={`minimalista-brand${theme.logoUrl ? " has-logo" : ""}`}
            >
              {theme.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={theme.logoUrl}
                  alt={logoOnly ? name : ""}
                  className="site-logo"
                />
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
                <a
                  href={whatsapp}
                  className="minimalista-cta"
                  target="_blank"
                  rel="noreferrer"
                >
                  Contato
                </a>
              ) : null}
              <SiteMobileNav items={menuItems} />
            </div>
          </div>
        </header>
        {blogItem || whatsapp ? (
          <div className="minimalista-mobile-bar" aria-label="Ações rápidas">
            <div className="minimalista-wrap minimalista-mobile-bar-inner">
              {blogItem ? (
                <a href={blogItem.href} className="minimalista-mobile-bar-blog">
                  Blog
                </a>
              ) : (
                <span />
              )}
              {whatsapp ? (
                <a
                  href={whatsapp}
                  className="minimalista-mobile-bar-cta"
                  target="_blank"
                  rel="noreferrer"
                >
                  Agendar
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
      <main>{children}</main>
      <footer className="minimalista-footer">
        <div className="minimalista-wrap minimalista-footer-inner">
          <div className="minimalista-footer-brand">
            {theme.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={theme.logoUrl} alt="" aria-hidden="true" className="minimalista-logo-mono" />
            ) : null}
            <p className="minimalista-footer-name">{name}</p>
          </div>
          {council ? <p className="minimalista-muted">{council}</p> : null}
          {footerNav.length > 0 ? (
            <nav className="minimalista-footer-nav" aria-label="Rodapé">
              {footerNav.map((item) => (
                <a key={`${item.label}-${item.href}`} href={item.href}>
                  {item.label}
                </a>
              ))}
            </nav>
          ) : null}
          {theme.logoUrl ? (
            // Marca de fim, como o ■ no fim de um artigo.
            <span className="minimalista-endmark" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={theme.logoUrl} alt="" />
            </span>
          ) : null}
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
  --mn-muted: #737373;
  --mn-line: #e5e5e5;
  --mn-accent: #171717;
  --mn-on-accent: #ffffff;
  --mn-kicker: var(--mn-muted);
  --site-nav-bg: var(--mn-nav-bg, #ffffff);
  --site-nav-ink: var(--mn-ink);
  --site-nav-muted: var(--mn-muted);
  --site-nav-line: var(--mn-line);
  --site-nav-accent: var(--mn-accent);
  --site-nav-soft: rgba(0, 0, 0, 0.05);
  background: var(--mn-bg);
  color: var(--mn-ink);
  font-family: var(--font-minimalista-body), "Segoe UI", sans-serif;
}
.minimalista-wrap {
  width: min(720px, calc(100% - 2.5rem));
  margin-inline: auto;
}
.minimalista-top {
  position: sticky;
  top: 0;
  z-index: 20;
}
.minimalista-header {
  border-bottom: 1px solid var(--mn-line);
  background: var(--mn-bg);
  padding-top: var(--site-safe-top, env(safe-area-inset-top, 0px));
}
.minimalista-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  min-height: 4.5rem;
}
.minimalista-brand {
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 1.35rem;
  color: var(--mn-ink);
  text-decoration: none;
  letter-spacing: -0.02em;
}
.minimalista-brand.has-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
}
.minimalista-nav {
  display: none;
  gap: 1.5rem;
}
.minimalista-nav a {
  color: var(--mn-muted);
  text-decoration: none;
  font-size: 0.9rem;
}
.minimalista-header-actions {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}
.minimalista-cta {
  display: none;
  color: var(--mn-ink);
  text-decoration: none;
  font-size: 0.9rem;
  border-bottom: 1px solid var(--mn-accent);
  padding-bottom: 0.1rem;
}
.minimalista-mobile-bar {
  border-bottom: 1px solid var(--mn-line);
  background: rgb(var(--mn-bg-rgb) / 0.97);
}
.minimalista-mobile-bar-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 3rem;
}
.minimalista-mobile-bar-blog {
  color: var(--mn-ink);
  text-decoration: none;
  font-size: 0.92rem;
  font-weight: 600;
}
.minimalista-mobile-bar-cta {
  display: inline-flex;
  align-items: center;
  color: var(--mn-on-accent);
  background: var(--mn-accent);
  text-decoration: none;
  font-size: 0.82rem;
  font-weight: 600;
  padding: 0.45rem 0.9rem;
  border-radius: var(--mn-radius-btn, 999px);
}
.minimalista-section {
  padding: 5rem 0;
  border-bottom: 1px solid var(--mn-line);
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
  font-size: clamp(2rem, 4cqi, 3rem);
  line-height: 1.15;
  font-weight: 400;
  letter-spacing: -0.03em;
}
.minimalista-lead,
.minimalista-body,
.minimalista-muted {
  color: var(--mn-muted);
}
.minimalista-lead {
  margin: 1.25rem 0 0;
  font-size: 1.125rem;
  line-height: 1.7;
  max-width: 36rem;
}
.minimalista-body {
  margin: 1.25rem 0 0;
  font-size: 1.05rem;
  line-height: 1.8;
  white-space: pre-wrap;
}
.minimalista-hero {
  padding: 6rem 0 5rem;
  border-bottom: 1px solid var(--mn-line);
}
.minimalista-hero-media {
  margin-top: 2.5rem;
  width: 100%;
  max-height: 28rem;
  object-fit: cover;
  filter: grayscale(1);
  border-radius: var(--mn-radius-card, 0);
}
.minimalista-list {
  list-style: none;
  margin: 2rem 0 0;
  padding: 0;
  display: grid;
  gap: 1.75rem;
}
.minimalista-item-title {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 600;
}
.minimalista-item-body {
  margin: 0.35rem 0 0;
  color: var(--mn-muted);
  line-height: 1.65;
}
.minimalista-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem 1.25rem;
  margin-top: 1.75rem;
}
.minimalista-tag {
  font-size: 0.95rem;
  color: var(--mn-ink);
  border-bottom: 1px solid var(--mn-line);
  padding-bottom: 0.15rem;
}
.minimalista-link {
  display: inline-block;
  margin-top: 1.5rem;
  color: var(--mn-accent);
  font-weight: 600;
  text-decoration: none;
  border-bottom: 1px solid var(--mn-accent);
}
.minimalista-footer {
  padding: 3rem 0;
}
.minimalista-footer-inner {
  display: grid;
  gap: 0.35rem;
}
.minimalista-footer-name {
  margin: 0;
  font-family: var(--font-minimalista-display), Georgia, serif;
  font-size: 1.25rem;
}
.minimalista-footer-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin-top: 0.85rem;
}
.minimalista-footer-nav a {
  color: var(--mn-muted);
  text-decoration: none;
  font-size: 0.88rem;
}
.minimalista-footer-nav a:hover {
  color: var(--mn-ink);
}
@container site (min-width: 768px) {
  .minimalista-nav { display: flex; }
  .minimalista-cta { display: inline; }
  .minimalista-mobile-bar { display: none; }
  .site-mobile-nav { display: none; }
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
.minimalista-contact-head {
  display: flex;
  align-items: center;
  gap: 1rem;
}
.minimalista-footer-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}
.minimalista-footer-brand .minimalista-logo-mono {
  height: 1.6rem;
}
.minimalista-endmark {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  margin-top: 2.25rem;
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
`;
