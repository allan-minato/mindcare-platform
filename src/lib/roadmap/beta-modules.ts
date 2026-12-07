export type BetaModuleSlug =
  | "meu-dia"
  | "agendamento"
  | "whatsapp"
  | "contatos"
  | "crm"
  | "portal-paciente"
  | "financeiro"
  | "prontuario"
  | "clinicas";

/** Grupos da Central BETA, na ordem da rotina do profissional. */
export type BetaModuleGroup = "dia-a-dia" | "pacientes" | "gestao" | "futuro";

export const BETA_GROUPS: Array<{
  id: BetaModuleGroup;
  title: string;
  lead: string;
}> = [
  {
    id: "dia-a-dia",
    title: "Seu dia a dia",
    lead: "O que precisa de você hoje, a agenda da semana e os lembretes que saem sozinhos.",
  },
  {
    id: "pacientes",
    title: "Pacientes, do primeiro contato em diante",
    lead: "Quem chega pelo site é acompanhado até a primeira sessão e continua com você depois.",
  },
  {
    id: "gestao",
    title: "Dinheiro e registros",
    lead: "Recebimentos, recibos, notas e prontuário organizados sem planilha.",
  },
  {
    id: "futuro",
    title: "Próxima fase",
    lead: "Para quando o consultório crescer e tiver mais profissionais.",
  },
];

export type DeliveredFeature = {
  id: string;
  title: string;
  category: string;
  summary: string;
  highlights: string[];
};

export type BetaModule = {
  slug: BetaModuleSlug;
  group: BetaModuleGroup;
  title: string;
  shortLabel: string;
  badge: "BETA";
  /** Ordem interna de entrega. Não é mostrada ao cliente. */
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
    slug: "meu-dia",
    group: "dia-a-dia",
    title: "Meu dia",
    shortLabel: "Meu dia",
    badge: "BETA",
    phase: "Etapa 2",
    summary:
      "Ao abrir o MindCare você vê o que precisa de você hoje: sessões, quem não confirmou, pagamentos em aberto e retornos a dar.",
    highlights: [
      "Sessões do dia com status de confirmação",
      "Lista de pendências que se monta sozinha",
      "Atalhos para responder, confirmar e cobrar",
    ],
  },
  {
    slug: "agendamento",
    group: "dia-a-dia",
    title: "Agenda e lembretes",
    shortLabel: "Agenda",
    badge: "BETA",
    phase: "Etapa 2",
    summary:
      "Agenda online por modalidade (presencial e online), com link para o paciente marcar, confirmação e lembretes automáticos.",
    highlights: [
      "Grade de horários disponíveis por dia e modalidade",
      "Confirmação de sessão e redução de faltas",
      "Reagendamento assistido com histórico",
    ],
  },
  {
    slug: "whatsapp",
    group: "dia-a-dia",
    title: "Lembretes e conversas no WhatsApp",
    shortLabel: "WhatsApp",
    badge: "BETA",
    phase: "Etapa 2",
    summary:
      "Mensagens automáticas de boas-vindas, confirmação de sessão e link da sala online pela API oficial do WhatsApp.",
    highlights: [
      "Respostas iniciais para novos contatos fora do horário",
      "Lembretes automáticos 24h e 2h antes da sessão",
      "Modelos aprovados com respeito ao consentimento do paciente",
    ],
  },
  {
    slug: "contatos",
    group: "pacientes",
    title: "Pacientes e interessados",
    shortLabel: "Pacientes",
    badge: "BETA",
    phase: "Etapa 1",
    summary:
      "A ficha de cada pessoa, do primeiro contato pelo site, WhatsApp ou indicação até virar paciente, com origem e consentimento.",
    highlights: [
      "Quem escreve pelo site já entra na lista, sem digitar nada",
      "Origem, demanda, modalidade e observações iniciais",
      "Registro de consentimento para comunicação (LGPD)",
    ],
  },
  {
    slug: "crm",
    group: "pacientes",
    title: "Funil até a primeira sessão",
    shortLabel: "Funil",
    badge: "BETA",
    phase: "Etapa 1",
    summary:
      "Quadro visual para acompanhar cada interessado do primeiro contato até o início do acompanhamento.",
    highlights: [
      "Etapas claras: novo contato, em conversa, agendou, em atendimento",
      "Lembretes de retorno para ninguém ficar sem resposta",
      "Visão simples de quais canais trazem mais pacientes",
    ],
  },
  {
    slug: "portal-paciente",
    group: "pacientes",
    title: "Portal do paciente",
    shortLabel: "Portal do paciente",
    badge: "BETA",
    phase: "Etapa 3",
    summary:
      "Um espaço com a sua marca onde o paciente vê a próxima sessão, remarca dentro das suas regras e baixa recibos.",
    highlights: [
      "Sua identidade visual, não a do sistema",
      "Remarcação dentro das regras que você define",
      "Recibos e link da sala online sempre à mão",
    ],
  },
  {
    slug: "financeiro",
    group: "gestao",
    title: "Financeiro, recibos e notas",
    shortLabel: "Financeiro",
    badge: "BETA",
    phase: "Etapa 3",
    summary:
      "Sessões realizadas, pacotes, Pix, inadimplência e recibos organizados para o Receita Saúde, com nota fiscal para quem atende como empresa.",
    highlights: [
      "Lançamentos vinculados às sessões da agenda",
      "Visão mensal de previsto, recebido e em aberto",
      "Recibos organizados para o Receita Saúde e nota fiscal (NFS-e)",
    ],
  },
  {
    slug: "prontuario",
    group: "gestao",
    title: "Prontuário eletrônico",
    shortLabel: "Prontuário",
    badge: "BETA",
    phase: "Etapa 5",
    summary:
      "Registro clínico estruturado com foco em sigilo, orientações do CFP e segurança reforçada para dados sensíveis.",
    highlights: [
      "Evoluções por sessão com acesso restrito ao profissional",
      "Trilha de auditoria e guarda segura de documentos",
      "Arquitetura preparada para LGPD (dados sensíveis de saúde)",
    ],
  },
  {
    slug: "clinicas",
    group: "futuro",
    title: "Consultórios e clínicas",
    shortLabel: "Clínicas",
    badge: "BETA",
    phase: "Próxima fase",
    summary:
      "Para consultórios com mais de um profissional: salas, agendas compartilhadas, recepção com permissões próprias e repasses.",
    highlights: [
      "Vários profissionais sob a mesma organização",
      "Alocação de salas e agendas compartilhadas",
      "Papéis dedicados para gestão, recepção e corpo clínico",
    ],
  },
];

/** Selo mostrado ao cliente: sem numeração de etapas. */
export function getBetaStatusLabel(mod: BetaModule): string {
  return mod.group === "futuro" ? "Próxima fase" : "Em construção";
}

export function getBetaModuleBySlug(slug: string): BetaModule | undefined {
  return BETA_MODULES.find((item) => item.slug === slug);
}
