"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import {
  IconArrowLeft,
  IconArrowRight,
  IconBookOpen,
  IconCheck,
  IconRefresh,
  IconSparkles,
  IconX,
} from "@/components/portal/icons";
import type { BetaGuideStep } from "@/lib/roadmap/beta-guides";

/* ==========================================================================
   Guia dos módulos BETA: balões numerados sobre a demonstração e um tour
   passo a passo. Os alvos são elementos marcados com `data-tour`.
   Só demonstração: o único estado guardado fica no localStorage.
   ========================================================================== */

const HINTS_KEY = "mindcare:beta-hints";
const tourKey = (slug: string) => `mindcare:beta-tour:${slug}`;
const STORE_EVENT = "mindcare:beta-guide-store";

type TourState = "done" | "skipped" | null;

function subscribeStore(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(STORE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STORE_EVENT, onChange);
  };
}

function readStore(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStore(key: string, value: string | null) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    // Modo privado ou armazenamento cheio: o guia segue funcionando sem lembrar.
  }
  window.dispatchEvent(new Event(STORE_EVENT));
}

function useStoredValue(key: string) {
  return useSyncExternalStore(
    subscribeStore,
    () => readStore(key),
    () => null,
  );
}

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const SHEET_QUERY = "(max-width: 639px)";

function subscribeMedia(query: string) {
  return (onChange: () => void) => {
    const mql = window.matchMedia(query);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  };
}

const subscribeReducedMotion = subscribeMedia(REDUCED_MOTION);

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

/** Os balões saem do fluxo da página, mas ficam dentro do portal para herdar
 * fontes e tokens `--portal-*`. */
function getPortalHost() {
  return (
    document.querySelector<HTMLElement>(".portal-root, .admin-root") ??
    document.body
  );
}

