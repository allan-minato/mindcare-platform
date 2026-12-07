import Link from "next/link";
import type { CSSProperties } from "react";

import {
  IconAlertCircle,
  IconArrowRight,
  IconCheck,
  IconCheckCircle,
  IconClock,
  IconEdit,
  IconLayers,
  IconSparkles,
} from "@/components/portal/icons";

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
import {
  SLA_BUSINESS_DAYS,
  addBusinessDays,
  businessDaysUntil,
  formatDay,
  formatSentAt,
  isPastDue,
} from "@/lib/sites/publication-dates";

const STATUS_COPY: Record<
  Exclude<PublicationRequestStatus, "published" | "cancelled">,
  { eyebrow: string; title: string }
> = {
  pending: {
    eyebrow: "Pedido enviado",
    title: "Seu site foi enviado para a equipe MindCare",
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

// "Enviado" já está feito desde o envio: o passo atual é o da equipe.
const CURRENT_STEP: Record<keyof typeof STATUS_COPY, number> = {
  pending: 1,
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
  const teamFinish = request.mode === "team_finish";
  const due = addBusinessDays(request.createdAt, SLA_BUSINESS_DAYS);
  const overdue = isPastDue(due);
  const daysLeft = businessDaysUntil(due);
  const doneTasks = tasks.filter((task) => task.done).length;
  const nextTaskIndex = tasks.findIndex((task) => !task.done);
  const StatusIcon = needsMe ? IconAlertCircle : status === "in_progress" ? IconClock : IconCheckCircle;

  const steps = [
    { label: "Enviado", hint: formatSentAt(request.createdAt) },
    {
      label: teamFinish ? "Equipe finalizando" : "Conferência final",
      hint:
        status === "pending"
          ? "na fila · começa em breve"
          : status === "in_progress"
            ? "acontecendo agora"
            : teamFinish
              ? "textos, formatos e Google"
              : "feita pela equipe",
    },
    { label: "Sua aprovação", hint: needsMe ? "esperando você" : "só se a equipe mudar algo" },
    { label: "No ar", hint: overdue ? "em breve" : `até ${formatDay(due)}` },
  ];

  const description = needsMe
    ? "Confira o que a equipe mudou. O site só vai ao ar depois do seu ok."
    : status === "approved"
      ? "Você aprovou. Agora a equipe coloca o site no ar e o endereço aparece aqui."
      : teamFinish
        ? "Está tudo com a gente. Você escolheu que a equipe finaliza o site antes de publicar."
        : "Está tudo com a gente. Você escolheu publicar como está: a equipe só faz uma conferência final.";

  const whatHappens = teamFinish
    ? [
        "A equipe revisa textos, formato das seções e o título no Google.",
        "Fotos, registro profissional e contato ficam como você deixou.",
        "Se mudarmos algo, você vê aqui e aprova antes de ir ao ar.",
      ]
    : [
        "A equipe confere se o essencial está certo (nome, registro e contato).",
        "Não mudamos seus textos: o site vai ao ar como você montou.",
        "Quando estiver no ar, o endereço aparece aqui no início.",
      ];

  const dueLabel = overdue
    ? "Nos próximos dias"
    : daysLeft <= 0
      ? "Hoje"
      : `Até ${formatDay(due, true)}`;
  const dueHint = overdue
    ? "Passou um pouco do prazo; a equipe já está nisso."
    : daysLeft <= 0
      ? "Previsto para hoje"
      : daysLeft === 1
        ? "Falta 1 dia útil"
        : `Faltam ${daysLeft} dias úteis`;

  return (
    <section
      className="pro-request mc-card-rise"
      data-status={status}
      data-attention={needsMe ? "true" : undefined}
      aria-labelledby="pro-request-title"
    >
      <div className="pro-request-head">
        <span className="pro-request-badge" aria-hidden="true">
          <StatusIcon size={22} />
        </span>
        <div className="pro-request-text">
          <span className="pro-request-eyebrow">{copy.eyebrow}</span>
          <h2 id="pro-request-title" className="pro-request-title">
            {copy.title}
          </h2>
          <p className="pro-request-desc">{description}</p>
          <ul className="pro-request-meta" aria-label="Dados do pedido">
            <li>
              <span>Enviado</span> {formatSentAt(request.createdAt)}
            </li>
            <li>
              <span>Você escolheu</span> {teamFinish ? "A equipe finaliza" : "Publicar como está"}
            </li>
          </ul>
        </div>
        <div className="pro-request-side">
          {needsMe ? null : (
            <div className="pro-request-due" data-overdue={overdue ? "true" : undefined}>
              <span className="pro-request-due-label">
                <IconClock size={13} aria-hidden="true" className="pro-request-due-clock" />
                Previsão de publicação
              </span>
              <strong>{dueLabel}</strong>
              <small>
                <i className="pro-request-due-live" aria-hidden="true" />
                {dueHint}
              </small>
            </div>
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
              <span className="pro-request-step-label">
                {step.label}
                {state === "done" ? <span className="sr-only"> (feito)</span> : null}
                {state === "current" ? <span className="sr-only"> (etapa atual)</span> : null}
              </span>
              <span className="pro-request-step-hint">{step.hint}</span>
            </li>
          );
        })}
      </ol>

      {needsMe ? null : (
        <div className="pro-request-info">
          <div className="pro-request-info-card">
            <p className="pro-request-info-title">O que acontece agora</p>
            <ul>
              {whatHappens.map((item) => (
                <li key={item}>
                  <IconCheck size={13} aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="pro-request-info-card" data-tone="soft">
            <p className="pro-request-info-title">
              <IconEdit size={14} aria-hidden="true" />
              Ainda pode mexer
            </p>
            <p className="pro-request-info-text">
              Pode continuar editando o site: a equipe trabalha sempre com a versão mais recente.
              {status === "pending"
                ? " Quer trocar o que pediu ou deixar um recado? É em “Ver ou editar pedido”."
                : ""}
            </p>
            {request.note ? (
              <p className="pro-request-mine">
                <span>Seu recado para a equipe</span>
                {request.note}
              </p>
            ) : null}
          </div>
        </div>
      )}

      {!needsMe && tasks.length > 0 ? (
        <div className="pro-request-tasks">
          <div className="pro-request-tasks-head">
            <p className="pro-request-tasks-title">
              <span className="pro-request-tasks-spark" aria-hidden="true">
                <IconSparkles size={14} />
              </span>
              Enquanto isso, se quiser
            </p>
            <span className="pro-request-tasks-count">
              {doneTasks} de {tasks.length}
            </span>
          </div>
          <span
            className="pro-request-tasks-bar"
            aria-hidden="true"
            style={{ "--tasks-progress": `${(doneTasks / tasks.length) * 100}%` } as CSSProperties}
          >
            <span />
          </span>
          <ul>
            {tasks.map((task, index) => {
              const isNext = index === nextTaskIndex;
              return (
                <li
                  key={task.key}
                  data-done={task.done ? "true" : undefined}
                  data-next={isNext ? "true" : undefined}
                  style={{ "--task-delay": `${260 + index * 110}ms` } as CSSProperties}
                >
                  <Link href={task.href} className="pro-request-task mc-press">
                    <span className="pro-request-task-mark" aria-hidden="true">
                      {task.done ? <IconCheck size={12} /> : null}
                    </span>
                    <span className="pro-request-task-text">
                      {isNext ? <span className="pro-request-task-tag">Comece por aqui</span> : null}
                      <strong>
                        {task.label}
                        <span className="sr-only">{task.done ? " (feito)" : ""}</span>
                      </strong>
                      <span>{task.hint}</span>
                    </span>
                    <IconArrowRight size={13} className="pro-request-task-arrow" />
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/app/beta"
            className="pro-request-beta mc-press"
            style={{ "--task-delay": `${260 + tasks.length * 110}ms` } as CSSProperties}
          >
            <span className="pro-request-beta-icon" aria-hidden="true">
              <IconLayers size={15} />
            </span>
            <span className="pro-request-beta-text">
              <strong>Conheça o que vem por aí</strong>
              <span>Agenda, pacientes e financeiro em demonstração, na Central BETA.</span>
            </span>
            <IconArrowRight size={13} className="pro-request-task-arrow" />
          </Link>
        </div>
      ) : null}

    </section>
  );
}
