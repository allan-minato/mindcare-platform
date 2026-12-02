"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconExternalLink,
  IconLock,
} from "@/components/portal/icons";

/**
 * Valores de EXEMPLO. Na versão real, viriam da camada que recebe os
 * domínios dos clientes (ex.: Cloudflare for SaaS + IP fixo para o
 * domínio sem www). Os IPs 192.0.2.x são reservados para documentação.
 */
const DEMO_RECORDS = [
  { type: "A", name: "", value: "192.0.2.10", hint: "Faz o endereço sem www abrir o seu site" },
  { type: "CNAME", name: "www", value: "sites.mindcare.com.br", hint: "Faz o endereço com www abrir o seu site" },
] as const;

type Step = "has-domain" | "buy" | "domain" | "records" | "verify";
type Check = "idle" | "checking" | "found" | "active";

const STEPS: Array<{ key: Exclude<Step, "buy">; label: string; time: string }> = [
  { key: "has-domain", label: "Ter um domínio", time: "10 min" },
  { key: "domain", label: "Informar", time: "1 min" },
  { key: "records", label: "Apontar", time: "5 min" },
  { key: "verify", label: "Verificar", time: "até algumas horas" },
];

/** Aceita "https://www.Marina.com.br/" e devolve "marina.com.br". */
function normalizeDomain(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/[/?#].*$/, "");
}

function isValidDomain(domain: string): boolean {
  return /^(?!-)[a-z0-9-]{1,63}(?<!-)(\.[a-z0-9-]{2,63})+$/.test(domain);
}

/** Sugestões simples a partir do nome: sem acento, sem títulos, sem espaços. */
function suggestDomains(fullName: string): string[] {
  const words = fullName
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 1 && !["dr", "dra", "de", "da", "do", "das", "dos", "e"].includes(word));
  if (words.length === 0) return ["seunome.com.br", "seunomepsi.com.br"];
  // "Marina Duarte da Silva" → marinaduarte e marinasilva.
  const first = words[0];
  const second = words[1] ?? "";
  const last = words.length > 1 ? words[words.length - 1] : "";
  const main = `${first}${second}`;
  return [...new Set([`${main}.com.br`, `${first}${last}.com.br`, `${main}psi.com.br`, `psi${main}.com.br`])].slice(0, 3);
}

function CopyButton({ value, label = "Copiar" }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="domain-copy"
      data-copied={copied ? "true" : undefined}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        } catch {
          setCopied(false);
        }
      }}
    >
      {copied ? (
        <>
          <IconCheck size={12} /> Copiado
        </>
      ) : (
        label
      )}
    </button>
  );
}

/** Barra de endereço do navegador, para mostrar como o endereço vai aparecer. */
function BrowserBar({ address, tone }: { address: string; tone?: "new" }) {
  return (
    <div className="domain-browser" data-tone={tone}>
      <span className="domain-browser-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="domain-browser-url">
        <IconLock size={12} />
        {address}
      </span>
    </div>
  );
}

/** Moldura das ilustrações simplificadas do painel do registrador. */
function MockScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="domain-mock" aria-hidden="true">
      <div className="domain-mock-bar">
        <span />
        <span />
        <span />
        <em>{title}</em>
      </div>
      <div className="domain-mock-body">{children}</div>
    </div>
  );
}

function RecordForm({ record }: { record: (typeof DEMO_RECORDS)[number] }) {
  return (
    <div className="domain-mock-form">
      <label>
        <span>Tipo</span>
        <b>{record.type}</b>
      </label>
      <label>
        <span>Nome</span>
        <b data-empty={record.name ? undefined : "true"}>{record.name || "deixe vazio"}</b>
      </label>
      <label>
        <span>Valor / Dados</span>
        <b>{record.value}</b>
      </label>
      <span className="domain-mock-btn" data-highlight="true">
        Adicionar
      </span>
    </div>
  );
}