function isSheetLayout() {
  return window.matchMedia(SHEET_QUERY).matches;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function findTarget(root: HTMLElement | null, target: string) {
  if (!root) return null;
  // O primeiro alvo visível (no celular um botão pode estar escondido e outro no lugar).
  for (const el of root.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`)) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) return el;
  }
  return null;
}

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Mantém o Tab dentro do container (balão ou cartão do tour). */
function trapTab(event: ReactKeyboardEvent<HTMLElement>) {
  if (event.key !== "Tab") return;
  const items = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE),
  );
  if (items.length === 0) return;
  const first = items[0]!;
  const last = items[items.length - 1]!;
  const active = document.activeElement;
  if (event.shiftKey && (active === first || active === event.currentTarget)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

type HintPos = { target: string; index: number; x: number; y: number };

function samePositions(a: HintPos[], b: HintPos[]) {
  if (a.length !== b.length) return false;
  return a.every(
    (p, i) =>
      p.target === b[i]!.target &&
      Math.abs(p.x - b[i]!.x) < 0.5 &&
      Math.abs(p.y - b[i]!.y) < 0.5,
  );
}

export function BetaGuide({
  slug,
  moduleTitle,
  steps,
  children,
}: {
  slug: string;
  moduleTitle: string;
  steps: BetaGuideStep[];
  children: ReactNode;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const tourButtonRef = useRef<HTMLButtonElement>(null);
  const hintButtons = useRef(new Map<string, HTMLButtonElement>());

  const hintsPref = useStoredValue(HINTS_KEY);
  const hintsOn = hintsPref !== "off";
  const tourState = useStoredValue(tourKey(slug)) as TourState;

  const [positions, setPositions] = useState<HintPos[]>([]);
  const [openHint, setOpenHint] = useState<string | null>(null);
  const [tourIndex, setTourIndex] = useState<number | null>(null);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    const content = contentRef.current;
    if (!stage || !content) return;
    const s = stage.getBoundingClientRect();
    const next: HintPos[] = [];
    steps.forEach((step, index) => {
      const el = findTarget(content, step.target);
      if (!el) return;
      const r = el.getBoundingClientRect();
      // Fora da área visível de uma lista com rolagem lateral: sem balão.
      if (r.right < s.left || r.left > s.right) return;
      // Alvos pequenos (um interruptor, por exemplo) ganham o balão ao lado,
      // para o número não cobrir o próprio controle.
      const small = r.width < 56;
      next.push({
        target: step.target,
        index,
        x: clamp(
          small ? r.right - s.left + 16 : r.right - s.left - 4,
          14,
          s.width - 14,
        ),
        y: clamp(
          small ? r.top - s.top + r.height / 2 : r.top - s.top + 4,
          12,
          s.height - 12,
        ),
      });
    });
    setPositions((prev) => (samePositions(prev, next) ? prev : next));
  }, [steps]);

  // Reposiciona os balões quando a demo muda (filtros, abas, tamanho da tela).
  useEffect(() => {
    if (!hintsOn) return;
    const content = contentRef.current;
    const stage = stageRef.current;
    if (!content || !stage) return;
    let frame = 0;
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    schedule();
    const resize = new ResizeObserver(schedule);
    resize.observe(stage);
    const mutation = new MutationObserver(schedule);
    mutation.observe(content, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    window.addEventListener("resize", schedule);
    content.addEventListener("scroll", schedule, true);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      mutation.disconnect();
      window.removeEventListener("resize", schedule);
      content.removeEventListener("scroll", schedule, true);
    };
  }, [hintsOn, measure]);

  const visiblePositions = hintsOn && tourIndex === null ? positions : [];
  const activeHint =
    openHint && visiblePositions.some((p) => p.target === openHint)
      ? openHint
      : null;

  const closeHint = useCallback(
    (restoreFocus: boolean) => {
      if (restoreFocus && openHint) {
        hintButtons.current.get(openHint)?.focus();
      }
      setOpenHint(null);
    },
    [openHint],
  );

  function nextHint(fromTarget: string) {
    const idx = visiblePositions.findIndex((p) => p.target === fromTarget);
    const next = visiblePositions[(idx + 1) % visiblePositions.length];
    if (next) setOpenHint(next.target);
  }

  function startTour() {
    setOpenHint(null);
    setTourIndex(0);
  }

  function finishTour(completed: boolean) {
    setTourIndex(null);
    if (completed || tourState !== "done") {
      writeStore(tourKey(slug), completed ? "done" : "skipped");
    }
    requestAnimationFrame(() => tourButtonRef.current?.focus());
  }

  function toggleHints() {
    setOpenHint(null);
    writeStore(HINTS_KEY, hintsOn ? "off" : null);
  }

  const status =
    tourState === "done"
      ? "Você já fez este tour. Pode rever quando quiser."
      : tourState === "skipped"
        ? "Você pulou o tour. Ele continua aqui quando quiser."
        : "Novo por aqui? Em cerca de 1 minuto você conhece cada parte desta tela.";

  const activeStep = activeHint
    ? steps.findIndex((s) => s.target === activeHint)
    : -1;

  return (
    <div className="beta-guide">
      <div
        className="beta-guide-bar"
        data-fresh={tourState === null ? "true" : "false"}
      >
        <div className="beta-guide-bar-text">
          <span className="beta-guide-bar-icon" aria-hidden="true">
            <IconBookOpen size={17} />
          </span>
          <div className="min-w-0">
            <strong>
              Tour guiado · {steps.length} passos
            </strong>
            <p>
              {status}{" "}
              {hintsOn ? (
                <span className="beta-guide-bar-hint">
                  Toque nos números sobre a demonstração para ver o que cada
                  parte faz.
                </span>
              ) : null}
            </p>
            <span className="beta-guide-bar-note">
              <span className="beta-badge beta-badge-sm">BETA</span>
              Dados fictícios · botões de criar e gravar ficam desativados nesta prévia
            </span>
          </div>
        </div>
        <div className="beta-guide-bar-actions">
          <button
            type="button"
            className="beta-guide-switch"
            role="switch"
            aria-checked={hintsOn}
            onClick={toggleHints}
          >
            <span className="beta-guide-switch-track" aria-hidden="true" />
            <span>Balões de ajuda</span>
          </button>
          <span
            className="beta-tour-cta"
            data-fresh={tourState === null ? "true" : "false"}
          >
            {tourState === null ? (
              <span className="beta-tour-callout" aria-hidden="true">
                Comece por aqui
              </span>
            ) : null}
            <button
              ref={tourButtonRef}
              type="button"
              className="portal-btn portal-btn-primary portal-btn-sm beta-tour-btn"
              onClick={startTour}
            >
              {tourState === "done" ? (
                <IconRefresh size={15} />
              ) : tourState === "skipped" ? (
                <IconArrowRight size={15} />
              ) : (
                <IconSparkles size={15} />
              )}
              <span>
                {tourState === "done"
                  ? "Rever tour"
                  : tourState === "skipped"
                    ? "Retomar tour"
                    : "Começar tour"}
              </span>
            </button>
          </span>
        </div>
      </div>

      <div ref={stageRef} className="beta-guide-stage">
        <div ref={contentRef} className="beta-guide-content">
          {children}
        </div>
        {visiblePositions.length > 0 ? (
          <div className="beta-hint-layer">
            {visiblePositions.map((p) => {
              const step = steps[p.index]!;
              const isOpen = activeHint === p.target;
              return (
                <button
                  key={p.target}
                  ref={(node) => {
                    if (node) hintButtons.current.set(p.target, node);
                    else hintButtons.current.delete(p.target);
                  }}
                  type="button"
                  className="beta-hint-dot"
                  style={{ left: p.x, top: p.y }}
                  aria-label={`Dica ${p.index + 1}: ${step.title}`}
                  aria-expanded={isOpen}
                  aria-haspopup="dialog"
                  data-open={isOpen ? "true" : "false"}
                  onClick={() =>
                    isOpen ? closeHint(false) : setOpenHint(p.target)
                  }
                >
                  <span aria-hidden="true">{p.index + 1}</span>
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {activeHint && activeStep >= 0 ? (
        <HintPopover
          key={activeHint}
          step={steps[activeStep]!}
          number={activeStep + 1}
          total={steps.length}
          hintButtons={hintButtons}
          target={activeHint}
          hasNext={visiblePositions.length > 1}
          onClose={closeHint}
          onNext={() => nextHint(activeHint)}
          onStartTour={startTour}
        />
      ) : null}

      {tourIndex !== null ? (
        <GuidedTour
          moduleTitle={moduleTitle}
          steps={steps}
          index={tourIndex}
          rootRef={contentRef}
          onIndex={setTourIndex}
          onFinish={finishTour}
        />
      ) : null}
    </div>
  );
}

/* --------------------------------------------------------------------------
   Tour de uma página real (fora dos módulos BETA): só o botão e o passo a
   passo, sem balões numerados por cima dos campos. Os alvos são elementos
   da página marcados com `data-tour`; um alvo que não existe naquele
   momento (ex.: aba ainda travada) vira um cartão no centro da tela.
   -------------------------------------------------------------------------- */
const pageTourKey = (slug: string) => `mindcare:page-tour:${slug}`;

export function PageTour({
  slug,
  title,
  steps,
}: {
  slug: string;
  /** Nome da página, mostrado no cartão do tour. */
  title: string;
  steps: BetaGuideStep[];
}) {
  const rootRef = useRef<HTMLElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tourState = useStoredValue(pageTourKey(slug)) as TourState;
  const [tourIndex, setTourIndex] = useState<number | null>(null);

  function startTour() {
    rootRef.current = document.body;
    setTourIndex(0);
  }

  // Primeira entrada na página: o tour abre sozinho, depois que a tela assenta.
  // Lê o armazenamento direto (não o valor da hidratação, que começa vazio).
  useEffect(() => {
    if (readStore(pageTourKey(slug)) !== null) return;
    const timer = window.setTimeout(() => {
      rootRef.current = document.body;
      setTourIndex((current) => current ?? 0);
    }, 700);
    return () => window.clearTimeout(timer);
  }, [slug]);

  function finishTour(completed: boolean) {
    setTourIndex(null);
    if (completed || tourState !== "done") {
      writeStore(pageTourKey(slug), completed ? "done" : "skipped");
    }
    requestAnimationFrame(() => buttonRef.current?.focus());
  }

  const fresh = tourState === null;
  return (
    <>
      <span className="beta-tour-cta page-tour" data-fresh={fresh ? "true" : "false"}>
        {fresh ? (
          <span className="beta-tour-callout" aria-hidden="true">
            Novo por aqui?
          </span>
        ) : null}
        <button
          ref={buttonRef}
          type="button"
          className="portal-btn portal-btn-primary portal-btn-sm beta-tour-btn"
          onClick={startTour}
        >
          {tourState === "done" ? <IconRefresh size={15} /> : <IconSparkles size={15} />}
          <span>
            {tourState === "done" ? "Rever o tour" : `Tour pela página · ${steps.length} passos`}
          </span>
        </button>
      </span>
      {tourIndex !== null ? (
        <GuidedTour
          moduleTitle={title}
          steps={steps}
          index={tourIndex}
          rootRef={rootRef}
          onIndex={setTourIndex}
          onFinish={finishTour}
        />
      ) : null}
    </>
  );
}

/* --------------------------------------------------------------------------
   Balão de uma parte da tela
   -------------------------------------------------------------------------- */
function HintPopover({
  step,
  number,
  total,
  hintButtons,
  target,
  hasNext,
  onClose,
  onNext,
  onStartTour,
}: {
  step: BetaGuideStep;
  number: number;
  total: number;
  hintButtons: RefObject<Map<string, HTMLButtonElement>>;
  target: string;
  hasNext: boolean;
  onClose: (restoreFocus: boolean) => void;
  onNext: () => void;
  onStartTour: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [host] = useState(getPortalHost);
  const titleId = useId();
  const bodyId = useId();

  useLayoutEffect(() => {
    const pop = ref.current;
    const anchor = hintButtons.current.get(target);
    if (!pop || !anchor) return;
    const place = () => {
      if (isSheetLayout()) {
        pop.dataset.placement = "sheet";
        pop.style.removeProperty("top");
        pop.style.removeProperty("left");
        return;
      }
      const a = anchor.getBoundingClientRect();
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      const gap = 12;
      const below = a.bottom + gap;
      const fitsBelow = below + h <= window.innerHeight - 12;
      const top = fitsBelow ? below : Math.max(12, a.top - gap - h);
      const left = clamp(
        a.left + a.width / 2 - w / 2,
        12,
        window.innerWidth - w - 12,
      );
      pop.dataset.placement = fitsBelow ? "below" : "above";
      pop.style.top = `${top}px`;
      pop.style.left = `${left}px`;
      pop.style.setProperty(
        "--beta-arrow-x",
        `${clamp(a.left + a.width / 2 - left, 18, w - 18)}px`,
      );
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [hintButtons, target]);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    const anchor = hintButtons.current.get(target);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose(true);
      }
    };
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (ref.current?.contains(target) || anchor?.contains(target)) return;
      onClose(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [hintButtons, target, onClose]);

  return createPortal(
    <div
      ref={ref}
      className="beta-hint-pop"
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      tabIndex={-1}
      onKeyDown={trapTab}
    >
      <div className="beta-hint-pop-head">
        <span className="beta-hint-pop-num" aria-hidden="true">
          {number}
        </span>
        <strong id={titleId}>{step.title}</strong>
        <button
          type="button"
          className="beta-guide-icon-btn"
          aria-label="Fechar dica"
          onClick={() => onClose(true)}
        >
          <IconX size={15} />
        </button>
      </div>
      <p id={bodyId} className="beta-hint-pop-body">
        {step.body}
      </p>
      {step.example ? (
        <p className="beta-guide-example">
          <span>Na rotina</span>
          {step.example}
        </p>
      ) : null}
      <div className="beta-hint-pop-foot">
        <button type="button" className="beta-guide-link" onClick={onStartTour}>
          Fazer o tour completo
        </button>
        <span className="beta-guide-count">
          {number} de {total}
        </span>
        {hasNext ? (
          <button
            type="button"
            className="portal-btn portal-btn-ghost portal-btn-sm"
            onClick={onNext}
          >
            <span>Próxima</span>
            <IconArrowRight size={13} />
          </button>
        ) : null}
      </div>
    </div>,
    host,
  );
}

/* --------------------------------------------------------------------------
   Tour passo a passo
   -------------------------------------------------------------------------- */
function GuidedTour({
  moduleTitle,
  steps,
  index,
  rootRef,
  onIndex,
  onFinish,
}: {
  moduleTitle: string;
  steps: BetaGuideStep[];
  index: number;
  rootRef: RefObject<HTMLElement | null>;
  onIndex: (index: number) => void;
  onFinish: (completed: boolean) => void;
}) {
  const spotRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const primaryRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [host] = useState(getPortalHost);
  const titleId = useId();
  const bodyId = useId();

  const step = steps[index]!;
  const isLast = index === steps.length - 1;

  // Leva o alvo para a tela e acompanha rolagem e redimensionamento.
  useLayoutEffect(() => {
    const spot = spotRef.current;
    const card = cardRef.current;
    if (!spot || !card) return;
    const el = findTarget(rootRef.current, step.target);

    const place = () => {
      const sheet = isSheetLayout();
      card.dataset.placement = sheet ? "sheet" : "float";
      if (!el) {
        spot.dataset.visible = "false";
        card.dataset.placement = sheet ? "sheet" : "center";
        card.style.removeProperty("top");
        card.style.removeProperty("left");
        return;
      }
      const full = el.getBoundingClientRect();
      const pad = 8;
      // Alvo mais alto que a janela (uma lista longa): destaca só o começo,
      // o que cabe acima do cartão, e o cartão fica logo embaixo.
      const room = window.innerHeight - card.offsetHeight - 18 - 32;
      const r =
        !sheet && full.height > room
          ? new DOMRect(full.left, full.top, full.width, Math.max(80, room - Math.max(0, full.top)))
          : full;
      spot.dataset.visible = "true";
      spot.style.top = `${r.top - pad}px`;
      spot.style.left = `${r.left - pad}px`;
      spot.style.width = `${r.width + pad * 2}px`;
      spot.style.height = `${r.height + pad * 2}px`;
      if (sheet) {
        card.style.removeProperty("top");
        card.style.removeProperty("left");
        return;
      }
      const w = card.offsetWidth;
      const h = card.offsetHeight;
      const gap = 18;
      let top: number;
      let left = clamp(r.left, 16, window.innerWidth - w - 16);
      if (r.bottom + gap + h <= window.innerHeight - 16) top = r.bottom + gap;
      else if (r.top - gap - h >= 16) top = r.top - gap - h;
      else {
        // Alvo alto (ex.: a prévia ocupando a janela): o cartão vai ao lado.
        top = clamp(r.top + 16, 16, window.innerHeight - h - 16);
        if (r.left - gap - w >= 16) left = r.left - gap - w;
        else if (r.right + gap + w <= window.innerWidth - 16) left = r.right + gap;
        else top = window.innerHeight - h - 16;
      }
      card.style.top = `${top}px`;
      card.style.left = `${left}px`;
    };

    if (el) {
      const tall = el.getBoundingClientRect().height > window.innerHeight * 0.6;
      el.scrollIntoView({
        block: isSheetLayout() || tall ? "start" : "center",
        inline: "nearest",
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
    place();
    const frame = requestAnimationFrame(place);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [rootRef, step.target, reducedMotion]);

  useEffect(() => {
    primaryRef.current?.focus({ preventScroll: true });
  }, [index]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onFinish(false);
      } else if (event.key === "ArrowRight" && !isLast) {
        onIndex(index + 1);
      } else if (event.key === "ArrowLeft" && index > 0) {
        onIndex(index - 1);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [index, isLast, onFinish, onIndex]);

  return createPortal(
    <div className="beta-tour" data-reduced={reducedMotion ? "true" : "false"}>
      <div className="beta-tour-backdrop" aria-hidden="true" />
      <div ref={spotRef} className="beta-tour-spot" aria-hidden="true" />
      <div
        ref={cardRef}
        className="beta-tour-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={bodyId}
        onKeyDown={trapTab}
      >
        <div className="beta-tour-card-top">
          <span className="beta-guide-count">
            Tour · {moduleTitle}
          </span>
          <button
            type="button"
            className="beta-guide-icon-btn"
            aria-label="Fechar tour"
            onClick={() => onFinish(false)}
          >
            <IconX size={15} />
          </button>
        </div>

        <div className="beta-tour-progress" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s.target} data-done={i <= index ? "true" : "false"} />
          ))}
        </div>

        <p className="sr-only" aria-live="polite">
          Passo {index + 1} de {steps.length}: {step.title}
        </p>

        <div key={index} className="beta-tour-card-body">
          <span className="beta-tour-step-label">
            Passo {index + 1} de {steps.length}
          </span>
          <strong id={titleId} className="beta-tour-title">
            {step.title}
          </strong>
          <p id={bodyId} className="beta-hint-pop-body">
            {step.body}
          </p>
          {step.example ? (
            <p className="beta-guide-example">
              <span>Na rotina</span>
              {step.example}
            </p>
          ) : null}
        </div>

        <div className="beta-tour-actions">
          <button
            type="button"
            className="beta-tour-skip"
            onClick={() => onFinish(false)}
          >
            <IconX size={14} />
            <span>Pular tour</span>
          </button>
          <div className="beta-actions-row">
            {index > 0 ? (
              <button
                type="button"
                className="portal-btn portal-btn-ghost portal-btn-sm"
                onClick={() => onIndex(index - 1)}
              >
                <IconArrowLeft size={13} />
                <span>Voltar</span>
              </button>
            ) : null}
            <button
              ref={primaryRef}
              type="button"
              className="portal-btn portal-btn-primary portal-btn-sm"
              onClick={() => (isLast ? onFinish(true) : onIndex(index + 1))}
            >
              {isLast ? (
                <>
                  <IconCheck size={13} />
                  <span>Concluir</span>
                </>
              ) : (
                <>
                  <span>Próximo</span>
                  <IconArrowRight size={13} />
                </>
              )}
            </button>
          </div>
        </div>
        <p className="beta-tour-keys" aria-hidden="true">
          Use ← → para navegar e Esc para sair
        </p>
      </div>
    </div>,
    host,
  );
}
