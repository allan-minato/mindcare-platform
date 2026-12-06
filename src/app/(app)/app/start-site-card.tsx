"use client";

import { useActionState, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { startMySite, type StartMySiteState } from "@/app/(app)/app/actions";

const initialState: StartMySiteState = {};

const BUILD_STEPS = [
  "Reservando o endereço do seu site",
  "Preparando as 12 seções da página",
  "Abrindo o espaço dos documentos",
];

/** Cria o site (um só) e abre a parte de IA e documentos. */
export function StartSiteButton({ label = "Começar pelos documentos" }: { label?: string }) {
  const [state, action, pending] = useActionState(startMySite, initialState);
  // O balão sai de cena quando a pessoa já encontrou o botão.
  const [hintGone, setHintGone] = useState(false);

  return (
    <form action={action} className="site-start-cta">
      <div className="site-start-cta-row">
        <button
          type="submit"
          disabled={pending}
          className="portal-btn portal-btn-primary site-start-main-btn"
          onPointerEnter={() => setHintGone(true)}
          onFocus={() => setHintGone(true)}
        >
          <span className="site-start-main-halo" aria-hidden="true" />
          <span className="site-start-main-label">
            {pending ? "Preparando o seu site…" : label}
          </span>
          {pending ? null : (
            <svg
              className="site-start-main-arrow"
              viewBox="0 0 20 20"
              width="18"
              height="18"
              aria-hidden="true"
            >
              <path d="M4 10h11M11 5.5 15.5 10 11 14.5" />
            </svg>
          )}
        </button>
        <span className="site-start-hint" data-gone={hintGone || pending} aria-hidden="true">
          <span className="site-start-hint-bubble">
            <span className="site-start-hint-spark">✦</span>
            Comece por aqui
          </span>
        </span>
      </div>
      {state.error ? (
        <p role="alert" className="portal-error">
          {state.error}
        </p>
      ) : null}
      {pending ? <SiteBuildOverlay /> : null}
    </form>
  );
}

/** Enquanto o site é criado: as etapas aparecem uma a uma. */
function SiteBuildOverlay() {
  const [done, setDone] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDone((current) => Math.min(current + 1, BUILD_STEPS.length - 1));
    }, 850);
    return () => window.clearInterval(timer);
  }, []);

  return createPortal(
    <div className="site-build" role="status" aria-live="polite">
      <div className="site-build-card">
        <div className="site-build-page" aria-hidden="true">
          {Array.from({ length: 6 }, (_, index) => (
            <i key={index} style={{ animationDelay: `${index * 0.12}s` }} />
          ))}
        </div>
        <p className="site-build-title">Montando o seu site</p>
        <ol className="site-build-steps">
          {BUILD_STEPS.map((step, index) => (
            <li key={step} data-state={index < done ? "done" : index === done ? "current" : "todo"}>
              <span aria-hidden="true">{index < done ? "✓" : ""}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </div>,
    document.querySelector(".portal-root, .mc-onboarding-root") ??
      document.body,
  );
}
