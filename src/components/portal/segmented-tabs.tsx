"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

export type SegmentedTabItem = {
  key: string;
  label: string;
  /** Número pequeno ao lado do rótulo (ex.: avisos ou propostas). */
  count?: number;
  content: ReactNode;
  /**
   * Aba travada: aparece no passo a passo, mas só abre depois do passo
   * anterior. O texto explica o que falta fazer.
   */
  locked?: string;
};

type SegmentedTabsProps = {
  tabs: SegmentedTabItem[];
  initial?: string;
  label: string;
  /** Marca a barra de abas para o tour da página (`data-tour`). */
  tourId?: string;
};

/**
 * Abas em controle segmentado (estilo iPhone). Os painéis ficam montados
 * (só escondidos) para não perder o que foi digitado ao trocar de aba.
 * Links com #chave na mesma página trocam a aba (ex.: "#gerar").
 */
export function SegmentedTabs({ tabs, initial, label, tourId }: SegmentedTabsProps) {
  const keys = tabs.map((tab) => tab.key);
  const openKeys = tabs.filter((tab) => !tab.locked).map((tab) => tab.key);
  const [active, setActive] = useState(
    initial && openKeys.includes(initial) ? initial : (openKeys[0] ?? keys[0] ?? ""),
  );
  // Clique numa aba travada: mostra o motivo logo abaixo, sem trocar de aba.
  const [lockedNote, setLockedNote] = useState<{ key: string; text: string } | null>(null);

  // Só as abas liberadas respondem a links "#chave".
  const keysSignature = openKeys.join("|");
  useEffect(() => {
    const known = keysSignature.split("|");
    function openTab(key: string) {
      if (!known.includes(key)) return false;
      setActive(key);
      // Depois de trocar a aba, leva a pessoa até ela.
      window.requestAnimationFrame(() => {
        document
          .getElementById(`painel-${key}`)
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return true;
    }
    function fromHash() {
      openTab(window.location.hash.replace("#", ""));
    }
    // Clicar de novo num link "#gerar" não muda o endereço (sem hashchange):
    // trata o clique direto para a aba sempre responder.
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href^='#']");
      if (!link) return;
      const key = (link.getAttribute("href") ?? "").slice(1);
      if (key && window.location.hash === `#${key}`) {
        openTab(key);
      }
    }
    // Endereço que já chega com #aba abre direto nela.
    const initialTimer = window.setTimeout(fromHash, 0);
    window.addEventListener("hashchange", fromHash);
    document.addEventListener("click", onClick);
    return () => {
      window.clearTimeout(initialTimer);
      window.removeEventListener("hashchange", fromHash);
      document.removeEventListener("click", onClick);
    };
  }, [keysSignature]);

  const index = Math.max(0, keys.indexOf(active));

  return (
    <div className="mc-segtabs">
      <div
        className="mc-segmented"
        role="tablist"
        aria-label={label}
        data-tour={tourId}
        style={{ "--seg-count": tabs.length, "--seg-index": index } as CSSProperties}
      >
        <span className="mc-segmented-thumb" aria-hidden="true" />
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            id={`tab-${tab.key}`}
            aria-selected={tab.key === active}
            aria-controls={`painel-${tab.key}`}
            aria-disabled={tab.locked ? true : undefined}
            data-locked={tab.locked ? "true" : undefined}
            title={tab.locked}
            className="mc-segmented-item"
            onClick={() => {
              if (tab.locked) {
                setLockedNote({ key: tab.key, text: tab.locked });
                return;
              }
              setLockedNote(null);
              setActive(tab.key);
            }}
          >
            {tab.locked ? <LockGlyph /> : null}
            {tab.label}
            {tab.count ? <span className="mc-segmented-count">{tab.count}</span> : null}
          </button>
        ))}
      </div>
      {lockedNote ? (
        <p key={lockedNote.key + lockedNote.text} className="mc-segtabs-locked-note" role="status">
          <LockGlyph />
          {lockedNote.text}
        </p>
      ) : null}

      {tabs.map((tab) => (
        <div
          key={tab.key}
          id={`painel-${tab.key}`}
          role="tabpanel"
          aria-labelledby={`tab-${tab.key}`}
          hidden={tab.key !== active}
          className="mc-segtabs-panel mc-rise-children"
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}

function LockGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true" className="mc-segmented-lock">
      <rect x="3" y="7" width="10" height="7" rx="1.6" />
      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" />
    </svg>
  );
}

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  /** Número ao lado do rótulo (ex.: quantos itens no filtro). */
  count?: number;
};

/**
 * O mesmo controle segmentado das abas, para escolhas simples (filtros,
 * Celular / Computador). Não troca painéis: só devolve o valor escolhido.
 */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  size = "md",
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  size?: "md" | "sm";
}) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  return (
    <div
      className={`mc-segmented mc-segmented-fit${size === "sm" ? " mc-segmented-sm" : ""}`}
      role="radiogroup"
      aria-label={label}
      style={{ "--seg-count": options.length, "--seg-index": index } as CSSProperties}
    >
      <span className="mc-segmented-thumb" aria-hidden="true" />
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className="mc-segmented-item"
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined ? (
            <span className="mc-segmented-count">{option.count}</span>
          ) : null}
        </button>
      ))}
    </div>
  );
}

/**
 * Controle segmentado que troca de página (links), com o mesmo visual das
 * abas. Usado quando cada opção é um endereço, como Conteúdo / IA.
 */
export function SegmentedLinks({
  options,
  label,
}: {
  options: Array<{ href: string; label: string; active: boolean; badge?: string }>;
  label: string;
}) {
  const index = Math.max(
    0,
    options.findIndex((option) => option.active),
  );
  return (
    <nav
      className="mc-segmented mc-segmented-fit"
      aria-label={label}
      style={{ "--seg-count": options.length, "--seg-index": index } as CSSProperties}
    >
      <span className="mc-segmented-thumb" aria-hidden="true" />
      {options.map((option) => (
        <Link
          key={option.href}
          href={option.href}
          aria-current={option.active ? "page" : undefined}
          className="mc-segmented-item"
          data-active={option.active ? "true" : undefined}
        >
          {option.label}
          {option.badge ? <span className="mc-segmented-count">{option.badge}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
