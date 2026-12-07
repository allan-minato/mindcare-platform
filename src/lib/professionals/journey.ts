/**
 * Jornada de cada profissional na aba "Profissionais" do admin: do convite
 * ao site no ar. Só tipos e textos (sem acesso a dados), para o cliente usar.
 */

export const journeyStages = [
  "no_access",
  "first_access",
  "onboarding",
  "building",
  "request",
  "live",
  "archived",
] as const;
export type JourneyStage = (typeof journeyStages)[number];

export type JourneyTone = "attention" | "waiting" | "progress" | "live" | "muted";

export const JOURNEY_STAGE_META: Record<
  JourneyStage,
  { label: string; tone: JourneyTone }
> = {
  no_access: { label: "Sem acesso ao portal", tone: "attention" },
  first_access: { label: "Aguardando primeiro acesso", tone: "waiting" },
  onboarding: { label: "No passo a passo inicial", tone: "progress" },
  building: { label: "Montando o site", tone: "progress" },
  request: { label: "Pedido de publicação", tone: "attention" },
  live: { label: "Site no ar", tone: "live" },
  archived: { label: "Arquivado", tone: "muted" },
};

/** Grupos dos indicadores do topo, que também filtram a lista. */
export const journeyFilters = ["team", "access", "building", "live"] as const;
export type JourneyFilter = (typeof journeyFilters)[number];

export type ProfessionalOverview = {
  id: string;
  /** Nome para exibir; enquanto o cadastro não foi feito, é o e-mail. */
  name: string;
  setupPending: boolean;
  council: string | null;
  registrationNumber: string | null;
  email: string | null;
  status: "active" | "inactive" | "archived";
  updatedAt: string;
  stage: JourneyStage;
  /** Detalhe curto abaixo da etapa (ex.: "Convite enviado em 4 de dez."). */
  detail: string;
  /** Pede ação da equipe MindCare agora. */
  needsTeam: boolean;
  filter: JourneyFilter | null;
  siteId: string | null;
  /** Próxima ação; `write` = só para quem pode editar. */
  action: { label: string; href: string; write?: boolean } | null;
};
