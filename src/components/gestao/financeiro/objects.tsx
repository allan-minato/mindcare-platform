/* ==========================================================================
   Objetos 3D vivos do Financeiro (CSS puro, sem imagens nem bibliotecas)
   Cada número da tela ganha um objeto que flutua e reage ao passar o mouse:
   moedas (bruto), cofrinho (líquido), equipe, clínica, capelo (carreira),
   alvo (meta), bola de cristal (previsão), calendário, sino, recibo,
   documento e porta (sala compartilhada).
   ========================================================================== */

import type { CSSProperties, ReactNode } from "react";

export type ObjKind =
  | "coins"
  | "piggy"
  | "team"
  | "clinic"
  | "cap"
  | "target"
  | "crystal"
  | "calendar"
  | "bell"
  | "receipt"
  | "document"
  | "door"
  | "clock"
  | "tasks"
  | "globe";

export function Obj3D({ kind, size = "md" }: { kind: ObjKind; size?: "sm" | "md" | "lg" }) {
  return (
    <span className={`o3d o3d-k-${kind}`} data-size={size} aria-hidden="true">
      <span className="o3d-float">{SHAPES[kind]}</span>
      <span className="o3d-shadow" />
    </span>
  );
}

const SHAPES: Record<ObjKind, ReactNode> = {
  coins: (
    <span className="o3d-scene">
      <span className="o3d-stack">
        {[0, 1, 2, 3, 4].map((i) => (
          <i key={i} className="o3d-coin" style={{ "--z": i } as CSSProperties} />
        ))}
      </span>
      <i className="o3d-coin-flip">$</i>
    </span>
  ),
  piggy: (
    <span className="o3d-piggy-body">
      <i className="o3d-pig-ear" />
      <i className="o3d-pig-snout" />
      <i className="o3d-pig-eye" />
      <i className="o3d-pig-leg o3d-pig-leg-a" />
      <i className="o3d-pig-leg o3d-pig-leg-b" />
      <i className="o3d-pig-slot" />
      <i className="o3d-pig-coin" />
    </span>
  ),
  team: (
    <span className="o3d-team-wrap">
      <span className="o3d-person o3d-person-a">
        <i className="o3d-head" />
        <i className="o3d-body" />
      </span>
      <span className="o3d-person o3d-person-b">
        <i className="o3d-head" />
        <i className="o3d-body" />
      </span>
    </span>
  ),
  clinic: (
    <span className="o3d-scene">
      <span className="o3d-house">
        <i className="o3d-face o3d-front">
          <b className="o3d-door" />
          <b className="o3d-win o3d-win-a" />
          <b className="o3d-win o3d-win-b" />
        </i>
        <i className="o3d-face o3d-side" />
        <i className="o3d-face o3d-top" />
        <i className="o3d-cross" />
      </span>
    </span>
  ),
  cap: (
    <span className="o3d-scene">
      <span className="o3d-capwrap">
        <i className="o3d-cap-base" />
        <i className="o3d-cap-board" />
        <i className="o3d-cap-tassel" />
      </span>
    </span>
  ),
  target: (
    <span className="o3d-target-wrap">
      <i className="o3d-target" />
      <i className="o3d-arrow" />
    </span>
  ),
  crystal: (
    <span className="o3d-crystal-wrap">
      <i className="o3d-ball">
        <b />
      </i>
      <i className="o3d-stand" />
    </span>
  ),
  calendar: (
    <span className="o3d-cal">
      <i className="o3d-cal-page o3d-cal-under">
        <b>11</b>
      </i>
      <i className="o3d-cal-page o3d-cal-flip">
        <b>10</b>
      </i>
      <i className="o3d-cal-ring o3d-cal-ring-l" />
      <i className="o3d-cal-ring o3d-cal-ring-r" />
    </span>
  ),
  bell: (
    <span className="o3d-bell-wrap">
      <i className="o3d-bell" />
      <i className="o3d-clapper" />
      <i className="o3d-bell-dot" />
    </span>
  ),
  receipt: (
    <span className="o3d-printer">
      <i className="o3d-paper">
        <b />
        <b />
        <b />
      </i>
      <i className="o3d-printer-body" />
    </span>
  ),
  document: (
    <span className="o3d-scene">
      <i className="o3d-doc">
        <b />
        <b />
        <b />
        <em />
      </i>
    </span>
  ),
  door: (
    <span className="o3d-scene">
      <span className="o3d-frame">
        <i className="o3d-door-leaf" />
      </span>
    </span>
  ),
  clock: (
    <span className="o3d-scene">
      <span className="o3d-clock">
        <i className="o3d-clock-face" />
        <i className="o3d-hand o3d-hand-h" />
        <i className="o3d-hand o3d-hand-m" />
        <i className="o3d-clock-pin" />
        <i className="o3d-bell-l" />
        <i className="o3d-bell-r" />
      </span>
    </span>
  ),
  tasks: (
    <span className="o3d-scene">
      <span className="o3d-board">
        <i className="o3d-clip" />
        {[0, 1, 2].map((i) => (
          <i key={i} className="o3d-row" style={{ "--i": i } as CSSProperties}>
            <b />
          </i>
        ))}
      </span>
    </span>
  ),
  globe: (
    <span className="o3d-scene">
      <span className="o3d-globe">
        <i className="o3d-globe-map" />
        <i className="o3d-globe-shine" />
      </span>
      <i className="o3d-orbit" />
    </span>
  ),
};
