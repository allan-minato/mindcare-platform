export const ONBOARDING_STEPS = [
  {
    key: "cadastro",
    label: "Cadastro",
    path: "/app/onboarding/cadastro",
  },
  {
    key: "comecar",
    label: "Começar",
    path: "/app/onboarding/comecar",
  },
  {
    key: "ia",
    label: "IA",
    path: "/app/onboarding/ia",
  },
  {
    key: "revisar",
    label: "Revisar",
    path: "/app/onboarding/revisar",
  },
  {
    key: "modelo",
    label: "Modelo",
    path: "/app/onboarding/modelo",
  },
  {
    key: "textos",
    label: "Textos",
    path: "/app/onboarding/textos",
  },
  {
    key: "visual",
    label: "Visual",
    path: "/app/onboarding/visual",
  },
  {
    key: "seo",
    label: "SEO",
    path: "/app/onboarding/seo",
  },
  {
    key: "publicar",
    label: "Publicar",
    path: "/app/onboarding/publicar",
  },
] as const;

export type OnboardingStepKey = (typeof ONBOARDING_STEPS)[number]["key"];

export function onboardingStepIndex(key: OnboardingStepKey): number {
  return ONBOARDING_STEPS.findIndex((step) => step.key === key);
}

export function isOnboardingPath(pathname: string): boolean {
  return (
    pathname === "/app/onboarding" || pathname.startsWith("/app/onboarding/")
  );
}
