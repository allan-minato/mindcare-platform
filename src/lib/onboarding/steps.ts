/**
 * Passos internos do onboarding, na ordem em que o profissional passa.
 * Cada passo tem uma tela; a barra de progresso mostra os GRUPOS abaixo
 * (IA + revisão viram um passo só, modelo + identidade visual também).
 */
export const ONBOARDING_STEPS = [
  { key: "cadastro", label: "Seus dados", path: "/app/onboarding/cadastro" },
  { key: "comecar", label: "Começar", path: "/app/onboarding/comecar" },
  { key: "ia", label: "Gerar com IA", path: "/app/onboarding/ia" },
  { key: "revisar", label: "Revisar proposta", path: "/app/onboarding/revisar" },
  { key: "modelo", label: "Modelo", path: "/app/onboarding/modelo" },
  { key: "visual", label: "Cores e fotos", path: "/app/onboarding/visual" },
  { key: "textos", label: "Seus textos", path: "/app/onboarding/textos" },
  { key: "seo", label: "Aparecer no Google", path: "/app/onboarding/seo" },
  { key: "blog", label: "Blog", path: "/app/onboarding/blog" },
  { key: "publicar", label: "Enviar", path: "/app/onboarding/publicar" },
] as const;

export type OnboardingStepKey = (typeof ONBOARDING_STEPS)[number]["key"];

/** O que a barra de progresso mostra: 7 passos com nomes do dia a dia. */
export const ONBOARDING_GROUPS: ReadonlyArray<{
  key: string;
  label: string;
  steps: readonly OnboardingStepKey[];
  /** Tela que o link da barra abre ao voltar a este passo (padrão: a primeira). */
  entry?: OnboardingStepKey;
}> = [
  { key: "dados", label: "Seus dados", steps: ["cadastro"] },
  // "Começar" só aparece se o site não foi criado ao salvar o cadastro, e a
  // revisão só quando a primeira geração não entrou sozinha no rascunho.
  { key: "gerar", label: "Seus documentos", steps: ["comecar", "ia", "revisar"], entry: "ia" },
  { key: "visual", label: "Visual", steps: ["modelo", "visual"], entry: "visual" },
  { key: "textos", label: "Seus textos", steps: ["textos"] },
  { key: "google", label: "Aparecer no Google", steps: ["seo"] },
  { key: "blog", label: "Blog", steps: ["blog"] },
  { key: "enviar", label: "Enviar", steps: ["publicar"] },
];

export function onboardingStepIndex(key: OnboardingStepKey): number {
  return ONBOARDING_STEPS.findIndex((step) => step.key === key);
}

export function onboardingGroupIndex(key: OnboardingStepKey): number {
  return ONBOARDING_GROUPS.findIndex((group) => group.steps.includes(key));
}

/** Qual passo a página aberta representa (para a barra seguir a tela, não os dados). */
export function onboardingStepFromPath(pathname: string): OnboardingStepKey | null {
  const match = [...ONBOARDING_STEPS]
    .sort((a, b) => b.path.length - a.path.length)
    .find((step) => pathname === step.path || pathname.startsWith(`${step.path}/`));
  return match?.key ?? null;
}

export function isOnboardingPath(pathname: string): boolean {
  return (
    pathname === "/app/onboarding" || pathname.startsWith("/app/onboarding/")
  );
}
