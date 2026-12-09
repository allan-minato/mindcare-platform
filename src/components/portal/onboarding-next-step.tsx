"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { useFormStatus } from "react-dom";

import { IconArrowRight } from "@/components/portal/icons";

type Action = (formData: FormData) => void | Promise<void>;

const SEND_PATH = "/app/onboarding/publicar";

/** Veio do "Resolver" do Enviar? Então o caminho certo é voltar para lá. */
export function useReturnToSend(): { active: boolean; item: string | null } {
  const params = useSearchParams();
  return {
    active: params.get("voltar") === "enviar",
    item: params.get("item"),
  };
}

const DIRTY_SELECTOR = '.mc-editor-savebar[data-dirty="true"], [data-unsaved="true"]';
const SAVING_SELECTOR = '.mc-editor-savebar[data-saving="true"]';
/** Quanto esperar o salvamento antes de desistir e avisar. */
const SAVE_TIMEOUT_MS = 10000;

/** Formulários com alterações ainda não salvas na página. */
function pendingForms(): HTMLFormElement[] {
  const forms = new Set<HTMLFormElement>();
  document.querySelectorAll<HTMLElement>(DIRTY_SELECTOR).forEach((el) => {
    const form = el.closest("form") ?? el.querySelector("form");
    if (form) forms.add(form);
  });
  return [...forms];
}

function pageIsBusy() {
  return Boolean(document.querySelector(`${DIRTY_SELECTOR}, ${SAVING_SELECTOR}`));
}

type GuardPhase = "idle" | "saving" | "warned";

/**
 * Seguir com alterações pendentes: salva primeiro e segue sozinho quando
 * terminar. Se não der para salvar (erro, demora), avisa e o próximo toque
 * segue mesmo assim.
 */
function useUnsavedGuard(proceed: () => void) {
  const [phase, setPhase] = useState<GuardPhase>("idle");
  const proceedRef = useRef(proceed);
  useEffect(() => {
    proceedRef.current = proceed;
  });

  useEffect(() => {
    if (phase !== "saving") return;
    const startedAt = Date.now();
    let cleanChecks = 0;
    const timer = window.setInterval(() => {
      // Dois olhares seguidos sem pendência: o salvamento terminou.
      cleanChecks = pageIsBusy() ? 0 : cleanChecks + 1;
      if (cleanChecks >= 2) {
        window.clearInterval(timer);
        setPhase("idle");
        proceedRef.current();
      } else if (Date.now() - startedAt > SAVE_TIMEOUT_MS) {
        window.clearInterval(timer);
        setPhase("warned");
      }
    }, 300);
    return () => window.clearInterval(timer);
  }, [phase]);

  const onClick = (event: MouseEvent<HTMLElement>) => {
    if (phase === "saving") {
      event.preventDefault();
      return;
    }
    if (phase === "warned" || !pageIsBusy()) return;
    event.preventDefault();
    const forms = pendingForms();
    if (forms.length === 0 && !document.querySelector(SAVING_SELECTOR)) {
      setPhase("warned");
      return;
    }
    forms.forEach((form) => form.requestSubmit());
    setPhase("saving");
  };
  return { phase, warned: phase === "warned", saving: phase === "saving", onClick };
}

function SubmitLabel({
  idle,
  busy,
  saving = false,
}: {
  idle: string;
  busy: string;
  saving?: boolean;
}) {
  const { pending } = useFormStatus();
  return <span>{saving ? "Salvando…" : pending ? busy : idle}</span>;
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
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const back = useReturnToSend();
  const { warned, saving, onClick } = useUnsavedGuard(() => {
    if (back.active) router.push(SEND_PATH);
    else formRef.current?.requestSubmit();
  });
  if (back.active) {
    return (
      <div className="mc-next-step" data-tour="continuar">
        <div className="mc-next-step-text">
          <span className="mc-next-step-eyebrow">Resolveu?</span>
          <strong>
            Volte para <em>Enviar</em>
          </strong>
          {warned ? (
            <span className="mc-next-step-warn" role="alert">
              Não consegui salvar as alterações. Salve antes, ou toque de novo para voltar sem elas.
            </span>
          ) : (
            <span className="mc-next-step-hint">
              O checklist do envio já aparece atualizado. Os outros passos continuam como você deixou.
            </span>
          )}
        </div>
        <Link
          href={SEND_PATH}
          className="mc-next-step-btn"
          onClick={onClick}
        >
          <span>{saving ? "Salvando…" : "Voltar para Enviar"}</span>
          <IconArrowRight size={18} />
        </Link>
      </div>
    );
  }
  return (
    <form ref={formRef} action={action} className="mc-next-step" data-tour="continuar">
      <div className="mc-next-step-text">
        <span className="mc-next-step-eyebrow">Pronto por aqui?</span>
        <strong>
          O próximo passo é <em>{nextLabel}</em>
        </strong>
        {warned ? (
          <span className="mc-next-step-warn" role="alert">
            Não consegui salvar as alterações. Salve antes, ou toque de novo para seguir sem elas.
          </span>
        ) : hint ? (
          <span className="mc-next-step-hint">{hint}</span>
        ) : null}
      </div>
      <button type="submit" className="mc-next-step-btn" onClick={onClick}>
        <SubmitLabel idle={`Ir para ${nextLabel}`} busy="Abrindo…" saving={saving} />
        <IconArrowRight size={18} />
      </button>
    </form>
  );
}

/** Atalho discreto no topo da página para quem já quer seguir. */
export function OnboardingSkipLink({ action, nextLabel }: { action: Action; nextLabel: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { warned, saving, onClick } = useUnsavedGuard(() => formRef.current?.requestSubmit());
  // Vindo do Enviar, a faixa do topo já mostra o caminho de volta.
  if (useReturnToSend().active) return null;
  return (
    <form ref={formRef} action={action} className="mc-skip-ahead">
      <button type="submit" onClick={onClick}>
        <SubmitLabel idle={`Pular para ${nextLabel}`} busy="Abrindo…" saving={saving} />
        <IconArrowRight size={14} />
      </button>
      {warned ? (
        <span className="mc-next-step-warn" role="alert">
          Não consegui salvar as alterações. Toque de novo para seguir sem elas.
        </span>
      ) : null}
    </form>
  );
}
