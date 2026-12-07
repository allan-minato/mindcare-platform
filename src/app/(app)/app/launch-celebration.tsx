"use client";

import { useState, useTransition, type CSSProperties } from "react";

import { dismissLaunchCelebration } from "@/app/(app)/app/launch-actions";
import {
  IconCheck,
  IconExternalLink,
  IconLink,
  IconMessageCircle,
  IconX,
} from "@/components/portal/icons";

type Props = {
  requestId: string;
  /** Primeira vez no ar (ou uma atualização de um site que já estava no ar). */
  firstLaunch: boolean;
  url: string;
  host: string;
  name: string;
  /** Ex.: "CRP 06/12345". */
  credential: string | null;
};

// Gerador determinístico: o mesmo confete no servidor e no navegador.
function seeded(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1103515245 + 12345) % 2147483648;
    return value / 2147483648;
  };
}

const SHAPES = ["rect", "rect", "circle", "streamer", "square"] as const;

type Piece = { shape: (typeof SHAPES)[number]; tone: number; style: CSSProperties };

/** Explosão a partir do centro do card: sobe, abre em leque e cai girando. */
const BURST: Piece[] = (() => {
  const rand = seeded(7);
  return Array.from({ length: 56 }, (_, index) => {
    const angle = -Math.PI / 2 + (rand() - 0.5) * Math.PI * 1.35;
    const power = 140 + rand() * 260;
    return {
      shape: SHAPES[index % SHAPES.length],
      tone: index % 6,
      style: {
        "--dx": `${Math.round(Math.cos(angle) * power * 1.6)}px`,
        "--peak": `${Math.round(Math.sin(angle) * power * 0.55 - 40)}px`,
        "--fall": `${Math.round(260 + rand() * 220)}px`,
        "--spin": `${Math.round(360 + rand() * 900) * (index % 2 ? 1 : -1)}deg`,
        animationDuration: `${Math.round(1900 + rand() * 1300)}ms`,
        animationDelay: `${Math.round(rand() * 220)}ms`,
      } as CSSProperties,
    };
  });
})();

/** Segunda onda: chuva caindo do topo em toda a largura. */
const RAIN: Piece[] = (() => {
  const rand = seeded(19);
  return Array.from({ length: 34 }, (_, index) => ({
    shape: SHAPES[(index + 2) % SHAPES.length],
    tone: (index + 3) % 6,
    style: {
      left: `${Math.round(rand() * 100)}%`,
      "--sway": `${Math.round((rand() - 0.5) * 120)}px`,
      "--spin": `${Math.round(300 + rand() * 700) * (index % 2 ? 1 : -1)}deg`,
      animationDuration: `${Math.round(2600 + rand() * 1800)}ms`,
      animationDelay: `${Math.round(700 + rand() * 1600)}ms`,
    } as CSSProperties,
  }));
})();

/**
 * Comemoração quando a equipe publica o site, com textos prontos para
 * divulgar o endereço. Fecha de vez ao clicar em "Fechar".
 */
export function LaunchCelebration({ requestId, firstLaunch, url, host, name, credential }: Props) {
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState<string | null>(null);
  // Muda a key do confete para tocar a animação de novo.
  const [round, setRound] = useState(0);

  const signature = [name, credential, host].filter(Boolean).join("\n");
  const kit = [
    {
      key: "whatsapp",
      title: "Mensagem para WhatsApp",
      text: `Olá! O meu site profissional está no ar. Lá você conhece o meu trabalho, vê como funciona o atendimento e encontra o meu contato: ${url}`,
    },
    {
      key: "bio",
      title: "Bio do Instagram",
      text: `${name}${credential ? ` · ${credential}` : ""}\nConheça o meu trabalho: ${host}`,
    },
    {
      key: "signature",
      title: "Assinatura de e-mail",
      text: signature,
    },
  ];

  const copy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 2200);
    } catch {
      setCopied(null);
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(kit[0].text)}`;
  const linkedinHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  return (
    <section className="pro-launch mc-card-rise" aria-labelledby="pro-launch-title">
      <div className="pro-launch-confetti" aria-hidden="true" key={round}>
        <span className="pro-launch-flash" />
        {BURST.map((piece, index) => (
          <i key={`b${index}`} className="pro-launch-burst" data-shape={piece.shape} data-tone={piece.tone} style={piece.style} />
        ))}
        {RAIN.map((piece, index) => (
          <i key={`r${index}`} className="pro-launch-rain" data-shape={piece.shape} data-tone={piece.tone} style={piece.style} />
        ))}
      </div>

      <button
        type="button"
        className="pro-launch-close"
        aria-label="Fechar comemoração"
        disabled={pending}
        onClick={() => startTransition(() => dismissLaunchCelebration(requestId))}
      >
        <IconX size={16} />
      </button>

      <div className="pro-launch-head">
        <span className="mc-live-badge">
          <span className="mc-live-dot" aria-hidden="true" />
          {firstLaunch ? "Site no ar" : "Atualização no ar"}
        </span>
        <h2 id="pro-launch-title" className="pro-launch-title">
          {firstLaunch ? "Parabéns, o seu site está no ar!" : "As suas mudanças já estão no ar"}
        </h2>
        <p className="pro-launch-desc">
          {firstLaunch
            ? "Agora é só contar para quem precisa saber. Deixamos textos prontos para você copiar."
            : "Quem visitar o seu site já vê a versão nova."}
        </p>
        <button type="button" className="pro-launch-replay" onClick={() => setRound((value) => value + 1)}>
          🎉 Comemorar de novo
        </button>
      </div>

      <div className="pro-launch-url">
        <a href={url} target="_blank" rel="noreferrer" className="pro-launch-url-link">
          {host}
          <IconExternalLink size={13} />
        </a>
        <button type="button" className="portal-btn portal-btn-ghost mc-press" onClick={() => copy("url", url)}>
          {copied === "url" ? <IconCheck size={14} /> : <IconLink size={14} />}
          <span>{copied === "url" ? "Link copiado" : "Copiar link"}</span>
        </button>
      </div>

      {firstLaunch ? (
        <>
          <div className="pro-launch-share">
            <a href={whatsappHref} target="_blank" rel="noreferrer" className="portal-btn portal-btn-primary mc-press">
              <IconMessageCircle size={14} />
              <span>Enviar no WhatsApp</span>
            </a>
            <a href={linkedinHref} target="_blank" rel="noreferrer" className="portal-btn portal-btn-ghost mc-press">
              <span>Compartilhar no LinkedIn</span>
            </a>
          </div>

          <ul className="pro-launch-kit" aria-label="Textos prontos para divulgar">
            {kit.map((item) => (
              <li key={item.key}>
                <p className="pro-launch-kit-title">{item.title}</p>
                <p className="pro-launch-kit-text">{item.text}</p>
                <button type="button" className="pro-launch-copy" onClick={() => copy(item.key, item.text)}>
                  {copied === item.key ? <IconCheck size={13} /> : null}
                  <span>{copied === item.key ? "Copiado" : "Copiar"}</span>
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
