"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

import { signOut } from "@/app/login/actions";
import { IconCheck, IconLogOut } from "@/components/portal/icons";
import {
  ONBOARDING_STEPS,
  type OnboardingStepKey,
} from "@/lib/onboarding/steps";

type OnboardingShellProps = {
  userName: string;
  currentStep: OnboardingStepKey;
  children: ReactNode;
};

export function OnboardingShell({
  userName,
  currentStep,
  children,
}: OnboardingShellProps) {
  const currentIndex = ONBOARDING_STEPS.findIndex(
    (step) => step.key === currentStep,
  );
  const stepNumber = Math.max(currentIndex, 0) + 1;
  const total = ONBOARDING_STEPS.length;

  return (
    <div className="mc-onboarding-root">
      <header className="mc-onboarding-topbar">
        <div className="mc-onboarding-topbar-inner">
          <Link href="/app/onboarding/cadastro" className="portal-brand-mark">
            Mind<em>Care</em>
          </Link>
          <div className="mc-onboarding-topbar-meta">
            <span className="mc-onboarding-step-count">
              Passo {stepNumber} de {total}
            </span>
            <span className="mc-onboarding-user">{userName}</span>
            <form action={signOut}>
              <button
                type="submit"
                className="portal-btn portal-btn-ghost portal-btn-sm"
              >
                <IconLogOut size={14} />
                <span>Sair</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <nav className="mc-onboarding-progress" aria-label="Progresso do onboarding">
        <div className="mc-onboarding-progress-inner">
          <ol className="ai-progress-steps mc-onboarding-steps">
            {ONBOARDING_STEPS.map((step, index) => {
              const state =
                index < currentIndex
                  ? "done"
                  : index === currentIndex
                    ? "current"
                    : "todo";
              const clickable = index < currentIndex;
              const delay = { "--step-delay": `${index * 60}ms` } as CSSProperties;

              const body = (
                <>
                  <span className="ai-progress-bar" aria-hidden="true">
                    <span />
                  </span>
                  <span className="ai-progress-label">
                    {state === "done" ? <IconCheck size={13} /> : null}
                    <span className="mc-onboarding-step-index">{index + 1}</span>
                    {step.label}
                  </span>
                </>
              );

              return (
                <li
                  key={step.key}
                  data-state={state}
                  style={delay}
                  aria-current={state === "current" ? "step" : undefined}
                >
                  {clickable ? (
                    <Link href={step.path} className="mc-onboarding-step-link">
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

      <div className="mc-onboarding-main">{children}</div>
    </div>
  );
}
