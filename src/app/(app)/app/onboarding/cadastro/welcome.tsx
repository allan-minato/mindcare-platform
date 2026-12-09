import type { CSSProperties } from "react";
import Link from "next/link";

import {
  IconArrowRight,
  IconCheck,
  IconClock,
  IconFileText,
  IconImage,
  IconMessageCircle,
  IconShield,
} from "@/components/portal/icons";
import { VisionIntro } from "@/app/(app)/app/onboarding/cadastro/vision-intro";
import { ONBOARDING_GROUPS } from "@/lib/onboarding/steps";

const BRING = [
  {
    icon: IconFileText,
    title: "Os 3 documentos da mentoria",
    text: "Dossiê de Marca, Mapa de Identidade e Ficha do Paciente Ideal, em PDF ou Word. É deles que a IA monta os textos.",
  },
  {
    icon: IconShield,
    title: "Seu registro",
    text: "Número do CRP ou CRM (e o RQE, se tiver).",
  },
  {
    icon: IconMessageCircle,
    title: "WhatsApp do consultório",
    text: "Vira o botão de agendamento do site.",
  },
  {
    icon: IconImage,
    title: "Uma foto profissional",
    text: "Você envia no passo Visual. Se não tiver agora, dá para enviar depois.",
  },
];

/**
 * Primeira tela do primeiro acesso: explica o caminho, o tempo e o que separar
 * antes de abrir o formulário de cadastro.
 */
export function OnboardingWelcome({ firstName }: { firstName: string }) {
  return (
    <section className="mc-welcome" aria-labelledby="mc-welcome-title">
      <VisionIntro />
      <div className="mc-welcome-hero">
        <p className="mc-welcome-eyebrow">Vamos começar</p>
        <h1 id="mc-welcome-title">
          Olá{firstName ? `, ${firstName}` : ""}. Em {ONBOARDING_GROUPS.length} passos o seu site fica pronto.
        </h1>
        <p className="mc-welcome-lead">
          Seus materiais da mentoria viram a primeira versão do site. Você
          revisa, escolhe o visual e envia. A equipe MindCare coloca no ar.
        </p>
        <p className="mc-welcome-meta">
          <span>
            <IconClock size={15} /> Cerca de 20 minutos
          </span>
          <span>
            <IconCheck size={15} /> Cada passo fica salvo: dá para parar e voltar
          </span>
        </p>
      </div>

      <ol className="mc-welcome-path" aria-label={`Os ${ONBOARDING_GROUPS.length} passos`}>
        {ONBOARDING_GROUPS.map((group, index) => (
          <li
            key={group.key}
            style={{ "--welcome-delay": `${120 + index * 70}ms` } as CSSProperties}
          >
            <span className="mc-welcome-num">{index + 1}</span>
            <span>{group.label}</span>
          </li>
        ))}
      </ol>

      <div className="mc-welcome-bring">
        <h2>Antes de começar, tenha em mãos</h2>
        <ul>
          {BRING.map((item, index) => {
            const Icon = item.icon;
            return (
              <li
                key={item.title}
                style={{ "--welcome-delay": `${380 + index * 90}ms` } as CSSProperties}
              >
                <span className="mc-welcome-icon" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.text}</small>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mc-welcome-note">
          Sem os documentos agora? Tudo bem: dá para começar assim mesmo e enviar
          quando puder.
        </p>
      </div>

      <div className="mc-welcome-actions">
        <Link href="/app/onboarding/cadastro?inicio=1" className="portal-btn portal-btn-primary">
          Começar pelo cadastro <IconArrowRight size={16} />
        </Link>
      </div>
    </section>
  );
}
