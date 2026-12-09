import type { CSSProperties } from "react";
import Link from "next/link";

import {
  IconArrowRight,
  IconCalendar,
  IconClipboard,
  IconGlobe,
  IconSearch,
  IconShield,
  IconSparkles,
  IconUsers,
  IconWallet,
} from "@/components/portal/icons";

/**
 * A jornada que o MindCare cobre, do site ao recibo, em dois capítulos: o site
 * (já existe) e a gestão do consultório (ainda em construção).
 */
const PHASES = [
  {
    now: true,
    when: "Agora",
    label: "seu site",
    steps: [
      { icon: IconGlobe, label: "Seu site", order: 0 },
      { icon: IconSearch, label: "O paciente te encontra", order: 1 },
    ],
  },
  {
    now: false,
    when: "Em breve",
    label: "a gestão do seu dia a dia",
    steps: [
      { icon: IconCalendar, label: "Agenda e lembretes", order: 2 },
      { icon: IconUsers, label: "Pacientes", order: 3 },
      { icon: IconClipboard, label: "Prontuário", order: 4 },
      { icon: IconWallet, label: "Recibo", order: 5 },
    ],
  },
];

const PILLARS = [
  {
    icon: IconSparkles,
    title: "Com a sua voz",
    text: "Seus materiais da mentoria viram um site que soa como você.",
  },
  {
    icon: IconSearch,
    title: "Encontrado no Google",
    text: "Site e blog levam até você quem procura ajuda com o que você atende.",
  },
  {
    icon: IconShield,
    title: "Dentro das regras",
    text: "Normas de publicidade do CFP e do CFM, com revisão da equipe.",
  },
];

/**
 * Apresentação do primeiro acesso: o que é o MindCare, numa tela só dela.
 * O botão leva à boas-vindas prática (os passos e o que separar).
 */
export function VisionIntro() {
  return (
    <section className="mc-vision" aria-labelledby="mc-vision-title">
      <span className="mc-vision-glow mc-vision-glow-a" aria-hidden="true" />
      <span className="mc-vision-glow mc-vision-glow-b" aria-hidden="true" />
      <span className="mc-vision-grain" aria-hidden="true" />

      <div className="mc-vision-inner">
        <p className="mc-vision-eyebrow">
          <span aria-hidden="true">✦</span> Mind<em>Care</em>
        </p>
        <h2 id="mc-vision-title" className="mc-vision-title">
          Seu consultório inteiro,
          <br />
          <em>começando pelo seu site.</em>
        </h2>
        <p className="mc-vision-lead">
          Do primeiro contato no site até o recibo. Um só lugar, com a sua
          marca, feito para psicólogos e psiquiatras.
        </p>

        <div className="mc-vision-journey" aria-label="O caminho do paciente no MindCare">
          {PHASES.map((phase) => (
            <div
              key={phase.label}
              className={`mc-vision-phase ${phase.now ? "is-now" : "is-later"}`}
              style={{ "--vision-cols": phase.steps.length } as CSSProperties}
            >
              <p className="mc-vision-phase-label">
                <span>{phase.when}</span> · {phase.label}
              </p>
              <ol>
                {phase.steps.map((step) => {
                  const Icon = step.icon;
                  return (
                    <li key={step.label} style={{ "--vision-i": step.order } as CSSProperties}>
                      <span className="mc-vision-node" aria-hidden="true">
                        <Icon size={18} />
                      </span>
                      <span className="mc-vision-step">{step.label}</span>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>

        <ul className="mc-vision-pillars">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <li key={pillar.title} style={{ "--vision-i": index } as CSSProperties}>
                <Icon size={18} aria-hidden="true" />
                <strong>{pillar.title}</strong>
                <span>{pillar.text}</span>
              </li>
            );
          })}
        </ul>

        <div className="mc-vision-close">
          <p className="mc-vision-diff">
            Outros sistemas começam pela agenda. <strong>O MindCare começa trazendo o paciente até você.</strong>
          </p>

          <Link href="/app/onboarding/cadastro?inicio=passos" className="mc-vision-cta">
            Vamos começar
            <IconArrowRight size={18} />
          </Link>
        </div>
      </div>
    </section>
  );
}
