"use client";

import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import { photoFocus, photoFocusStyle } from "@/modules/layouts";

type PhotoFocusFieldProps = {
  imageUrl: string;
  settings: Record<string, unknown>;
  onSettingsChange: (settings: Record<string, unknown>) => void;
};

/** Recortes que os formatos usam, para a pessoa ver o efeito do ponto escolhido. */
const CROPS = [
  { label: "Vertical", ratio: "4 / 5" },
  { label: "Larga", ratio: "21 / 9" },
  { label: "Círculo", ratio: "1 / 1", round: true },
];

/**
 * Ponto de foco da foto: a pessoa toca no rosto e todos os formatos
 * (fundo, círculo, faixa larga, ao lado) recortam mantendo esse ponto à vista.
 */
export function PhotoFocusField({ imageUrl, settings, onSettingsChange }: PhotoFocusFieldProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const focus = photoFocus(settings);
  const chosen = Boolean(settings.focus);
  const style = photoFocusStyle(settings);

  function setFocus(x: number, y: number) {
    const clamp = (n: number) => Math.round(Math.min(100, Math.max(0, n)));
    onSettingsChange({ ...settings, focus: { x: clamp(x), y: clamp(y) } });
  }

  function focusFromPointer(event: PointerEvent<HTMLDivElement>) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    setFocus(
      ((event.clientX - rect.left) / rect.width) * 100,
      ((event.clientY - rect.top) / rect.height) * 100,
    );
  }

  function handleKey(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 10 : 3;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    setFocus(focus.x + move[0], focus.y + move[1]);
  }

  function resetFocus() {
    const next = { ...settings };
    delete next.focus;
    onSettingsChange(next);
  }

  return (
    <div className="portal-label">
      <span>
        Ponto de foco da foto
        {chosen ? null : <em className="layout-picker-default"> · ajuste automático</em>}
      </span>
      <p className="portal-hint">
        Toque no rosto (ou no que não pode ser cortado). Em todos os formatos o recorte mantém esse ponto à vista.
      </p>
      <div className="focus-field">
        <div
          ref={frameRef}
          className="focus-frame"
          role="slider"
          tabIndex={0}
          aria-label="Ponto de foco da foto. Use as setas para mover."
          aria-valuetext={`${focus.x}% da largura, ${focus.y}% da altura`}
          aria-valuenow={focus.y}
          aria-valuemin={0}
          aria-valuemax={100}
          onPointerDown={(event) => {
            dragging.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            focusFromPointer(event);
          }}
          onPointerMove={(event) => {
            if (dragging.current) focusFromPointer(event);
          }}
          onPointerUp={() => {
            dragging.current = false;
          }}
          onPointerCancel={() => {
            dragging.current = false;
          }}
          onKeyDown={handleKey}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={imageUrl} alt="" draggable={false} />
          <span
            className="focus-marker"
            data-chosen={chosen ? "true" : undefined}
            style={{ left: `${focus.x}%`, top: `${focus.y}%` }}
            aria-hidden="true"
          />
        </div>
        <div className="focus-crops" aria-hidden="true">
          {CROPS.map((crop) => (
            <figure key={crop.label} className="focus-crop">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt=""
                style={{ ...style, aspectRatio: crop.ratio, borderRadius: crop.round ? "999px" : undefined }}
              />
              <figcaption>{crop.label}</figcaption>
            </figure>
          ))}
        </div>
      </div>
      {chosen ? (
        <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm focus-reset" onClick={resetFocus}>
          Voltar ao ajuste automático
        </button>
      ) : null}
    </div>
  );
}
