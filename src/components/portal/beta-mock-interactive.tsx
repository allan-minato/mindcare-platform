"use client";

import Link from "next/link";

import { Fragment, useState, useSyncExternalStore } from "react";

import {
  IconCalendar,
  IconCheck,
  IconFileText,
  IconLock,
  IconMessageCircle,
  IconPlus,
  IconShield,
  IconRefresh,
} from "@/components/portal/icons";
import type { BetaModuleSlug } from "@/lib/roadmap/beta-modules";

export function InteractiveBetaMock({
  slug,
  greetingName,
  agendaHref,
}: {
  slug: BetaModuleSlug;
  /** Meu dia no portal: nome da profissional na saudação. */
  greetingName?: string;
  /** Meu dia no portal: o botão "Agenda da semana" leva à agenda. */
  agendaHref?: string;
}) {
  switch (slug) {
    case "meu-dia":
      return <MeuDiaInteractive greetingName={greetingName} agendaHref={agendaHref} />;
    case "portal-paciente":
      return <PortalPacienteInteractive />;
    case "contatos":
      return <ContatosInteractive />;
    case "crm":
      return <CrmInteractive />;
    case "agendamento":
      return <AgendamentoInteractive />;
    case "whatsapp":
      return <WhatsappInteractive />;
    case "financeiro":
      return <FinanceiroInteractive />;
    case "clinicas":
      return <ClinicasInteractive />;
    case "prontuario":
      return <ProntuarioInteractive />;
  }
}

/* ==========================================================================
   1. CONTATOS → "Pacientes"
   Cadastro de quem você acompanha: lista com próxima sessão, tempo de
   acompanhamento e situação financeira; quem precisa de atenção em destaque;
   ficha com resumo, histórico e documentos/consentimentos.
   ========================================================================== */
type PatientStatus = "ativo" | "novo" | "pausado" | "alta";
type PatientEvent = { when: string; text: string; kind: "sessao" | "falta" | "pagamento" | "mensagem" | "documento" | "cadastro" };
type PatientDoc = { name: string; done: boolean; detail: string };
type Patient = {
  id: string;
  name: string;
  age: string;
  status: PatientStatus;
  attention?: string;
  modality: "Online" | "Presencial";
  phone: string;
  origin: string;
  since: string;
  sessions: number;
  frequency: string;
  next: string;
  payment: { label: string; tone: "ok" | "warn" | "muted" | "info" };
  plan: string;
  focus: string;
  emergency: string;
  history: PatientEvent[];
  docs: PatientDoc[];
};

const PATIENT_STATUS_LABEL: Record<PatientStatus, string> = {
  ativo: "Em acompanhamento",
  novo: "Novo",
  pausado: "Pausado",
  alta: "Alta",
};

const PATIENT_STATUS_TONE: Record<PatientStatus, string> = {
  ativo: "ok",
  novo: "info",
  pausado: "muted",
  alta: "muted",
};

const BASE_DOCS: PatientDoc[] = [
  { name: "Contrato terapêutico", done: true, detail: "Assinado digitalmente" },
  { name: "Consentimento LGPD", done: true, detail: "Dados de saúde · registrado" },
  { name: "Mensagens pelo WhatsApp", done: true, detail: "Autorizou lembretes" },
  { name: "Ficha inicial (anamnese)", done: true, detail: "Preenchida antes da 1ª sessão" },
];

const PATIENTS: Patient[] = [
  {
    id: "jp",
    name: "Juliana Prado",
    age: "31 anos",
    status: "ativo",
    attention: "Mensalidade de novembro em aberto há 8 dias",
    modality: "Presencial",
    phone: "(11) 99540-4410",
    origin: "Instagram",
    since: "jan/2025",
    sessions: 41,
    frequency: "Semanal · terça 15h",
    next: "Hoje, 15:00",
    payment: { label: "Em aberto", tone: "warn" },
    plan: "Mensal · R$ 880",
    focus: "Luto e reorganização da rotina",
    emergency: "Marcos Prado (irmão)",
    history: [
      { when: "Hoje, 09:00", text: "Lembrete de 24h enviado · sem resposta", kind: "mensagem" },
      { when: "1 dez", text: "Sessão 41 · evolução registrada", kind: "sessao" },
      { when: "1 dez", text: "Cobrança de novembro enviada (Pix)", kind: "pagamento" },
      { when: "24 nov", text: "Sessão 40 · evolução registrada", kind: "sessao" },
    ],
    docs: BASE_DOCS,
  },
  {
    id: "gs",
    name: "Gabriel Souza",
    age: "26 anos",
    status: "ativo",
    attention: "2 faltas seguidas · sem resposta à remarcação",
    modality: "Online",
    phone: "(11) 97781-2290",
    origin: "Site · formulário",
    since: "jun/2026",
    sessions: 19,
    frequency: "Semanal · segunda 18h",
    next: "A remarcar",
    payment: { label: "Em dia", tone: "ok" },
    plan: "Por sessão · R$ 220",
    focus: "Ansiedade e primeiro emprego",
    emergency: "Rita Souza (mãe)",
    history: [
      { when: "Ontem, 18:00", text: "Faltou · cobrada pela regra de 24h", kind: "falta" },
      { when: "Ontem, 18:20", text: "Link de remarcação enviado", kind: "mensagem" },
      { when: "30 nov", text: "Faltou · avisou depois do horário", kind: "falta" },
      { when: "23 nov", text: "Sessão 19 · evolução registrada", kind: "sessao" },
    ],
    docs: BASE_DOCS,
  },
  {
    id: "cd",
    name: "Camila Duarte",
    age: "29 anos",
    status: "novo",
    modality: "Presencial",
    phone: "(11) 99104-5520",
    origin: "Indicação · Ana Paula",
    since: "dez/2026",
    sessions: 0,
    frequency: "A combinar na 1ª sessão",
    next: "Hoje, 14:00 · 1ª sessão",
    payment: { label: "Pago (Pix)", tone: "ok" },
    plan: "Por sessão · R$ 220",
    focus: "Avaliação inicial · ansiedade no trabalho",
    emergency: "Não informado",
    history: [
      { when: "Hoje, 09:12", text: "Confirmou a sessão pelo WhatsApp", kind: "mensagem" },
      { when: "3 dez", text: "Preencheu a ficha inicial", kind: "documento" },
      { when: "2 dez", text: "Escolheu o horário no seu link", kind: "cadastro" },
      { when: "2 dez", text: "Chegou pelo funil · indicação da Ana Paula", kind: "cadastro" },
    ],
    docs: [
      { name: "Contrato terapêutico", done: false, detail: "Assinar na 1ª sessão" },
      { name: "Consentimento LGPD", done: true, detail: "Aceito no agendamento" },
      { name: "Mensagens pelo WhatsApp", done: true, detail: "Autorizou lembretes" },
      { name: "Ficha inicial (anamnese)", done: true, detail: "Preenchida em 3 dez" },
    ],
  },
  {
    id: "ap",
    name: "Ana Paula Rocha",
    age: "34 anos",
    status: "ativo",
    modality: "Online",
    phone: "(11) 98412-3301",
    origin: "Site · Google",
    since: "mar/2024",
    sessions: 82,
    frequency: "Semanal · terça 8h",
    next: "Ter 15 dez, 08:00",
    payment: { label: "Em dia", tone: "ok" },
    plan: "Mensal · R$ 880",
    focus: "Ansiedade e limites no trabalho",
    emergency: "Felipe Rocha (marido)",
    history: [
      { when: "Hoje, 08:00", text: "Sessão 82 · evolução registrada", kind: "sessao" },
      { when: "1 dez", text: "Mensalidade de dezembro paga (Pix)", kind: "pagamento" },
      { when: "1 dez", text: "Sessão 81 · evolução registrada", kind: "sessao" },
      { when: "15 nov", text: "Indicou Camila Duarte", kind: "cadastro" },
    ],
    docs: BASE_DOCS,
  },
  {
    id: "rs",
    name: "Ricardo Silva",
    age: "45 anos",
    status: "ativo",
    modality: "Presencial",
    phone: "(11) 96220-1180",
    origin: "Indicação médica",
    since: "ago/2023",
    sessions: 118,
    frequency: "Semanal · terça 9h",
    next: "Ter 15 dez, 09:00",
    payment: { label: "Reembolso", tone: "info" },
    plan: "Por sessão · recibo mensal",
    focus: "Manutenção · depressão em remissão",
    emergency: "Clara Silva (esposa)",
    history: [
      { when: "Hoje, 09:00", text: "Sessão 118 · evolução registrada", kind: "sessao" },
      { when: "1 dez", text: "Recibo de novembro enviado para reembolso", kind: "documento" },
      { when: "1 dez", text: "Sessão 117 · evolução registrada", kind: "sessao" },
    ],
    docs: BASE_DOCS,
  },
  {
    id: "lp",
    name: "Lucas e Paula Ferreira",
    age: "Casal",
    status: "ativo",
    modality: "Online",
    phone: "(11) 96331-1908",
    origin: "Blog · artigo",
    since: "set/2026",
    sessions: 7,
    frequency: "Quinzenal · terça 17h",
    next: "Hoje, 17:00",
    payment: { label: "Em dia", tone: "ok" },
    plan: "Por sessão · R$ 320 (80 min)",
    focus: "Comunicação e divisão de tarefas",
    emergency: "—",
    history: [
      { when: "24 nov", text: "Sessão 7 · evolução registrada", kind: "sessao" },
      { when: "24 nov", text: "Pagamento recebido (cartão)", kind: "pagamento" },
      { when: "10 set", text: "Chegaram pelo artigo sobre comunicação no casal", kind: "cadastro" },
    ],
    docs: BASE_DOCS,
  },
  {
    id: "mv",
    name: "Marcos Vieira",
    age: "52 anos",
    status: "pausado",
    modality: "Online",
    phone: "(11) 98870-4471",
    origin: "Indicação",
    since: "fev/2025",
    sessions: 33,
    frequency: "Pausa combinada",
    next: "Retorno previsto em fev",
    payment: { label: "Sem cobrança", tone: "muted" },
    plan: "Por sessão · R$ 220",
    focus: "Transição para a aposentadoria",
    emergency: "Lúcia Vieira (esposa)",
    history: [
      { when: "20 out", text: "Pausa combinada · viagem de 3 meses", kind: "cadastro" },
      { when: "20 out", text: "Sessão 33 · evolução registrada", kind: "sessao" },
    ],
    docs: BASE_DOCS,
  },
  {
    id: "ta",
    name: "Teresa Alves",
    age: "40 anos",
    status: "alta",
    modality: "Presencial",
    phone: "(11) 99981-3310",
    origin: "Site · Google",
    since: "mai/2024",
    sessions: 64,
    frequency: "Encerrado",
    next: "—",
    payment: { label: "Quitado", tone: "muted" },
    plan: "Mensal",
    focus: "Pânico · objetivos alcançados",
    emergency: "—",
    history: [
      { when: "16 set", text: "Alta combinada · relatório de encerramento", kind: "documento" },
      { when: "16 set", text: "Sessão 64 · última sessão", kind: "sessao" },
    ],
    docs: BASE_DOCS,
  },
];

const PATIENT_SEGMENTS = [
  { id: "todos", label: "Todos" },
  { id: "atencao", label: "Precisam de atenção" },
  { id: "ativo", label: "Em acompanhamento" },
  { id: "novo", label: "Novos" },
  { id: "inativos", label: "Pausa e alta" },
] as const;
type PatientSegment = (typeof PATIENT_SEGMENTS)[number]["id"];

function inSegment(p: Patient, segment: PatientSegment) {
  if (segment === "todos") return true;
  if (segment === "atencao") return Boolean(p.attention);
  if (segment === "inativos") return p.status === "pausado" || p.status === "alta";
  return p.status === segment;
}

function initialsOf(name: string) {
  if (name.includes(" e ")) {
    return name.split(" e ").map((part) => part.trim()[0]).join("");
  }
  const words = name.split(" ");
  return `${words[0]![0]}${words[words.length - 1]![0]}`;
}