/** Os 5 cliques no Registro.br, um por vez, com ilustração e o que copiar. */
function RecordsGuide({ domain, onDone, onBack }: { domain: string; onDone: () => void; onBack: () => void }) {
  const [slide, setSlide] = useState(0);
  const slides: Array<{ title: string; text: ReactNode; mock: ReactNode; copy?: (typeof DEMO_RECORDS)[number] }> = [
    {
      title: "Entre no Registro.br e abra o seu domínio",
      text: (
        <>
          Faça login com a mesma conta em que comprou. Na lista dos seus domínios, clique em{" "}
          <strong>{domain}</strong>.
        </>
      ),
      mock: (
        <MockScreen title="Meus domínios">
          <div className="domain-mock-row" data-highlight="true">
            <span>{domain}</span>
            <small>Ativo</small>
          </div>
          <div className="domain-mock-row" data-faded="true">
            <span>outrodominio.com.br</span>
            <small>Ativo</small>
          </div>
        </MockScreen>
      ),
    },
    {
      title: "Abra a área de DNS",
      text: (
        <>
          Dentro do domínio, procure a parte chamada <strong>DNS</strong> e clique em <strong>Editar zona</strong>.
          Se o site perguntar quais servidores usar, escolha os do próprio Registro.br.
        </>
      ),
      mock: (
        <MockScreen title={domain}>
          <div className="domain-mock-section">
            <span>Titular</span>
            <span>Renovação</span>
            <span data-highlight="true">DNS</span>
          </div>
          <span className="domain-mock-btn" data-highlight="true">
            Editar zona
          </span>
        </MockScreen>
      ),
    },
    {
      title: "Crie a 1ª entrada (endereço sem www)",
      text: (
        <>
          Clique em <strong>Nova entrada</strong> e preencha exatamente assim. O campo Nome fica vazio.
        </>
      ),
      mock: (
        <MockScreen title="Nova entrada">
          <RecordForm record={DEMO_RECORDS[0]} />
        </MockScreen>
      ),
      copy: DEMO_RECORDS[0],
    },
    {
      title: "Crie a 2ª entrada (endereço com www)",
      text: (
        <>
          Clique de novo em <strong>Nova entrada</strong> e preencha assim.
        </>
      ),
      mock: (
        <MockScreen title="Nova entrada">
          <RecordForm record={DEMO_RECORDS[1]} />
        </MockScreen>
      ),
      copy: DEMO_RECORDS[1],
    },
    {
      title: "Salve as alterações",
      text: (
        <>
          Confira se as duas entradas aparecem na lista e clique em <strong>Salvar</strong>. Pronto: a parte no
          Registro.br acabou.
        </>
      ),
      mock: (
        <MockScreen title="Zona de DNS">
          {DEMO_RECORDS.map((record) => (
            <div className="domain-mock-row" key={record.type}>
              <span>
                <b>{record.type}</b> {record.name || domain}
              </span>
              <small>{record.value}</small>
            </div>
          ))}
          <span className="domain-mock-btn" data-highlight="true">
            Salvar
          </span>
        </MockScreen>
      ),
    },
  ];
  const current = slides[slide];
  const last = slide === slides.length - 1;

  return (
    <div className="domain-body">
      <div className="domain-guide">
        <div className="domain-guide-text">
          <p className="domain-guide-count">
            Passo {slide + 1} de {slides.length}
          </p>
          <h3 className="domain-guide-title">{current.title}</h3>
          <p className="domain-guide-copy">{current.text}</p>
          {current.copy ? (
            <dl className="domain-fields">
              <div>
                <dt>Tipo</dt>
                <dd>
                  <code>{current.copy.type}</code>
                </dd>
              </div>
              <div>
                <dt>Nome</dt>
                <dd>{current.copy.name ? <code>{current.copy.name}</code> : <em>deixe vazio</em>}</dd>
                {current.copy.name ? <CopyButton value={current.copy.name} /> : null}
              </div>
              <div>
                <dt>Valor</dt>
                <dd>
                  <code>{current.copy.value}</code>
                </dd>
                <CopyButton value={current.copy.value} />
              </div>
            </dl>
          ) : null}
        </div>
        <div className="domain-guide-visual" key={slide}>
          {current.mock}
        </div>
      </div>

      <div className="domain-guide-nav">
        <div className="domain-dots" role="tablist" aria-label="Passos no Registro.br">
          {slides.map((item, index) => (
            <button
              key={item.title}
              type="button"
              role="tab"
              aria-selected={index === slide}
              aria-label={`Passo ${index + 1}: ${item.title}`}
              data-state={index < slide ? "done" : index === slide ? "current" : "todo"}
              onClick={() => setSlide(index)}
            />
          ))}
        </div>
        <div className="domain-actions">
          <button
            type="button"
            className="portal-btn portal-btn-ghost"
            onClick={() => (slide === 0 ? onBack() : setSlide(slide - 1))}
          >
            <IconArrowLeft size={15} /> Voltar
          </button>
          {last ? (
            <button type="button" className="portal-btn portal-btn-primary" onClick={onDone}>
              Já fiz tudo isso <IconArrowRight size={15} />
            </button>
          ) : (
            <button type="button" className="portal-btn portal-btn-primary" onClick={() => setSlide(slide + 1)}>
              Próximo passo <IconArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
      <p className="domain-mock-note">
        Ilustração simplificada. A tela real do Registro.br pode ter outra aparência e outros nomes de botão.
      </p>
    </div>
  );
}

const FAQ: Array<{ q: string; a: string }> = [
  {
    q: "Quanto custa?",
    a: "O domínio .com.br custa em torno de R$ 40 por ano e é pago direto ao Registro.br, no seu nome.",
  },
  {
    q: "Meu site sai do ar enquanto eu configuro?",
    a: "Não. O endereço gratuito continua funcionando o tempo todo. Quando o novo ficar pronto, o gratuito passa a levar para ele.",
  },
  {
    q: "Comprei o domínio em outro lugar (Hostinger, GoDaddy, Locaweb…). Funciona?",
    a: "Funciona. Os passos são os mesmos: procure a área de DNS de lá e crie as mesmas duas entradas.",
  },
  {
    q: "E se eu errar alguma entrada?",
    a: "Nada quebra. Corrija ou apague a entrada errada e clique em verificar de novo. Se preferir, peça ajuda à equipe.",
  },
  {
    q: "Posso ter um e-mail com o meu domínio (contato@seunome.com.br)?",
    a: "Pode. O e-mail é configurado à parte, com outro serviço, e não atrapalha o site.",
  },
  {
    q: "Preciso renovar?",
    a: "Sim, uma vez por ano. O Registro.br avisa por e-mail antes de vencer. Se não renovar, o endereço próprio para de abrir o site.",
  },
];

/**
 * Assistente "Endereço do site" (demonstração): o profissional compra o
 * domínio no CPF dele, informa aqui, segue o passo a passo ilustrado no
 * Registro.br e verifica. Nada é salvo; a verificação é simulada.
 */
export function DomainWizard({
  platformUrl,
  activeDomain,
  isLive,
  professionalName,
}: {
  platformUrl: string;
  activeDomain: string | null;
  isLive: boolean;
  professionalName: string;
}) {
  const [step, setStep] = useState<Step>("has-domain");
  const [input, setInput] = useState("");
  const [domain, setDomain] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [check, setCheck] = useState<Check>("idle");
  const [helpOpen, setHelpOpen] = useState(false);
  const timers = useRef<number[]>([]);
  const suggestions = useMemo(() => suggestDomains(professionalName), [professionalName]);

  useEffect(() => () => timers.current.forEach((timer) => window.clearTimeout(timer)), []);

  const stepKeys = STEPS.map((item) => item.key);
  // Com o endereço ativo, todas as etapas ficam concluídas.
  const currentIndex =
    check === "active" ? STEPS.length : stepKeys.indexOf(step === "buy" ? "has-domain" : step);
  const platformLabel = platformUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const typed = normalizeDomain(input);
  const futureAddress = domain || (isValidDomain(typed) ? typed : suggestions[0]);
  const isActive = Boolean(activeDomain) || check === "active";

  const submitDomain = () => {
    if (!isValidDomain(typed)) {
      setInputError("Confira o endereço. Exemplo: marinaduarte.com.br");
      return;
    }
    setInputError(null);
    setDomain(typed);
    setStep("records");
  };

  const verify = () => {
    setCheck("checking");
    timers.current.push(
      window.setTimeout(() => setCheck("found"), 1400),
      window.setTimeout(() => setCheck("active"), 2800),
    );
  };

  const restart = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];
    setCheck("idle");
    setDomain("");
    setInput("");
    setStep("has-domain");
  };

  return (
    <div className="domain-wizard">
      <section className="domain-now" aria-label="Endereço atual">
        <div className="domain-now-text">
          <p className="domain-eyebrow">{isActive ? "Seu endereço" : "Hoje seu site abre em"}</p>
          <p className="domain-address">{activeDomain ?? (check === "active" ? domain : platformLabel)}</p>
          <p className="domain-now-meta">
            {isActive
              ? "Endereço próprio ativo. O endereço gratuito leva para ele automaticamente."
              : isLive
                ? "Endereço gratuito da MindCare. Ele continua funcionando mesmo depois que você ligar o seu."
                : "Endereço gratuito da MindCare. Ele passa a abrir para todos quando o site for publicado."}
          </p>
          {check === "active" && !activeDomain ? null : (
            <a
              href={activeDomain ? `https://${activeDomain}` : platformUrl}
              target="_blank"
              rel="noreferrer"
              className="domain-link"
            >
              Abrir <IconExternalLink size={13} />
            </a>
          )}
        </div>
        {isActive ? null : (
          <div className="domain-compare" aria-label="Como fica">
            <p className="domain-compare-label">Hoje</p>
            <BrowserBar address={platformLabel} />
            <p className="domain-compare-label">Com endereço próprio</p>
            <BrowserBar address={futureAddress} tone="new" />
          </div>
        )}
      </section>

      <section className="domain-card" aria-label="Ligar um endereço próprio">
        <div className="domain-card-head">
          <div>
            <h2 className="domain-title">Ligar um endereço próprio</h2>
            <p className="domain-subtitle">
              <IconClock size={13} /> Uns 15 minutos do seu tempo. Depois é só esperar a confirmação.
            </p>
          </div>
          <ol className="domain-steps">
            {STEPS.map((item, index) => (
              <li
                key={item.key}
                data-state={index < currentIndex ? "done" : index === currentIndex ? "current" : "todo"}
              >
                <span className="domain-step-num">{index < currentIndex ? <IconCheck size={12} /> : index + 1}</span>
                <span>
                  {item.label}
                  <small>{item.time}</small>
                </span>
              </li>
            ))}
          </ol>
        </div>

        {step === "has-domain" ? (
          <div className="domain-body">
            <p className="domain-question">Para começar: você já tem um domínio?</p>
            <p className="domain-explain">
              Domínio é o endereço que as pessoas digitam para chegar ao seu site, como{" "}
              <code>{suggestions[0]}</code>. Ele é comprado uma vez e renovado todo ano.
            </p>
            <div className="domain-choices">
              <button type="button" className="domain-choice" onClick={() => setStep("domain")}>
                <strong>Já tenho um domínio</strong>
                <span>Vamos direto para ligar ele ao seu site.</span>
                <IconArrowRight size={16} />
              </button>
              <button type="button" className="domain-choice" onClick={() => setStep("buy")}>
                <strong>Ainda não tenho</strong>
                <span>Mostramos como comprar, passo a passo, em uns 10 minutos.</span>
                <IconArrowRight size={16} />
              </button>
            </div>
          </div>
        ) : null}

        {step === "buy" ? (
          <div className="domain-body">
            <p className="domain-question">1. Escolha um nome</p>
            <p className="domain-explain">Algumas ideias com o seu nome. Toque para copiar e pesquisar:</p>
            <div className="domain-suggestions">
              {suggestions.map((suggestion) => (
                <CopyButton key={suggestion} value={suggestion} label={suggestion} />
              ))}
            </div>
            <ul className="domain-tips">
              <li>Curto e fácil de falar em voz alta numa consulta ou num áudio.</li>
              <li>Sem hífen e sem acento.</li>
              <li>Prefira terminar em .com.br.</li>
            </ul>

            <p className="domain-question">2. Compre no Registro.br</p>
            <ol className="domain-buy-steps">
              <li>
                <span className="domain-step-num">1</span>
                <div>
                  <strong>Pesquise o nome</strong>
                  <span>Na página inicial do Registro.br, digite o nome e veja se está disponível.</span>
                </div>
              </li>
              <li>
                <span className="domain-step-num">2</span>
                <div>
                  <strong>Crie sua conta com o seu CPF</strong>
                  <span>Assim o domínio fica no seu nome: é seu, mesmo se um dia sair da MindCare.</span>
                </div>
              </li>
              <li>
                <span className="domain-step-num">3</span>
                <div>
                  <strong>Pague</strong>
                  <span>Em torno de R$ 40 por ano, direto ao Registro.br.</span>
                </div>
              </li>
              <li>
                <span className="domain-step-num">4</span>
                <div>
                  <strong>Aguarde a confirmação</strong>
                  <span>O Registro.br avisa por e-mail quando o domínio estiver liberado. Costuma ser rápido.</span>
                </div>
              </li>
            </ol>
            <div className="domain-actions">
              <a href="https://registro.br" target="_blank" rel="noreferrer" className="portal-btn portal-btn-ghost">
                Abrir o Registro.br <IconExternalLink size={14} />
              </a>
              <button type="button" className="portal-btn portal-btn-primary" onClick={() => setStep("domain")}>
                Já comprei <IconArrowRight size={15} />
              </button>
            </div>
            <button type="button" className="domain-back" onClick={() => setStep("has-domain")}>
              <IconArrowLeft size={13} /> Voltar
            </button>
          </div>
        ) : null}

        {step === "domain" ? (
          <form
            className="domain-body"
            onSubmit={(event) => {
              event.preventDefault();
              submitDomain();
            }}
          >
            <label className="portal-label">
              <span className="domain-question">Qual é o seu domínio?</span>
              <input
                className="portal-input domain-input"
                value={input}
                autoFocus
                placeholder={suggestions[0]}
                inputMode="url"
                autoCapitalize="none"
                spellCheck={false}
                onChange={(event) => {
                  setInput(event.target.value);
                  setInputError(null);
                }}
                aria-invalid={inputError ? "true" : undefined}
              />
            </label>
            {inputError ? (
              <p role="alert" className="portal-error">
                {inputError}
              </p>
            ) : (
              <p className="portal-hint">Pode colar do jeito que estiver, com ou sem www. A gente arruma.</p>
            )}
            {isValidDomain(typed) ? (
              <div className="domain-live-preview">
                <p className="domain-compare-label">Seu site vai abrir assim:</p>
                <BrowserBar address={typed} tone="new" />
              </div>
            ) : null}
            <div className="domain-actions">
              <button type="submit" className="portal-btn portal-btn-primary" disabled={!input.trim()}>
                Continuar <IconArrowRight size={15} />
              </button>
              <button type="button" className="portal-btn portal-btn-ghost" onClick={() => setStep("has-domain")}>
                Voltar
              </button>
            </div>
          </form>
        ) : null}

        {step === "records" ? (
          <RecordsGuide domain={domain} onDone={() => setStep("verify")} onBack={() => setStep("domain")} />
        ) : null}

        {step === "verify" ? (
          <div className="domain-body">
            <p className="domain-question">
              Último passo: conferir se <strong>{domain}</strong> já abre o seu site
            </p>
            {check === "idle" ? (
              <p className="domain-explain">
                Às vezes funciona em minutos; às vezes leva algumas horas para a internet toda saber da mudança. Se
                ainda não estiver pronto, é normal: tente de novo mais tarde.
              </p>
            ) : null}
            <ul className="domain-checks" aria-live="polite">
              <li data-state={check === "idle" ? "todo" : check === "checking" ? "current" : "done"}>
                Entradas encontradas no Registro.br
              </li>
              <li data-state={check === "found" ? "current" : check === "active" ? "done" : "todo"}>
                Cadeado de segurança (https) emitido
              </li>
              <li data-state={check === "active" ? "done" : "todo"}>Site abrindo em {domain}</li>
            </ul>
            {check === "active" ? (
              <div className="domain-success">
                <p className="domain-success-title">Pronto! Seu site abre em {domain}</p>
                <BrowserBar address={domain} tone="new" />
                <p>
                  Quem digitar com ou sem www chega ao mesmo lugar, e o endereço gratuito leva para o novo
                  automaticamente. Já pode colocar o endereço no Instagram, no WhatsApp e no cartão de visita.
                </p>
                <button type="button" className="publish-cancel" onClick={restart}>
                  Recomeçar a demonstração
                </button>
              </div>
            ) : (
              <>
                <div className="domain-actions">
                  <button
                    type="button"
                    className="portal-btn portal-btn-primary"
                    onClick={verify}
                    disabled={check !== "idle"}
                  >
                    {check === "idle" ? "Verificar agora" : "Verificando…"}
                  </button>
                  <button
                    type="button"
                    className="portal-btn portal-btn-ghost"
                    onClick={() => setStep("records")}
                    disabled={check !== "idle"}
                  >
                    Rever o passo a passo
                  </button>
                </div>
                <p className="portal-hint">
                  Pode fechar esta página: na versão final, avisamos por e-mail quando o endereço estiver pronto.
                </p>
              </>
            )}
          </div>
        ) : null}

        <div className="domain-help">
          {helpOpen ? (
            <p>
              Na versão final, este botão abre um pedido de ajuda para a equipe MindCare, que confere o seu
              Registro.br junto com você.
            </p>
          ) : (
            <button type="button" className="publish-cancel" onClick={() => setHelpOpen(true)}>
              Travou em algum passo? Pedir ajuda à equipe
            </button>
          )}
        </div>
      </section>

      <section className="domain-faq" aria-label="Dúvidas comuns">
        <h2 className="domain-title">Dúvidas comuns</h2>
        {FAQ.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
