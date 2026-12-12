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
    id: "ia-documentos",
    title: "Site criado com IA a partir da marca do profissional",
    category: "Inteligência Artificial",
    summary:
      "Os 3 documentos da mentoria (Dossiê de Marca, Mapa de Identidade e Ficha do Paciente Ideal) viram um site completo, com a voz e as regras de marca de cada profissional.",
    highlights: [
      "O profissional revisa tudo antes de aplicar",
      "A IA só sugere: nunca apaga o que ele escreveu",
      "Registro, contato e dados factuais ficam protegidos",
    ],
  },
  {
    id: "modelos",
    title: "5 modelos e identidade visual própria",
    category: "Design",
    summary:
      "Acolhedor, Minimalista, Premium, Revista e Assinatura, com direções visuais prontas, fotos, cores e logo. Nenhum site sai igual ao outro.",
    highlights: [
      "Formatos de seção escolhidos no editor",
      "Alerta quando o texto fica parecido com outro site",
    ],
  },
  {
    id: "editor-modulos",
    title: "Editor simples, com prévia ao vivo",
    category: "Autonomia",
    summary:
      "Textos, seções, fotos e cores editados sem código, vendo o resultado no computador e no celular enquanto edita.",
    highlights: [
      "Rascunho separado do site no ar",
      "Funciona bem no celular",
    ],
  },
  {
    id: "publicacao",
    title: "Onboarding guiado e site no ar em até 2 dias úteis",
    category: "Jornada do profissional",
    summary:
      "7 passos guiados até o envio. O profissional escolhe publicar como está ou deixar a equipe finalizar, e acompanha cada etapa no portal.",
    highlights: [
      "Checklist mostra exatamente o que falta",
      "Previsão de publicação e etapas em tempo real",
      "Aprovação dos ajustes da equipe antes de ir ao ar",
    ],
  },
  {
    id: "dominios",
    title: "Domínio próprio e presença no Google",
    category: "Aquisição",
    summary:
      "O profissional conecta o próprio endereço (www.seunome.com.br) com um passo a passo guiado e cuida de como aparece nas buscas.",
    highlights: [
      "Endereço gratuito da plataforma desde o primeiro dia",
      "Título e descrição para o Google",
      "Blog para atrair pacientes",
    ],
  },
  {
    id: "paineis-acesso",
    title: "Painel da equipe para turmas inteiras",
    category: "Operação",
    summary:
      "A equipe MindCare vê a jornada de cada profissional, a próxima ação e a fila de publicação com prazo.",
    highlights: [
      "Convites de acesso e cadastro de profissionais",
      "Um próximo passo por vez em cada pedido",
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
    title: "Pacientes",
    shortLabel: "Pacientes",
    badge: "BETA",
    phase: "Etapa 1",
    summary:
      "A ficha de cada pessoa que você acompanha: próxima sessão, histórico, financeiro, documentos e consentimentos, com alerta para quem precisa de atenção.",
    highlights: [
      "Quem chega pelo site ou pelo funil já entra com os dados preenchidos",
      "Histórico de sessões, faltas, pagamentos e mensagens em ordem",
      "Contrato, consentimento LGPD e ficha inicial com o que ainda falta",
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
      "Cada interessado do primeiro contato até virar paciente, com quem espera sua resposta em destaque e de onde vêm os pacientes de verdade.",
    highlights: [
      "Etapas claras: novo contato, em conversa, 1ª sessão marcada, virou paciente",
      "Alerta para quem está sem retorno há mais de 24h",
      "Conversão por etapa e por canal, com o motivo de quem não seguiu",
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
      "Um espaço com a sua marca onde o paciente confirma a sessão, remarca dentro das suas regras, paga por Pix e baixa recibos.",
    highlights: [
      "Sua identidade visual, não a do sistema",
      "Confirmação, remarcação e Pix sem troca de mensagens",
      "Recibos e documentos assinados sempre à mão",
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
      "Painel do consultório com faturamento bruto e líquido e as despesas com funcionários, manutenção da clínica e investimento na carreira, além de cobranças, Pix e recibos para o Receita Saúde.",
    highlights: [
      "Faturamento bruto e líquido com o caminho de um até o outro",
      "Despesas separadas em funcionários, manutenção e carreira",
      "Cobranças em aberto, lançamentos e recibos do mês",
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
      "Evoluções estruturadas e assinadas, com adendo em vez de edição",
      "Resumo antes da sessão, objetivos e escalas ao longo do tempo",
      "Acesso restrito a você, com registro de quem abriu e quando",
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
      "Ocupação das salas em tempo real, com quem está livre agora",
      "Permissões por papel: recepção sem acesso a prontuários",
      "Repasses e aluguel de sala calculados das sessões realizadas",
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
