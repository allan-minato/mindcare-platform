import { StartSiteButton } from "@/app/(app)/app/start-site-card";
import { WelcomeCelebration } from "@/app/(app)/app/welcome-celebration";
import {
  IconCheckCircle,
  IconFileText,
  IconLayout,
  IconSparkles,
  IconGlobe,
} from "@/components/portal/icons";
import { SiteThumb } from "@/components/site-editor/site-thumb";
import { templateKeys, templateLabel } from "@/lib/templates/registry";

const DOCUMENTS = [
  {
    number: 1,
    title: "Dossiê de Marca",
    gives: "Tom de voz, conceito e cores da sua marca.",
    feeds: ["Início", "Identidade visual"],
  },
  {
    number: 2,
    title: "Ficha do Paciente Ideal",
    gives: "Para quem você escreve: dores, dúvidas e o que essa pessoa procura.",
    feeds: ["Reconhecimento", "Para quem", "Perguntas frequentes"],
  },
  {
    number: 3,
    title: "Mapa de Identidade",
    gives: "Sua história, abordagem e o que diferencia o seu cuidado.",
    feeds: ["Sobre", "Abordagem", "Como funciona"],
  },
];

const JOURNEY = [
  { icon: IconFileText, title: "Enviar os documentos", time: "2 min" },
  { icon: IconSparkles, title: "A IA escreve", time: "1 a 2 min" },
  { icon: IconLayout, title: "Modelo e cores", time: "3 min" },
  { icon: IconCheckCircle, title: "Revisar", time: "no seu ritmo" },
  { icon: IconGlobe, title: "Publicação", time: "com a equipe" },
];

/**
 * Início de quem acabou de completar o cadastro e ainda não tem site:
 * mostra o próprio nome nos modelos, o que cada PDF vira e o caminho.
 */
export function SiteStartShowcase({
  name,
  photoUrl,
  firstName,
  justCompleted,
  manualAction,
}: {
  name: string;
  photoUrl: string | null;
  firstName: string;
  justCompleted: boolean;
  /** Onboarding: oferece começar sem os PDFs (pula a IA). */
  manualAction?: (formData: FormData) => void | Promise<void>;
}) {
  return (
    <div className="site-start-flow">
      {justCompleted ? <WelcomeCelebration firstName={firstName} /> : null}

      <section className="site-start-hero mc-card-rise" aria-labelledby="site-start-title">
        <div className="site-start-hero-copy">
          <p className="site-start-eyebrow">Seu site começa aqui</p>
          <h2 id="site-start-title" className="site-start-hero-title">
            Seus documentos da mentoria viram um site com a sua cara.
          </h2>
          <p className="site-start-lead">
            Você envia os 3 documentos (PDF ou Word), a IA escreve a primeira versão de todas as
            seções no seu tom e você revisa antes de aplicar. Nada vai ao ar sem
            o seu ok.
          </p>
          <StartSiteButton />
          {manualAction ? (
            <form action={manualAction} className="site-start-manual">
              <span>Ainda não tem os documentos?</span>
              <button type="submit" className="site-start-manual-btn">
                Vou escrever eu mesmo(a)
              </button>
            </form>
          ) : (
            <p className="portal-hint">
              Sem os documentos agora? Comece assim mesmo e envie quando puder.
            </p>
          )}
        </div>
        <div className="site-start-models" aria-label="O seu nome em cada modelo">
          {templateKeys.map((key, index) => (
            <figure
              key={key}
              className="site-start-model"
              style={{ animationDelay: `${0.15 + index * 0.12}s` }}
            >
              <SiteThumb templateKey={key} theme={{}} name={name} photoUrl={photoUrl} />
              <figcaption>{templateLabel(key)}</figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="site-start-docs" aria-labelledby="site-start-docs-title">
        <div className="site-start-section-head">
          <h3 id="site-start-docs-title">O que a IA faz com cada documento</h3>
          <p>Cada PDF alimenta partes diferentes do site.</p>
        </div>
        <ol className="site-start-doc-grid mc-rise-children">
          {DOCUMENTS.map((doc) => (
            <li key={doc.number} className="site-start-doc">
              <span className="site-start-doc-number">{doc.number}</span>
              <strong>{doc.title}</strong>
              <span className="site-start-doc-gives">{doc.gives}</span>
              <span className="site-start-doc-feeds">
                {doc.feeds.map((feed) => (
                  <span key={feed}>{feed}</span>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="site-start-journey" aria-labelledby="site-start-journey-title">
        <div className="site-start-section-head">
          <h3 id="site-start-journey-title">O caminho até o site no ar</h3>
          <p>Uns 10 minutos para a primeira versão. O resto, no seu ritmo.</p>
        </div>
        <ol className="site-start-steps-row">
          {JOURNEY.map((step, index) => {
            const Icon = step.icon;
            return (
              <li key={step.title} data-current={index === 0}>
                <span className="site-start-step-icon">
                  <Icon size={16} />
                </span>
                <strong>{step.title}</strong>
                <span>{step.time}</span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
