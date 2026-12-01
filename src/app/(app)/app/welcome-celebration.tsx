"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const CONFETTI = Array.from({ length: 18 }, (_, index) => {
  const angle = (index / 18) * Math.PI * 2;
  const distance = 90 + (index % 3) * 34;
  return {
    x: Math.round(Math.cos(angle) * distance),
    y: Math.round(Math.sin(angle) * distance),
    delay: (index % 5) * 0.04,
    tone: index % 3,
  };
});

/**
 * Momento de chegada depois do cadastro: check desenhado, confete discreto
 * nas cores do portal e o convite para o próximo passo. Some sozinho.
 */
export function WelcomeCelebration({ firstName }: { firstName: string }) {
  const [open, setOpen] = useState(true);
  const [leaving, setLeaving] = useState(false);
  // Só depois de montar no navegador (o portal vai para o .portal-root,
  // onde ficam as cores e fontes do portal).
  const [mounted, setMounted] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Recarregar a página não repete a comemoração.
    const url = new URL(window.location.href);
    if (url.searchParams.has("cadastro")) {
      url.searchParams.delete("cadastro");
      window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
    }
    const frame = window.requestAnimationFrame(() => {
      setMounted(true);
      window.requestAnimationFrame(() => buttonRef.current?.focus());
    });
    const timer = window.setTimeout(() => setLeaving(true), 4200);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => setOpen(false), 420);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setLeaving(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="welcome-celebration"
      data-leaving={leaving}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-celebration-title"
      onClick={() => setLeaving(true)}
    >
      <div className="welcome-celebration-card" onClick={(event) => event.stopPropagation()}>
        <div className="welcome-celebration-mark" aria-hidden="true">
          {CONFETTI.map((piece, index) => (
            <i
              key={index}
              data-tone={piece.tone}
              style={
                {
                  "--x": `${piece.x}px`,
                  "--y": `${piece.y}px`,
                  animationDelay: `${0.35 + piece.delay}s`,
                } as React.CSSProperties
              }
            />
          ))}
          <svg viewBox="0 0 64 64" width="64" height="64">
            <circle className="welcome-celebration-ring" cx="32" cy="32" r="28" />
            <path className="welcome-celebration-check" d="M20 33.5 28.5 42 45 24" />
          </svg>
        </div>
        <h2 id="welcome-celebration-title">Tudo pronto, {firstName}!</h2>
        <p>
          Seu cadastro está completo. Agora vamos dar vida ao seu site com os
          documentos da mentoria.
        </p>
        <button
          ref={buttonRef}
          type="button"
          className="portal-btn portal-btn-primary"
          onClick={() => setLeaving(true)}
        >
          Vamos lá
        </button>
      </div>
    </div>,
    document.querySelector(".portal-root") ?? document.body,
  );
}