function ContatosInteractive() {
  const [query, setQuery] = useState("");
  const [segment, setSegment] = useState<PatientSegment>("todos");
  const [selectedId, setSelectedId] = useState("jp");
  const [tab, setTab] = useState<"resumo" | "historico" | "documentos">("resumo");

  const q = query.trim().toLowerCase();
  const filtered = PATIENTS.filter(
    (p) =>
      inSegment(p, segment) &&
      (!q || [p.name, p.origin, p.focus].some((v) => v.toLowerCase().includes(q))),
  );
  const selected = PATIENTS.find((p) => p.id === selectedId) ?? PATIENTS[0];
  const pendingDocs = selected.docs.filter((d) => !d.done).length;
  const count = (s: PatientSegment) => PATIENTS.filter((p) => inSegment(p, s)).length;

  return (
    <div className="beta-mock pt">
      <div className="ag-toolbar">
        <div>
          <h3 className="ag-title">Pacientes</h3>
          <p className="ag-sub">Quem você acompanha, com histórico, financeiro e documentos num só lugar.</p>
        </div>
        <div className="ag-toolbar-actions" data-tour="acoes">
          <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>Exportar</button>
          <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>
            <IconPlus size={14} />
            <span>Novo paciente</span>
          </button>
        </div>
      </div>

      <div className="md-kpis" data-tour="kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Em acompanhamento</span>
          <strong>32</strong>
          <span className="md-kpi-foot">24 semanais · 8 quinzenais</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Novos no mês</span>
          <strong>5</strong>
          <span className="md-kpi-foot md-ok">3 chegaram pelo site</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Tempo médio de acompanhamento</span>
          <strong>14 meses</strong>
          <span className="md-kpi-foot">Alta média após 1 ano e meio</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Precisam de atenção</span>
          <strong className="md-warn">{count("atencao")}</strong>
          <span className="md-kpi-foot">Faltas seguidas ou pagamento em aberto</span>
        </div>
      </div>

      <div className="pt-filters" data-tour="filtros">
        <input
          type="search"
          className="beta-search-input"
          placeholder="Buscar por nome, origem ou foco do trabalho…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar pacientes"
        />
        <div className="pt-segments" role="tablist" aria-label="Filtrar pacientes">
          {PATIENT_SEGMENTS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={segment === s.id}
              className="pt-segment"
              data-attention={s.id === "atencao" ? "true" : undefined}
              onClick={() => setSegment(s.id)}
            >
              {s.label}
              <span>{count(s.id)}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="pt-layout">
        <section className="md-panel pt-list" data-tour="lista" aria-label="Lista de pacientes">
          <div className="pt-row pt-row-head" aria-hidden="true">
            <span>Paciente</span>
            <span>Próxima sessão</span>
            <span>Acompanhamento</span>
            <span>Financeiro</span>
          </div>
          {filtered.length === 0 ? (
            <p className="pt-empty">Ninguém da demonstração corresponde a essa busca.</p>
          ) : (
            filtered.map((p) => (
              <button
                key={p.id}
                type="button"
                className="pt-row"
                aria-pressed={p.id === selected.id}
                data-dim={p.status === "pausado" || p.status === "alta" ? "true" : undefined}
                onClick={() => {
                  setSelectedId(p.id);
                  setTab("resumo");
                }}
              >
                <span className="pt-person">
                  <span className="md-avatar" aria-hidden="true">{initialsOf(p.name)}</span>
                  <span className="pt-person-text">
                    <strong>
                      {p.name}
                      {p.attention ? <i className="pt-flag" aria-label="Precisa de atenção" /> : null}
                    </strong>
                    <span>
                      {p.status === "ativo" ? `${p.age} · ${p.modality}` : `${PATIENT_STATUS_LABEL[p.status]} · ${p.modality}`}
                    </span>
                  </span>
                </span>
                <span className="pt-cell" data-label="Próxima">{p.next}</span>
                <span className="pt-cell" data-label="Desde">
                  desde {p.since}
                  <small>{p.sessions ? `${p.sessions} sessões` : "1ª sessão"}</small>
                </span>
                <span className="pt-cell">
                  <span className={`beta-status beta-status-${p.payment.tone}`}>{p.payment.label}</span>
                </span>
              </button>
            ))
          )}
        </section>

        <section className="md-panel pt-detail" data-tour="detalhe" aria-live="polite">
          <div className="pt-detail-head">
            <span className="md-avatar md-avatar-lg" aria-hidden="true">{initialsOf(selected.name)}</span>
            <div className="min-w-0">
              <strong className="md-session-name">{selected.name}</strong>
              <span className="md-session-meta">{selected.age} · {selected.phone}</span>
              <span className={`beta-status beta-status-${PATIENT_STATUS_TONE[selected.status]} pt-detail-status`}>
                {PATIENT_STATUS_LABEL[selected.status]}
              </span>
            </div>
          </div>

          {selected.attention ? (
            <p className="pt-alert">
              <i aria-hidden="true" />
              {selected.attention}
            </p>
          ) : null}

          <div className="pt-tabs" role="tablist" data-tour="abas">
            {([
              ["resumo", "Resumo"],
              ["historico", "Histórico"],
              ["documentos", pendingDocs ? `Documentos · ${pendingDocs}` : "Documentos"],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>

          {tab === "resumo" ? (
            <dl className="md-facts">
              <div><dt>Foco do trabalho</dt><dd>{selected.focus}</dd></div>
              <div><dt>Frequência</dt><dd>{selected.frequency}</dd></div>
              <div><dt>Próxima sessão</dt><dd>{selected.next}</dd></div>
              <div><dt>Acompanhamento</dt><dd>desde {selected.since} · {selected.sessions} sessões</dd></div>
              <div><dt>Valor</dt><dd>{selected.plan}</dd></div>
              <div><dt>Chegou por</dt><dd>{selected.origin}</dd></div>
              <div><dt>Emergência</dt><dd>{selected.emergency}</dd></div>
            </dl>
          ) : tab === "historico" ? (
            <ol className="pt-timeline">
              {selected.history.map((e, index) => (
                <li key={index} data-kind={e.kind}>
                  <span>{e.when}</span>
                  {e.text}
                </li>
              ))}
            </ol>
          ) : (
            <ul className="pt-docs">
              {selected.docs.map((d) => (
                <li key={d.name} data-done={d.done ? "true" : "false"}>
                  <span className="pt-doc-icon" aria-hidden="true">
                    {d.done ? <IconCheck size={13} /> : "!"}
                  </span>
                  <span>
                    <strong>{d.name}</strong>
                    <small>{d.detail}</small>
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="md-session-actions" data-tour="acoes-detalhe">
            <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>
              <IconFileText size={14} />
              <span>Abrir prontuário</span>
            </button>
            <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>
              <IconCalendar size={14} />
              <span>Agendar</span>
            </button>
            <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>
              <IconMessageCircle size={14} />
              <span>WhatsApp</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. CRM → "Funil até a primeira sessão"
   Conversão do mês por etapa, de onde vêm os interessados, quadro por etapa
   com quem está sem retorno e a ficha do interessado escolhido (mensagem,
   histórico, próximo passo e ações que movem o cartão).
   ========================================================================== */
type FunnelLead = {
  id: string;
  name: string;
  origin: string;
  demand: string;
  stage: number;
  wait: string;
  urgent?: boolean;
  message: string;
  history: string[];
  suggestion: string;
  lostReason?: string;
};

const FUNNEL_STAGES = [
  { label: "Novo contato", short: "Novo" },
  { label: "Em conversa", short: "Conversa" },
  { label: "1ª sessão marcada", short: "Marcou" },
  { label: "Virou paciente", short: "Paciente" },
  { label: "Não seguiu", short: "Não seguiu" },
];

const FUNNEL_LEADS: FunnelLead[] = [
  {
    id: "in", name: "Isabela Nunes", origin: "Site · Google", demand: "Ansiedade no trabalho · online à noite", stage: 0,
    wait: "chegou há 3h",
    message: "Oi! Encontrei seu site pelo Google. Procuro terapia online à noite, estou com muita ansiedade no trabalho.",
    history: ["Hoje, 10:15 · mensagem pelo formulário do site", "Hoje, 10:15 · boas-vindas automáticas pelo WhatsApp"],
    suggestion: "Enviar os horários livres de terça e quinta após 19h.",
  },
  {
    id: "tr", name: "Thiago Ramos", origin: "Blog · artigo", demand: "Esgotamento · presencial", stage: 0,
    wait: "sem retorno há 26h", urgent: true,
    message: "Li seu artigo sobre burnout e me reconheci em tudo. Você atende presencialmente?",
    history: ["Ontem, 11:20 · mensagem pelo blog", "Ontem, 11:20 · boas-vindas automáticas"],
    suggestion: "Responder hoje: confirmar atendimento presencial e enviar o link de agendamento.",
  },
  {
    id: "pm", name: "Paula Menezes", origin: "Instagram", demand: "Orientação parental · online", stage: 0,
    wait: "chegou há 1h",
    message: "Vi seu post sobre adolescência. Você faz orientação para pais?",
    history: ["Hoje, 12:30 · direct do Instagram"],
    suggestion: "Explicar como funciona a orientação parental e o valor.",
  },
  {
    id: "fa", name: "Fernando Alves", origin: "Indicação · Dr. Paulo", demand: "Depressão · encaminhado pelo psiquiatra", stage: 1,
    wait: "sem retorno há 28h", urgent: true,
    message: "O Dr. Paulo me passou seu contato. Ele acha importante eu começar terapia junto com a medicação.",
    history: ["Seg, 09:40 · ligou para o consultório", "Seg, 10:05 · você enviou os horários", "Seg, 12:10 · ele pediu um horário de manhã"],
    suggestion: "Retornar hoje com horários de manhã: quarta 10h está livre.",
  },
  {
    id: "rm", name: "Rafael Mendes", origin: "WhatsApp", demand: "Transição de carreira · online", stage: 1,
    wait: "retorno combinado amanhã, 10h",
    message: "Estou mudando de área e sentindo muita sobrecarga. Como funciona a primeira sessão?",
    history: ["Sex, 18:02 · primeira mensagem", "Sex, 18:30 · você explicou a 1ª sessão", "Sáb, 09:10 · pediu para falar na quarta"],
    suggestion: "Lembrete para retomar amanhã às 10h.",
  },
  {
    id: "bl", name: "Beatriz Lima", origin: "Instagram", demand: "Autoconhecimento · online", stage: 1,
    wait: "escolhendo horário há 2 dias",
    message: "Acompanho seu conteúdo e quero começar terapia semanal online.",
    history: ["Dom, 20:15 · direct do Instagram", "Seg, 08:30 · você enviou seg 18h ou qua 19h"],
    suggestion: "O lembrete gentil sai amanhã sozinho, se ela não responder.",
  },
  {
    id: "mc", name: "Mariana Costa", origin: "Site · Google", demand: "Ansiedade · online", stage: 2,
    wait: "Hoje, 18:30 · aguarda sua aprovação",
    message: "Quero saber horários para terapia online à noite.",
    history: ["Seg, 19:42 · formulário do site", "Seg, 19:45 · escolheu hoje 18:30 pelo link"],
    suggestion: "Aprovar o horário na Agenda: a confirmação sai sozinha.",
  },
  {
    id: "ca", name: "Clara Antunes", origin: "Site · Google", demand: "Luto · presencial", stage: 2,
    wait: "Sex 11, 14:00 · pago",
    message: "Perdi minha mãe há pouco tempo e sinto que preciso de ajuda.",
    history: ["Ontem, 21:30 · encontrou o site pelo Google", "Ontem, 21:40 · agendou pelo link", "Ontem, 21:41 · pagamento antecipado"],
    suggestion: "Nada a fazer: ficha inicial e lembretes saem sozinhos.",
  },
  {
    id: "cd", name: "Camila Duarte", origin: "Indicação · Ana Paula", demand: "Ansiedade no trabalho · presencial", stage: 3,
    wait: "1ª sessão hoje, 14:00",
    message: "Fui indicada pela Ana Paula. Prefiro presencial à tarde.",
    history: ["2 dez · mensagem pelo WhatsApp", "2 dez · agendou pelo link", "3 dez · preencheu a ficha inicial"],
    suggestion: "Já está em Pacientes, com a ficha completa.",
  },
  {
    id: "lm", name: "Larissa Melo", origin: "Site · Google", demand: "Relacionamentos · presencial", stage: 3,
    wait: "3 sessões feitas",
    message: "Gostaria de começar terapia, de preferência às quartas.",
    history: ["12 nov · formulário do site", "14 nov · 1ª sessão", "Semanal às quartas, 14h"],
    suggestion: "Já está em Pacientes.",
  },
  {
    id: "rd", name: "Roberto Dias", origin: "Site · Google", demand: "Ansiedade · online", stage: 4,
    wait: "encerrado em 28 nov", lostReason: "Valor acima do orçamento",
    message: "Qual o valor da sessão? Vocês têm valor social?",
    history: ["25 nov · formulário do site", "25 nov · você enviou valores", "28 nov · disse que ia procurar outra opção"],
    suggestion: "Na versão final, dá para indicar a lista de atendimento social.",
  },
];

const FUNNEL_MONTH = [
  { label: "Chegaram", value: 23 },
  { label: "Conversaram", value: 17 },
  { label: "Marcaram a 1ª sessão", value: 11 },
  { label: "Viraram pacientes", value: 9 },
];

const FUNNEL_ORIGINS = [
  { label: "Site e Google", leads: 9, patients: 5 },
  { label: "Indicação", leads: 5, patients: 3 },
  { label: "Instagram", leads: 6, patients: 1 },
  { label: "Blog", leads: 3, patients: 0 },
];

const FUNNEL_NEXT_STEP = [
  "Responder com os horários livres e o link de agendamento.",
  "Combinar o horário da 1ª sessão.",
  "Nada a fazer: confirmação, ficha inicial e lembretes saem sozinhos.",
  "Já está em Pacientes, com a ficha criada.",
  "Fica registrado para você entender por que as pessoas não seguem.",
];

const LOST_REASONS = ["Valor acima do orçamento", "Horário não encaixou", "Precisava de convênio", "Parou de responder"];

function CrmInteractive() {
  const [leads, setLeads] = useState<FunnelLead[]>(FUNNEL_LEADS);
  const [selectedId, setSelectedId] = useState("tr");
  const selected = leads.find((l) => l.id === selectedId) ?? leads[0]!;
  const overdue = leads.filter((l) => l.urgent && l.stage < 2).length;
  const maxOrigin = Math.max(...FUNNEL_ORIGINS.map((o) => o.leads));

  function moveTo(id: string, stage: number, lostReason?: string) {
    setLeads((prev) =>
      prev.map((l) =>
        l.id === id
          ? {
              ...l,
              stage,
              urgent: false,
              lostReason,
              wait: stage === 4 ? "encerrado agora" : stage === 3 ? "agora em Pacientes" : "atualizado agora",
              suggestion: FUNNEL_NEXT_STEP[stage]!,
              history: [
                ...l.history,
                stage === 4
                  ? `Agora · não seguiu (${lostReason})`
                  : `Agora · movido para “${FUNNEL_STAGES[stage]!.label}”`,
              ],
            }
          : l,
      ),
    );
  }

  return (
    <div className="beta-mock fn">
      <div className="ag-toolbar">
        <div>
          <h3 className="ag-title">Funil até a primeira sessão</h3>
          <p className="ag-sub">Dezembro · de quem chega até quem vira paciente</p>
        </div>
        <div className="ag-toolbar-actions" data-tour="acoes">
          <button
            type="button"
            className="portal-btn portal-btn-ghost portal-btn-sm"
            onClick={() => {
              setLeads(FUNNEL_LEADS);
              setSelectedId("tr");
            }}
          >
            <IconRefresh size={14} />
            <span>Recomeçar demonstração</span>
          </button>
          <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>
            <IconPlus size={14} />
            <span>Novo interessado</span>
          </button>
        </div>
      </div>

      <div className="md-kpis" data-tour="kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Chegaram no mês</span>
          <strong>23</strong>
          <span className="md-kpi-foot">+5 que em novembro</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Viraram pacientes</span>
          <strong>39%</strong>
          <span className="md-kpi-bar" aria-hidden="true"><i style={{ width: "39%" }} /></span>
          <span className="md-kpi-foot">9 de 23 interessados</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Até a 1ª sessão</span>
          <strong>2,4 dias</strong>
          <span className="md-kpi-foot md-ok">Quem agenda pelo link: 1 dia</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Sem retorno há +24h</span>
          <strong className={overdue ? "md-warn" : undefined}>{overdue}</strong>
          <span className="md-kpi-foot">{overdue ? "Responder hoje" : "Ninguém esperando você"}</span>
        </div>
      </div>

      <div className="fn-insights">
        <section className="md-panel" data-tour="conversao" aria-label="Conversão do mês">
          <header className="md-panel-head"><strong>Conversão do mês</strong></header>
          <ol className="fn-steps">
            {FUNNEL_MONTH.map((step, index) => {
              const prev = FUNNEL_MONTH[index - 1];
              return (
                <li key={step.label}>
                  <span className="fn-step-bar" style={{ width: `${(step.value / FUNNEL_MONTH[0]!.value) * 100}%` }}>
                    <strong>{step.value}</strong>
                  </span>
                  <span className="fn-step-label">
                    {step.label}
                    {prev ? <em>{Math.round((step.value / prev.value) * 100)}% da etapa anterior</em> : null}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
        <section className="md-panel" data-tour="origens" aria-label="De onde vêm">
          <header className="md-panel-head">
            <strong>De onde vêm</strong>
            <span className="fn-legend"><i data-k="leads" /> interessados <i data-k="pat" /> viraram pacientes</span>
          </header>
          <ul className="fn-origins">
            {FUNNEL_ORIGINS.map((o) => (
              <li key={o.label}>
                <span className="fn-origin-label">{o.label}</span>
                <span className="fn-origin-track">
                  <span className="fn-origin-leads" style={{ width: `${(o.leads / maxOrigin) * 100}%` }}>
                    <span className="fn-origin-pat" style={{ width: `${(o.patients / o.leads) * 100}%` }} />
                  </span>
                </span>
                <span className="fn-origin-num">
                  {o.patients} de {o.leads}
                  <small>{Math.round((o.patients / o.leads) * 100)}%</small>
                </span>
              </li>
            ))}
          </ul>
          <p className="fn-tip">Indicação converte mais; o Instagram traz volume, mas pouca gente marca.</p>
        </section>
      </div>

      <div className="fn-board-wrap">
        <div className="fn-board" data-tour="funil">
          {FUNNEL_STAGES.map((stage, stageIndex) => {
            const items = leads.filter((l) => l.stage === stageIndex);
            return (
              <section key={stage.label} className="fn-col" data-stage={stageIndex} aria-label={stage.label}>
                <header>
                  <strong>{stage.label}</strong>
                  <span>{items.length}</span>
                </header>
                {items.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    className="fn-card"
                    aria-pressed={l.id === selected.id}
                    data-urgent={l.urgent ? "true" : undefined}
                    data-tour={l.id === "tr" ? "cartao" : undefined}
                    onClick={() => setSelectedId(l.id)}
                  >
                    <span className="fn-card-top">
                      <strong>{l.name}</strong>
                    </span>
                    <span className="fn-card-demand">{l.demand}</span>
                    <span className="fn-card-foot">
                      <span className="fn-origin-chip">{l.origin.split(" · ")[0]}</span>
                      <span className="fn-wait">{l.stage === 4 && l.lostReason ? l.lostReason : l.wait}</span>
                    </span>
                  </button>
                ))}
                {items.length === 0 ? <p className="fn-col-empty">Ninguém aqui</p> : null}
              </section>
            );
          })}
        </div>
      </div>

      <section className="md-panel fn-detail" data-tour="detalhe" aria-live="polite">
        <div className="fn-detail-main">
          <div className="pt-detail-head">
            <span className="md-avatar" aria-hidden="true">{initialsOf(selected.name)}</span>
            <div className="min-w-0">
              <strong className="md-session-name">{selected.name}</strong>
              <span className="md-session-meta">{selected.origin} · {selected.demand}</span>
            </div>
            <span className="fn-stage-pill" data-stage={selected.stage}>{FUNNEL_STAGES[selected.stage]!.label}</span>
          </div>
          <blockquote className="fn-message">“{selected.message}”</blockquote>
          <div className="fn-next" data-urgent={selected.urgent ? "true" : undefined}>
            <span className="md-note-label">Próximo passo</span>
            <p>{selected.stage === 4 && selected.lostReason ? `Motivo: ${selected.lostReason}. ` : ""}{selected.suggestion}</p>
          </div>
        </div>
        <div className="fn-detail-side">
          <span className="md-note-label">Histórico</span>
          <ol className="ag-history">
            {selected.history.map((h, index) => (
              <li key={h} data-last={index === selected.history.length - 1 ? "true" : undefined}>{h}</li>
            ))}
          </ol>
          <div className="md-session-actions">
            {selected.stage < 3 ? (
              <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" onClick={() => moveTo(selected.id, selected.stage + 1)}>
                Mover para “{FUNNEL_STAGES[selected.stage + 1]!.short}” →
              </button>
            ) : selected.stage === 4 ? (
              <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" onClick={() => moveTo(selected.id, 1)}>
                Reabrir conversa
              </button>
            ) : null}
            {selected.stage < 3 ? (
              <select
                className="fn-lost"
                aria-label="Marcar como não seguiu"
                value=""
                onChange={(e) => e.target.value && moveTo(selected.id, 4, e.target.value)}
              >
                <option value="">Não seguiu…</option>
                {LOST_REASONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            ) : null}
            <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>
              <IconMessageCircle size={14} />
              <span>Responder</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ==========================================================================
   3. AGENDAMENTO
   Semana em grade por horário (como uma agenda de verdade): sessões
   posicionadas no horário certo, horários livres do link público,
   bloqueios, o "agora" no dia de hoje e os detalhes da sessão escolhida.
   Hoje na demonstração: terça, 13:35.
   ========================================================================== */
type AgendaStatus = "done" | "missed" | "ok" | "warn" | "info" | "free" | "block";
type AgendaEvent = {
  id: string;
  day: number;
  start: number;
  duration: number;
  name: string;
  mode: "Online" | "Presencial";
  kind?: string;
  status: AgendaStatus;
  label: string;
  history?: string[];
};

const AGENDA_DAYS = [
  { short: "Seg", date: "7" },
  { short: "Ter", date: "8", today: true },
  { short: "Qua", date: "9" },
  { short: "Qui", date: "10" },
  { short: "Sex", date: "11" },
];
const AGENDA_FIRST_HOUR = 8;
const AGENDA_LAST_HOUR = 20;
const AGENDA_NOW = 13 + 35 / 60;
const AGENDA_TODAY = 1;

const AGENDA_EVENTS: AgendaEvent[] = [
  { id: "a1", day: 0, start: 8, duration: 50, name: "Fernanda Teles", mode: "Presencial", status: "done", label: "Realizada" },
  { id: "a2", day: 0, start: 10, duration: 50, name: "Marcos Vieira", mode: "Online", status: "done", label: "Realizada" },
  { id: "a3", day: 0, start: 14, duration: 50, name: "Renata Lopes", mode: "Presencial", status: "done", label: "Realizada" },
  {
    id: "a4", day: 0, start: 18, duration: 50, name: "Gabriel Souza", mode: "Online", status: "missed", label: "Faltou",
    history: ["Sessão semanal fixa", "Lembrete de 24h enviado e confirmado", "Não entrou na sala", "Cobrada pela regra de 24h · lembrete de remarcação enviado"],
  },
  { id: "a5", day: 1, start: 8, duration: 50, name: "Ana Paula Rocha", mode: "Online", status: "done", label: "Realizada" },
  { id: "a6", day: 1, start: 9, duration: 50, name: "Ricardo Silva", mode: "Presencial", status: "done", label: "Realizada" },
  { id: "a7", day: 1, start: 11, duration: 50, name: "Bianca Torres", mode: "Online", status: "done", label: "Realizada" },
  {
    id: "a8", day: 1, start: 12, duration: 90, name: "Supervisão clínica", mode: "Presencial", status: "block", label: "Bloqueado",
    history: ["Bloqueio fixo toda terça", "Não aparece no link de agendamento"],
  },
  {
    id: "a9", day: 1, start: 14, duration: 50, name: "Camila Duarte", kind: "1ª sessão", mode: "Presencial", status: "ok", label: "Confirmada",
    history: ["Escolheu o horário no seu link · 2/12", "Preencheu a ficha de anamnese", "Lembrete de 24h enviado", "Confirmou pelo WhatsApp"],
  },
  {
    id: "a10", day: 1, start: 15, duration: 50, name: "Juliana Prado", mode: "Presencial", status: "warn", label: "Sem resposta",
    history: ["Sessão semanal fixa", "Lembrete de 24h enviado ontem, 15:00", "Sem resposta até agora"],
  },
  { id: "a11", day: 1, start: 17, duration: 80, name: "Lucas e Paula Ferreira", kind: "Casal · 80 min", mode: "Online", status: "ok", label: "Confirmada" },
  {
    id: "a12", day: 1, start: 18.5, duration: 50, name: "Mariana Costa", kind: "1ª sessão", mode: "Online", status: "info", label: "Pré-agendada",
    history: ["Pediu horário pelo formulário do site", "Aguardando você aprovar o horário"],
  },
  { id: "a13", day: 2, start: 9, duration: 50, name: "Pedro Henrique", mode: "Online", status: "ok", label: "Confirmada" },
  { id: "a14", day: 2, start: 10, duration: 50, name: "Horário livre", mode: "Online", status: "free", label: "No seu link" },
  { id: "a15", day: 2, start: 14, duration: 50, name: "Larissa Melo", mode: "Presencial", status: "ok", label: "Confirmada" },
  {
    id: "a16", day: 2, start: 16, duration: 50, name: "Eduardo Lima", mode: "Presencial", status: "info", label: "Lembrete hoje 16h",
    history: ["Sessão quinzenal", "Lembrete de 24h programado para hoje, 16:00"],
  },
  { id: "a17", day: 2, start: 19, duration: 50, name: "Horário livre", mode: "Online", status: "free", label: "No seu link" },
  { id: "a18", day: 3, start: 8, duration: 50, name: "Tiago Moura", mode: "Online", status: "ok", label: "Confirmada" },
  {
    id: "a19", day: 3, start: 10, duration: 50, name: "João Pedro Alves", mode: "Presencial", status: "ok", label: "Remarcada",
    history: ["Sessão semanal fixa (terça 10:00)", "Pediu para remarcar pelo portal do paciente", "Escolheu quinta 10:00 · horário de terça voltou ao link"],
  },
  { id: "a20", day: 3, start: 14, duration: 50, name: "Horário livre", mode: "Presencial", status: "free", label: "No seu link" },
  { id: "a21", day: 3, start: 15, duration: 50, name: "Sofia Ramos", mode: "Presencial", status: "ok", label: "Confirmada" },
  { id: "a22", day: 3, start: 18, duration: 50, name: "Carla Nogueira", mode: "Online", status: "ok", label: "Confirmada" },
  { id: "a23", day: 4, start: 9, duration: 50, name: "Paulo Rezende", mode: "Online", status: "ok", label: "Confirmada" },
  { id: "a24", day: 4, start: 11, duration: 50, name: "Horário livre", mode: "Online", status: "free", label: "No seu link" },
  {
    id: "a25", day: 4, start: 14, duration: 50, name: "Clara Antunes", kind: "1ª sessão", mode: "Presencial", status: "ok", label: "Agendou pelo link",
    history: ["Encontrou você no Google e entrou no site", "Escolheu o horário no seu link · ontem, 21:40", "Pagamento antecipado confirmado"],
  },
  { id: "a26", day: 4, start: 16, duration: 50, name: "Horário livre", mode: "Presencial", status: "free", label: "No seu link" },
];

const AGENDA_DEFAULT_HISTORY: Record<AgendaStatus, string[]> = {
  done: ["Sessão semanal fixa", "Lembrete de 24h enviado", "Confirmou pelo WhatsApp", "Sessão realizada"],
  missed: ["Lembrete enviado", "Não compareceu"],
  ok: ["Sessão semanal fixa", "Lembrete de 24h enviado", "Confirmou pelo WhatsApp"],
  warn: ["Lembrete enviado", "Sem resposta"],
  info: ["Aguardando"],
  free: ["Aparece no seu link de agendamento", "Quem escolher este horário entra direto na agenda"],
  block: ["Horário bloqueado"],
};

const AGENDA_STATUS_TONE: Record<AgendaStatus, string> = {
  done: "muted",
  missed: "warn",
  ok: "ok",
  warn: "warn",
  info: "info",
  free: "muted",
  block: "muted",
};

function agendaClock(hour: number) {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function AgendamentoInteractive() {
  const [modeFilter, setModeFilter] = useState<"Todos" | "Online" | "Presencial">("Todos");
  const [selectedId, setSelectedId] = useState("a9");
  const [copied, setCopied] = useState(false);

  const visible = AGENDA_EVENTS.filter(
    (e) => modeFilter === "Todos" || e.mode === modeFilter || e.status === "block",
  );
  const sessions = visible.filter((e) => e.status !== "free" && e.status !== "block");
  const confirmed = sessions.filter((e) => e.status === "ok" || e.status === "done").length;
  const pending = sessions.filter((e) => e.status === "warn" || e.status === "info").length;
  const free = visible.filter((e) => e.status === "free");
  const online = sessions.filter((e) => e.mode === "Online").length;
  const selected = AGENDA_EVENTS.find((e) => e.id === selectedId) ?? AGENDA_EVENTS[8];
  const selectedDay = AGENDA_DAYS[selected.day];
  const history = selected.history ?? AGENDA_DEFAULT_HISTORY[selected.status];
  const hours = Array.from(
    { length: AGENDA_LAST_HOUR - AGENDA_FIRST_HOUR },
    (_, i) => AGENDA_FIRST_HOUR + i,
  );
  const isSession = selected.status !== "free" && selected.status !== "block";

  return (
    <div className="beta-mock ag">
      <div className="ag-toolbar">
        <div className="ag-week-nav">
          <button type="button" className="ag-icon-btn" aria-label="Semana anterior" disabled>‹</button>
          <button type="button" className="ag-icon-btn" aria-label="Próxima semana" disabled>›</button>
          <div>
            <h3 className="ag-title">7 – 11 de dezembro</h3>
            <p className="ag-sub">Semana · sessões de 50 min com 10 de intervalo</p>
          </div>
        </div>
        <div className="ag-toolbar-actions">
          <div className="beta-pills" data-tour="modalidade">
            {(["Todos", "Online", "Presencial"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`beta-pill beta-pill-btn ${modeFilter === m ? "beta-pill-active" : ""}`}
              >
                {m}
              </button>
            ))}
          </div>
          <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" data-tour="novo-agendamento" disabled>
            <IconPlus size={14} />
            <span>Nova sessão</span>
          </button>
        </div>
      </div>

      <div className="md-kpis" data-tour="kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Sessões na semana</span>
          <strong>{sessions.length}</strong>
          <span className="md-kpi-foot">{online} online · {sessions.length - online} presenciais</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Confirmadas</span>
          <strong>{sessions.length ? Math.round((confirmed / sessions.length) * 100) : 0}%</strong>
          <span className="md-kpi-bar" aria-hidden="true">
            <i style={{ width: `${sessions.length ? (confirmed / sessions.length) * 100 : 0}%` }} />
          </span>
          <span className="md-kpi-foot">{confirmed} de {sessions.length} · lembrete de 24h</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Aguardando resposta</span>
          <strong className={pending ? "md-warn" : undefined}>{pending}</strong>
          <span className="md-kpi-foot">Lembretes e pedidos novos</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Horários livres</span>
          <strong>{free.length}</strong>
          <span className="md-kpi-foot">Abertos no seu link</span>
        </div>
      </div>

      <div className="ag-layout">
        <section className="md-panel ag-calendar-panel" data-tour="semana" aria-label="Agenda da semana">
          <div className="ag-scroll">
            <div className="ag-calendar" style={{ ["--ag-rows" as string]: hours.length }}>
              <div className="ag-corner" aria-hidden="true" />
              {AGENDA_DAYS.map((d) => (
                <div key={d.short} className="ag-day-head" data-today={d.today ? "true" : undefined}>
                  <span>{d.short}</span>
                  <strong>{d.date}</strong>
                </div>
              ))}
              <div className="ag-hours" aria-hidden="true">
                {hours.map((h) => (
                  <span key={h}>{agendaClock(h)}</span>
                ))}
              </div>
              {AGENDA_DAYS.map((d, dayIndex) => (
                <div key={d.short} className="ag-day" data-today={d.today ? "true" : undefined}>
                  {dayIndex === AGENDA_TODAY ? (
                    <span
                      className="ag-now"
                      style={{ top: `calc(var(--ag-h) * ${AGENDA_NOW - AGENDA_FIRST_HOUR})` }}
                      aria-label={`Agora, ${agendaClock(AGENDA_NOW)}`}
                    />
                  ) : null}
                  {visible
                    .filter((e) => e.day === dayIndex)
                    .map((e) => (
                      <button
                        key={e.id}
                        type="button"
                        className="ag-event"
                        data-status={e.status}
                        data-mode={e.mode === "Online" ? "online" : "presencial"}
                        aria-pressed={e.id === selectedId}
                        data-tour={e.id === "a10" ? "status-sessao" : undefined}
                        style={{
                          top: `calc(var(--ag-h) * ${e.start - AGENDA_FIRST_HOUR})`,
                          height: `calc(var(--ag-h) * ${e.duration / 60} - 3px)`,
                        }}
                        onClick={() => setSelectedId(e.id)}
                      >
                        <span className="ag-event-top">
                          <span className="ag-event-time">{agendaClock(e.start)}</span>
                          <strong>{e.name}</strong>
                        </span>
                        {e.status === "free" || e.status === "block" ? null : (
                          <span className="ag-event-label">{e.label}</span>
                        )}
                      </button>
                    ))}
                </div>
              ))}
            </div>
          </div>
          <footer className="ag-legend">
            <span><i data-k="presencial" /> Presencial</span>
            <span><i data-k="online" /> Online</span>
            <span><i data-k="warn" /> Aguardando resposta</span>
            <span><i data-k="free" /> Livre no link</span>
            <span><i data-k="block" /> Bloqueado</span>
          </footer>
        </section>

        <div className="md-side">
          <section className="md-panel ag-detail" data-tour="detalhes" aria-live="polite">
            <span className="md-session-label">
              {selectedDay.short} {selectedDay.date} · {agendaClock(selected.start)}–
              {agendaClock(selected.start + selected.duration / 60)}
            </span>
            <div className="ag-detail-head">
              <strong className="md-session-name">{selected.name}</strong>
              <span className={`beta-status beta-status-${AGENDA_STATUS_TONE[selected.status]}`}>
                {selected.label}
              </span>
            </div>
            <span className="md-session-meta">
              {selected.status === "block"
                ? "Compromisso seu · fora do link"
                : `${selected.kind ?? (selected.status === "free" ? "Sessão de 50 min" : "Psicoterapia")} · ${selected.mode}`}
            </span>
            <ol className="ag-history">
              {history.map((item, index) => (
                <li key={item} data-last={index === history.length - 1 ? "true" : undefined}>
                  {item}
                </li>
              ))}
            </ol>
            <div className="md-session-actions">
              {selected.status === "free" ? (
                <>
                  <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>Marcar sessão</button>
                  <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>Bloquear horário</button>
                </>
              ) : selected.status === "block" ? (
                <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>Liberar horário</button>
              ) : (
                <>
                  <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>
                    {selected.status === "warn"
                      ? "Reenviar lembrete"
                      : selected.status === "info" && selected.label === "Pré-agendada"
                        ? "Aprovar horário"
                        : "Remarcar"}
                  </button>
                  {isSession && selected.status !== "done" ? (
                    <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>
                      <IconMessageCircle size={14} />
                      <span>WhatsApp</span>
                    </button>
                  ) : null}
                </>
              )}
            </div>
          </section>

          <section className="md-panel ag-link" data-tour="link-publico">
            <header className="md-panel-head">
              <strong>Seu link de agendamento</strong>
              <button type="button" className="beta-mini-action ag-copy" onClick={() => setCopied(true)}>
                {copied ? "Link copiado ✓" : "Copiar link"}
              </button>
            </header>
            <p className="ag-link-url">helenanogueira.psc.br/agendar</p>
            <p className="ag-link-hint">É o que o paciente vê. Os horários livres aparecem sozinhos:</p>
            <ul className="ag-link-slots">
              {free.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => setSelectedId(e.id)}>
                    <strong>{AGENDA_DAYS[e.day].short} {AGENDA_DAYS[e.day].date}</strong>
                    <span>{agendaClock(e.start)} · {e.mode}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="ag-link-rules">Antecedência mínima de 24h · remarcar até 24h antes</p>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   4. WHATSAPP
   Mensagens automáticas organizadas pela jornada do paciente. Cada fluxo
   mostra quando sai, para quem, o modelo com os campos automáticos e o que
   acontece com a resposta; ao lado, a conversa num celular.
   ========================================================================== */
type WaStage = "chegada" | "antes" | "depois";
type WaMessage = { dir: "in" | "out"; text: string; time: string; auto?: boolean };
type WaFlow = {
  id: string;
  stage: WaStage;
  name: string;
  trigger: string;
  timing: string;
  audience: string;
  template: string;
  buttons?: string[];
  rules: string[];
  sent: number;
  result: string;
  contact: string;
  sample: Record<string, string>;
  replies: WaMessage[];
  sentAt: string;
};

const WA_STAGES: { id: WaStage; label: string }[] = [
  { id: "chegada", label: "Primeiro contato" },
  { id: "antes", label: "Antes da sessão" },
  { id: "depois", label: "Depois da sessão" },
];

const WA_FLOWS: WaFlow[] = [
  {
    id: "welcome",
    stage: "chegada",
    name: "Boas-vindas a quem chega",
    trigger: "Contato novo pelo site ou pelo WhatsApp",
    timing: "Na hora · fora do seu horário de atendimento",
    audience: "Pessoas que ainda não são pacientes",
    template:
      "Olá, {nome}! Aqui é da equipe da {profissional}. Recebemos sua mensagem e ela retorna pessoalmente {retorno}. Se preferir, já pode escolher um horário: {link}",
    rules: ["Se a pessoa escolher um horário → entra como pré-agendada na Agenda", "Sem resposta em 48h → aparece no Meu dia para você retomar"],
    sent: 34,
    result: "88% responderam",
    contact: "Mariana Costa",
    sample: { nome: "Mariana", profissional: "Dra. Helena", retorno: "amanhã de manhã", link: "helenanogueira.psc.br/agendar" },
    sentAt: "22:04",
    replies: [
      { dir: "in", text: "Oi! Obrigada pelo retorno rápido. Vou olhar os horários 😊", time: "22:06" },
    ],
  },
  {
    id: "followup",
    stage: "chegada",
    name: "Lembrete gentil para quem sumiu",
    trigger: "Recebeu os horários e não respondeu",
    timing: "48h depois · uma única vez",
    audience: "Pessoas que ainda não são pacientes",
    template:
      "Oi, {nome}! Passando só para saber se conseguiu ver os horários. Se nenhum servir, me conte o período que fica melhor para você.",
    rules: ["Sai uma vez só, nunca insiste", "Se responder → volta para a sua caixa de conversas"],
    sent: 11,
    result: "36% retomaram",
    contact: "Beatriz Lima",
    sample: { nome: "Beatriz" },
    sentAt: "11:00",
    replies: [{ dir: "in", text: "Oi! Desculpa a correria, quero quarta às 19h sim!", time: "12:20" }],
  },
  {
    id: "reminder24",
    stage: "antes",
    name: "Confirmação na véspera",
    trigger: "Toda sessão marcada na Agenda",
    timing: "24h antes · às 9h, se a sessão for de manhã",
    audience: "Todos os pacientes",
    template:
      "Olá, {nome}! Lembrando da sua sessão com a {profissional} {quando}, {modalidade}. Você confirma?",
    buttons: ["Confirmar", "Preciso remarcar"],
    rules: ["“Confirmar” → a sessão fica confirmada na Agenda", "“Preciso remarcar” → envia o link com os horários livres", "Sem resposta em 4h → aparece no Meu dia"],
    sent: 76,
    result: "92% confirmaram",
    contact: "Camila Duarte",
    sample: { nome: "Camila", profissional: "Dra. Helena", quando: "amanhã (terça) às 14:00", modalidade: "presencial, no consultório" },
    sentAt: "14:00",
    replies: [
      { dir: "in", text: "Confirmar", time: "14:12" },
      { dir: "out", text: "Presença confirmada ✅ Até amanhã!", time: "14:12", auto: true },
    ],
  },
  {
    id: "firstsession",
    stage: "antes",
    name: "Preparação da 1ª sessão",
    trigger: "Primeira sessão agendada",
    timing: "Logo após agendar",
    audience: "Novos pacientes",
    template:
      "Que bom ter você por aqui, {nome}! Antes da nossa primeira conversa, preencha a ficha inicial (leva 5 minutos): {ficha}. Endereço: {endereco}.",
    rules: ["Ficha preenchida → fica no prontuário antes da sessão", "Online → em vez do endereço, vai o link da sala"],
    sent: 9,
    result: "8 de 9 preencheram",
    contact: "Clara Antunes",
    sample: { nome: "Clara", ficha: "helenanogueira.psc.br/ficha", endereco: "Rua Itapeva, 500 · sala 12" },
    sentAt: "21:41",
    replies: [{ dir: "in", text: "Preenchido! Até sexta 🙂", time: "21:58" }],
  },
  {
    id: "link2h",
    stage: "antes",
    name: "Link da sala online",
    trigger: "Sessões online",
    timing: "2h antes",
    audience: "Só quem é atendido online",
    template: "Oi, {nome}! Sua sessão começa às {hora}. Este é o link seguro da sala: {sala}",
    rules: ["Link individual por sessão", "Não é enviado para sessões presenciais"],
    sent: 49,
    result: "100% entregues",
    contact: "Ana Paula Rocha",
    sample: { nome: "Ana Paula", hora: "08:00", sala: "sala.helenanogueira.psc.br/ap-0812" },
    sentAt: "06:00",
    replies: [{ dir: "in", text: "Recebido, obrigada!", time: "06:47" }],
  },
  {
    id: "receipt",
    stage: "depois",
    name: "Recibo do mês",
    trigger: "Pagamento registrado no Financeiro",
    timing: "No dia 1º de cada mês",
    audience: "Pacientes que pedem recibo",
    template: "Olá, {nome}! Seu recibo de {mes} já está disponível: {recibo}. Obrigada pela confiança.",
    rules: ["Recibo em PDF com seus dados e o registro profissional", "Fica salvo também no portal do paciente"],
    sent: 18,
    result: "18 recibos sem você gerar nenhum",
    contact: "Ricardo Silva",
    sample: { nome: "Ricardo", mes: "novembro", recibo: "helenanogueira.psc.br/recibo/nov" },
    sentAt: "08:00",
    replies: [{ dir: "in", text: "Perfeito, vou mandar para o reembolso. Obrigado!", time: "08:31" }],
  },
];

const WA_ACTIVE_DEFAULT: Record<string, boolean> = {
  welcome: true,
  followup: false,
  reminder24: true,
  firstsession: true,
  link2h: true,
  receipt: true,
};

function waFill(template: string, sample: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => sample[key] ?? key);
}

/** Modelo com os campos automáticos em destaque. */
function WaTemplate({ template }: { template: string }) {
  const parts = template.split(/(\{\w+\})/g);
  return (
    <p className="wa-template">
      {parts.map((part, index) =>
        /^\{\w+\}$/.test(part) ? (
          <span key={index} className="wa-var">{part.slice(1, -1)}</span>
        ) : (
          <Fragment key={index}>{part}</Fragment>
        ),
      )}
    </p>
  );
}

function WhatsappInteractive() {
  const [active, setActive] = useState<Record<string, boolean>>(WA_ACTIVE_DEFAULT);
  const [selectedId, setSelectedId] = useState("reminder24");
  const flow = WA_FLOWS.find((f) => f.id === selectedId) ?? WA_FLOWS[2];
  const isOn = Boolean(active[flow.id]);
  const activeCount = WA_FLOWS.filter((f) => active[f.id]).length;
  const sentTotal = WA_FLOWS.filter((f) => active[f.id]).reduce((sum, f) => sum + f.sent, 0);

  return (
    <div className="beta-mock wa">
      <div className="ag-toolbar">
        <div>
          <h3 className="ag-title">Mensagens automáticas</h3>
          <p className="ag-sub">O que se repete toda semana sai sozinho. Conversa clínica é sempre com você.</p>
        </div>
        <div className="ag-toolbar-actions">
          <span className="wa-connected" data-tour="api">
            <i aria-hidden="true" />
            WhatsApp oficial · (11) 99812-4410
          </span>
          <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>
            <IconPlus size={14} />
            <span>Novo fluxo</span>
          </button>
        </div>
      </div>

      <div className="md-kpis" data-tour="kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Mensagens no mês</span>
          <strong>{sentTotal}</strong>
          <span className="md-kpi-foot">99,4% entregues</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Sessões confirmadas</span>
          <strong>{active.reminder24 ? 70 : 0}</strong>
          <span className="md-kpi-foot md-ok">{active.reminder24 ? "Sem você digitar nada" : "Confirmação pausada"}</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">1ª resposta a quem chega</span>
          <strong>{active.welcome ? "2 min" : "9 h"}</strong>
          <span className="md-kpi-foot">{active.welcome ? "Antes: 9h em média" : "Boas-vindas pausada"}</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Fluxos ligados</span>
          <strong>{activeCount} de {WA_FLOWS.length}</strong>
          <span className="md-kpi-foot">Modelos aprovados pela Meta</span>
        </div>
      </div>

      <div className="wa-layout">
        <section className="md-panel wa-flows" data-tour="fluxos" aria-label="Fluxos">
          {WA_STAGES.map((stage) => (
            <div key={stage.id} className="wa-stage">
              <span className="wa-stage-label">{stage.label}</span>
              {WA_FLOWS.filter((f) => f.stage === stage.id).map((f) => {
                const on = Boolean(active[f.id]);
                return (
                  <div key={f.id} className="wa-flow" data-selected={f.id === flow.id ? "true" : undefined} data-on={on ? "true" : "false"}>
                    <button type="button" className="wa-flow-main" aria-pressed={f.id === flow.id} onClick={() => setSelectedId(f.id)}>
                      <strong>{f.name}</strong>
                      <span>{f.timing}</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`${on ? "Pausar" : "Ligar"}: ${f.name}`}
                      aria-pressed={on}
                      data-tour={f.id === "welcome" ? "alternar" : undefined}
                      onClick={() => setActive((prev) => ({ ...prev, [f.id]: !prev[f.id] }))}
                      className={`beta-toggle ${on ? "beta-toggle-on" : ""}`}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </section>

        <section className="md-panel wa-detail" data-tour="regras" aria-live="polite">
          <div className="ag-detail-head">
            <strong className="md-session-name">{flow.name}</strong>
            <span className={`beta-status beta-status-${isOn ? "ok" : "muted"}`}>{isOn ? "Ligado" : "Pausado"}</span>
          </div>
          <dl className="md-facts">
            <div><dt>Quando</dt><dd>{flow.trigger}</dd></div>
            <div><dt>Envio</dt><dd>{flow.timing}</dd></div>
            <div><dt>Para quem</dt><dd>{flow.audience}</dd></div>
          </dl>
          <div className="wa-block">
            <span className="md-note-label">Mensagem</span>
            <WaTemplate template={flow.template} />
            {flow.buttons ? (
              <span className="wa-buttons-hint">Botões: {flow.buttons.join(" · ")}</span>
            ) : null}
          </div>
          <div className="wa-block">
            <span className="md-note-label">Depois do envio</span>
            <ul className="wa-rules">
              {flow.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </div>
          <p className="wa-result">
            <strong>{flow.sent}</strong> envios no mês · {flow.result}
          </p>
        </section>

        <aside className="wa-phone" data-tour="conversa" aria-label={`Conversa de exemplo com ${flow.contact}`}>
          <div className="wa-screen">
            <div className="wa-status" aria-hidden="true">
              <span className="wa-status-time">9:41</span>
              <span className="wa-island" />
              <span className="wa-status-icons">
                <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
                <svg width="15" height="11" viewBox="0 0 15 11"><path d="M7.5 2.2c2.1 0 4 .8 5.4 2.1l1.1-1.1A9.2 9.2 0 0 0 7.5.6 9.2 9.2 0 0 0 1 3.2l1.1 1.1a7.6 7.6 0 0 1 5.4-2.1Zm0 3.2c1.2 0 2.3.5 3.1 1.2l1.1-1.1a6 6 0 0 0-8.4 0l1.1 1.1c.8-.7 1.9-1.2 3.1-1.2Zm0 3.2c-.4 0-.8.2-1.1.4L7.5 10.1l1.1-1.1c-.3-.3-.7-.4-1.1-.4Z" /></svg>
                <span className="wa-battery"><i /></span>
              </span>
            </div>
            <div className="wa-phone-head">
              <span className="wa-back" aria-hidden="true">
                <svg width="11" height="18" viewBox="0 0 11 18"><path d="M9.5 1.5 2 9l7.5 7.5" fill="none" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                <b>12</b>
              </span>
              <span className="wa-phone-avatar" aria-hidden="true">
                {flow.contact.split(" ").map((w) => w[0]).slice(0, 2).join("")}
              </span>
              <div className="wa-phone-who">
                <strong>{flow.contact}</strong>
                <span>toque para ver os dados do contato</span>
              </div>
              <span className="wa-head-icons" aria-hidden="true">
                <svg width="22" height="15" viewBox="0 0 22 15"><rect x="1" y="1" width="14" height="13" rx="3.5" fill="none" strokeWidth="1.8" /><path d="M15 6.2 20.5 3v9L15 8.8" fill="none" strokeWidth="1.8" strokeLinejoin="round" /></svg>
                <svg width="17" height="17" viewBox="0 0 24 24"><path d="M6.6 2.8 9 2.5l1.9 4.6-2.4 1.6a12.2 12.2 0 0 0 6.8 6.8l1.6-2.4 4.6 1.9-.3 2.4a3 3 0 0 1-3 2.6C10 20 4 14 4 5.8a3 3 0 0 1 2.6-3Z" fill="none" strokeWidth="1.8" strokeLinejoin="round" /></svg>
              </span>
            </div>
            <div className="wa-phone-body">
              <span className="wa-day">Hoje</span>
              <span className="wa-secure">🔒 As mensagens são protegidas com a criptografia de ponta a ponta.</span>
              <div className="wa-bubble wa-out">
                {waFill(flow.template, flow.sample)}
                <span className="wa-time">{flow.sentAt} <em>✓✓</em></span>
              </div>
              {flow.buttons ? (
                <div className="wa-quick">
                  {flow.buttons.map((b) => (
                    <span key={b}>{b}</span>
                  ))}
                </div>
              ) : null}
              {flow.replies.map((m, index) => (
                <div key={index} className={`wa-bubble ${m.dir === "out" ? "wa-out" : "wa-in"}`}>
                  {m.text}
                  <span className="wa-time">
                    {m.time}
                    {m.dir === "out" ? <em> ✓✓</em> : null}
                  </span>
                </div>
              ))}
              {!isOn ? (
                <div className="wa-paused">
                  <strong>Fluxo pausado</strong>
                  <span>Nada é enviado enquanto estiver desligado.</span>
                </div>
              ) : null}
            </div>
            <div className="wa-compose" aria-hidden="true">
              <span className="wa-plus">+</span>
              <span className="wa-input" />
              <svg width="20" height="17" viewBox="0 0 24 20"><path d="M3 6a2 2 0 0 1 2-2h2.5L9 2h6l1.5 2H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" fill="none" strokeWidth="1.8" strokeLinejoin="round" /><circle cx="12" cy="11" r="3.6" fill="none" strokeWidth="1.8" /></svg>
              <svg width="14" height="19" viewBox="0 0 14 20"><rect x="3.5" y="1" width="7" height="12" rx="3.5" fill="none" strokeWidth="1.8" /><path d="M1 9.5a6 6 0 0 0 12 0M7 15.5V19" fill="none" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </div>
            <span className="wa-home" aria-hidden="true" />
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   5. FINANCEIRO
   Mês de dezembro: recebido x previsto, em aberto, despesas e resultado;
   evolução de 6 meses; cobranças em aberto com lembrete e baixa (que mexem
   nos números); lançamentos com filtro; recibos e impostos.
   ========================================================================== */
type FinKind = "recebido" | "receber" | "aberto" | "despesa";
type FinEntry = { id: string; date: string; who: string; ref: string; method: string; value: number; kind: FinKind };
type FinCharge = { id: string; who: string; ref: string; value: number; late: string; reminded?: boolean; paid?: boolean };

const FIN_BASE_RECEIVED = 6940;
const FIN_EXPENSES = 1519;
const FIN_EXPECTED = 10120;

const FIN_ENTRIES: FinEntry[] = [
  { id: "e1", date: "08/12", who: "Ricardo Silva", ref: "Sessão 118 · recibo para reembolso", method: "Pix", value: 220, kind: "recebido" },
  { id: "e2", date: "08/12", who: "Bianca Torres", ref: "Sessão de hoje", method: "Cartão", value: 220, kind: "recebido" },
  { id: "e3", date: "08/12", who: "Lucas e Paula Ferreira", ref: "Sessão de casal · hoje 17:00", method: "Pix", value: 320, kind: "receber" },
  { id: "e4", date: "08/12", who: "Mariana Costa", ref: "1ª sessão · hoje 18:30", method: "Pix", value: 220, kind: "receber" },
  { id: "e5", date: "07/12", who: "Clara Antunes", ref: "1ª sessão (sex 11) · pago antecipado", method: "Pix", value: 220, kind: "recebido" },
  { id: "e6", date: "05/12", who: "Aluguel da sala", ref: "Meio período · dezembro", method: "Boleto", value: -900, kind: "despesa" },
  { id: "e7", date: "03/12", who: "Supervisão clínica", ref: "Dezembro", method: "Pix", value: -350, kind: "despesa" },
  { id: "e8", date: "02/12", who: "Contador", ref: "Honorários de novembro", method: "Pix", value: -180, kind: "despesa" },
  { id: "e9", date: "01/12", who: "Ana Paula Rocha", ref: "Mensalidade de dezembro (4 sessões)", method: "Pix", value: 880, kind: "recebido" },
  { id: "e10", date: "01/12", who: "Assinatura MindCare", ref: "Plano mensal", method: "Cartão", value: -89, kind: "despesa" },
];

const FIN_CHARGES: FinCharge[] = [
  { id: "c1", who: "Juliana Prado", ref: "Mensalidade de novembro", value: 880, late: "venceu há 8 dias" },
  { id: "c2", who: "Bianca Torres", ref: "Sessão de 01/12", value: 220, late: "venceu há 7 dias" },
  { id: "c3", who: "Gabriel Souza", ref: "Falta de 07/12 · regra de 24h", value: 220, late: "venceu ontem" },
];

const FIN_MONTHS = [
  { label: "Jul", income: 7.4, expense: 1.4 },
  { label: "Ago", income: 7.9, expense: 1.5 },
  { label: "Set", income: 7.6, expense: 1.4 },
  { label: "Out", income: 8.7, expense: 1.6 },
  { label: "Nov", income: 9.2, expense: 1.5 },
];

const FIN_FILTERS: { id: "todos" | FinKind; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "recebido", label: "Recebido" },
  { id: "receber", label: "A receber" },
  { id: "aberto", label: "Em aberto" },
  { id: "despesa", label: "Despesas" },
];

const FIN_KIND_LABEL: Record<FinKind, { label: string; tone: string }> = {
  recebido: { label: "Recebido", tone: "ok" },
  receber: { label: "A receber", tone: "info" },
  aberto: { label: "Em aberto", tone: "warn" },
  despesa: { label: "Despesa", tone: "muted" },
};

function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

/* Painel do consultório: meses fechados de 2026, com bruto, líquido e as
   três famílias de despesa que as profissionais pediram (funcionários,
   manutenção da clínica e investimento na carreira). Tudo determinístico. */
type FiCat = "impostos" | "funcionarios" | "manutencao" | "carreira";
type FiPeriod = "mes" | "tri" | "ano";

const FI_MONTH_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov"];
const FI_GROSS = [10200, 10600, 11400, 11100, 11800, 11500, 11900, 12400, 12100, 13200, 13800];
const FI_TAX_RATE = 0.075;

const fiEvery = (v: number) => FI_MONTH_LABELS.map(() => v);
const fiOnly = (values: Record<number, number>) => FI_MONTH_LABELS.map((_, i) => values[i] ?? 0);

const FI_ITEMS: { cat: Exclude<FiCat, "impostos">; label: string; note: string; values: number[] }[] = [
  { cat: "funcionarios", label: "Secretária (meio período)", note: "Salário mensal", values: fiEvery(1900) },
  { cat: "funcionarios", label: "Encargos e benefícios", note: "INSS, FGTS e vale-transporte", values: fiEvery(380) },
  { cat: "funcionarios", label: "13º salário", note: "1ª parcela em novembro", values: fiOnly({ 10: 950 }) },
  { cat: "manutencao", label: "Aluguel da sala", note: "Contrato até 2027", values: fiEvery(1800) },
  { cat: "manutencao", label: "Condomínio e IPTU", note: "Mensal", values: fiEvery(420) },
  { cat: "manutencao", label: "Limpeza", note: "Duas vezes por semana", values: fiEvery(320) },
  { cat: "manutencao", label: "Luz, água e internet", note: "Mensal", values: fiEvery(260) },
  { cat: "manutencao", label: "Sistemas (MindCare e outros)", note: "Assinaturas", values: fiEvery(140) },
  { cat: "manutencao", label: "Reparos e equipamentos", note: "Ar-condicionado em março, pintura em agosto", values: fiOnly({ 2: 600, 7: 450 }) },
  { cat: "carreira", label: "Supervisão clínica", note: "Quinzenal", values: fiEvery(350) },
  { cat: "carreira", label: "Cursos e formações", note: "Formação em TCC, parcelada", values: fiOnly({ 1: 1200, 2: 600, 3: 600, 4: 600, 5: 600, 6: 600, 10: 600 }) },
  { cat: "carreira", label: "Congressos e eventos", note: "Congresso de setembro", values: fiOnly({ 8: 1450 }) },
  { cat: "carreira", label: "Livros e assinaturas", note: "Material técnico", values: fiOnly({ 4: 120, 9: 380 }) },
];

const FI_CATS: { id: FiCat; label: string; short: string; color: string }[] = [
  { id: "impostos", label: "Impostos e taxas", short: "Impostos", color: "#b9b2a6" },
  { id: "funcionarios", label: "Despesas com funcionários", short: "Funcionários", color: "#c98a5a" },
  { id: "manutencao", label: "Manutenção da clínica", short: "Manutenção", color: "#7d8fa6" },
  { id: "carreira", label: "Investimento na carreira", short: "Carreira", color: "#9a7bb0" },
];

const FI_PERIODS: { id: FiPeriod; label: string; months: number[]; prev: number[] | null; name: string; prevName: string }[] = [
  { id: "mes", label: "Novembro", months: [10], prev: [9], name: "novembro", prevName: "outubro" },
  { id: "tri", label: "Últimos 3 meses", months: [8, 9, 10], prev: [5, 6, 7], name: "set a nov", prevName: "jun a ago" },
  { id: "ano", label: "2026 até agora", months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], prev: null, name: "jan a nov", prevName: "" },
];

function fiMonth(i: number) {
  const gross = FI_GROSS[i];
  const cats: Record<FiCat, number> = { impostos: Math.round(gross * FI_TAX_RATE), funcionarios: 0, manutencao: 0, carreira: 0 };
  for (const item of FI_ITEMS) cats[item.cat] += item.values[i];
  const net = gross - cats.impostos - cats.funcionarios - cats.manutencao - cats.carreira;
  return { gross, cats, net };
}

function fiTotals(months: number[]) {
  const sum = { gross: 0, net: 0, cats: { impostos: 0, funcionarios: 0, manutencao: 0, carreira: 0 } as Record<FiCat, number> };
  for (const i of months) {
    const m = fiMonth(i);
    sum.gross += m.gross;
    sum.net += m.net;
    for (const c of FI_CATS) sum.cats[c.id] += m.cats[c.id];
  }
  return sum;
}

function fiPct(part: number, whole: number) {
  return whole ? Math.round((part / whole) * 100) : 0;
}

function FiDelta({ now, before, inverse }: { now: number; before: number | null; inverse?: boolean }) {
  if (before == null || before === 0) return null;
  const change = Math.round(((now - before) / before) * 100);
  if (change === 0) return <span className="fi-delta">igual ao período anterior</span>;
  const good = inverse ? change < 0 : change > 0;
  return (
    <span className={`fi-delta ${good ? "md-ok" : "md-warn"}`}>
      {change > 0 ? "▲" : "▼"} {Math.abs(change)}% vs período anterior
    </span>
  );
}

function FinanceiroPainel() {
  const [periodId, setPeriodId] = useState<FiPeriod>("mes");
  const [focus, setFocus] = useState<FiCat | "liquido">("carreira");

  const period = FI_PERIODS.find((p) => p.id === periodId)!;
  const t = fiTotals(period.months);
  const prev = period.prev ? fiTotals(period.prev) : null;
  const monthsCount = period.months.length;

  const kpis: { id: FiCat | "bruto" | "liquido"; label: string; value: number; foot: string; before: number | null; inverse?: boolean }[] = [
    { id: "bruto", label: "Faturamento bruto", value: t.gross, foot: monthsCount > 1 ? `Média de ${brl(t.gross / monthsCount)} por mês` : "Tudo o que as sessões geraram", before: prev?.gross ?? null },
    { id: "liquido", label: "Faturamento líquido", value: t.net, foot: `Margem de ${fiPct(t.net, t.gross)}% · o que fica para você`, before: prev?.net ?? null },
    { id: "funcionarios", label: "Funcionários", value: t.cats.funcionarios, foot: `${fiPct(t.cats.funcionarios, t.gross)}% do bruto`, before: prev?.cats.funcionarios ?? null, inverse: true },
    { id: "manutencao", label: "Manutenção da clínica", value: t.cats.manutencao, foot: `${fiPct(t.cats.manutencao, t.gross)}% do bruto`, before: prev?.cats.manutencao ?? null, inverse: true },
    { id: "carreira", label: "Investimento na carreira", value: t.cats.carreira, foot: `${fiPct(t.cats.carreira, t.gross)}% do bruto`, before: prev?.cats.carreira ?? null },
  ];

  const split = [
    ...FI_CATS.map((c) => ({ id: c.id as FiCat | "liquido", label: c.short, color: c.color, value: t.cats[c.id] })),
    { id: "liquido" as const, label: "Líquido", color: "var(--mod-accent)", value: t.net },
  ];

  const focusCat = FI_CATS.find((c) => c.id === focus);
  const focusItems =
    focus === "impostos"
      ? [
          { label: "Carnê-leão (estimado)", note: "Sobre o recebido de pessoa física", value: Math.round(t.cats.impostos * 0.8) },
          { label: "Taxas de cartão e Pix", note: "Maquininha e banco", value: t.cats.impostos - Math.round(t.cats.impostos * 0.8) },
        ]
      : focus === "liquido"
        ? []
        : FI_ITEMS.filter((it) => it.cat === focus)
            .map((it) => ({ label: it.label, note: it.note, value: period.months.reduce((sum, i) => sum + it.values[i], 0) }))
            .filter((it) => it.value > 0)
            .sort((a, b) => b.value - a.value);
  const focusTotal = focusItems.reduce((sum, it) => sum + it.value, 0);

  const chart = FI_MONTH_LABELS.map((label, i) => ({ label, i, ...fiMonth(i) }));
  const maxGross = Math.max(...FI_GROSS);

  const biggest = [...FI_CATS].filter((c) => c.id !== "impostos").sort((a, b) => t.cats[b.id] - t.cats[a.id])[0];
  const yearCareer = fiTotals(FI_PERIODS[2].months).cats.carreira;
  const reading = [
    `A maior despesa do período é ${biggest.short.toLowerCase()}: ${brl(t.cats[biggest.id])}, ou ${fiPct(t.cats[biggest.id], t.gross)}% do que entrou.`,
    prev
      ? t.net >= prev.net
        ? `O líquido subiu ${brl(t.net - prev.net)} em relação a ${period.prevName}, mesmo com as despesas do período.`
        : `O líquido caiu ${brl(prev.net - t.net)} em relação a ${period.prevName}. ${periodId === "mes" ? "Pesou a 1ª parcela do 13º da secretária." : "Vale olhar as despesas que cresceram."}`
      : `De janeiro a novembro sobraram ${brl(t.net)}, média de ${brl(t.net / monthsCount)} por mês.`,
    `Em 2026 você já investiu ${brl(yearCareer)} na carreira, entre supervisão, a formação em TCC e o congresso.`,
  ];

  return (
    <div className="fi-dash">
      <div className="ag-toolbar">
        <div>
          <h3 className="ag-title">Painel do consultório</h3>
          <p className="ag-sub">Meses fechados · {period.name} de 2026</p>
        </div>
        <div className="pt-segments" role="tablist" aria-label="Período" data-tour="periodo">
          {FI_PERIODS.map((p) => (
            <button key={p.id} type="button" role="tab" aria-selected={periodId === p.id} className="pt-segment" onClick={() => setPeriodId(p.id)}>
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="fi-dash-kpis" data-tour="indicadores">
        {kpis.map((k) => {
          const cat = FI_CATS.find((c) => c.id === k.id);
          const clickable = k.id !== "bruto";
          const inner = (
            <>
              <span className="md-kpi-label">
                {cat ? <i className="fi-dot" style={{ background: cat.color }} aria-hidden="true" /> : null}
                {k.label}
              </span>
              <strong className={k.id === "liquido" ? "fi-result" : undefined}>{brl(k.value)}</strong>
              <span className="md-kpi-foot">{k.foot}</span>
              <FiDelta now={k.value} before={k.before} inverse={k.inverse} />
            </>
          );
          return clickable ? (
            <button
              key={k.id}
              type="button"
              className="md-kpi fi-dash-kpi"
              data-active={focus === k.id ? "true" : undefined}
              onClick={() => setFocus(k.id as FiCat | "liquido")}
            >
              {inner}
            </button>
          ) : (
            <div key={k.id} className="md-kpi fi-dash-kpi">{inner}</div>
          );
        })}
      </div>

      <div className="fi-row">
        <section className="md-panel" data-tour="distribuicao" aria-label="Para onde vai o faturamento">
          <header className="md-panel-head">
            <strong>Para onde vai cada R$ 100 que entra</strong>
            <span className="fi-dash-muted">{period.name}</span>
          </header>
          <div className="fi-split" role="list">
            {split.map((sp) => (
              <button
                key={sp.id}
                type="button"
                role="listitem"
                className="fi-split-seg"
                data-active={focus === sp.id ? "true" : undefined}
                style={{ flexGrow: sp.value, background: sp.color }}
                onClick={() => setFocus(sp.id)}
                aria-label={`${sp.label}: ${fiPct(sp.value, t.gross)} reais de cada 100`}
              />
            ))}
          </div>
          <ul className="fi-split-legend">
            {split.map((sp) => (
              <li key={sp.id}>
                <button type="button" data-active={focus === sp.id ? "true" : undefined} onClick={() => setFocus(sp.id)}>
                  <i style={{ background: sp.color }} aria-hidden="true" />
                  <span>{sp.label}</span>
                  <b>R$ {fiPct(sp.value, t.gross)}</b>
                </button>
              </li>
            ))}
          </ul>

          <div className="fi-flow" aria-label="Do bruto ao líquido">
            <div className="fi-flow-line">
              <span>Faturamento bruto</span>
              <strong>{brl(t.gross)}</strong>
            </div>
            {FI_CATS.map((c) => (
              <div key={c.id} className="fi-flow-line fi-flow-minus">
                <span><i className="fi-dot" style={{ background: c.color }} aria-hidden="true" />{c.label}</span>
                <strong>− {brl(t.cats[c.id])}</strong>
              </div>
            ))}
            <div className="fi-flow-line fi-flow-total">
              <span>Faturamento líquido</span>
              <strong className="fi-result">{brl(t.net)}</strong>
            </div>
          </div>
        </section>

        <section className="md-panel fi-focus" data-tour="detalhe" aria-live="polite">
          <header className="md-panel-head">
            <strong>{focus === "liquido" ? "Leitura do período" : focusCat?.label}</strong>
            {focus === "liquido" ? null : <span className="fi-dash-muted">{brl(focusTotal)} · {fiPct(focusTotal, t.gross)}% do bruto</span>}
          </header>
          {focus === "liquido" ? (
            <ul className="fi-reading">
              {reading.map((r) => <li key={r}>{r}</li>)}
            </ul>
          ) : (
            <ul className="fi-focus-list">
              {focusItems.map((it) => (
                <li key={it.label}>
                  <span className="fi-focus-text">
                    <strong>{it.label}</strong>
                    <small>{it.note}</small>
                  </span>
                  <span className="fi-focus-side">
                    <strong>{brl(it.value)}</strong>
                    <span className="fi-focus-bar" aria-hidden="true">
                      <i style={{ width: `${(it.value / focusTotal) * 100}%`, background: focusCat?.color }} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="fi-hint">
            {focus === "carreira"
              ? "Separar a carreira das despesas mostra quanto você investe em você, e não só quanto gasta."
              : focus === "liquido"
                ? "Toque em um indicador ou numa cor da barra para ver o detalhe de cada grupo."
                : "Cada despesa entra uma vez com a categoria certa e aparece aqui somada."}
          </p>
        </section>
      </div>

      <section className="md-panel" data-tour="mes-a-mes" aria-label="Mês a mês">
        <header className="md-panel-head">
          <strong>Mês a mês em 2026</strong>
          <span className="fn-legend">
            {split.map((sp) => (
              <span key={sp.id} className="fi-legend-item"><i style={{ background: sp.color }} /> {sp.label.toLowerCase()}</span>
            ))}
          </span>
        </header>
        <div className="fi-stack-chart">
          {chart.map((m) => {
            const inPeriod = period.months.includes(m.i);
            const parts = [...FI_CATS.map((c) => ({ id: c.id, color: c.color, value: m.cats[c.id] })), { id: "liquido", color: "var(--mod-accent)", value: m.net }];
            return (
              <div key={m.label} className="fi-stack-col" data-dim={inPeriod ? undefined : "true"} title={`${m.label}: bruto ${brl(m.gross)} · líquido ${brl(m.net)}`}>
                <span className="fi-month-val">{brl(m.net)}</span>
                <div className="fi-stack" style={{ height: `${(m.gross / maxGross) * 100}%` }}>
                  {parts.map((pt) => (
                    <i key={pt.id} style={{ flexGrow: pt.value, background: pt.color }} />
                  ))}
                </div>
                <span className="fi-month-label">{m.label}</span>
              </div>
            );
          })}
        </div>
        <p className="fi-more">O número sobre cada barra é o líquido do mês. Dezembro entra quando o mês fechar.</p>
      </section>
    </div>
  );
}

type FiView = "painel" | "movimento";

function FinanceiroInteractive() {
  const [view, setView] = useState<FiView>("painel");
  return (
    <div className="beta-mock fi">
      <div className="pt-segments fi-views" role="tablist" aria-label="Visão do financeiro" data-tour="visoes">
        <button type="button" role="tab" aria-selected={view === "painel"} className="pt-segment" onClick={() => setView("painel")}>
          Painel do consultório
        </button>
        <button type="button" role="tab" aria-selected={view === "movimento"} className="pt-segment" onClick={() => setView("movimento")}>
          Movimento de dezembro
        </button>
      </div>
      {view === "painel" ? <FinanceiroPainel /> : <FinanceiroMovimento />}
    </div>
  );
}

function FinanceiroMovimento() {
  const [charges, setCharges] = useState<FinCharge[]>(FIN_CHARGES);
  const [filter, setFilter] = useState<"todos" | FinKind>("todos");

  const paidNow = charges.filter((c) => c.paid);
  const open = charges.filter((c) => !c.paid);
  const received = FIN_BASE_RECEIVED + paidNow.reduce((sum, c) => sum + c.value, 0);
  const openTotal = open.reduce((sum, c) => sum + c.value, 0);
  const result = received - FIN_EXPENSES;

  const entries: FinEntry[] = [
    ...paidNow.map((c) => ({ id: `p-${c.id}`, date: "Agora", who: c.who, ref: c.ref, method: "Pix", value: c.value, kind: "recebido" as const })),
    ...open.map((c) => ({ id: `o-${c.id}`, date: "Vencido", who: c.who, ref: c.ref, method: "—", value: c.value, kind: "aberto" as const })),
    ...FIN_ENTRIES,
  ].filter((e) => filter === "todos" || e.kind === filter);

  const maxIncome = 10.5;
  const decIncome = received / 1000;

  function update(id: string, patch: Partial<FinCharge>) {
    setCharges((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }

  return (
    <div className="fi">
      <div className="ag-toolbar">
        <div className="ag-week-nav">
          <button type="button" className="ag-icon-btn" aria-label="Mês anterior" disabled>‹</button>
          <button type="button" className="ag-icon-btn" aria-label="Próximo mês" disabled>›</button>
          <div>
            <h3 className="ag-title">Dezembro de 2026</h3>
            <p className="ag-sub">Cada sessão da agenda vira um lançamento</p>
          </div>
        </div>
        <div className="ag-toolbar-actions">
          <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" data-tour="exportar" disabled>
            Exportar para o contador
          </button>
          <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>
            <IconPlus size={14} />
            <span>Lançamento</span>
          </button>
        </div>
      </div>

      <div className="md-kpis" data-tour="kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Recebido</span>
          <strong>{brl(received)}</strong>
          <span className="md-kpi-bar" aria-hidden="true"><i style={{ width: `${(received / FIN_EXPECTED) * 100}%` }} /></span>
          <span className="md-kpi-foot">{Math.round((received / FIN_EXPECTED) * 100)}% dos {brl(FIN_EXPECTED)} previstos</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Em aberto</span>
          <strong className={openTotal ? "md-warn" : undefined}>{brl(openTotal)}</strong>
          <span className="md-kpi-foot">{open.length ? `${open.length} cobrança${open.length > 1 ? "s" : ""} vencida${open.length > 1 ? "s" : ""}` : "Tudo em dia"}</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Despesas</span>
          <strong>{brl(FIN_EXPENSES)}</strong>
          <span className="md-kpi-foot">Sala, supervisão, contador</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Resultado até agora</span>
          <strong className="fi-result">{brl(result)}</strong>
          <span className="md-kpi-foot md-ok">Novembro fechou em {brl(7700)}</span>
        </div>
      </div>

      <div className="fi-row">
        <section className="md-panel" data-tour="grafico" aria-label="Últimos 6 meses">
          <header className="md-panel-head">
            <strong>Últimos 6 meses</strong>
            <span className="fn-legend"><i className="fi-key-in" /> recebido <i className="fi-key-out" /> despesas <i className="fi-key-fc" /> previsto</span>
          </header>
          <div className="fi-chart">
            {[...FIN_MONTHS, { label: "Dez", income: decIncome, expense: FIN_EXPENSES / 1000 }].map((m, index, all) => {
              const current = index === all.length - 1;
              return (
                <div key={m.label} className="fi-month" data-current={current ? "true" : undefined}>
                  <span className="fi-month-val">R$ {m.income.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}k</span>
                  <div className="fi-bars">
                    <span className="fi-bar-in" style={{ height: `${(m.income / maxIncome) * 100}%` }}>
                      {current ? (
                        <span className="fi-bar-fc" style={{ height: `${((FIN_EXPECTED / 1000 - m.income) / m.income) * 100}%` }} />
                      ) : null}
                    </span>
                    <span className="fi-bar-out" style={{ height: `${(m.expense / maxIncome) * 100}%` }} />
                  </div>
                  <span className="fi-month-label">{m.label}</span>
                </div>
              );
            })}
          </div>
          <div className="fi-methods">
            <span className="md-note-label">Como você recebe</span>
            <div className="fi-methods-bar" aria-hidden="true">
              <i style={{ width: "72%" }} />
              <i style={{ width: "19%" }} />
              <i style={{ width: "9%" }} />
            </div>
            <span className="fi-methods-legend"><b>Pix 72%</b> · Cartão 19% · Transferência 9%</span>
          </div>
        </section>

        <section className="md-panel fi-charges" data-tour="cobrancas" aria-live="polite">
          <header className="md-panel-head">
            <strong>Cobranças em aberto</strong>
            <span className={`beta-status beta-status-${open.length ? "warn" : "ok"}`}>{open.length ? brl(openTotal) : "Tudo em dia"}</span>
          </header>
          <ul className="fi-charge-list">
            {charges.map((c) => (
              <li key={c.id} data-paid={c.paid ? "true" : undefined}>
                <span className="md-avatar" aria-hidden="true">{initialsOf(c.who)}</span>
                <span className="fi-charge-text">
                  <strong>{c.who}</strong>
                  <small>{c.ref}</small>
                  <small className={c.paid ? "fi-ok" : c.reminded ? undefined : "fi-late"}>
                    {c.paid ? "Pago agora · recibo gerado" : c.reminded ? "Lembrete enviado agora pelo WhatsApp" : c.late}
                  </small>
                </span>
                <span className="fi-charge-side">
                  <strong>{brl(c.value)}</strong>
                  {c.paid ? null : (
                    <span className="fi-charge-actions">
                      <button type="button" className="beta-mini-action" disabled={c.reminded} onClick={() => update(c.id, { reminded: true })}>
                        {c.reminded ? "Lembrado ✓" : "Lembrar"}
                      </button>
                      <button type="button" className="beta-mini-action" onClick={() => update(c.id, { paid: true })}>
                        Recebi
                      </button>
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
          <p className="fi-hint">O lembrete sai com o Pix copia e cola e o link do portal do paciente.</p>
        </section>
      </div>

      <div className="fi-row">
        <section className="md-panel fi-ledger" aria-label="Lançamentos">
          <header className="fi-ledger-head">
            <strong>Lançamentos</strong>
            <div className="pt-segments" role="tablist" aria-label="Filtrar lançamentos" data-tour="filtros">
              {FIN_FILTERS.map((f) => (
                <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} className="pt-segment" onClick={() => setFilter(f.id)}>
                  {f.label}
                </button>
              ))}
            </div>
          </header>
          <div className="fi-table" data-tour="lancamentos">
            {entries.length === 0 ? <p className="pt-empty">Nada neste filtro.</p> : null}
            {entries.map((e) => (
              <div key={e.id} className="fi-line" data-kind={e.kind}>
                <span className="fi-date">{e.date}</span>
                <span className="fi-desc">
                  <strong>{e.who}</strong>
                  <small>{e.method === "—" ? e.ref : `${e.ref} · ${e.method}`}</small>
                </span>
                <span className={`beta-status beta-status-${FIN_KIND_LABEL[e.kind].tone}`}>{FIN_KIND_LABEL[e.kind].label}</span>
                <strong className="fi-value">{e.value < 0 ? `− ${brl(-e.value)}` : brl(e.value)}</strong>
              </div>
            ))}
          </div>
          <p className="fi-more">Mostrando os lançamentos mais recentes · o mês inteiro tem 46</p>
        </section>

        <section className="md-panel fi-tax" data-tour="fiscal">
          <header className="md-panel-head"><strong>Recibos e impostos</strong></header>
          <div className="fi-tax-item">
            <div className="fi-tax-top">
              <strong>Receita Saúde · dezembro</strong>
              <span>{18 + paidNow.length} de {21 + paidNow.length}</span>
            </div>
            <span className="md-kpi-bar" aria-hidden="true"><i style={{ width: `${((18 + paidNow.length) / (21 + paidNow.length)) * 100}%` }} /></span>
            <small>Recibos com CPF, valor e data de cada sessão, prontos para lançar.</small>
            <small className="fi-late">3 sessões sem o CPF de quem pagou · pedido pelo portal</small>
          </div>
          <div className="fi-tax-item">
            <div className="fi-tax-top">
              <strong>Recibos para reembolso</strong>
              <span>9 pacientes</span>
            </div>
            <small>Saem sozinhos no dia 1º, com seu registro profissional.</small>
          </div>
          <div className="fi-tax-item">
            <div className="fi-tax-top">
              <strong>Nota fiscal (NFS-e)</strong>
              <span className="beta-status beta-status-muted">Para quem é PJ</span>
            </div>
            <small>Emitida a partir das sessões pagas, pela prefeitura do seu município.</small>
          </div>
        </section>
      </div>
    </div>
  );
}

/* ==========================================================================
   6. CLÍNICAS
   Para quem divide consultório: hoje nas salas (grade sala × horário com o
   agora e as salas livres), equipe, permissões por papel e repasses.
   ========================================================================== */
type ClinicTab = "salas" | "equipe" | "permissoes" | "repasses";
type ClinicPro = {
  id: string;
  name: string;
  short: string;
  color: string;
  role: string;
  reg: string;
  link: string;
  rooms: string;
  week: number;
  load: number;
};

const CLINIC_PROS: ClinicPro[] = [
  { id: "hn", name: "Dra. Helena Nogueira", short: "Helena", color: "#1f5742", role: "Psicóloga · responsável técnica", reg: "CRP 06/123456", link: "Titular", rooms: "Sala 01 e online", week: 24, load: 92 },
  { id: "ta", name: "Dr. Thiago Alencar", short: "Thiago", color: "#2558b8", role: "Psicólogo · TCC e casais", reg: "CRP 06/168412", link: "Repasse de 70%", rooms: "Salas 01 e 02", week: 18, load: 75 },
  { id: "lr", name: "Dra. Larissa Ribeiro", short: "Larissa", color: "#6d35d8", role: "Psicóloga · infância e adolescência", reg: "CRP 06/175009", link: "Repasse de 70%", rooms: "Sala 03 (lúdica)", week: 15, load: 68 },
  { id: "pv", name: "Dr. Paulo Viana", short: "Paulo", color: "#b84a1c", role: "Psiquiatra", reg: "CRM-SP 145.220", link: "Aluguel por turno", rooms: "Sala 02 · terças à tarde", week: 8, load: 100 },
];

const CLINIC_ROOMS = ["Sala 01", "Sala 02", "Sala 03 · lúdica", "Online"];
const CLINIC_FIRST = 8;
const CLINIC_LAST = 20;
const CLINIC_NOW = 13 + 35 / 60;

const CLINIC_BLOCKS: { room: number; pro: string; start: number; dur: number; label: string }[] = [
  { room: 0, pro: "hn", start: 9, dur: 50, label: "Sessão" },
  { room: 0, pro: "ta", start: 10, dur: 50, label: "Sessão" },
  { room: 0, pro: "ta", start: 11, dur: 50, label: "Sessão" },
  { room: 0, pro: "hn", start: 14, dur: 50, label: "1ª sessão" },
  { room: 0, pro: "hn", start: 15, dur: 50, label: "Sessão" },
  { room: 0, pro: "ta", start: 16, dur: 50, label: "Sessão" },
  { room: 0, pro: "ta", start: 17, dur: 50, label: "Sessão" },
  { room: 1, pro: "ta", start: 8, dur: 50, label: "Sessão" },
  { room: 1, pro: "ta", start: 9, dur: 50, label: "Sessão" },
  { room: 1, pro: "pv", start: 13, dur: 240, label: "Turno · consultas" },
  { room: 1, pro: "ta", start: 18, dur: 80, label: "Casal" },
  { room: 2, pro: "lr", start: 9, dur: 50, label: "Orientação de pais" },
  { room: 2, pro: "lr", start: 14, dur: 50, label: "Sessão" },
  { room: 2, pro: "lr", start: 15, dur: 50, label: "Sessão" },
  { room: 2, pro: "lr", start: 16, dur: 50, label: "Sessão" },
  { room: 2, pro: "lr", start: 17, dur: 50, label: "Sessão" },
  { room: 3, pro: "hn", start: 8, dur: 50, label: "Sessão" },
  { room: 3, pro: "hn", start: 11, dur: 50, label: "Sessão" },
  { room: 3, pro: "hn", start: 17, dur: 80, label: "Casal" },
  { room: 3, pro: "hn", start: 18.5, dur: 50, label: "1ª sessão" },
  { room: 3, pro: "ta", start: 19, dur: 50, label: "Sessão" },
];

const CLINIC_PERMISSIONS: { what: string; gestao: string; profissional: string; recepcao: string }[] = [
  { what: "Agenda de toda a clínica", gestao: "sim", profissional: "só a própria", recepcao: "sim" },
  { what: "Cadastro de pacientes", gestao: "sim", profissional: "os seus", recepcao: "sim" },
  { what: "Prontuário", gestao: "não", profissional: "só os seus", recepcao: "não" },
  { what: "Cobranças e recibos", gestao: "sim", profissional: "os seus", recepcao: "sim" },
  { what: "Financeiro da clínica e repasses", gestao: "sim", profissional: "o seu repasse", recepcao: "não" },
  { what: "Salas, equipe e configurações", gestao: "sim", profissional: "não", recepcao: "não" },
];

const CLINIC_PAYOUTS = [
  { pro: "ta", sessions: 74, gross: 16280, rule: "70% para o profissional", payout: 11396, status: "A pagar dia 05" },
  { pro: "lr", sessions: 61, gross: 12200, rule: "70% para a profissional", payout: 8540, status: "A pagar dia 05" },
  { pro: "pv", sessions: 4, gross: 0, rule: "4 turnos × R$ 280 (aluguel)", payout: -1120, status: "A receber dia 05" },
];

function clinicClock(hour: number) {
  const h = Math.floor(hour);
  const m = Math.round((hour - h) * 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function ClinicasInteractive() {
  const [tab, setTab] = useState<ClinicTab>("salas");
  const [focusPro, setFocusPro] = useState<string | null>(null);
  const hours = Array.from({ length: CLINIC_LAST - CLINIC_FIRST }, (_, i) => CLINIC_FIRST + i);
  const proById = (id: string) => CLINIC_PROS.find((p) => p.id === id)!;

  const freeNow = CLINIC_ROOMS.slice(0, 3)
    .map((room, index) => {
      const blocks = CLINIC_BLOCKS.filter((b) => b.room === index);
      const busy = blocks.some((b) => b.start <= CLINIC_NOW && CLINIC_NOW < b.start + b.dur / 60);
      if (busy) return null;
      const next = blocks.filter((b) => b.start > CLINIC_NOW).sort((a, b) => a.start - b.start)[0];
      return { room, until: next ? clinicClock(next.start) : "o fim do dia" };
    })
    .filter(Boolean) as { room: string; until: string }[];

  const physicalHours = CLINIC_BLOCKS.filter((b) => b.room < 3).reduce((sum, b) => sum + b.dur / 60, 0);
  const occupancy = Math.round((physicalHours / (3 * (CLINIC_LAST - CLINIC_FIRST))) * 100);

  const tabs: { id: ClinicTab; label: string }[] = [
    { id: "salas", label: "Hoje nas salas" },
    { id: "equipe", label: "Equipe" },
    { id: "permissoes", label: "Permissões" },
    { id: "repasses", label: "Repasses" },
  ];

  return (
    <div className="beta-mock cl">
      <div className="ag-toolbar">
        <div>
          <h3 className="ag-title">Espaço Itapeva</h3>
          <p className="ag-sub">Rua Itapeva, 500 · 3 salas e atendimento online · terça, 8 de dezembro</p>
        </div>
        <div className="ag-toolbar-actions">
          <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" data-tour="adicionar" disabled>
            <IconPlus size={14} />
            <span>Convidar pessoa</span>
          </button>
        </div>
      </div>

      <div className="md-kpis" data-tour="kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Equipe</span>
          <strong>4 + 1</strong>
          <span className="md-kpi-foot">Profissionais e recepção</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Ocupação das salas hoje</span>
          <strong>{occupancy}%</strong>
          <span className="md-kpi-bar" aria-hidden="true"><i style={{ width: `${occupancy}%` }} /></span>
          <span className="md-kpi-foot">Sem contar o online</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Sessões no mês</span>
          <strong>214</strong>
          <span className="md-kpi-foot md-ok">+18 que em novembro</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Repasses de dezembro</span>
          <strong>R$ 19,9k</strong>
          <span className="md-kpi-foot">Fechamento no dia 05</span>
        </div>
      </div>

      <div className="pt-segments cl-tabs" role="tablist" aria-label="Seções da clínica" data-tour="abas">
        {tabs.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className="pt-segment" onClick={() => setTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "salas" ? (
        <section className="md-panel cl-rooms" data-tour="salas" aria-label="Ocupação das salas hoje">
          <div className="cl-rooms-head">
            <p className="cl-free" data-tour="livre-agora">
              <i aria-hidden="true" />
              {freeNow.length
                ? <>Livre agora ({clinicClock(CLINIC_NOW)}): {freeNow.map((f) => `${f.room} até ${f.until}`).join(" · ")}</>
                : "Todas as salas ocupadas agora"}
            </p>
            <div className="cl-pros" aria-label="Destacar profissional">
              {CLINIC_PROS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={focusPro === p.id}
                  style={{ ["--cl-c" as string]: p.color }}
                  onClick={() => setFocusPro((prev) => (prev === p.id ? null : p.id))}
                >
                  <i aria-hidden="true" />
                  {p.short}
                </button>
              ))}
            </div>
          </div>
          <div className="ag-scroll">
            <div className="cl-grid" style={{ ["--cl-rows" as string]: hours.length }}>
              <div className="ag-corner" aria-hidden="true" />
              {CLINIC_ROOMS.map((room) => (
                <div key={room} className="cl-room-head">{room}</div>
              ))}
              <div className="ag-hours cl-hours" aria-hidden="true">
                {hours.map((h) => (
                  <span key={h}>{clinicClock(h)}</span>
                ))}
              </div>
              {CLINIC_ROOMS.map((room, roomIndex) => (
                <div key={room} className="cl-col" data-online={roomIndex === 3 ? "true" : undefined}>
                  <span className="ag-now" style={{ top: `calc(var(--cl-h) * ${CLINIC_NOW - CLINIC_FIRST})` }} aria-hidden="true" />
                  {CLINIC_BLOCKS.filter((b) => b.room === roomIndex).map((b, index) => {
                    const pro = proById(b.pro);
                    const dim = focusPro !== null && focusPro !== b.pro;
                    return (
                      <div
                        key={index}
                        className="cl-block"
                        data-dim={dim ? "true" : undefined}
                        data-past={b.start + b.dur / 60 <= CLINIC_NOW ? "true" : undefined}
                        style={{
                          ["--cl-c" as string]: pro.color,
                          top: `calc(var(--cl-h) * ${b.start - CLINIC_FIRST})`,
                          height: `calc(var(--cl-h) * ${b.dur / 60} - 3px)`,
                        }}
                        title={`${clinicClock(b.start)} · ${pro.name} · ${b.label}`}
                      >
                        <span>{clinicClock(b.start)} · {pro.short}</span>
                        <small>{b.label}</small>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="cl-note">A recepção vê quem ocupa cada sala e o tipo de atendimento, nunca o nome do paciente nem o conteúdo clínico.</p>
        </section>
      ) : null}

      {tab === "equipe" ? (
        <section className="cl-team" aria-label="Equipe">
          {CLINIC_PROS.map((p) => (
            <article key={p.id} className="md-panel cl-pro" style={{ ["--cl-c" as string]: p.color }}>
              <header>
                <span className="cl-pro-avatar" aria-hidden="true">{initialsOf(p.name.replace(/^Dr[a]?\. /, ""))}</span>
                <div>
                  <strong>{p.name}</strong>
                  <span>{p.role}</span>
                </div>
              </header>
              <dl className="md-facts">
                <div><dt>Registro</dt><dd>{p.reg}</dd></div>
                <div><dt>Onde atende</dt><dd>{p.rooms}</dd></div>
                <div><dt>Vínculo</dt><dd>{p.link}</dd></div>
                <div><dt>Na semana</dt><dd>{p.week} atendimentos</dd></div>
              </dl>
              <div className="cl-load">
                <span>Agenda ocupada</span>
                <span className="md-kpi-bar" aria-hidden="true"><i style={{ width: `${p.load}%`, background: p.color }} /></span>
                <strong>{p.load}%</strong>
              </div>
            </article>
          ))}
          <article className="md-panel cl-pro cl-pro-staff" style={{ ["--cl-c" as string]: "#8b8680" }}>
            <header>
              <span className="cl-pro-avatar" aria-hidden="true">AM</span>
              <div>
                <strong>Amanda Martins</strong>
                <span>Recepção</span>
              </div>
            </header>
            <p className="cl-staff-text">Agenda, confirmações, cadastro e cobranças de toda a clínica. Sem acesso a prontuários.</p>
          </article>
        </section>
      ) : null}

      {tab === "permissoes" ? (
        <section className="md-panel cl-perms" aria-label="Permissões por papel">
          <div className="cl-perm-row cl-perm-head">
            <span>O que cada papel vê</span>
            <span>Gestão</span>
            <span>Profissional</span>
            <span>Recepção</span>
          </div>
          {CLINIC_PERMISSIONS.map((row) => (
            <div key={row.what} className="cl-perm-row" data-locked={row.what === "Prontuário" ? "true" : undefined}>
              <span>
                {row.what}
                {row.what === "Prontuário" ? <small>Regra fixa do sigilo profissional: ninguém mais lê</small> : null}
              </span>
              {[row.gestao, row.profissional, row.recepcao].map((v, i) => (
                <span key={i} className="cl-perm-cell" data-v={v === "sim" ? "sim" : v === "não" ? "nao" : "parcial"}>
                  {v === "sim" ? "✓" : v === "não" ? "—" : v}
                </span>
              ))}
            </div>
          ))}
        </section>
      ) : null}

      {tab === "repasses" ? (
        <section className="md-panel cl-pay" aria-label="Repasses de dezembro">
          <div className="cl-pay-row cl-pay-head">
            <span>Profissional</span>
            <span>Sessões</span>
            <span>Regra</span>
            <span>Valor</span>
            <span>Situação</span>
          </div>
          {CLINIC_PAYOUTS.map((r) => {
            const pro = proById(r.pro);
            return (
              <div key={r.pro} className="cl-pay-row" style={{ ["--cl-c" as string]: pro.color }}>
                <span className="cl-pay-who"><i aria-hidden="true" />{pro.name}</span>
                <span>{r.sessions}{r.gross ? <small>{brl(r.gross)} recebidos</small> : <small>turnos</small>}</span>
                <span>{r.rule}</span>
                <strong className={r.payout < 0 ? "cl-in" : undefined}>{r.payout < 0 ? `+ ${brl(-r.payout)}` : brl(r.payout)}</strong>
                <span className={`beta-status beta-status-${r.payout < 0 ? "ok" : "info"}`}>{r.status}</span>
              </div>
            );
          })}
          <p className="cl-note">Calculado a partir das sessões realizadas e pagas de cada profissional. A Dra. Helena é titular e não entra no repasse.</p>
        </section>
      ) : null}
    </div>
  );
}

/* ==========================================================================
   7. PRONTUÁRIO
   Prontuário em três colunas: linha do tempo de registros, o registro aberto
   (evolução estruturada e assinada, ou anamnese) e o resumo para antes da
   sessão — foco, objetivos, escala aplicada ao longo do tempo e auditoria.
   ========================================================================== */
type RecordEntry = {
  id: string;
  kind: "evolucao" | "anamnese";
  title: string;
  date: string;
  short: string;
  mode?: string;
  sections: { label: string; text: string }[];
  signed: string;
};
type PatientRecord = {
  id: string;
  name: string;
  meta: string;
  next: string;
  focus: string;
  goals: { label: string; status: "ok" | "andamento" | "inicio" }[];
  scale: { name: string; what: string; values: { when: string; score: number }[]; max: number; reading: string };
  entries: RecordEntry[];
  audit: string[];
};

const SIGNATURE = "Dra. Helena Nogueira · CRP 06/123456";

const PATIENT_RECORDS: PatientRecord[] = [
  {
    id: "ap",
    name: "Ana Paula Rocha",
    meta: "34 anos · em acompanhamento desde mar/2024 · 82 sessões",
    next: "Ter 15 dez, 08:00 · online",
    focus: "Ansiedade e limites no trabalho",
    goals: [
      { label: "Dormir pelo menos 7h nos dias úteis", status: "ok" },
      { label: "Recusar demandas fora do expediente sem culpa", status: "andamento" },
      { label: "Conversa com a liderança sobre carga de trabalho", status: "inicio" },
    ],
    scale: {
      name: "GAD-7",
      what: "ansiedade",
      values: [
        { when: "mar/24", score: 15 },
        { when: "jun/24", score: 13 },
        { when: "dez/24", score: 10 },
        { when: "jun/25", score: 9 },
        { when: "dez/25", score: 7 },
        { when: "nov/26", score: 5 },
      ],
      max: 21,
      reading: "De moderada-grave para leve",
    },
    entries: [
      {
        id: "ap82", kind: "evolucao", title: "Sessão 82", date: "Hoje, 08:00", mode: "Online · 50 min",
        short: "Limites com a nova liderança",
        sections: [
          { label: "Tema", text: "Chegada de uma nova gestora e medo de “voltar à estaca zero” nos limites conquistados." },
          { label: "Intervenções", text: "Revisão dos ganhos do último ano; ensaio comportamental da conversa sobre carga de trabalho; validação da ansiedade antecipatória." },
          { label: "Observações", text: "Humor estável, discurso organizado. Relata sono preservado. Sem ideação de risco." },
          { label: "Plano", text: "Escrever os três pontos que quer levar à gestora e trazer na próxima sessão." },
        ],
        signed: "Assinada hoje, 08:58",
      },
      {
        id: "ap81", kind: "evolucao", title: "Sessão 81", date: "1 dez", mode: "Online · 50 min",
        short: "Culpa ao dizer não",
        sections: [
          { label: "Tema", text: "Culpa ao recusar pedidos de colegas após o horário." },
          { label: "Intervenções", text: "Registro de pensamentos automáticos; reestruturação da crença “se eu negar, vão me achar incompetente”." },
          { label: "Observações", text: "Mais reflexiva, reconhece avanços. Sono regular." },
          { label: "Plano", text: "Experimento: recusar um pedido não urgente e anotar o que aconteceu de fato." },
        ],
        signed: "Assinada em 1 dez, 08:55",
      },
      {
        id: "ap80", kind: "evolucao", title: "Sessão 80", date: "24 nov", mode: "Online · 50 min",
        short: "Revisão semestral de objetivos",
        sections: [
          { label: "Tema", text: "Revisão dos objetivos do acompanhamento e reaplicação do GAD-7 (escore 5)." },
          { label: "Intervenções", text: "Devolutiva da escala; redefinição dos próximos objetivos em conjunto." },
          { label: "Observações", text: "Satisfeita com a evolução; deseja manter frequência semanal até março." },
          { label: "Plano", text: "Foco em limites com a liderança e manutenção da rotina de sono." },
        ],
        signed: "Assinada em 24 nov, 08:57",
      },
      {
        id: "apan", kind: "anamnese", title: "Anamnese", date: "mar/2024",
        short: "Ficha inicial e primeira entrevista",
        sections: [
          { label: "Queixa principal", text: "Crises de ansiedade antes de reuniões, insônia e sensação de sobrecarga constante." },
          { label: "Histórico", text: "Sem acompanhamento anterior. Nega uso de medicação psiquiátrica." },
          { label: "Contexto", text: "Analista sênior, casada, sem filhos. Rede de apoio presente." },
          { label: "Expectativa", text: "Aprender a lidar com a ansiedade sem precisar mudar de emprego." },
        ],
        signed: "Registrada em 12 mar 2024",
      },
    ],
    audit: ["Hoje, 08:58 · você assinou a evolução da sessão 82", "Hoje, 07:52 · você abriu o prontuário", "1 dez, 08:55 · você assinou a evolução da sessão 81"],
  },
  {
    id: "rs",
    name: "Ricardo Silva",
    meta: "45 anos · em acompanhamento desde ago/2023 · 118 sessões",
    next: "Ter 15 dez, 09:00 · presencial",
    focus: "Manutenção · depressão em remissão",
    goals: [
      { label: "Manter atividade física 3x por semana", status: "ok" },
      { label: "Retomar contato com amigos da faculdade", status: "andamento" },
      { label: "Plano de prevenção de recaída para o fim de ano", status: "andamento" },
    ],
    scale: {
      name: "PHQ-9",
      what: "sintomas depressivos",
      values: [
        { when: "ago/23", score: 19 },
        { when: "dez/23", score: 14 },
        { when: "jun/24", score: 9 },
        { when: "dez/24", score: 6 },
        { when: "jun/25", score: 4 },
        { when: "nov/26", score: 4 },
      ],
      max: 27,
      reading: "Em remissão há mais de um ano",
    },
    entries: [
      {
        id: "rs118", kind: "evolucao", title: "Sessão 118", date: "Hoje, 09:00", mode: "Presencial · 50 min",
        short: "Fim de ano e prevenção de recaída",
        sections: [
          { label: "Tema", text: "Preocupação com as festas de fim de ano, período em que teve o primeiro episódio." },
          { label: "Intervenções", text: "Revisão dos sinais de alerta pessoais; construção do plano de prevenção de recaída." },
          { label: "Observações", text: "Humor eutímico, engajado. Mantém medicação com o psiquiatra, sem alterações." },
          { label: "Plano", text: "Levar o plano impresso; combinar sessão extra em janeiro se necessário." },
        ],
        signed: "Assinada hoje, 09:56",
      },
      {
        id: "rs117", kind: "evolucao", title: "Sessão 117", date: "1 dez", mode: "Presencial · 50 min",
        short: "Reaproximação de amigos",
        sections: [
          { label: "Tema", text: "Encontro com dois amigos da faculdade depois de anos." },
          { label: "Intervenções", text: "Ativação comportamental; reconhecimento do prazer na atividade." },
          { label: "Observações", text: "Relata satisfação e vontade de repetir." },
          { label: "Plano", text: "Agendar novo encontro ainda em dezembro." },
        ],
        signed: "Assinada em 1 dez, 09:52",
      },
    ],
    audit: ["Hoje, 09:56 · você assinou a evolução da sessão 118", "Hoje, 08:59 · você abriu o prontuário", "1 dez · recibo de novembro gerado (sem acesso ao conteúdo clínico)"],
  },
  {
    id: "cd",
    name: "Camila Duarte",
    meta: "29 anos · 1ª sessão hoje, 14:00",
    next: "Hoje, 14:00 · presencial",
    focus: "Avaliação inicial",
    goals: [{ label: "Definir objetivos na primeira sessão", status: "inicio" }],
    scale: {
      name: "GAD-7",
      what: "ansiedade",
      values: [{ when: "ficha", score: 14 }],
      max: 21,
      reading: "Moderada na ficha inicial",
    },
    entries: [
      {
        id: "cdan", kind: "anamnese", title: "Ficha inicial", date: "3 dez",
        short: "Preenchida pela paciente antes da 1ª sessão",
        sections: [
          { label: "O que traz", text: "Ansiedade no trabalho, dificuldade de desligar à noite e irritabilidade." },
          { label: "Histórico", text: "Fez terapia por seis meses em 2021. Sem medicação." },
          { label: "Disponibilidade", text: "Presencial, terças à tarde." },
          { label: "Como chegou", text: "Indicação de Ana Paula Rocha." },
        ],
        signed: "Enviada pela paciente pelo portal",
      },
    ],
    audit: ["3 dez · ficha inicial recebida pelo portal", "2 dez · prontuário criado ao agendar"],
  },
];

const GOAL_LABEL = { ok: "Alcançado", andamento: "Em andamento", inicio: "A começar" } as const;

function ScaleChart({ scale }: { scale: PatientRecord["scale"] }) {
  const w = 260;
  const h = 84;
  const pts = scale.values.map((v, i) => {
    const x = scale.values.length === 1 ? w / 2 : 12 + (i * (w - 24)) / (scale.values.length - 1);
    const y = 8 + (1 - v.score / scale.max) * (h - 16);
    return { x, y, ...v };
  });
  return (
    <svg className="pr-chart" viewBox={`0 0 ${w} ${h + 16}`} role="img" aria-label={`${scale.name}: ${scale.values.map((v) => `${v.when} ${v.score}`).join(", ")}`}>
      <rect x="0" y="8" width={w} height={(h - 16) / 3} className="pr-band-high" />
      <rect x="0" y={8 + (h - 16) / 3} width={w} height={(h - 16) / 3} className="pr-band-mid" />
      {pts.length > 1 ? <polyline points={pts.map((p) => `${p.x},${p.y}`).join(" ")} className="pr-line" /> : null}
      {pts.map((p, i) => (
        <g key={p.when}>
          <circle cx={p.x} cy={p.y} r={i === pts.length - 1 ? 4.5 : 3} className={i === pts.length - 1 ? "pr-dot-last" : "pr-dot"} />
          <text x={p.x} y={p.y - 7} textAnchor="middle" className="pr-val">{p.score}</text>
          <text x={p.x} y={h + 12} textAnchor="middle" className="pr-when">{p.when}</text>
        </g>
      ))}
    </svg>
  );
}

function ProntuarioInteractive() {
  const [patientId, setPatientId] = useState("ap");
  const [entryId, setEntryId] = useState("ap82");
  const patient = PATIENT_RECORDS.find((p) => p.id === patientId) ?? PATIENT_RECORDS[0]!;
  const entry = patient.entries.find((e) => e.id === entryId) ?? patient.entries[0]!;
  const lastPlan = patient.entries.find((e) => e.kind === "evolucao")?.sections.find((s) => s.label === "Plano")?.text;

  return (
    <div className="beta-mock pr">
      <div className="pr-header">
        <span className="md-avatar md-avatar-lg" aria-hidden="true">{initialsOf(patient.name)}</span>
        <div className="pr-who">
          <div className="pr-who-top">
            <select
              className="pr-switch"
              aria-label="Trocar de paciente"
              data-tour="pacientes"
              value={patient.id}
              onChange={(e) => {
                const next = PATIENT_RECORDS.find((p) => p.id === e.target.value)!;
                setPatientId(next.id);
                setEntryId(next.entries[0]!.id);
              }}
            >
              {PATIENT_RECORDS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <span className="pr-lock" data-tour="sigilo">
              <IconLock size={12} />
              Sigilo profissional · só você acessa
            </span>
          </div>
          <span className="pr-meta">{patient.meta}</span>
        </div>
        <div className="ag-toolbar-actions">
          <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>Exportar PDF</button>
          <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" data-tour="nova-evolucao" disabled>
            <IconPlus size={14} />
            <span>Nova evolução</span>
          </button>
        </div>
      </div>

      <div className="pr-layout">
        <nav className="md-panel pr-timeline" data-tour="evolucoes" aria-label="Registros">
          <span className="md-note-label">Registros</span>
          <ol>
            {patient.entries.map((e) => (
              <li key={e.id}>
                <button type="button" aria-pressed={e.id === entry.id} data-kind={e.kind} onClick={() => setEntryId(e.id)}>
                  <span className="pr-tl-top">
                    <strong>{e.title}</strong>
                    <span>{e.date}</span>
                  </span>
                  <span className="pr-tl-short">{e.short}</span>
                </button>
              </li>
            ))}
          </ol>
          {patient.entries.length > 2 ? <span className="pr-tl-more">+ 78 registros anteriores</span> : null}
        </nav>

        <article className="md-panel pr-doc" data-tour="registro" aria-live="polite">
          <header className="pr-doc-head">
            <div>
              <span className="md-note-label">{entry.kind === "evolucao" ? "Evolução" : "Anamnese"}</span>
              <h4>{entry.title}{entry.mode ? <small> · {entry.mode}</small> : null}</h4>
              <span className="pr-doc-date">{entry.date}</span>
            </div>
            <span className={`beta-status beta-status-${entry.kind === "evolucao" ? "ok" : "info"}`}>
              {entry.kind === "evolucao" ? "Assinada" : "Registrada"}
            </span>
          </header>
          <dl className="pr-sections">
            {entry.sections.map((s) => (
              <div key={s.label} data-plan={s.label === "Plano" ? "true" : undefined}>
                <dt>{s.label}</dt>
                <dd>{s.text}</dd>
              </div>
            ))}
          </dl>
          <footer className="pr-sign">
            <IconShield size={14} />
            <span>
              <strong>{entry.kind === "evolucao" ? SIGNATURE : entry.signed}</strong>
              {entry.kind === "evolucao" ? `${entry.signed} · não pode ser alterada; correções viram adendo` : "Fica junto ao prontuário"}
            </span>
            {entry.kind === "evolucao" ? (
              <button type="button" className="beta-mini-action" disabled>Adendo</button>
            ) : null}
          </footer>
        </article>

        <aside className="pr-side">
          <section className="md-panel pr-brief" data-tour="resumo">
            <span className="md-note-label">Antes da próxima sessão</span>
            <strong className="pr-next">{patient.next}</strong>
            {lastPlan ? (
              <p className="pr-plan"><b>Combinado:</b> {lastPlan}</p>
            ) : (
              <p className="pr-plan"><b>Primeira sessão:</b> leia a ficha inicial e assine o contrato com a paciente.</p>
            )}
            <span className="md-note-label">Objetivos</span>
            <ul className="pr-goals">
              {patient.goals.map((g) => (
                <li key={g.label} data-status={g.status}>
                  <i aria-hidden="true" />
                  <span>{g.label}<small>{GOAL_LABEL[g.status]}</small></span>
                </li>
              ))}
            </ul>
          </section>

          <section className="md-panel" data-tour="escala">
            <header className="md-panel-head">
              <strong>{patient.scale.name} · {patient.scale.what}</strong>
              <span className="pr-scale-now">{patient.scale.values.at(-1)!.score}/{patient.scale.max}</span>
            </header>
            <ScaleChart scale={patient.scale} />
            <p className="pr-reading">{patient.scale.reading}</p>
          </section>

          <section className="md-panel" data-tour="auditoria">
            <span className="md-note-label">Quem acessou</span>
            <ul className="pr-audit">
              {patient.audit.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <p className="pr-audit-note">Recepção e financeiro veem agenda e pagamentos, nunca o conteúdo clínico.</p>
          </section>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   8. MEU DIA
   Painel da manhã: o dia em números, a próxima sessão em destaque, a agenda
   em linha do tempo (com o "agora") e as pendências que se montam sozinhas.
   Hora fixa da demonstração: 13:35, para mostrar sessões feitas e a seguir.
   ========================================================================== */
type DaySessionState = "done" | "missed" | "next" | "upcoming";
type DaySession = {
  id: string;
  time: string;
  end: string;
  name: string;
  initials: string;
  mode: "Online" | "Presencial";
  kind: string;
  state: DaySessionState;
  status: string;
  tone: "ok" | "warn" | "info" | "muted";
  since: string;
  sessions: string;
  lastNote: string;
  focus: string;
  payment: { label: string; tone: "ok" | "warn" | "muted" };
  record?: string;
};

const DEMO_NOW = "13:35";

const DAY_SESSIONS: DaySession[] = [
  {
    id: "s1", time: "08:00", end: "08:50", name: "Ana Paula Rocha", initials: "AR",
    mode: "Online", kind: "Psicoterapia", state: "done", status: "Realizada", tone: "muted",
    since: "Em acompanhamento há 8 meses", sessions: "31 sessões",
    lastNote: "Trouxe a conversa difícil com a chefia. Conseguiu nomear a raiva sem se culpar; combinamos observar os gatilhos da semana.",
    focus: "Ansiedade no trabalho · TCC",
    payment: { label: "Pago (pacote mensal)", tone: "ok" },
    record: "Evolução ainda não registrada",
  },
  {
    id: "s2", time: "09:00", end: "09:50", name: "Ricardo Silva", initials: "RS",
    mode: "Presencial", kind: "Psicoterapia", state: "done", status: "Realizada", tone: "muted",
    since: "Em acompanhamento há 1 ano e 2 meses", sessions: "52 sessões",
    lastNote: "Boa semana de sono. Retomou a corrida duas vezes. Mantém o diário de humor.",
    focus: "Depressão leve · manutenção",
    payment: { label: "Pago · Pix", tone: "ok" },
  },
  {
    id: "s3", time: "10:00", end: "10:50", name: "João Pedro Alves", initials: "JA",
    mode: "Presencial", kind: "Psicoterapia", state: "missed", status: "Faltou · avisou", tone: "warn",
    since: "Em acompanhamento há 4 meses", sessions: "15 sessões",
    lastNote: "Semana de provas. Pediu para revisar técnicas de respiração antes das avaliações.",
    focus: "Ansiedade de desempenho",
    payment: { label: "Sessão cobrada (regra de 24h)", tone: "muted" },
  },
  {
    id: "s4", time: "11:00", end: "11:50", name: "Bianca Torres", initials: "BT",
    mode: "Online", kind: "Psicoterapia", state: "done", status: "Realizada", tone: "muted",
    since: "Em acompanhamento há 3 meses", sessions: "12 sessões",
    lastNote: "Falou sobre a mudança de cidade. Rede de apoio pequena; combinamos mapear contatos possíveis.",
    focus: "Adaptação e luto",
    payment: { label: "Pago · cartão", tone: "ok" },
  },
  {
    id: "s5", time: "14:00", end: "14:50", name: "Camila Duarte", initials: "CD",
    mode: "Presencial", kind: "1ª sessão", state: "next", status: "Confirmada", tone: "ok",
    since: "Indicada por Ana Paula · chegou pelo site", sessions: "Primeira sessão",
    lastNote: "Na triagem contou que busca avaliação inicial e prefere horários à tarde. Ficha de anamnese já preenchida pelo link.",
    focus: "Avaliação inicial",
    payment: { label: "A receber na sessão · R$ 250", tone: "warn" },
  },
  {
    id: "s6", time: "15:00", end: "15:50", name: "Juliana Prado", initials: "JP",
    mode: "Presencial", kind: "Psicoterapia", state: "upcoming", status: "Sem confirmação", tone: "warn",
    since: "Em acompanhamento há 6 meses", sessions: "22 sessões",
    lastNote: "Ciclo de autocobrança no trabalho novo. Tarefa: registrar 3 situações em que se cobrou além do necessário.",
    focus: "Autocobrança · burnout",
    payment: { label: "R$ 220 em aberto há 25 dias", tone: "warn" },
  },
  {
    id: "s7", time: "17:00", end: "18:20", name: "Lucas e Paula Ferreira", initials: "LF",
    mode: "Online", kind: "Casal · 80 min", state: "upcoming", status: "Confirmada", tone: "ok",
    since: "Em acompanhamento há 5 semanas", sessions: "5 sessões",
    lastNote: "Combinaram uma conversa semanal sem celular. Retomar como foi a primeira tentativa.",
    focus: "Comunicação do casal",
    payment: { label: "Pago · Pix", tone: "ok" },
  },
  {
    id: "s8", time: "18:30", end: "19:20", name: "Mariana Costa", initials: "MC",
    mode: "Online", kind: "1ª sessão", state: "upcoming", status: "Pré-agendada", tone: "info",
    since: "Chegou pelo site ontem às 22h", sessions: "Primeira sessão",
    lastNote: "Mensagem pelo site: ansiedade no trabalho, prefere atendimento online à noite.",
    focus: "Avaliação inicial",
    payment: { label: "Aguardando confirmação do horário", tone: "muted" },
  },
];

type DayTask = {
  id: string;
  kind: "Contato" | "Confirmação" | "Financeiro" | "Prontuário" | "Recibo";
  text: string;
  detail: string;
  action: string;
  urgent?: boolean;
};

const DAY_TASKS: DayTask[] = [
  { id: "k1", kind: "Confirmação", text: "Confirmar a sessão de Juliana Prado", detail: "Hoje às 15:00 · lembrete sem resposta", action: "Enviar WhatsApp", urgent: true },
  { id: "k2", kind: "Contato", text: "Responder Mariana Costa", detail: "Escreveu pelo site ontem às 22h", action: "Responder", urgent: true },
  { id: "k3", kind: "Prontuário", text: "Registrar a evolução de Ana Paula", detail: "Sessão de hoje, 08:00", action: "Registrar" },
  { id: "k4", kind: "Financeiro", text: "Lembrar Juliana do pagamento", detail: "R$ 220 em aberto desde 15/11", action: "Enviar lembrete" },
  { id: "k5", kind: "Recibo", text: "Enviar o recibo de novembro para Ricardo", detail: "Pedido pelo paciente para o reembolso", action: "Gerar recibo" },
];

function noopSubscribe() {
  return () => {};
}

function todayLabel() {
  const label = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const TASK_TONE: Record<DayTask["kind"], string> = {
  Contato: "info",
  Confirmação: "warn",
  Financeiro: "gold",
  Prontuário: "sage",
  Recibo: "muted",
};

function MeuDiaInteractive({ greetingName = "Dra. Helena", agendaHref }: { greetingName?: string; agendaHref?: string }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [selectedId, setSelectedId] = useState("s5");
  // Data de hoje só no navegador (no servidor, "Hoje"), sem divergir na hidratação.
  const dateLabel = useSyncExternalStore(noopSubscribe, todayLabel, () => "Hoje");

  const selected = DAY_SESSIONS.find((s) => s.id === selectedId) ?? DAY_SESSIONS[4];
  const doneCount = DAY_TASKS.filter((t) => done[t.id]).length;
  const left = DAY_TASKS.length - doneCount;
  const held = DAY_SESSIONS.filter((s) => s.state === "done").length;
  const toConfirm = DAY_SESSIONS.filter((s) => s.tone === "warn" && s.state === "upcoming").length;

  const cardLabel =
    selected.state === "next"
      ? "Próxima sessão · em 25 min"
      : selected.state === "upcoming"
        ? `Mais tarde · ${selected.time}`
        : selected.state === "missed"
          ? `Hoje · ${selected.time} · não compareceu`
          : `Hoje · ${selected.time} · realizada`;

  return (
    <div className="beta-mock md">
      <div className="md-head">
        <div>
          <p className="md-date">{dateLabel}</p>
          <h3 className="md-greeting">Boa tarde, {greetingName}</h3>
          <p className="md-summary">
            {held} sessões feitas, {DAY_SESSIONS.length - held - 1} ainda hoje.{" "}
            {left > 0 ? `${left} ${left === 1 ? "pendência pede" : "pendências pedem"} você.` : "Nenhuma pendência. Dia em ordem."}
          </p>
        </div>
        <div className="md-head-actions">
          <span className="md-now-chip">
            <i aria-hidden="true" /> Agora · {DEMO_NOW}
          </span>
          {agendaHref ? (
            <Link href={agendaHref} className="portal-btn portal-btn-ghost portal-btn-sm" data-tour="abrir-agenda">
              <IconCalendar size={14} />
              <span>Agenda da semana</span>
            </Link>
          ) : (
            <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" data-tour="abrir-agenda" disabled>
              <IconCalendar size={14} />
              <span>Agenda da semana</span>
            </button>
          )}
        </div>
      </div>

      <div className="md-kpis" data-tour="kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Sessões hoje</span>
          <strong>{DAY_SESSIONS.length}</strong>
          <span className="md-kpi-bar" aria-hidden="true">
            <i style={{ width: `${(held / DAY_SESSIONS.length) * 100}%` }} />
          </span>
          <span className="md-kpi-foot">{held} feitas · 1 falta avisada</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">A confirmar</span>
          <strong className={toConfirm ? "md-warn" : undefined}>{toConfirm}</strong>
          <span className="md-kpi-foot">Juliana às 15:00</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Recebido hoje</span>
          <strong>R$ 660</strong>
          <span className="md-kpi-foot">+ R$ 250 previstos · R$ 220 em aberto</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Pendências</span>
          <strong>{left}</strong>
          <span className="md-kpi-foot md-ok">
            {doneCount > 0 ? `${doneCount} resolvidas agora` : "2 urgentes"}
          </span>
        </div>
      </div>

      <div className="md-grid">
        <section className="md-panel md-timeline-panel" data-tour="agenda-hoje" aria-label="Agenda de hoje">
          <header className="md-panel-head">
            <strong>Agenda de hoje</strong>
            <span className="md-legend">
              <span><i className="md-dot-online" /> Online</span>
              <span><i className="md-dot-presencial" /> Presencial</span>
            </span>
          </header>
          <ol className="md-timeline">
            {DAY_SESSIONS.map((s, index) => {
              const prev = DAY_SESSIONS[index - 1];
              return (
                <Fragment key={s.id}>
                  {s.time === "14:00" && prev ? (
                    <>
                      <li className="md-free" aria-label="Horário livre">
                        <span className="md-time">12:00</span>
                        <span className="md-rail" aria-hidden="true" />
                        <span className="md-free-text">Livre até 14:00 · almoço</span>
                      </li>
                      <li className="md-now" aria-label={`Agora, ${DEMO_NOW}`}>
                        <span className="md-time">{DEMO_NOW}</span>
                        <span className="md-now-line" aria-hidden="true" />
                      </li>
                    </>
                  ) : null}
                  <li>
                    <button
                      type="button"
                      className="md-slot"
                      data-state={s.state}
                      data-mode={s.mode === "Online" ? "online" : "presencial"}
                      aria-pressed={s.id === selectedId}
                      onClick={() => setSelectedId(s.id)}
                    >
                      <span className="md-time">{s.time}</span>
                      <span className="md-rail" aria-hidden="true"><i /></span>
                      <span className="md-slot-card">
                        <span className="md-slot-main">
                          <strong>{s.name}</strong>
                          <span>{s.kind} · {s.mode} · até {s.end}</span>
                        </span>
                        <span className={`beta-status beta-status-${s.tone}`}>{s.status}</span>
                      </span>
                    </button>
                  </li>
                </Fragment>
              );
            })}
          </ol>
        </section>

        <div className="md-side">
          <section
            className="md-panel md-session"
            data-state={selected.state}
            data-tour="proxima"
            aria-live="polite"
          >
            <span className="md-session-label">{cardLabel}</span>
            <div className="md-session-who">
              <span className="md-avatar" aria-hidden="true">{selected.initials}</span>
              <div className="min-w-0">
                <strong className="md-session-name">{selected.name}</strong>
                <span className="md-session-meta">
                  {selected.time}–{selected.end} · {selected.mode} · {selected.kind}
                </span>
              </div>
            </div>
            <dl className="md-facts">
              <div><dt>Acompanhamento</dt><dd>{selected.since} · {selected.sessions}</dd></div>
              <div><dt>Foco</dt><dd>{selected.focus}</dd></div>
              <div>
                <dt>Financeiro</dt>
                <dd><span className={`md-pay md-pay-${selected.payment.tone}`}>{selected.payment.label}</span></dd>
              </div>
            </dl>
            <div className="md-note">
              <span className="md-note-label">
                <IconFileText size={13} />
                {selected.sessions === "Primeira sessão" ? "Antes da sessão" : "Da última sessão"}
              </span>
              <p>{selected.lastNote}</p>
              {selected.record ? <span className="md-note-flag">{selected.record}</span> : null}
            </div>
            <div className="md-session-actions">
              <button type="button" className="portal-btn portal-btn-primary portal-btn-sm" disabled>
                {selected.mode === "Online" && selected.state !== "done" ? "Entrar na sala" : "Abrir prontuário"}
              </button>
              <button type="button" className="portal-btn portal-btn-ghost portal-btn-sm" disabled>
                <IconMessageCircle size={14} />
                <span>WhatsApp</span>
              </button>
            </div>
          </section>

          <section className="md-panel" data-tour="pendencias" aria-label="Pendências do dia">
            <header className="md-panel-head">
              <strong>Pendências</strong>
              <span className="md-progress" aria-label={`${doneCount} de ${DAY_TASKS.length} resolvidas`}>
                <span className="md-progress-bar"><i style={{ width: `${(doneCount / DAY_TASKS.length) * 100}%` }} /></span>
                {doneCount}/{DAY_TASKS.length}
              </span>
            </header>
            <ul className="md-tasks">
              {DAY_TASKS.map((task, idx) => {
                const isDone = Boolean(done[task.id]);
                return (
                  <li
                    key={task.id}
                    className="md-task"
                    data-done={isDone ? "true" : "false"}
                    data-tour={idx === 0 ? "tarefa" : undefined}
                  >
                    <button
                      type="button"
                      className="beta-task-check"
                      role="checkbox"
                      aria-checked={isDone}
                      aria-label={`Marcar como feito: ${task.text}`}
                      onClick={() => setDone((prev) => ({ ...prev, [task.id]: !prev[task.id] }))}
                    >
                      {isDone ? <IconCheck size={13} /> : null}
                    </button>
                    <div className="md-task-body">
                      <span className="md-task-kind" data-tone={TASK_TONE[task.kind]}>
                        {task.kind}
                        {task.urgent && !isDone ? <em>Urgente</em> : null}
                      </span>
                      <strong>{task.text}</strong>
                      <span className="md-task-detail">{task.detail}</span>
                    </div>
                    <button type="button" className="beta-mini-action" disabled>
                      {task.action}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

/* ==========================================================================
   9. PORTAL DO PACIENTE
   O portal visto no iPhone da paciente (Juliana) e, ao lado, o que a
   profissional controla: regras do que o paciente faz sozinho, aviso no
   portal e a atividade recente — que recebe o que a paciente faz na prévia.
   ========================================================================== */
type PortalTab = "inicio" | "agenda" | "pagamentos" | "documentos";
type PortalRules = { remarcar: boolean; pix: boolean; recibos: boolean; aviso: boolean };

const PORTAL_SLOTS = ["Qua 16 · 10:00", "Qui 17 · 14:00", "Sex 18 · 11:00"];

const PORTAL_ACTIVITY_START = [
  { who: "Ricardo Silva", what: "baixou o recibo de novembro", when: "Hoje, 08:31" },
  { who: "João Pedro Alves", what: "remarcou de terça para quinta, 10:00", when: "Ontem, 19:02" },
  { who: "Clara Antunes", what: "preencheu a ficha inicial", when: "Ontem, 21:44" },
  { who: "Ana Paula Rocha", what: "pagou a mensalidade de dezembro (Pix)", when: "1 dez" },
];

const PORTAL_TABS: { id: PortalTab; label: string; icon: string }[] = [
  { id: "inicio", label: "Início", icon: "M4 11.5 12 5l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1Z" },
  { id: "agenda", label: "Sessões", icon: "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1Zm-1 4h16M8.5 3.5v4M15.5 3.5v4" },
  { id: "pagamentos", label: "Pagamentos", icon: "M3.5 7h17v10h-17Zm0 3.5h17M7 14.5h3" },
  { id: "documentos", label: "Documentos", icon: "M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5Zm7 0v4h4M9 12.5h6M9 16h6" },
];

function PortalPacienteInteractive() {
  const [rules, setRules] = useState<PortalRules>({ remarcar: true, pix: true, recibos: true, aviso: true });
  const [tab, setTab] = useState<PortalTab>("inicio");
  const [confirmed, setConfirmed] = useState(false);
  const [pickedSlot, setPickedSlot] = useState<string | null>(null);
  const [rescheduled, setRescheduled] = useState<string | null>(null);
  const [paid, setPaid] = useState(false);
  const [activity, setActivity] = useState(PORTAL_ACTIVITY_START);

  function log(what: string) {
    setActivity((prev) => [{ who: "Juliana Prado", what, when: "Agora" }, ...prev].slice(0, 6));
  }

  const ruleList: { id: keyof PortalRules; label: string; detail: string }[] = [
    { id: "remarcar", label: "Remarcar sozinho", detail: "Até 24h antes, só nos horários livres da agenda" },
    { id: "pix", label: "Pagar por Pix", detail: "Mostra o valor em aberto com Pix copia e cola" },
    { id: "recibos", label: "Baixar recibos", detail: "Recibos das sessões pagas, com seu registro profissional" },
    { id: "aviso", label: "Aviso no portal", detail: "“Recesso de 24/12 a 05/01” no topo do início" },
  ];

  return (
    <div className="beta-mock pp">
      <div className="ag-toolbar">
        <div>
          <h3 className="ag-title">Portal do paciente</h3>
          <p className="ag-sub">À esquerda, o que a paciente vê no celular. À direita, o que você controla.</p>
        </div>
        <span className="wa-connected pp-link" data-tour="link">
          <IconLock size={12} />
          helenanogueira.psc.br/paciente
        </span>
      </div>

      <div className="md-kpis">
        <div className="md-kpi">
          <span className="md-kpi-label">Pacientes com acesso</span>
          <strong>31 de 32</strong>
          <span className="md-kpi-foot">Entrada por código, sem senha</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Remarcações sozinhos</span>
          <strong>{9 + (rescheduled ? 1 : 0)}</strong>
          <span className="md-kpi-foot md-ok">Sem troca de mensagens</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Pagamentos pelo portal</span>
          <strong>{14 + (paid ? 1 : 0)}</strong>
          <span className="md-kpi-foot">R$ 9.860 em dezembro</span>
        </div>
        <div className="md-kpi">
          <span className="md-kpi-label">Recibos baixados</span>
          <strong>24</strong>
          <span className="md-kpi-foot">Neste mês</span>
        </div>
      </div>

      <div className="pp-layout">
        <aside className="wa-phone pp-phone" data-tour="celular" aria-label="Portal no celular da paciente">
          <div className="wa-screen pp-screen">
            <div className="wa-status" aria-hidden="true">
              <span className="wa-status-time">9:41</span>
              <span className="wa-island" />
              <span className="wa-status-icons">
                <svg width="17" height="11" viewBox="0 0 17 11"><rect x="0" y="7" width="3" height="4" rx="1" /><rect x="4.5" y="5" width="3" height="6" rx="1" /><rect x="9" y="2.5" width="3" height="8.5" rx="1" /><rect x="13.5" y="0" width="3" height="11" rx="1" /></svg>
                <span className="wa-battery"><i /></span>
              </span>
            </div>

            <header className="pp-brand">
              <span className="pp-brand-mark" aria-hidden="true">HN</span>
              <div>
                <strong>Dra. Helena Nogueira</strong>
                <span>Psicóloga · CRP 06/123456</span>
              </div>
            </header>

            <div className="pp-body" role="tabpanel">
              {tab === "inicio" ? (
                <>
                  <p className="pp-hello">Olá, Juliana 👋</p>
                  {rules.aviso ? (
                    <p className="pp-notice">📌 Recesso de 24/12 a 05/01. As sessões voltam dia 6.</p>
                  ) : null}
                  <div className="pp-card pp-next">
                    <span className="pp-label">Próxima sessão</span>
                    <strong>Hoje, 15:00</strong>
                    <span className="pp-muted">Presencial · Rua Itapeva, 500 · sala 12</span>
                    {confirmed ? (
                      <span className="pp-ok">✓ Presença confirmada</span>
                    ) : (
                      <button
                        type="button"
                        className="pp-btn"
                        data-tour="confirmar"
                        onClick={() => {
                          setConfirmed(true);
                          log("confirmou a sessão de hoje, 15:00");
                        }}
                      >
                        Confirmar presença
                      </button>
                    )}
                  </div>
                  <div className="pp-quick">
                    <button type="button" onClick={() => setTab("agenda")}>
                      <span aria-hidden="true">↻</span>Remarcar
                    </button>
                    <button type="button" onClick={() => setTab("pagamentos")} data-alert={!paid && rules.pix ? "true" : undefined}>
                      <span aria-hidden="true">R$</span>Pagar
                    </button>
                    <button type="button" onClick={() => setTab("documentos")}>
                      <span aria-hidden="true">↓</span>Recibos
                    </button>
                  </div>
                </>
              ) : null}

              {tab === "agenda" ? (
                <>
                  <p className="pp-title">Suas sessões</p>
                  <div className="pp-card pp-row-card">
                    <div>
                      <strong>Hoje, 15:00</strong>
                      <span className="pp-muted">Faltam menos de 24h</span>
                    </div>
                    <span className="pp-lock">🔒</span>
                  </div>
                  <div className="pp-card">
                    <div className="pp-row-card">
                      <div>
                        <strong>{rescheduled ?? "Ter 15 · 15:00"}</strong>
                        <span className="pp-muted">{rescheduled ? "Remarcada por você" : "Presencial · semanal"}</span>
                      </div>
                    </div>
                    {rules.remarcar && !rescheduled ? (
                      <div className="pp-slots" data-tour="remarcar">
                        <span className="pp-label">Trocar para</span>
                        {PORTAL_SLOTS.map((slot) => (
                          <button key={slot} type="button" aria-pressed={pickedSlot === slot} onClick={() => setPickedSlot(slot)}>
                            {slot}
                          </button>
                        ))}
                        <button
                          type="button"
                          className="pp-btn"
                          disabled={!pickedSlot}
                          onClick={() => {
                            if (!pickedSlot) return;
                            setRescheduled(pickedSlot);
                            log(`remarcou a sessão de terça 15 para ${pickedSlot.toLowerCase()}`);
                          }}
                        >
                          Confirmar troca
                        </button>
                      </div>
                    ) : !rules.remarcar ? (
                      <p className="pp-muted pp-note">Para trocar de horário, fale com o consultório pelo WhatsApp.</p>
                    ) : null}
                  </div>
                  <p className="pp-muted pp-note">Remarcação gratuita até 24h antes da sessão.</p>
                </>
              ) : null}

              {tab === "pagamentos" ? (
                <>
                  <p className="pp-title">Pagamentos</p>
                  {rules.pix ? (
                    paid ? (
                      <div className="pp-card pp-paid">
                        <strong>Pagamento enviado ✓</strong>
                        <span className="pp-muted">Novembro · R$ 880,00. A Dra. Helena recebe o aviso na hora.</span>
                      </div>
                    ) : (
                      <div className="pp-card pp-pix">
                        <span className="pp-label">Em aberto</span>
                        <strong className="pp-amount">R$ 880,00</strong>
                        <span className="pp-muted">Mensalidade de novembro · 4 sessões</span>
                        <span className="pp-qr" aria-hidden="true" />
                        <button
                          type="button"
                          className="pp-btn"
                          onClick={() => {
                            setPaid(true);
                            log("pagou a mensalidade de novembro (Pix)");
                          }}
                        >
                          Copiar Pix e pagar
                        </button>
                      </div>
                    )
                  ) : (
                    <div className="pp-card">
                      <span className="pp-muted">Valor em aberto: R$ 880,00. Combine o pagamento com o consultório.</span>
                    </div>
                  )}
                  <div className="pp-card pp-list">
                    {["Outubro · R$ 880,00", "Setembro · R$ 880,00"].map((r) => (
                      <span key={r}>{r}<em>Pago</em></span>
                    ))}
                  </div>
                </>
              ) : null}

              {tab === "documentos" ? (
                <>
                  <p className="pp-title">Documentos</p>
                  {rules.recibos ? (
                    <div className="pp-card pp-list">
                      <span className="pp-label">Recibos</span>
                      {["Outubro 2026 · 4 sessões", "Setembro 2026 · 5 sessões", "Agosto 2026 · 4 sessões"].map((r) => (
                        <span key={r}>{r}<em>PDF ↓</em></span>
                      ))}
                    </div>
                  ) : (
                    <div className="pp-card"><span className="pp-muted">Recibos: peça diretamente ao consultório.</span></div>
                  )}
                  <div className="pp-card pp-list">
                    <span className="pp-label">Assinados</span>
                    <span>Contrato terapêutico<em>✓</em></span>
                    <span>Consentimento LGPD<em>✓</em></span>
                  </div>
                </>
              ) : null}
            </div>

            <nav className="pp-tabbar" aria-label="Abas do portal" data-tour="abas-paciente">
              {PORTAL_TABS.map((t) => (
                <button key={t.id} type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>
                  <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
                    <path d={t.icon} fill="none" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {t.label}
                  {t.id === "pagamentos" && rules.pix && !paid ? <i className="pp-badge" aria-label="1 pendência" /> : null}
                </button>
              ))}
            </nav>
            <span className="wa-home" aria-hidden="true" />
          </div>
        </aside>

        <div className="pp-side">
          <section className="md-panel" data-tour="regras">
            <header className="md-panel-head"><strong>O que o paciente pode fazer sozinho</strong></header>
            <ul className="pp-rules">
              {ruleList.map((r) => (
                <li key={r.id}>
                  <span>
                    <strong>{r.label}</strong>
                    <small>{r.detail}</small>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={rules[r.id]}
                    aria-label={r.label}
                    className={`beta-toggle ${rules[r.id] ? "beta-toggle-on" : ""}`}
                    onClick={() => setRules((prev) => ({ ...prev, [r.id]: !prev[r.id] }))}
                  />
                </li>
              ))}
            </ul>
            <p className="pp-footnote">Conversas clínicas nunca passam pelo portal: ele cuida só da organização.</p>
          </section>

          <section className="md-panel" data-tour="atividade" aria-live="polite">
            <header className="md-panel-head"><strong>Atividade no portal</strong></header>
            <ol className="pp-activity">
              {activity.map((a, index) => (
                <li key={`${a.who}-${a.what}`} data-new={a.when === "Agora" ? "true" : undefined}>
                  <span className="md-avatar" aria-hidden="true">{initialsOf(a.who)}</span>
                  <span>
                    <strong>{a.who}</strong> {a.what}
                    <small>{a.when}</small>
                  </span>
                  {index === 0 && a.when === "Agora" ? <em>novo</em> : null}
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
