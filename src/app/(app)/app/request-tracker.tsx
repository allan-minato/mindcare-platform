import Link from "next/link";
import type { CSSProperties } from "react";

import { IconArrowRight, IconCheck } from "@/components/portal/icons";

/** Algo útil para o profissional fazer enquanto a equipe trabalha. */
export type WaitingTask = {
  key: string;
  label: string;
  hint: string;
  done: boolean;
  href: string;
};
import type {
  PublicationRequest,
  PublicationRequestStatus,
} from "@/lib/sites/publication-request";

const TIME_ZONE = "America/Sao_Paulo";
const SLA_BUSINESS_DAYS = 2;

/** Data (no fuso de São Paulo) somada de N dias úteis, sem sábado e domingo. */
function addBusinessDays(iso: string, days: number): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
  const [year, month, day] = parts.split("-").map(Number);
  // Meio-dia UTC: a data não "pula" de dia ao formatar no fuso de São Paulo.
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  let added = 0;
  while (added < days) {
    date.setUTCDate(date.getUTCDate() + 1);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) added += 1;
  }
  return date;
}

/** O prazo (fim do dia) já passou? */
function isPastDue(due: Date) {
  return due.getTime() + 12 * 60 * 60 * 1000 < Date.now();
}

function formatDay(date: Date, withWeekday = false) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIME_ZONE,
    weekday: withWeekday ? "long" : undefined,
    day: "numeric",
    month: "short",
  })
    .format(date)
    .replace(".", "");
}

const STATUS_COPY: Record<
  Exclude<PublicationRequestStatus, "published" | "cancelled">,
  { eyebrow: string; title: string }
> = {
  pending: {
    eyebrow: "Pedido enviado",
    title: "Recebemos o seu site",
  },
  in_progress: {
    eyebrow: "Em finalização",
    title: "A equipe está finalizando o seu site",
  },
  awaiting_approval: {
    eyebrow: "Sua vez",
    title: "A equipe ajustou o seu site e precisa da sua aprovação",
  },
  approved: {
    eyebrow: "Aprovado",
    title: "Tudo certo: o seu site entra no ar em breve",
  },
};

const CURRENT_STEP: Record<keyof typeof STATUS_COPY, number> = {
  pending: 0,
  in_progress: 1,
  awaiting_approval: 2,
  approved: 3,
};

/**
 * Acompanhamento do pedido de publicação na tela inicial: em que etapa está,
 * o prazo e o que a equipe faz. Quando a aprovação é do profissional, vira
 * o destaque da tela.
 */
export function RequestTracker({
  request,
  href,
  tasks = [],
}: {
  request: PublicationRequest;
  href: string;
  tasks?: WaitingTask[];
}) {
  if (request.status === "published" || request.status === "cancelled") {
    return null;
  }

  const status = request.status;
  const copy = STATUS_COPY[status];
  const current = CURRENT_STEP[status];
  const needsMe = status === "awaiting_approval";
  const due = addBusinessDays(request.createdAt, SLA_BUSINESS_DAYS);
  const overdue = isPastDue(due);

  const steps = [
    { label: "Enviado", hint: formatDay(new Date(request.createdAt)) },
    {
      label: "Equipe finalizando",
      hint: request.mode === "team_finish" ? "textos, formatos e Google" : "conferência final",
    },
    { label: "Sua aprovação", hint: "só se a equipe mudar algo" },
    { label: "No ar", hint: overdue ? "em breve" : `até ${formatDay(due)}` },
  ];

  const description = needsMe
    ? "Confira o que a equipe mudou. O site só vai ao ar depois do seu ok."
    : request.mode === "team_finish"
      ? "Você pediu para a equipe finalizar: ela revisa textos, formatos e o título no Google. Fotos, registro e contato ficam como você deixou. Se a equipe mudar algo, você aprova antes de ir ao ar."
      : "Você pediu para publicar como está: a equipe faz uma conferência final e coloca o site no ar.";

  return (
    <section
      className="pro-request mc-card-rise"
      data-attention={needsMe ? "true" : undefined}
      aria-labelledby="pro-request-title"
    >
      <div className="pro-request-head">
        <div className="pro-request-text">
          <span className="pro-request-eyebrow">{copy.eyebrow}</span>
          <h2 id="pro-request-title" className="pro-request-title">
            {copy.title}
          </h2>
          <p className="pro-request-desc">{description}</p>
        </div>
        <div className="pro-request-side">
          {needsMe ? null : (
            <p className="pro-request-due">
              <span>Previsão de publicação</span>
              <strong>{overdue ? "Nos próximos dias" : `Até ${formatDay(due, true)}`}</strong>
            </p>
          )}
          <Link
            href={href}
            className={needsMe ? "portal-btn portal-btn-primary mc-press" : "pro-request-link"}
          >
            <span>
              {needsMe ? "Revisar e aprovar" : status === "pending" ? "Ver ou editar pedido" : "Ver pedido"}
            </span>
            <IconArrowRight size={14} />
          </Link>
        </div>
      </div>

      {needsMe && request.teamNote ? (
        <blockquote className="pro-request-note">
          <span>Recado da equipe</span>
          {request.teamNote}
        </blockquote>
      ) : null}

      <ol className="pro-request-steps" aria-label="Etapas da publicação">
        {steps.map((step, index) => {
          const state = index < current ? "done" : index === current ? "current" : "todo";
          return (
            <li
              key={step.label}
              data-state={state}
              style={{ "--step-delay": `${index * 80}ms` } as CSSProperties}
              aria-current={state === "current" ? "step" : undefined}
            >
              <span className="pro-request-dot" aria-hidden="true">
                {state === "done" ? <IconCheck size={11} /> : null}
              </span>
              <span className="pro-request-step-label">{step.label}</span>
              <span className="pro-request-step-hint">{step.hint}</span>
            </li>
          );
        })}
      </ol>

      {!needsMe && tasks.length > 0 ? (
        <div className="pro-request-tasks">
          <p className="pro-request-tasks-title">
            Enquanto isso, se quiser
            <span>
              {tasks.filter((task) => task.done).length} de {tasks.length}
            </span>
          </p>
          <ul>
            {tasks.map((task) => (
              <li key={task.key} data-done={task.done ? "true" : undefined}>
                <Link href={task.href} className="pro-request-task mc-press">
                  <span className="pro-request-task-mark" aria-hidden="true">
                    {task.done ? <IconCheck size={12} /> : null}
                  </span>
                  <span className="pro-request-task-text">
                    <strong>
                      {task.label}
                      <span className="sr-only">{task.done ? " (feito)" : ""}</span>
                    </strong>
                    <span>{task.hint}</span>
                  </span>
                  <IconArrowRight size={13} className="pro-request-task-arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {!needsMe && request.note ? (
        <p className="pro-request-mine">
          <span>Seu recado:</span> {request.note}
        </p>
      ) : null}
    </section>
  );
}
