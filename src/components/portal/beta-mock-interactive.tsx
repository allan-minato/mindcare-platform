"use client";

import { useState } from "react";

import {
  IconCalendar,
  IconCheck,
  IconLock,
  IconMessageCircle,
  IconPlus,
  IconRefresh,
  IconShield,
  IconTrendingUp,
} from "@/components/portal/icons";
import type { BetaModuleSlug } from "@/lib/roadmap/beta-modules";

export function InteractiveBetaMock({ slug }: { slug: BetaModuleSlug }) {
  switch (slug) {
    case "meu-dia":
      return <MeuDiaInteractive />;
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
   1. CONTATOS
   ========================================================================== */
const CONTACTS_DATA = [
  {
    id: "mc",
    initials: "MC",
    name: "Mariana Costa",
    email: "mariana.costa@email.com",
    phone: "(11) 98412-3301",
    origin: "Site · Formulário",
    topic: "Ansiedade e rotina",
    modality: "Online",
    updated: "Hoje, 10:15",
    status: "Novo" as const,
    tone: "info",
    message:
      "Olá, vi seu site e gostei muito da abordagem. Procuro atendimento online no período da noite para lidar com ansiedade no trabalho.",
    suggestion:
      "Enviar horários disponíveis de terça ou quinta após 19h via WhatsApp.",
  },
  {
    id: "rm",
    initials: "RM",
    name: "Rafael Mendes",
    email: "rafael.mendes@email.com",
    phone: "(11) 97220-8814",
    origin: "WhatsApp",
    topic: "Transição de carreira",
    modality: "Online",
    updated: "Hoje, 08:40",
    status: "Em conversa" as const,
    tone: "warn",
    message:
      "Estou mudando de área profissional e sentindo muita sobrecarga nas decisões. Gostaria de entender como funciona a primeira sessão.",
    suggestion: "Retornar amanhã às 10h para confirmar o horário de sexta-feira.",
  },
  {
    id: "cd",
    initials: "CD",
    name: "Camila Duarte",
    email: "camila.duarte@email.com",
    phone: "(11) 99104-5520",
    origin: "Indicação",
    topic: "Avaliação inicial",
    modality: "Presencial",
    updated: "Ontem",
    status: "Agendado" as const,
    tone: "ok",
    message:
      "Fui indicada pela Ana Paula. Prefiro atendimento presencial no período da tarde.",
    suggestion: "1ª sessão confirmada para quinta-feira às 14:00 (Sala 01).",
  },
  {
    id: "lf",
    initials: "LF",
    name: "Lucas Ferreira",
    email: "lucas.ferreira@email.com",
    phone: "(11) 96331-1908",
    origin: "Blog · Artigo SEO",
    topic: "Terapia de casal",
    modality: "Presencial",
    updated: "Há 2 dias",
    status: "Novo" as const,
    tone: "info",
    message:
      "Li o artigo sobre comunicação em relacionamentos no seu blog e gostaria de saber disponibilidade para terapia de casal.",
    suggestion: "Enviar breve explicação sobre sessões de casal e valores.",
  },
  {
    id: "bl",
    initials: "BL",
    name: "Beatriz Lima",
    email: "beatriz.lima@email.com",
    phone: "(11) 99540-4410",
    origin: "Instagram · Bio",
    topic: "Autoconhecimento",
    modality: "Online",
    updated: "Há 3 dias",
    status: "Em conversa" as const,
    tone: "warn",
    message:
      "Acompanho seu conteúdo no Instagram e quero começar terapia semanal online.",
    suggestion: "Aguardando escolha entre segunda 18h ou quarta 19h.",
  },
];

function ContatosInteractive() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Todos");
  const [selectedId, setSelectedId] = useState("mc");

  const filtered = CONTACTS_DATA.filter((c) => {
    const matchStatus = statusFilter === "Todos" || c.status === statusFilter;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.origin.toLowerCase().includes(q) ||
      c.topic.toLowerCase().includes(q);
    return matchStatus && matchQuery;
  });

  const selected =
    CONTACTS_DATA.find((c) => c.id === selectedId) ?? CONTACTS_DATA[0]!;

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Pacientes e interessados</h3>
          <p className="beta-mock-sub">
            Selecione qualquer registro para inspecionar origem, demanda e consentimento LGPD
          </p>
        </div>
        <div className="beta-actions-row" data-tour="acoes">
          <button
            type="button"
            className="portal-btn portal-btn-ghost portal-btn-sm"
            disabled
          >
            Exportar CSV
          </button>
          <button
            type="button"
            className="portal-btn portal-btn-primary portal-btn-sm"
            disabled
          >
            <IconPlus size={14} />
            <span>Novo contato</span>
          </button>
        </div>
      </div>

      <div className="beta-kpis" data-tour="kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Contatos ativos</span>
          <strong>48</strong>
          <span className="beta-kpi-delta beta-delta-ok">+12 este mês</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Novos na semana</span>
          <strong>9</strong>
          <span className="beta-kpi-delta">6 vindos do site / blog</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Tempo médio de resposta</span>
          <strong>1h 20m</strong>
          <span className="beta-kpi-delta beta-delta-ok">Dentro da meta</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Consentimento LGPD</span>
          <strong>96%</strong>
          <span className="beta-kpi-delta">Opt-in registrado</span>
        </div>
      </div>

      <div className="beta-filter-bar" data-tour="filtros">
        <input
          type="text"
          className="beta-search-input"
          placeholder="Buscar por nome, origem ou demanda…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar contatos"
        />
        <div className="beta-pills">
          {["Todos", "Novo", "Em conversa", "Agendado"].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`beta-pill beta-pill-btn ${
                statusFilter === st ? "beta-pill-active" : ""
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="beta-split">
        <div className="beta-mock-table" data-tour="lista">
          <div className="beta-mock-row beta-mock-row-head">
            <span>Contato</span>
            <span>Origem</span>
            <span>Demanda</span>
            <span>Atualização</span>
            <span>Status</span>
          </div>
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-[var(--portal-muted)]">
              Nenhum contato fictício corresponde ao filtro atual.
            </div>
          ) : (
            filtered.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelectedId(c.id)}
                className={`beta-mock-row beta-mock-row-btn ${
                  c.id === selected.id ? "beta-row-selected" : ""
                }`}
              >
                <div className="beta-person">
                  <span className="beta-avatar">{c.initials}</span>
                  <div className="min-w-0">
                    <strong className="block truncate">{c.name}</strong>
                    <span className="beta-subline">{c.phone}</span>
                  </div>
                </div>
                <span className="text-[var(--portal-ink-soft)]">{c.origin}</span>
                <div>
                  <span>{c.topic}</span>
                  <span className="beta-subline">{c.modality}</span>
                </div>
                <span className="beta-subline">{c.updated}</span>
                <span className={`beta-status beta-status-${c.tone}`}>
                  {c.status}
                </span>
              </button>
            ))
          )}
        </div>

        <aside className="beta-detail-panel" data-tour="detalhe">
          <div className="beta-detail-head">
            <span className="beta-avatar beta-avatar-lg">
              {selected.initials}
            </span>
            <div className="min-w-0">
              <strong className="block truncate">{selected.name}</strong>
              <span className="beta-subline truncate">
                {selected.phone} · {selected.email}
              </span>
            </div>
          </div>
          <div className="beta-detail-tags">
            <span className="beta-pill">{selected.origin}</span>
            <span className="beta-pill">{selected.modality}</span>
            <span className="beta-status beta-status-ok">
              <IconShield size={12} />
              <span>LGPD OK</span>
            </span>
          </div>
          <div className="beta-detail-block">
            <span className="beta-detail-label">Mensagem recebida</span>
            <p className="beta-detail-text">“{selected.message}”</p>
          </div>
          <div className="beta-detail-block">
            <span className="beta-detail-label">Próxima ação sugerida</span>
            <p className="beta-detail-text">{selected.suggestion}</p>
          </div>
          <div
            className="beta-actions-row pt-1 border-t border-[var(--portal-line)]"
            data-tour="acoes-detalhe"
          >
            <button
              type="button"
              className="portal-btn portal-btn-primary portal-btn-sm"
              disabled
            >
              Mover para CRM
            </button>
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              disabled
            >
              Agendar sessão
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   2. CRM
   ========================================================================== */
type CrmCard = {
  id: string;
  initials: string;
  name: string;
  origin: string;
  mode: string;
  next: string;
  stage: number;
  urgent: boolean;
};

const INITIAL_CRM: CrmCard[] = [
  { id: "1", initials: "MC", name: "Mariana Costa", origin: "Site", mode: "Online · Noite", next: "Responder hoje", stage: 0, urgent: true },
  { id: "2", initials: "LF", name: "Lucas Ferreira", origin: "Blog SEO", mode: "Presencial · Casal", next: "Enviar valores", stage: 0, urgent: false },
  { id: "3", initials: "RM", name: "Rafael Mendes", origin: "WhatsApp", mode: "Online · Manhã", next: "Follow-up amanhã 10h", stage: 1, urgent: true },
  { id: "4", initials: "BL", name: "Beatriz Lima", origin: "Instagram", mode: "Online · Flexível", next: "Escolhendo horário", stage: 1, urgent: false },
  { id: "5", initials: "CD", name: "Camila Duarte", origin: "Indicação", mode: "Presencial · Sala 01", next: "Qui, 14:00 · Confirmada", stage: 2, urgent: false },
  { id: "6", initials: "GS", name: "Gabriel Souza", origin: "Site", mode: "Online", next: "Sex, 16:00 · Lembrete ativo", stage: 2, urgent: false },
  { id: "7", initials: "AP", name: "Ana Paula Rocha", origin: "Site", mode: "Online · Semanal", next: "Pacote mensal ativo", stage: 3, urgent: false },
  { id: "8", initials: "JP", name: "João Pedro Alves", origin: "Indicação", mode: "Presencial · Semanal", next: "Sessão #14 na terça", stage: 3, urgent: false },
];

const CRM_STAGES = [
  "Novo contato",
  "Em conversa",
  "1ª sessão agendada",
  "Em acompanhamento",
];

function CrmInteractive() {
  const [cards, setCards] = useState<CrmCard[]>(INITIAL_CRM);

  function advanceCard(id: string) {
    setCards((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, stage: (c.stage + 1) % CRM_STAGES.length } : c,
      ),
    );
  }

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Funil de acompanhamento clínico</h3>
          <p className="beta-mock-sub">
            Experimente clicar em “Avançar etapa” em qualquer cartão para simular a jornada do paciente
          </p>
        </div>
        <div className="beta-actions-row" data-tour="acoes">
          <button
            type="button"
            className="portal-btn portal-btn-ghost portal-btn-sm"
            onClick={() => setCards(INITIAL_CRM)}
          >
            <IconRefresh size={14} />
            <span>Resetar funil</span>
          </button>
          <button
            type="button"
            className="portal-btn portal-btn-primary portal-btn-sm"
            disabled
          >
            <IconPlus size={14} />
            <span>Nova oportunidade</span>
          </button>
        </div>
      </div>

      <div className="beta-kpis" data-tour="kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Em andamento no funil</span>
          <strong>{cards.length}</strong>
          <span className="beta-kpi-delta">Atualizado conforme você move</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Conversão p/ 1ª sessão</span>
          <strong>42%</strong>
          <span className="beta-kpi-delta beta-delta-ok">+6% vs mês anterior</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Tempo médio até agendar</span>
          <strong>2,4 dias</strong>
          <span className="beta-kpi-delta">Canal Site converte mais rápido</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Em acompanhamento</span>
          <strong>{cards.filter((c) => c.stage === 3).length}</strong>
          <span className="beta-kpi-delta beta-delta-ok">Pacientes ativos</span>
        </div>
      </div>

      <div className="beta-kanban" data-tour="funil">
        {CRM_STAGES.map((stageName, stageIdx) => {
          const stageCards = cards.filter((c) => c.stage === stageIdx);
          return (
            <div key={stageName} className="beta-kanban-col">
              <div className="beta-kanban-head">
                <strong>{stageName}</strong>
                <span className="beta-count-pill">{stageCards.length}</span>
              </div>
              <div className="beta-kanban-cards">
                {stageCards.map((card) => (
                  <div
                    key={card.id}
                    className="beta-kanban-card"
                    data-tour={card.id === cards[0]?.id ? "cartao" : undefined}
                  >
                    <div className="beta-person">
                      <span className="beta-avatar">{card.initials}</span>
                      <div className="min-w-0">
                        <strong className="block truncate">{card.name}</strong>
                        <span className="beta-subline">{card.mode}</span>
                      </div>
                    </div>
                    <div className="beta-card-meta">
                      <span className="beta-pill">{card.origin}</span>
                      <span
                        className={`beta-subline ${
                          card.urgent ? "beta-text-warn" : ""
                        }`}
                      >
                        {card.next}
                      </span>
                    </div>
                    <button
                      type="button"
                      className="beta-mini-action"
                      data-tour={card.id === cards[0]?.id ? "avancar" : undefined}
                      onClick={() => advanceCard(card.id)}
                    >
                      {stageIdx < 3 ? "Avançar etapa →" : "Voltar ao início ↺"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   3. AGENDAMENTO
   ========================================================================== */
const SCHEDULE_DAYS = [
  {
    day: "Seg 30",
    slots: [
      { id: "s1", time: "09:00", name: "Ana Paula Rocha", mode: "Online", status: "ok", label: "Confirmada" },
      { id: "s2", time: "11:00", name: "Horário livre", mode: "Online", status: "free", label: "Disponível" },
      { id: "s3", time: "15:00", name: "Fernanda Teles", mode: "Presencial", status: "ok", label: "Confirmada" },
    ],
  },
  {
    day: "Ter 01",
    slots: [
      { id: "s4", time: "10:00", name: "João Pedro Alves", mode: "Presencial", status: "ok", label: "Confirmada" },
      { id: "s5", time: "14:00", name: "Carla Nogueira", mode: "Online", status: "info", label: "Lembrete 24h" },
      { id: "s6", time: "18:00", name: "Horário livre", mode: "Online", status: "free", label: "Disponível" },
    ],
  },
  {
    day: "Qua 02",
    slots: [
      { id: "s7", time: "09:00", name: "Pedro Henrique", mode: "Online", status: "ok", label: "Confirmada" },
      { id: "s8", time: "16:00", name: "Juliana Prado", mode: "Presencial", status: "warn", label: "Aguardando" },
    ],
  },
  {
    day: "Qui 03",
    slots: [
      { id: "s9", time: "14:00", name: "Camila Duarte (1ª)", mode: "Presencial", status: "ok", label: "Confirmada" },
      { id: "s10", time: "19:00", name: "Mariana Costa", mode: "Online", status: "warn", label: "Pré-agendada" },
    ],
  },
  {
    day: "Sex 04",
    slots: [
      { id: "s11", time: "10:00", name: "Ricardo Silva", mode: "Online", status: "ok", label: "Confirmada" },
      { id: "s12", time: "16:00", name: "Gabriel Souza (1ª)", mode: "Online", status: "info", label: "Lembrete ativo" },
    ],
  },
];

function AgendamentoInteractive() {
  const [modeFilter, setModeFilter] = useState<"Todos" | "Online" | "Presencial">("Todos");

  const firstWaitingId = SCHEDULE_DAYS.flatMap((d) => d.slots)
    .filter((s) => modeFilter === "Todos" || s.mode === modeFilter)
    .find((s) => s.status === "warn")?.id;

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Agenda da semana · 30 Nov – 04 Dez</h3>
          <p className="beta-mock-sub">
            Grade configurável por modalidade com confirmações automáticas
          </p>
        </div>
        <div className="beta-actions-row">
          <div className="beta-pills" data-tour="modalidade">
            {(["Todos", "Online", "Presencial"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setModeFilter(m)}
                className={`beta-pill beta-pill-btn ${
                  modeFilter === m ? "beta-pill-active" : ""
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="portal-btn portal-btn-primary portal-btn-sm"
            data-tour="novo-agendamento"
            disabled
          >
            <IconCalendar size={14} />
            <span>Novo agendamento</span>
          </button>
        </div>
      </div>

      <div className="beta-kpis" data-tour="kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Sessões na semana</span>
          <strong>22</strong>
          <span className="beta-kpi-delta">14 online · 8 presenciais</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Taxa de confirmação</span>
          <strong>91%</strong>
          <span className="beta-kpi-delta beta-delta-ok">Via lembrete 24h</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Horários livres</span>
          <strong>5</strong>
          <span className="beta-kpi-delta">Disponíveis no link público</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Faltas no mês</span>
          <strong>1</strong>
          <span className="beta-kpi-delta beta-delta-ok">-65% com lembrete prévio</span>
        </div>
      </div>

      <div className="beta-week-grid" data-tour="semana">
        {SCHEDULE_DAYS.map((col) => {
          const slots = col.slots.filter(
            (s) => modeFilter === "Todos" || s.mode === modeFilter,
          );
          return (
            <div key={col.day} className="beta-week-col">
              <div className="beta-week-head">
                <span>{col.day}</span>
                <span className="beta-count-pill">{slots.length}</span>
              </div>
              <div className="beta-week-slots">
                {slots.map((slot) => (
                  <div
                    key={slot.id}
                    className={`beta-slot beta-slot-${slot.status}`}
                  >
                    <div className="beta-slot-top">
                      <strong className="tabular-nums">{slot.time}</strong>
                      <span
                        className={`beta-status beta-status-${
                          slot.status === "free" ? "muted" : slot.status
                        }`}
                        data-tour={
                          slot.id === firstWaitingId ? "status-sessao" : undefined
                        }
                      >
                        {slot.label}
                      </span>
                    </div>
                    <div className="beta-slot-name">{slot.name}</div>
                    <div className="beta-subline">{slot.mode} · 50 min</div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ==========================================================================
   4. WHATSAPP
   ========================================================================== */
const WA_FLOWS = [
  {
    id: "welcome",
    name: "Boas-vindas para novos interessados",
    trigger: "Quando chega contato pelo site ou fora do horário",
    sent: "34 envios no mês",
    rate: "88% responderam",
    contact: "Mariana Costa · Novo contato",
    messages: [
      { dir: "out", text: "Olá, Mariana! Recebi seu contato pelo site da Dra. Helena Nogueira. Como posso ajudar?", time: "19:42 · Automático" },
      { dir: "in", text: "Oi! Quero saber horários disponíveis para terapia online à noite.", time: "19:45" },
      { dir: "out", text: "Temos horários às terças e quintas às 19h. Posso reservar uma primeira conversa?", time: "19:45 · Automático" },
    ],
  },
  {
    id: "reminder24",
    name: "Confirmação 24h antes da sessão",
    trigger: "Disparado automaticamente 1 dia antes às 09h",
    sent: "76 envios no mês",
    rate: "92% confirmaram",
    contact: "Camila Duarte · Lembrete 24h",
    messages: [
      { dir: "out", text: "Olá, Camila! Passando para lembrar da sua sessão com a Dra. Helena amanhã (quinta-feira) às 14:00, na modalidade presencial. Você confirma sua presença?", time: "09:00 · Automático" },
      { dir: "in", text: "Oi! Confirmado sim, estarei aí às 14h. Obrigada pelo lembrete!", time: "09:14" },
      { dir: "out", text: "Perfeito, presença confirmada na agenda. Até amanhã!", time: "09:14 · Automático" },
    ],
  },
  {
    id: "link2h",
    name: "Link da sala online (2h antes)",
    trigger: "Apenas para sessões na modalidade Online",
    sent: "49 envios no mês",
    rate: "100% entregues",
    contact: "Ana Paula Rocha · Sessão Online",
    messages: [
      { dir: "out", text: "Olá, Ana Paula! Sua sessão online começa em 2 horas (às 09:00). Segue o link seguro da sala: meet.mindcare.com.br/sala-helena", time: "07:00 · Automático" },
      { dir: "in", text: "Recebido, obrigada! Até já.", time: "07:12" },
    ],
  },
  {
    id: "followup",
    name: "Reengajamento gentil (sem resposta em 48h)",
    trigger: "Interessados sem retorno após envio de horários",
    sent: "11 envios no mês",
    rate: "36% retomaram",
    contact: "Beatriz Lima · Follow-up 48h",
    messages: [
      { dir: "out", text: "Oi, Beatriz! Passando só para saber se conseguiu ver os horários que enviei. Se preferir outro período, me avise por aqui.", time: "11:00 · Automático" },
      { dir: "in", text: "Oi! Desculpa a correria, quero fechar quarta às 19h sim!", time: "12:20" },
    ],
  },
];

function WhatsappInteractive() {
  const [activeMap, setActiveMap] = useState<Record<string, boolean>>({
    welcome: true,
    reminder24: true,
    link2h: true,
    followup: false,
  });
  const [selectedFlowId, setSelectedFlowId] = useState("reminder24");

  const selectedFlow =
    WA_FLOWS.find((f) => f.id === selectedFlowId) ?? WA_FLOWS[0]!;

  function toggleFlow(id: string) {
    setActiveMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Automação de WhatsApp Business</h3>
          <p className="beta-mock-sub">
            Clique em um fluxo para visualizar a jornada de conversa ou alterne o status demonstrativo
          </p>
        </div>
        <div className="beta-actions-row">
          <span className="beta-status beta-status-ok" data-tour="api">
            <IconCheck size={12} />
            <span>API Oficial (simulação)</span>
          </span>
          <button
            type="button"
            className="portal-btn portal-btn-primary portal-btn-sm"
            disabled
          >
            <IconPlus size={14} />
            <span>Novo fluxo</span>
          </button>
        </div>
      </div>

      <div className="beta-kpis" data-tour="kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Disparos no mês</span>
          <strong>170</strong>
          <span className="beta-kpi-delta">99,4% entregues</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Confirmações automáticas</span>
          <strong>70</strong>
          <span className="beta-kpi-delta beta-delta-ok">Sem você digitar nada</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Opt-in registrado</span>
          <strong>100%</strong>
          <span className="beta-kpi-delta">Conformidade LGPD</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Fluxos ativos</span>
          <strong>
            {Object.values(activeMap).filter(Boolean).length} de {WA_FLOWS.length}
          </strong>
          <span className="beta-kpi-delta">Templates aprovados</span>
        </div>
      </div>

      <div className="beta-split">
        <div className="beta-cards-list" data-tour="fluxos">
          {WA_FLOWS.map((flow) => {
            const isOn = Boolean(activeMap[flow.id]);
            return (
              <div
                key={flow.id}
                onClick={() => setSelectedFlowId(flow.id)}
                className={`beta-list-item beta-list-clickable ${
                  selectedFlow.id === flow.id ? "beta-row-selected" : ""
                }`}
              >
                <button
                  type="button"
                  className="beta-flow-select min-w-0 flex-1"
                  aria-pressed={selectedFlow.id === flow.id}
                  onClick={() => setSelectedFlowId(flow.id)}
                >
                  <span className="beta-inline-head">
                    <strong>{flow.name}</strong>
                    <span
                      className={`beta-status ${
                        isOn ? "beta-status-ok" : "beta-status-muted"
                      }`}
                    >
                      {isOn ? "Ativo" : "Pausado"}
                    </span>
                  </span>
                  <span className="beta-mock-sub mt-0.5 block">{flow.trigger}</span>
                  <span className="beta-inline-meta">
                    <span>{flow.sent}</span>
                    <span>·</span>
                    <span>{flow.rate}</span>
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Alternar ${flow.name}`}
                  aria-pressed={isOn}
                  data-tour={flow.id === WA_FLOWS[0]!.id ? "alternar" : undefined}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFlow(flow.id);
                  }}
                  className={`beta-toggle ${isOn ? "beta-toggle-on" : ""}`}
                />
              </div>
            );
          })}
        </div>

        <aside className="beta-chat-preview" data-tour="conversa">
          <div className="beta-chat-head">
            <span className="inline-grid h-9 w-9 place-items-center rounded-full bg-white/15">
              <IconMessageCircle size={18} />
            </span>
            <div>
              <strong>WhatsApp Business</strong>
              <span className="beta-subline">{selectedFlow.contact}</span>
            </div>
          </div>
          <div className="beta-chat-body">
            {selectedFlow.messages.map((m, idx) => (
              <div
                key={idx}
                className={`beta-bubble ${
                  m.dir === "out" ? "beta-bubble-out" : "beta-bubble-in"
                }`}
              >
                {m.text}
                <span className="beta-bubble-time">
                  {m.time} {m.dir === "out" ? "✓✓" : ""}
                </span>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   5. FINANCEIRO
   ========================================================================== */
const FIN_ENTRIES = [
  { patient: "Ana Paula Rocha", desc: "Pacote mensal (4 sessões)", due: "05/11", method: "Pix", amount: "R$ 880,00", status: "Pago", tone: "ok" },
  { patient: "João Pedro Alves", desc: "Pacote mensal (4 sessões)", due: "10/11", method: "Pix", amount: "R$ 880,00", status: "Pago", tone: "ok" },
  { patient: "Camila Duarte", desc: "Sessão avulsa (1ª consulta)", due: "19/11", method: "Cartão", amount: "R$ 240,00", status: "Previsto", tone: "info" },
  { patient: "Juliana Prado", desc: "Sessão individual", due: "12/11", method: "Pix", amount: "R$ 220,00", status: "Em aberto", tone: "warn" },
  { patient: "Ricardo Silva", desc: "Pacote mensal (4 sessões)", due: "15/11", method: "Pix", amount: "R$ 880,00", status: "Pago", tone: "ok" },
];

function FinanceiroInteractive() {
  const [filter, setFilter] = useState("Todos");
  const months = [
    { label: "Jun", value: 72, amount: "R$ 6,8k" },
    { label: "Jul", value: 78, amount: "R$ 7,4k" },
    { label: "Ago", value: 84, amount: "R$ 7,9k" },
    { label: "Set", value: 81, amount: "R$ 7,6k" },
    { label: "Out", value: 92, amount: "R$ 8,7k" },
    { label: "Nov", value: 96, amount: "R$ 9,2k" },
  ];

  const rows = FIN_ENTRIES.filter((e) => filter === "Todos" || e.status === filter);

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Painel financeiro · Novembro 2026</h3>
          <p className="beta-mock-sub">
            Lançamentos vinculados às sessões, pacotes mensais e preparo para recibos
          </p>
        </div>
        <div className="beta-actions-row">
          <div className="beta-pills" data-tour="filtros">
            {["Todos", "Pago", "Previsto", "Em aberto"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`beta-pill beta-pill-btn ${
                  filter === st ? "beta-pill-active" : ""
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="portal-btn portal-btn-ghost portal-btn-sm"
            data-tour="exportar"
            disabled
          >
            Preparar recibos
          </button>
        </div>
      </div>

      <div className="beta-kpis" data-tour="kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Previsto no mês</span>
          <strong>R$ 9.240</strong>
          <span className="beta-kpi-delta">42 sessões agendadas</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Recebido</span>
          <strong>R$ 7.480</strong>
          <span className="beta-kpi-delta beta-delta-ok">81% do previsto</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Em aberto</span>
          <strong>R$ 1.760</strong>
          <span className="beta-kpi-delta beta-delta-warn">3 cobranças pendentes</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Ticket médio / sessão</span>
          <strong>R$ 220</strong>
          <span className="beta-kpi-delta">Pacotes: 68% da receita</span>
        </div>
      </div>

      <div className="beta-chart-card" data-tour="grafico">
        <div className="beta-inline-head">
          <div className="flex items-center gap-2">
            <IconTrendingUp size={16} className="text-[var(--mod-accent)]" />
            <strong>Evolução de receita (últimos 6 meses)</strong>
          </div>
          <span className="beta-status beta-status-ok">+35% no semestre (ilustrativo)</span>
        </div>
        <div className="beta-bars">
          {months.map((m) => (
            <div key={m.label} className="beta-bar-col">
              <span className="beta-bar-val">{m.amount}</span>
              <div className="beta-bar-track">
                <div className="beta-bar-fill" style={{ height: `${m.value}%` }} />
              </div>
              <span className="beta-bar-label">{m.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="beta-fiscal-grid" data-tour="fiscal">
        <div className="beta-list-item">
          <div className="min-w-0 flex-1">
            <div className="beta-inline-head">
              <strong>Recibos para o Receita Saúde</strong>
              <span className="beta-status beta-status-warn">2 pendentes</span>
            </div>
            <p className="beta-mock-sub mt-0.5">
              Novembro: 14 de 16 recibos prontos, com CPF, valor e data de cada
              sessão organizados para lançar.
            </p>
          </div>
        </div>
        <div className="beta-list-item">
          <div className="min-w-0 flex-1">
            <div className="beta-inline-head">
              <strong>Notas fiscais (NFS-e)</strong>
              <span className="beta-status beta-status-muted">Para quem é PJ</span>
            </div>
            <p className="beta-mock-sub mt-0.5">
              Emissão pela prefeitura do seu município, a partir das sessões
              pagas, por meio de um emissor parceiro.
            </p>
          </div>
        </div>
      </div>

      <div className="beta-mock-table" data-tour="lancamentos">
        <div className="beta-mock-row beta-mock-row-head">
          <span>Paciente</span>
          <span>Referência</span>
          <span>Vencimento</span>
          <span>Valor</span>
          <span>Status</span>
        </div>
        {rows.map((e) => (
          <div key={`${e.patient}-${e.due}`} className="beta-mock-row">
            <strong>{e.patient}</strong>
            <div>
              <span>{e.desc}</span>
              <span className="beta-subline">{e.method}</span>
            </div>
            <span className="beta-subline tabular-nums">{e.due}</span>
            <strong className="tabular-nums">{e.amount}</strong>
            <span className={`beta-status beta-status-${e.tone}`}>{e.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ==========================================================================
   6. CLÍNICAS
   ========================================================================== */
function ClinicasInteractive() {
  const [tab, setTab] = useState<"equipe" | "salas">("equipe");

  const team = [
    { initials: "HN", name: "Dra. Helena Nogueira", role: "Psicóloga · Responsável Técnica", crp: "CRP 06/142890", room: "Sala 01 e Online", sessions: "22 sessões/sem", split: "Titular" },
    { initials: "TA", name: "Dr. Thiago Alencar", role: "Psicólogo Clínico · TCC", crp: "CRP 06/168412", room: "Sala 02 e Online", sessions: "18 sessões/sem", split: "Repasse 70%" },
    { initials: "LR", name: "Dra. Larissa Ribeiro", role: "Psicóloga Infantil e Adolescente", crp: "CRP 06/175009", room: "Sala 03 (Lúdica)", sessions: "15 sessões/sem", split: "Repasse 70%" },
    { initials: "AM", name: "Amanda Martins", role: "Recepção e Coordenação", crp: "Sem acesso a prontuário", room: "Agenda e Contatos", sessions: "Operação diária", split: "Equipe" },
  ];

  const rooms = [
    { name: "Sala 01 · Adultos", occupancy: 85, label: "85%", status: "Em atendimento (Dra. Helena)", tone: "ok" },
    { name: "Sala 02 · Casal e Adultos", occupancy: 76, label: "76%", status: "Livre até 14:00 (Dr. Thiago)", tone: "info" },
    { name: "Sala 03 · Espaço Lúdico", occupancy: 72, label: "72%", status: "Reservada 15:00 (Dra. Larissa)", tone: "warn" },
    { name: "Salas Online (Telepsicologia)", occupancy: 100, label: "Ilimitada", status: "3 sessões ativas hoje", tone: "ok" },
  ];

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Clínica MindCare Jardins</h3>
          <p className="beta-mock-sub">
            Organização multi-profissional, permissões por papel e ocupação de salas
          </p>
        </div>
        <div className="beta-actions-row">
          <div className="beta-pills" data-tour="abas">
            <button
              type="button"
              onClick={() => setTab("equipe")}
              className={`beta-pill beta-pill-btn ${
                tab === "equipe" ? "beta-pill-active" : ""
              }`}
            >
              Corpo clínico (4)
            </button>
            <button
              type="button"
              onClick={() => setTab("salas")}
              className={`beta-pill beta-pill-btn ${
                tab === "salas" ? "beta-pill-active" : ""
              }`}
            >
              Salas e ocupação (4)
            </button>
          </div>
          <button
            type="button"
            className="portal-btn portal-btn-primary portal-btn-sm"
            data-tour="adicionar"
            disabled
          >
            <IconPlus size={14} />
            <span>Adicionar profissional</span>
          </button>
        </div>
      </div>

      <div className="beta-kpis" data-tour="kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Corpo clínico</span>
          <strong>3</strong>
          <span className="beta-kpi-delta">+ 1 coordenação ativa</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Ocupação média</span>
          <strong>78%</strong>
          <span className="beta-kpi-delta beta-delta-ok">Pico: Terça e Quinta</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Sessões no mês</span>
          <strong>214</strong>
          <span className="beta-kpi-delta">Consolidado da unidade</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Repasses previstos</span>
          <strong>R$ 14,8k</strong>
          <span className="beta-kpi-delta">Fechamento dia 05</span>
        </div>
      </div>

      {tab === "equipe" ? (
        <div className="beta-cards-list" data-tour="lista">
          {team.map((m) => (
            <div key={m.name} className="beta-list-item">
              <div className="beta-person">
                <span className="beta-avatar">{m.initials}</span>
                <div>
                  <strong>{m.name}</strong>
                  <span className="beta-subline">
                    {m.role} · {m.crp}
                  </span>
                </div>
              </div>
              <div className="beta-inline-meta">
                <span className="beta-pill">{m.room}</span>
                <span className="beta-subline">{m.sessions}</span>
                <span className="beta-status beta-status-info">{m.split}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="beta-cards-list" data-tour="lista">
          {rooms.map((r) => (
            <div key={r.name} className="beta-list-item">
              <div className="min-w-[200px] flex-1 grid gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <strong>{r.name}</strong>
                  <span className={`beta-status beta-status-${r.tone}`}>
                    Ocupação {r.label}
                  </span>
                </div>
                <span className="beta-subline">{r.status}</span>
                <div className="mc-progress-track">
                  <div
                    className="mc-progress-fill"
                    style={{
                      width: `${r.occupancy}%`,
                      background: "var(--mod-accent)",
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   7. PRONTUÁRIO
   ========================================================================== */
const RECORDS = [
  {
    id: "ap",
    initials: "AP",
    name: "Ana Paula Rocha",
    since: "Ago/2026",
    frequency: "Semanal · Online · 14 sessões",
    notes: [
      {
        date: "18 Nov 2026 · Sessão #14",
        mode: "Online · 50 min",
        theme: "Manejo de sobrecarga no trabalho e estabelecimento de limites",
        summary:
          "Paciente relatou melhora na qualidade do sono após aplicar rotina de desconexão noturna. Trabalhamos reestruturação de pensamentos ligados à culpa ao recusar demandas fora do expediente.",
        next: "Manter diário breve de gatilhos e revisar acordos na próxima sessão.",
        signed: "Assinado por Dra. Helena Nogueira · CRP 06/142890",
      },
      {
        date: "11 Nov 2026 · Sessão #13",
        mode: "Online · 50 min",
        theme: "Identificação de sinais físicos de ansiedade",
        summary:
          "Mapeamento de situações de maior tensão durante reuniões semanais. Introduzida técnica de respiração diafragmática e registro de pensamentos automáticos.",
        next: "Testar pausa de 5 minutos antes das reuniões de segunda-feira.",
        signed: "Assinado por Dra. Helena Nogueira · CRP 06/142890",
      },
    ],
  },
  {
    id: "jp",
    initials: "JP",
    name: "João Pedro Alves",
    since: "Set/2026",
    frequency: "Semanal · Presencial · 9 sessões",
    notes: [
      {
        date: "17 Nov 2026 · Sessão #9",
        mode: "Presencial · 50 min",
        theme: "Comunicação assertiva no ambiente familiar",
        summary:
          "Paciente trouxe relato positivo de conversa recente com familiares. Exploramos estratégias para manter clareza emocional em situações de conflito.",
        next: "Registrar percepções ao longo da semana para revisão na próxima terça.",
        signed: "Assinado por Dra. Helena Nogueira · CRP 06/142890",
      },
    ],
  },
];

function ProntuarioInteractive() {
  const [recordId, setRecordId] = useState("ap");
  const current = RECORDS.find((r) => r.id === recordId) ?? RECORDS[0]!;

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="beta-mock-title">
              Prontuário clínico · {current.name}
            </h3>
            <span className="beta-status beta-status-info" data-tour="sigilo">
              <IconLock size={12} />
              <span>Sigilo CFP / LGPD</span>
            </span>
          </div>
          <p className="beta-mock-sub">
            Acesso restrito exclusivamente à profissional responsável pelo acompanhamento
          </p>
        </div>
        <div className="beta-actions-row">
          <div className="beta-pills" data-tour="pacientes">
            {RECORDS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRecordId(r.id)}
                className={`beta-pill beta-pill-btn ${
                  r.id === current.id ? "beta-pill-active" : ""
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="portal-btn portal-btn-primary portal-btn-sm"
            data-tour="nova-evolucao"
            disabled
          >
            <IconPlus size={14} />
            <span>Nova evolução</span>
          </button>
        </div>
      </div>

      <div className="beta-split">
        <div className="beta-timeline" data-tour="evolucoes">
          {current.notes.map((n) => (
            <article key={n.date} className="beta-note-card">
              <div className="beta-inline-head">
                <strong>{n.date}</strong>
                <span className="beta-pill">{n.mode}</span>
              </div>
              <div className="beta-note-theme">{n.theme}</div>
              <p className="beta-detail-text">{n.summary}</p>
              <div className="beta-note-next">
                <strong>Encaminhamento:</strong> {n.next}
              </div>
              <div className="beta-note-sign">{n.signed}</div>
            </article>
          ))}
        </div>

        <aside className="beta-detail-panel" data-tour="documentos">
          <div className="beta-detail-head">
            <span className="beta-avatar beta-avatar-lg">
              {current.initials}
            </span>
            <div>
              <strong>{current.name}</strong>
              <span className="beta-subline">
                Em acompanhamento desde {current.since}
              </span>
            </div>
          </div>
          <div className="beta-detail-block">
            <span className="beta-detail-label">Resumo do acompanhamento</span>
            <p className="beta-detail-text">{current.frequency}</p>
          </div>
          <div className="beta-detail-block">
            <span className="beta-detail-label">Documentos vinculados</span>
            <ul className="pres-list">
              <li>Contrato terapêutico assinado ({current.since})</li>
              <li>Termo de consentimento LGPD ({current.since})</li>
              <li>Anamnese inicial estruturada</li>
            </ul>
          </div>
          <div className="beta-detail-block">
            <span className="beta-detail-label">Trilha de auditoria</span>
            <p className="beta-subline">
              Último acesso: Dra. Helena Nogueira · Hoje, 10:02. Recepção e
              administradores não possuem permissão de leitura.
            </p>
          </div>
          <div className="beta-actions-row pt-1 border-t border-[var(--portal-line)]">
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm"
              disabled
            >
              Exportar resumo (PDF)
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   8. MEU DIA
   ========================================================================== */
const TODAY_SESSIONS = [
  { id: "t1", time: "08:00", name: "Ana Paula Rocha", mode: "Online", label: "Link enviado", tone: "ok" },
  { id: "t2", time: "10:00", name: "João Pedro Alves", mode: "Presencial", label: "Confirmada", tone: "ok" },
  { id: "t3", time: "14:00", name: "Camila Duarte (1ª sessão)", mode: "Presencial", label: "Confirmada", tone: "ok" },
  { id: "t4", time: "16:00", name: "Juliana Prado", mode: "Presencial", label: "Sem confirmação", tone: "warn" },
  { id: "t5", time: "18:00", name: "Ricardo Silva", mode: "Online", label: "Lembrete enviado", tone: "info" },
  { id: "t6", time: "19:00", name: "Mariana Costa", mode: "Online", label: "Pré-agendada", tone: "warn" },
];

const TODAY_TASKS = [
  { id: "k1", kind: "Contato", text: "Responder Mariana Costa", detail: "Escreveu pelo site ontem às 22h", action: "Responder" },
  { id: "k2", kind: "Confirmação", text: "Confirmar sessão de Juliana Prado", detail: "Hoje às 16h · lembrete sem resposta", action: "Ligar" },
  { id: "k3", kind: "Financeiro", text: "Lembrar Juliana do pagamento de 12/11", detail: "R$ 220 em aberto há 25 dias", action: "Enviar lembrete" },
  { id: "k4", kind: "Prontuário", text: "Registrar evolução de Ana Paula", detail: "Sessão de ontem ainda sem registro", action: "Registrar" },
  { id: "k5", kind: "Recibo", text: "Enviar recibo de novembro para João Pedro", detail: "Pedido pelo paciente", action: "Enviar" },
];

function MeuDiaInteractive() {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const doneCount = TODAY_TASKS.filter((t) => done[t.id]).length;

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Bom dia, Helena</h3>
          <p className="beta-mock-sub">
            Terça-feira, 8 de dezembro · o que precisa de você hoje
          </p>
        </div>
        <div className="beta-actions-row">
          <button
            type="button"
            className="portal-btn portal-btn-ghost portal-btn-sm"
            data-tour="abrir-agenda"
            disabled
          >
            <IconCalendar size={14} />
            <span>Abrir agenda da semana</span>
          </button>
        </div>
      </div>

      <div className="beta-kpis" data-tour="kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Sessões hoje</span>
          <strong>6</strong>
          <span className="beta-kpi-delta">3 online · 3 presenciais</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">A confirmar</span>
          <strong>2</strong>
          <span className="beta-kpi-delta beta-delta-warn">Juliana e Mariana</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Em aberto</span>
          <strong>R$ 440</strong>
          <span className="beta-kpi-delta">2 pagamentos atrasados</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Pendências</span>
          <strong>
            {TODAY_TASKS.length - doneCount} de {TODAY_TASKS.length}
          </strong>
          <span className="beta-kpi-delta beta-delta-ok">
            {doneCount > 0 ? `${doneCount} resolvidas hoje` : "Atualiza conforme você resolve"}
          </span>
        </div>
      </div>

      <div className="beta-split">
        <div className="beta-cards-list" data-tour="pendencias">
          <div className="beta-inline-head">
            <strong>Pendências do dia</strong>
            <span className="beta-count-pill">
              {doneCount}/{TODAY_TASKS.length}
            </span>
          </div>
          {TODAY_TASKS.map((task, idx) => {
            const isDone = Boolean(done[task.id]);
            return (
              <div
                key={task.id}
                className="beta-list-item beta-task"
                data-done={isDone ? "true" : "false"}
                data-tour={idx === 0 ? "tarefa" : undefined}
              >
                <button
                  type="button"
                  className="beta-task-check"
                  role="checkbox"
                  aria-checked={isDone}
                  aria-label={`Marcar como feito: ${task.text}`}
                  onClick={() =>
                    setDone((prev) => ({ ...prev, [task.id]: !prev[task.id] }))
                  }
                >
                  {isDone ? <IconCheck size={13} /> : null}
                </button>
                <div className="min-w-0 flex-1">
                  <span className="beta-detail-label">{task.kind}</span>
                  <strong className="beta-task-text">{task.text}</strong>
                  <span className="beta-subline">{task.detail}</span>
                </div>
                <button
                  type="button"
                  className="beta-mini-action"
                  disabled
                >
                  {task.action}
                </button>
              </div>
            );
          })}
        </div>

        <aside className="beta-detail-panel" data-tour="agenda-hoje">
          <span className="beta-detail-label">Sessões de hoje</span>
          <ol className="beta-day-list">
            {TODAY_SESSIONS.map((s) => (
              <li key={s.id} className="beta-day-item">
                <strong className="tabular-nums">{s.time}</strong>
                <div className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{s.name}</span>
                  <span className="beta-subline">{s.mode} · 50 min</span>
                </div>
                <span className={`beta-status beta-status-${s.tone}`}>
                  {s.label}
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}

/* ==========================================================================
   9. PORTAL DO PACIENTE
   ========================================================================== */
type PatientTab = "sessao" | "remarcar" | "recibos";

function PortalPacienteInteractive() {
  const [rules, setRules] = useState({
    remarcar: true,
    recibos: true,
    pix: true,
  });
  const [tab, setTab] = useState<PatientTab>("sessao");

  const tabs: Array<{ id: PatientTab; label: string; on: boolean }> = [
    { id: "sessao", label: "Sessão", on: true },
    { id: "remarcar", label: "Remarcar", on: rules.remarcar },
    { id: "recibos", label: "Recibos", on: rules.recibos },
  ];
  const visibleTabs = tabs.filter((t) => t.on);
  const activeTab = visibleTabs.some((t) => t.id === tab) ? tab : "sessao";

  const ruleList: Array<{ id: keyof typeof rules; label: string; detail: string }> = [
    { id: "remarcar", label: "Remarcar pelo portal", detail: "Até 24h antes, só em horários livres da sua agenda" },
    { id: "recibos", label: "Recibos disponíveis", detail: "O paciente baixa os recibos das sessões pagas" },
    { id: "pix", label: "Pagamento por Pix", detail: "Mostra a chave Pix e o valor da sessão" },
  ];

  return (
    <div className="beta-mock">
      <div className="beta-mock-toolbar">
        <div>
          <h3 className="beta-mock-title">Portal do paciente</h3>
          <p className="beta-mock-sub">
            Toque no celular para ver o que o paciente vê e ajuste ao lado o que
            ele pode fazer sozinho
          </p>
        </div>
        <span className="beta-pill" data-tour="link">
          <IconLock size={12} />
          <span>helenanogueira.psc.br/paciente</span>
        </span>
      </div>

      <div className="beta-kpis">
        <div className="beta-kpi">
          <span className="beta-mock-sub">Pacientes com acesso</span>
          <strong>31</strong>
          <span className="beta-kpi-delta">Entrada por código, sem senha</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Remarcações pelo portal</span>
          <strong>9</strong>
          <span className="beta-kpi-delta beta-delta-ok">Sem troca de mensagens</span>
        </div>
        <div className="beta-kpi">
          <span className="beta-mock-sub">Recibos baixados</span>
          <strong>24</strong>
          <span className="beta-kpi-delta">Neste mês</span>
        </div>
      </div>

      <div className="beta-portal-split">
        <div className="beta-phone" data-tour="celular">
          <div className="beta-phone-screen">
            <div className="beta-phone-brand">
              <span className="beta-avatar">HN</span>
              <div className="min-w-0">
                <strong className="block truncate">Dra. Helena Nogueira</strong>
                <span className="beta-subline">Psicologia clínica</span>
              </div>
            </div>
            <div
              className="beta-phone-tabs"
              role="tablist"
              aria-label="Abas do portal do paciente"
              data-tour="abas-paciente"
            >
              {visibleTabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.id}
                  data-active={activeTab === t.id ? "true" : "false"}
                  onClick={() => setTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="beta-phone-body" role="tabpanel">
              {activeTab === "sessao" ? (
                <>
                  <div className="beta-phone-card">
                    <span className="beta-detail-label">Próxima sessão</span>
                    <strong>Quinta, 10 de dezembro · 19:00</strong>
                    <span className="beta-subline">Online · 50 min</span>
                    <span className="beta-phone-btn">Entrar na sala</span>
                  </div>
                  {rules.pix ? (
                    <div className="beta-phone-card">
                      <span className="beta-detail-label">Pagamento</span>
                      <strong>Sessão de 10/12 · R$ 220,00</strong>
                      <span className="beta-subline">Pix: helena@consultorio.com</span>
                    </div>
                  ) : null}
                </>
              ) : null}
              {activeTab === "remarcar" ? (
                <div className="beta-phone-card">
                  <span className="beta-detail-label">Horários livres</span>
                  <div className="beta-pills">
                    <span className="beta-pill">Sex 11 · 10:00</span>
                    <span className="beta-pill">Sex 11 · 18:00</span>
                    <span className="beta-pill">Seg 14 · 19:00</span>
                  </div>
                  <span className="beta-subline">
                    Remarcação gratuita até 24h antes
                  </span>
                </div>
              ) : null}
              {activeTab === "recibos" ? (
                <div className="beta-phone-card">
                  <span className="beta-detail-label">Recibos</span>
                  {["Novembro 2026 · 4 sessões", "Outubro 2026 · 4 sessões", "Setembro 2026 · 5 sessões"].map((r) => (
                    <span key={r} className="beta-phone-row">
                      {r}
                      <span aria-hidden="true">↓</span>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <aside className="beta-detail-panel" data-tour="regras">
          <span className="beta-detail-label">O que o paciente pode fazer</span>
          {ruleList.map((r) => (
            <div key={r.id} className="beta-rule">
              <div className="min-w-0 flex-1">
                <strong className="block">{r.label}</strong>
                <span className="beta-subline">{r.detail}</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={rules[r.id]}
                aria-label={r.label}
                className={`beta-toggle ${rules[r.id] ? "beta-toggle-on" : ""}`}
                onClick={() =>
                  setRules((prev) => ({ ...prev, [r.id]: !prev[r.id] }))
                }
              />
            </div>
          ))}
          <p className="beta-subline pt-1 border-t border-[var(--portal-line)]">
            Conversas clínicas nunca passam pelo portal: ele cuida só da
            organização.
          </p>
        </aside>
      </div>
    </div>
  );
}
