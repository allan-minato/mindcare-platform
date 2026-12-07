import type { CSSProperties } from "react";

import {
  IconCheck,
  IconClock,
  IconEdit,
  IconGlobe,
  IconHome,
  IconLayers,
  IconUser,
} from "@/components/portal/icons";
import { completeOnboardingAndGoHome } from "@/lib/onboarding/actions";
import {
  SLA_BUSINESS_DAYS,
  addBusinessDays,
  businessDaysUntil,
  formatDay,
  formatSentAt,
  isPastDue,
} from "@/lib/sites/publication-dates";
import {
  PUBLICATION_MODE_LABEL,
  type PublicationRequest,
} from "@/lib/sites/publication-request";

/**
 * Fim do onboarding com o pedido já enviado: confirma o envio, mostra o prazo,
 * o que a equipe faz daqui em diante e onde acompanhar no portal.
 */
export function OnboardingRequestSent({ request }: { request: PublicationRequest }) {
  const teamFinish = request.mode === "team_finish";
  const due = addBusinessDays(request.createdAt, SLA_BUSINESS_DAYS);
  const overdue = isPastDue(due);
  const daysLeft = businessDaysUntil(due);

  const dueLabel = overdue
    ? "Nos próximos dias"
    : daysLeft <= 0
      ? "Hoje"
      : `Até ${formatDay(due, true)}`;
  const dueHint = overdue
    ? "A equipe já está nisso."
    : daysLeft <= 0
      ? "Previsto para hoje"
      : daysLeft === 1
        ? "Falta 1 dia útil"
        : `Faltam ${daysLeft} dias úteis`;

  const next = [
    {
      title: teamFinish ? "A equipe finaliza o seu site" : "A equipe faz a conferência final",
      text: teamFinish
        ? "Revisamos textos, formato das seções e o título no Google. Fotos, registro e contato ficam como você deixou."
        : "Conferimos o essencial (nome, registro e contato). Seus textos não mudam: o site vai ao ar como você montou.",
      when: "começa em breve",
    },
    {
      title: "Você aprova, se mudarmos algo",
      text: "Se a equipe ajustar alguma coisa, o aviso aparece no início do portal e o site só vai ao ar depois do seu ok.",
      when: teamFinish ? "provável" : "raro",
    },
    {
      title: "Seu site vai ao ar",
      text: "O endereço aparece no início do portal, pronto para compartilhar com pacientes.",
      when: overdue ? "em breve" : `até ${formatDay(due)}`,
    },
  ];

  const meanwhile = [
    {
      icon: IconHome,
      title: "Acompanhe o pedido",
      text: "O início do portal mostra cada etapa e a previsão.",
    },
    {
      icon: IconEdit,
      title: "Continue editando",
      text: "A equipe trabalha sempre com a versão mais recente.",
    },
    {
      icon: IconUser,
      title: "Complete o perfil",
      text: "Foto e apresentação aparecem no site.",
    },
    {
      icon: IconGlobe,
      title: "Conecte seu domínio",
      text: "Ex.: seunome.com.br. O painel guia cada passo.",
    },
    {
      icon: IconLayers,
      title: "Conheça o que vem por aí",
      text: "Agenda, pacientes e financeiro em demonstração, na Central BETA.",
      highlight: true,
    },
  ];

  return (
    <div className="mc-sent">
      <header className="mc-sent-hero">
        <span className="mc-sent-badge" aria-hidden="true">
          <IconCheck size={30} />
        </span>
        <div>
          <p className="mc-sent-eyebrow">Pedido enviado · configuração concluída</p>
          <h1>Seu site foi enviado para a equipe MindCare</h1>
          <p>
            Você terminou todos os passos. Agora é com a gente: a equipe{" "}
            {teamFinish ? "finaliza" : "confere"} o site e coloca no ar em até{" "}
            {SLA_BUSINESS_DAYS} dias úteis. Não precisa fazer mais nada.
          </p>
        </div>
      </header>

      <dl className="mc-sent-summary" aria-label="Resumo do pedido">
        <div>
          <dt>Enviado</dt>
          <dd>{formatSentAt(request.createdAt)}</dd>
        </div>
        <div>
          <dt>Você escolheu</dt>
          <dd>{PUBLICATION_MODE_LABEL[request.mode]}</dd>
        </div>
        <div data-highlight="true">
          <dt>
            <IconClock size={13} aria-hidden="true" /> Previsão de publicação
          </dt>
          <dd>
            {dueLabel}
            <small>{dueHint}</small>
          </dd>
        </div>
        {request.note ? (
          <div className="mc-sent-note">
            <dt>Seu recado para a equipe</dt>
            <dd>{request.note}</dd>
          </div>
        ) : null}
      </dl>

      <div className="mc-sent-grid">
        <section className="mc-sent-card" aria-labelledby="mc-sent-next">
          <h2 id="mc-sent-next">Daqui para frente</h2>
          <ol className="mc-sent-steps">
            <li data-state="done" style={{ "--sent-delay": "0ms" } as CSSProperties}>
              <span className="mc-sent-dot" aria-hidden="true">
                <IconCheck size={12} />
              </span>
              <div>
                <p className="mc-sent-step-title">
                  Pedido enviado <span className="mc-sent-when">feito</span>
                </p>
                <p className="mc-sent-step-text">Recebemos o seu site e ele já está na fila da equipe.</p>
              </div>
            </li>
            {next.map((step, index) => (
              <li
                key={step.title}
                data-state={index === 0 ? "current" : "todo"}
                aria-current={index === 0 ? "step" : undefined}
                style={{ "--sent-delay": `${(index + 1) * 90}ms` } as CSSProperties}
              >
                <span className="mc-sent-dot" aria-hidden="true">
                  {index + 2}
                </span>
                <div>
                  <p className="mc-sent-step-title">
                    {step.title} <span className="mc-sent-when">{step.when}</span>
                  </p>
                  <p className="mc-sent-step-text">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mc-sent-card" data-tone="soft" aria-labelledby="mc-sent-meanwhile">
          <h2 id="mc-sent-meanwhile">Enquanto isso, no portal</h2>
          <ul className="mc-sent-list">
            {meanwhile.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.title} data-highlight={"highlight" in item ? "true" : undefined}>
                  <span className="mc-sent-list-icon" aria-hidden="true">
                    <Icon size={15} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.text}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      <div className="mc-sent-actions">
        <form action={completeOnboardingAndGoHome}>
          <button type="submit" className="portal-btn portal-btn-primary mc-press">
            Ir para o portal
          </button>
        </form>
        <p>Seu portal já está liberado. Tudo o que você configurou continua salvo.</p>
      </div>
    </div>
  );
}
