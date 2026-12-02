export type BetaModuleSlug =
  | "contatos"
  | "crm"
  | "agendamento"
  | "whatsapp"
  | "financeiro"
  | "clinicas"
  | "prontuario";

export type DeliveredFeature = {
  id: string;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
};

export type BetaModule = {
  slug: BetaModuleSlug;
  title: string;
  shortLabel: string;
  badge: "BETA";
  phase: string;
  summary: string;
  highlights: string[];
};

export const DELIVERED_FEATURES: DeliveredFeature[] = [
  {
    id: "sites-multitenant",
    title: "Sites profissionais multi-tenant",
    category: "Presença digital",
    summary:
      "Cada psicólogo tem seu próprio site publicado em subdomínio ou domínio personalizado, com identidade e conteúdo independentes.",
    highlights: [
      "Arquitetura multi-tenant com isolamento por profissional",
      "Rascunho e publicação controlados sem derrubar o site no ar",
      "Pré-visualização antes de publicar alterações",
    ],
  },
  {
    id: "editor-modulos",
    title: "Editor visual de módulos",
    category: "Conteúdo",
    summary:
      "Edição guiada por seções (Hero, Sobre, Abordagem, Serviços, Especialidades, FAQ, Contato e mais), sem necessidade de código.",
    highlights: [
      "Upload e gestão de imagens integrados",
      "Validação automática de campos essenciais",
      "Reordenação e ativação de seções por site",
    ],
  },
  {
    id: "ia-documentos",
    title: "Criação e melhoria com IA (3 PDFs)",
    category: "Inteligência Artificial",
    summary:
      "Interpretação conjunta do Dossiê de Marca, Mapa de Identidade Profissional e Ficha do Paciente Ideal para gerar o site completo.",
    highlights: [
      "Revisão explícita antes de aplicar ao rascunho",
      "Ação 'Melhorar com IA' por módulo usando o conteúdo atual",
      "Proteção de dados factuais (CRP, registro e contato)",
    ],
  },
  {
    id: "seo-blog",
    title: "Blog e presença no Google",
    category: "Aquisição orgânica",
    summary:
      "Publicação de artigos e controle de como cada página aparece nas buscas, para fortalecer autoridade e ser encontrado por mais pacientes.",
    highlights: [
      "Título, descrição e imagem de compartilhamento por site",
      "Gestão de posts com rascunho e publicação",
      "Estrutura otimizada para indexação",
    ],
  },
  {
    id: "dominios",
    title: "Domínios personalizados",
    category: "Infraestrutura",
    summary:
      "Conexão de domínios próprios com verificação de DNS e roteamento automático para o site do profissional.",
    highlights: [
      "Vínculo direto por site no painel administrativo",
      "Status de verificação visível",
      "Suporte a subdomínio padrão da plataforma",
    ],
  },
  {
    id: "paineis-acesso",
    title: "Painel Admin e Portal do Profissional",
    category: "Operação",
    summary:
      "Dois ambientes integrados: equipe MindCare gerencia a operação e o próprio profissional edita perfil, site e blog.",
    highlights: [
      "Controle de acesso por papel (admin e profissional)",
      "Gestão de equipe e cadastro de profissionais",
      "Navegação fluida com estados de carregamento",
    ],
  },
];

export const BETA_MODULES: BetaModule[] = [
  {
    slug: "contatos",
    title: "Gestão de contatos e interessados",
    shortLabel: "Contatos",
    badge: "BETA",
    phase: "Fase 2",
    summary:
      "Base centralizada de pessoas que chegam pelo site, WhatsApp ou indicação, com histórico de origem e consentimento.",
    highlights: [
      "Captura automática de interessados vindos do site",
      "Origem do contato, tags e observações iniciais",
      "Registro de consentimento para comunicação (LGPD)",
    ],
  },
  {
    slug: "crm",
    title: "CRM para profissionais",
    shortLabel: "CRM",
    badge: "BETA",
    phase: "Fase 2",
    summary:
      "Funil visual para acompanhar cada interessado desde o primeiro contato até o início do acompanhamento clínico.",
    highlights: [
      "Etapas claras: Novo contato, Em conversa, Agendou, Em atendimento",
      "Lembretes de retorno para não perder oportunidades",
      "Visão simples de conversão por canal de entrada",
    ],
  },
  {
    slug: "agendamento",
    title: "Agendamento e lembretes",
    shortLabel: "Agendamento",
    badge: "BETA",
    phase: "Fase 3",
    summary:
      "Agenda online configurável por modalidade (presencial e online) com confirmação e lembretes automáticos.",
    highlights: [
      "Grade de horários disponíveis por dia e modalidade",
      "Confirmação de sessão e redução de faltas",
      "Reagendamento assistido com histórico",
    ],
  },
  {
    slug: "whatsapp",
    title: "Automação de WhatsApp",
    shortLabel: "WhatsApp",
    badge: "BETA",
    phase: "Fase 3",
    summary:
      "Mensagens automatizadas de boas-vindas, confirmação de consulta e lembretes antes da sessão via API oficial.",
    highlights: [
      "Respostas iniciais para novos contatos fora do horário",
      "Disparo automático de lembretes 24h e 2h antes da sessão",
      "Modelos aprovados com respeito ao opt-in do paciente",
    ],
  },
  {
    slug: "financeiro",
    title: "Gestão financeira",
    shortLabel: "Financeiro",
    badge: "BETA",
    phase: "Fase 4",
    summary:
      "Controle de sessões realizadas, recebimentos, pacotes mensais, inadimplência e organização para recibos.",
    highlights: [
      "Lançamentos vinculados às sessões da agenda",
      "Visão mensal de previsto, recebido e em aberto",
      "Organização de dados para emissão de recibos",
    ],
  },
  {
    slug: "clinicas",
    title: "Gestão de consultórios e clínicas",
    shortLabel: "Clínicas",
    badge: "BETA",
    phase: "Fase 5",
    summary:
      "Estrutura multi-profissional para clínicas: vários psicólogos, salas físicas, permissões de recepção e repasses.",
    highlights: [
      "Múltiplos profissionais sob a mesma organização",
      "Alocação de salas e agendas compartilhadas",
      "Papéis dedicados para gestão, recepção e corpo clínico",
    ],
  },
  {
    slug: "prontuario",
    title: "Prontuário eletrônico",
    shortLabel: "Prontuário",
    badge: "BETA",
    phase: "Fase 6",
    summary:
      "Registro clínico estruturado com foco em sigilo, conformidade com normas do CFP e segurança reforçada para dados sensíveis.",
    highlights: [
      "Evoluções por sessão com acesso restrito ao profissional",
      "Trilha de auditoria e guarda segura de documentos",
      "Arquitetura preparada para LGPD (dados sensíveis de saúde)",
    ],
  },
];

export function getBetaModuleBySlug(slug: string): BetaModule | undefined {
  return BETA_MODULES.find((item) => item.slug === slug);
}
