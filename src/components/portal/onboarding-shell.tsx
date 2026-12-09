"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, type CSSProperties, type ReactNode } from "react";

import { signOut } from "@/app/login/actions";
import { IconArrowLeft, IconCheck, IconLogOut } from "@/components/portal/icons";
import {
  ONBOARDING_GROUPS,
  ONBOARDING_STEPS,
  onboardingGroupIndex,
  onboardingStepFromPath,
  type OnboardingStepKey,
} from "@/lib/onboarding/steps";

type OnboardingShellProps = {
  userName: string;
  /** Passo em que o profissional está, pelos dados. */
  currentStep: OnboardingStepKey;
  /** Endereço desse passo (para "voltar para onde parei"). */
  currentPath: string;
  /** Escolheu escrever sem os PDFs: "Seus documentos" aparece como pulado. */
  skippedAi: boolean;
  children: ReactNode;
};

/**
 * Moldura do onboarding: a barra mostra 6 passos com nomes do dia a dia e
 * acompanha a TELA aberta (quem volta a um passo vê esse passo marcado).
 */
export function OnboardingShell({
  userName,
  currentStep,
  currentPath,
  skippedAi,
  children,
}: OnboardingShellProps) {
  const pathname = usePathname();
  const reachedGroup = onboardingGroupIndex(currentStep);
  const viewStep = onboardingStepFromPath(pathname) ?? currentStep;
  const viewGroup = onboardingGroupIndex(viewStep);
  const total = ONBOARDING_GROUPS.length;
  const lookingBack = viewGroup < reachedGroup;
  // Aberto pelo "Resolver" do Enviar: a faixa diz o que resolver e como voltar.
  const params = useSearchParams();
  const fromSend = params.get("voltar") === "enviar" && viewStep !== "publicar";
  const fixingItem = params.get("item");
  const viewIndex = Math.max(viewGroup, 0);
  const nextGroup = ONBOARDING_GROUPS[viewIndex + 1];

  // Cada passo abre do topo. Sem isto, o Next rola até o início da página
  // nova, que fica escondido atrás do cabeçalho fixo (sobretudo no celular).
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);

  const groupHref = (index: number) => {
    if (index === reachedGroup) return currentPath;
    const group = ONBOARDING_GROUPS[index];
    const first = group.entry ?? group.steps[0];
    return ONBOARDING_STEPS.find((step) => step.key === first)?.path ?? currentPath;
  };

  return (
    <div className="mc-onboarding-root">
      <header className="mc-onboarding-topbar">
        <div className="mc-onboarding-topbar-inner">
          <Link href="/app/onboarding" className="portal-brand-mark" aria-label="MindCare, ir para o passo atual">
            Mind<em>Care</em>
          </Link>
          <div className="mc-onboarding-topbar-meta">
            <span className="mc-onboarding-step-count">
              {fromSend ? "Ajuste antes de enviar" : `Passo ${viewIndex + 1} de ${total}`}
            </span>
            <details className="mc-onboarding-help">
              <summary>
                <span className="mc-onboarding-help-long">Precisa de ajuda?</span>
                <span className="mc-onboarding-help-short" aria-hidden="true">
                  Ajuda
                </span>
              </summary>
              <div className="mc-onboarding-help-pop">
                <p>
                  <strong>Seu progresso fica salvo.</strong> Pode sair e voltar quando quiser: continuamos de onde
                  você parou.
                </p>
                <p>
                  Travou em algum passo? Fale com a equipe MindCare. Ela pode enviar os documentos, ajustar o site
                  ou liberar o portal para você.
                </p>
              </div>
            </details>
            <span className="mc-onboarding-user">{userName}</span>
            <form action={signOut}>
              <button
                type="submit"
                className="portal-btn portal-btn-ghost portal-btn-sm mc-onboarding-signout"
                aria-label="Sair"
              >
                <IconLogOut size={14} />
                <span className="mc-onboarding-signout-label">Sair</span>
              </button>
            </form>
          </div>
        </div>
        {/* Fica na barra fixa: visível em qualquer ponto da página. */}
        {fromSend ? (
        <div className="mc-onboarding-back-note mc-onboarding-fix-note" role="status">
            <span>
              Você veio do <strong>Enviar</strong> para resolver
              {fixingItem ? (
                <>
                  : <strong>{fixingItem}</strong>
                </>
              ) : (
                " um item do checklist"
              )}
              . O resto continua salvo.
            </span>
            <Link href="/app/onboarding/publicar" className="mc-onboarding-fix-back">
              <IconArrowLeft size={14} aria-hidden="true" />
              Voltar para Enviar
            </Link>
          </div>
        ) : null}
      </header>

      <nav className="mc-onboarding-progress" aria-label="Progresso do onboarding">
        <div className="mc-onboarding-progress-inner">
          {/* No celular: só o passo atual e o próximo, sem rolar a barra. */}
          <p className="mc-onboarding-progress-now" aria-hidden="true">
            <span className="mc-onboarding-progress-count">
              {viewIndex + 1}/{total}
            </span>
            <strong>{ONBOARDING_GROUPS[viewIndex]?.label}</strong>
            {nextGroup ? (
              <span className="mc-onboarding-progress-next">Depois: {nextGroup.label}</span>
            ) : null}
          </p>
          <ol className="ai-progress-steps mc-onboarding-steps">
            {ONBOARDING_GROUPS.map((group, index) => {
              const skipped = group.key === "gerar" && skippedAi && index < reachedGroup;
              const state =
                index === viewGroup
                  ? "current"
                  : index < reachedGroup
                    ? "done"
                    : index === reachedGroup
                      ? "next"
                      : "todo";
              const clickable = index !== viewGroup && index <= reachedGroup;
              const delay = { "--step-delay": `${index * 60}ms` } as CSSProperties;

              const body = (
                <>
                  <span className="ai-progress-bar" aria-hidden="true">
                    <span />
                  </span>
                  <span
                    className="ai-progress-label"
                    title={skipped ? "Você escolheu escrever sem a IA" : undefined}
                  >
                    {state === "done" && !skipped ? <IconCheck size={13} /> : null}
                    <span className="mc-onboarding-step-index">{index + 1}</span>
                    {skipped ? (
                      <span className="mc-onboarding-step-skipped">IA pulada</span>
                    ) : (
                      group.label
                    )}
                  </span>
                </>
              );

              return (
                <li
                  key={group.key}
                  data-state={state}
                  style={delay}
                  aria-current={state === "current" ? "step" : undefined}
                >
                  {clickable ? (
                    <Link href={groupHref(index)} className="mc-onboarding-step-link">
                      {body}
                    </Link>
                  ) : (
                    body
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      </nav>

      {lookingBack && !fromSend ? (
        <div className="mc-onboarding-back-note">
          <span>Você voltou a um passo anterior. O que já fez continua salvo.</span>
          <Link href={currentPath}>Voltar para onde parei</Link>
        </div>
      ) : null}

      <div className="mc-onboarding-main">{children}</div>
    </div>
  );
}
