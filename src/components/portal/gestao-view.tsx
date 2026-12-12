"use client";

import { useState } from "react";

import { InteractiveBetaMock } from "@/components/portal/beta-mock-interactive";
import { GESTAO_DEMO } from "@/lib/gestao/demo";
import type { BetaModuleSlug } from "@/lib/roadmap/beta-modules";

export type GestaoTab = { slug: BetaModuleSlug; label: string };

/** Aviso discreto: a gestão ainda roda com dados de exemplo. */
export function GestaoDemoNotice() {
  if (!GESTAO_DEMO) return null;
  return (
    <p className="gestao-demo-note" role="note">
      <span className="gestao-demo-dot" aria-hidden="true" />
      <strong>Modo demonstração.</strong> Os dados desta tela são de exemplo e nada é gravado.
    </p>
  );
}

/** Tela da gestão: uma ou mais visões, cada uma com o tema do seu módulo. */
export function GestaoSurface({ tabs }: { tabs: GestaoTab[] }) {
  const [active, setActive] = useState(tabs[0]!.slug);
  return (
    <div className="gestao-surface">
      {tabs.length > 1 ? (
        <div className="pt-segments gestao-tabs" role="tablist" aria-label="Visões">
          {tabs.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              role="tab"
              aria-selected={active === tab.slug}
              className="pt-segment"
              onClick={() => setActive(tab.slug)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      ) : null}
      <div className={`gestao-card beta-theme beta-theme-${active}`}>
        <InteractiveBetaMock slug={active} />
      </div>
    </div>
  );
}
