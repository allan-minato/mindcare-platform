import type { CSSProperties } from "react";

import {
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
 * A jornada que o MindCare cobre, do site ao recibo. Os dois primeiros pontos
 * já existem; os outros são a gestão do consultório, ainda em construção.
 */
const JOURNEY = [
  { icon: IconGlobe, label: "Seu site", now: true },
  { icon: IconSearch, label: "O paciente te encontra", now: true },
  { icon: IconCalendar, label: "Agenda e lembretes", now: false },
  { icon: IconUsers, label: "Pacientes", now: false },
  { icon: IconClipboard, label: "Prontuário", now: false },
  { icon: IconWallet, label: "Recibo", now: false },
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

/** Abertura do primeiro acesso: o que é o MindCare, antes de qualquer campo. */
export function VisionIntro() {
  return (
    <div className="mc-vision" aria-labelledby="mc-vision-title">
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

        <ol className="mc-vision-journey" aria-label="O caminho do paciente no MindCare">
          {JOURNEY.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.label}
                className={step.now ? "is-now" : "is-later"}
                style={{ "--vision-i": index } as CSSProperties}
              >
                <span className="mc-vision-node" aria-hidden="true">
                  <Icon size={18} />
                </span>
                <span className="mc-vision-step">{step.label}</span>
                <span className="mc-vision-when">{step.now ? "Agora" : "Em breve"}</span>
              </li>
            );
          })}
        </ol>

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

        <p className="mc-vision-diff">
          Outros sistemas começam pela agenda. <strong>O MindCare começa trazendo o paciente até você.</strong>
        </p>
      </div>
    </div>
  );
}
