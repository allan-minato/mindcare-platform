"use client";

import type { ReactNode } from "react";

type SegmentedTabProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  /** "sm" para barras compactas (ex.: Desktop / Mobile da prévia). */
  size?: "md" | "sm";
};

/**
 * Aba segmentada usada em alternâncias como "Editar / Prévia" e
 * "Desktop / Mobile". Cores vêm dos tokens do portal (portal.css).
 */
export function SegmentedTab({
  active,
  onClick,
  children,
  size = "md",
}: SegmentedTabProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      data-active={active ? "true" : "false"}
      className={`mc-segment${size === "sm" ? " mc-segment-sm" : ""}`}
    >
      {children}
    </button>
  );
}
