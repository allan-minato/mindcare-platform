"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useFormStatus } from "react-dom";

import { IconArrowRight } from "@/components/portal/icons";

type Action = (formData: FormData) => void | Promise<void>;

/** Há alterações não salvas em alguma barra de salvar da página? */
function pageHasUnsavedChanges() {
  return Boolean(
    document.querySelector('.mc-editor-savebar[data-dirty="true"], [data-unsaved="true"]'),
  );
}

/**
 * Seguir com alterações pendentes: o primeiro toque avisa (o salvamento pode
 * ser manual, como em Aparecer no Google); o segundo segue mesmo assim.
 */
function useUnsavedGuard() {
  const [warned, setWarned] = useState(false);
  // Depois de salvar, o aviso some sozinho.
  useEffect(() => {
    if (!warned) return;
    const observer = new MutationObserver(() => {
      if (!pageHasUnsavedChanges()) setWarned(false);
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["data-dirty", "data-unsaved"],
    });
    return () => observer.disconnect();
  }, [warned]);
  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (!warned && pageHasUnsavedChanges()) {
      event.preventDefault();
      setWarned(true);
    }
  };
  return { warned, onClick };
}

function SubmitLabel({ idle, busy }: { idle: string; busy: string }) {
  const { pending } = useFormStatus();
  return <span>{pending ? busy : idle}</span>;
}

/** Cartão no fim da página: diz qual é o próximo passo, com botão grande. */
export function OnboardingNextStep({
  action,
  nextLabel,
  hint,
}: {
  action: Action;
  /** Nome do próximo passo, como na barra de progresso. */
  nextLabel: string;
  hint?: string;
}) {
  const { warned, onClick } = useUnsavedGuard();
  return (
    <form action={action} className="mc-next-step" data-tour="continuar">
      <div className="mc-next-step-text">
        <span className="mc-next-step-eyebrow">Pronto por aqui?</span>
        <strong>
          O próximo passo é <em>{nextLabel}</em>
        </strong>
        {warned ? (
          <span className="mc-next-step-warn" role="alert">
            Você tem alterações não salvas. Salve antes, ou toque de novo para seguir sem elas.
          </span>
        ) : hint ? (
          <span className="mc-next-step-hint">{hint}</span>
        ) : null}
      </div>
      <button type="submit" className="mc-next-step-btn" onClick={onClick}>
        <SubmitLabel idle={`Ir para ${nextLabel}`} busy="Abrindo…" />
        <IconArrowRight size={18} />
      </button>
    </form>
  );
}

/** Atalho discreto no topo da página para quem já quer seguir. */
export function OnboardingSkipLink({ action, nextLabel }: { action: Action; nextLabel: string }) {
  const { warned, onClick } = useUnsavedGuard();
  return (
    <form action={action} className="mc-skip-ahead">
      <button type="submit" onClick={onClick}>
        <SubmitLabel idle={`Pular para ${nextLabel}`} busy="Abrindo…" />
        <IconArrowRight size={14} />
      </button>
      {warned ? (
        <span className="mc-next-step-warn" role="alert">
          Há alterações não salvas. Toque de novo para seguir sem elas.
        </span>
      ) : null}
    </form>
  );
}
