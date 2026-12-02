"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { SiteNavItem } from "@/templates/shared";

export type SiteMobileNavProps = {
  items: SiteNavItem[];
  cta?: { href: string; label: string } | null;
};

const TOP_SELECTOR = ".acolhedor-top, .premium-top, .minimalista-top, .as-top, .rv-top";

/** Menu mobile compartilhado — estilos via `siteMobileNavCss` + tokens do template. */
export function SiteMobileNav({ items, cta }: SiteMobileNavProps) {
  const [open, setOpen] = useState(false);
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    setPortalHost(rootRef.current?.closest(TOP_SELECTOR) ?? null);
  }, []);

  useEffect(() => {
    const top = rootRef.current?.closest(TOP_SELECTOR);
    top?.classList.toggle("has-mobile-nav-open", open);
    return () => {
      top?.classList.remove("has-mobile-nav-open");
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (items.length === 0 && !cta) {
    return null;
  }

  const menu =
    open && portalHost
      ? createPortal(
          <>
            <div className="site-mobile-nav-sheet">
              <nav
                id={panelId}
                className="site-mobile-nav-panel"
                aria-label="Menu"
              >
                <ul className="site-mobile-nav-list">
                  {items.map((item) => (
                    <li key={`${item.label}-${item.href}`}>
                      <a href={item.href} onClick={() => setOpen(false)}>
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
                {cta ? (
                  <a
                    href={cta.href}
                    className="site-mobile-nav-cta"
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setOpen(false)}
                  >
                    {cta.label}
                  </a>
                ) : null}
              </nav>
            </div>
            <button
              type="button"
              className="site-mobile-nav-backdrop"
              aria-label="Fechar menu"
              onClick={() => setOpen(false)}
            />
          </>,
          portalHost,
        )
      : null;

  return (
    <div
      ref={rootRef}
      className={`site-mobile-nav${open ? " is-open" : ""}`}
    >
      <button
        type="button"
        className="site-mobile-nav-toggle"
        aria-label={open ? "Fechar menu" : "Abrir menu"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? (
          <svg
            className="site-mobile-nav-icon"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M6 6l12 12M18 6L6 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        ) : (
          <svg
            className="site-mobile-nav-icon"
            viewBox="0 0 24 24"
            width="18"
            height="18"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M4 7h16M4 12h16M4 17h16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        )}
      </button>
      {menu}
    </div>
  );
}

