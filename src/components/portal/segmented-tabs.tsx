"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";

export type SegmentedTabItem = {
  key: string;
  label: string;
  /** Número pequeno ao lado do rótulo (ex.: avisos ou propostas). */
  count?: number;
  content: ReactNode;
};

type SegmentedTabsProps = {
  tabs: SegmentedTabItem[];
  initial?: string;
  label: string;
};

/**
 * Abas em controle segmentado (estilo iPhone). Os painéis ficam montados
 * (só escondidos) para não perder o que foi digitado ao trocar de aba.
 * Links com #chave na mesma página trocam a aba (ex.: "#gerar").
 */
export function SegmentedTabs({ tabs, initial, label }: SegmentedTabsProps) {
  const keys = tabs.map((tab) => tab.key);
  const [active, setActive] = useState(
    initial && keys.includes(initial) ? initial : (keys[0] ?? ""),
  );

  useEffect(() => {
    function fromHash() {
      const key = window.location.hash.replace("#", "");
      if (keys.includes(key)) {
        setActive(key);
        // Depois de trocar a aba, leva a pessoa até ela.
        window.requestAnimationFrame(() => {
          document
            .getElementById(`painel-${key}`)
            ?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }
    }
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [keys]);

  const index = Math.max(0, keys.indexOf(active));

  return (
    <div className="mc-segtabs">
      <div
        className="mc-segmented"
        role="tablist"
        aria-label={label}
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
            className="mc-segmented-item"
            onClick={() => setActive(tab.key)}
          >
            {tab.label}
            {tab.count ? <span className="mc-segmented-count">{tab.count}</span> : null}
          </button>
        ))}
      </div>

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
