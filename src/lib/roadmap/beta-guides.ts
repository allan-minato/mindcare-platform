import type { BetaModuleSlug } from "@/lib/roadmap/beta-modules";

/**
 * Explicações guiadas dos módulos BETA: balões apontando cada parte da
 * demonstração, tour passo a passo e o bloco "como isso ajuda você".
 *
 * Cada passo aponta para um elemento da demo marcado com
 * `data-tour="<target>"`. Tudo aqui é texto fixo: sem IA e sem backend.
 */
export type BetaGuideStep = {
  /** Valor do atributo `data-tour` do elemento apontado. */
  target: string;
  title: string;
  body: string;
  /** Exemplo concreto da rotina do consultório. */
  example?: string;
};

export type BetaRoutineCase = {
  /** Quando acontece na semana do profissional. */
  moment: string;
  /** Como costuma ser hoje, sem o módulo. */
  before: string;
  /** Como fica com o módulo. */
  after: string;
};

export type BetaModuleGuide = {
  /** Onde o módulo poupa tempo, lido depois de "Poupa tempo". Sem números:
   * não prometemos uma quantidade exata de horas. */
  timeSavedDetail: string;
  lead: string;
  routine: BetaRoutineCase[];
  steps: BetaGuideStep[];
};

export const BETA_GUIDES: Record<BetaModuleSlug, BetaModuleGuide> = {
  "meu-dia": {
    timeSavedDetail: "sem abrir agenda, WhatsApp e extrato para saber o que fazer",
    lead: "Uma tela que responde à pergunta de toda manhã: o que precisa de mim hoje? As pendências aparecem sozinhas a partir da agenda, dos contatos e do financeiro.",
    routine: [
      {
        moment: "Ao chegar no consultório",
        before:
          "Abrir a agenda, o WhatsApp e o banco para montar de cabeça a lista do dia.",
        after:
          "Ver numa tela as sessões do dia, quem ainda não confirmou e o que ficou pendente.",
      },
      {
        moment: "Entre uma sessão e outra",
        before: "Tentar lembrar quem pediu retorno e quem ainda não pagou.",
        after:
          "Marcar como feito cada item da lista e seguir para o próximo sem esquecer nada.",
      },
      {
        moment: "No fim do dia",
        before: "Ficar com a sensação de que algo passou.",
        after:
          "Conferir que a lista zerou e que as evoluções da sessão estão registradas.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "O dia em quatro números",
        body: "Quantas sessões, quantas já foram feitas, quem falta confirmar, o que entrou no caixa e quantas pendências restam.",
      },
      {
        target: "agenda-hoje",
        title: "A agenda em linha do tempo",
        body: "Sessões em ordem, com a cor da modalidade, o status de cada uma, os horários livres e a linha vermelha do agora.",
        example: "Toque em qualquer sessão para ver a ficha rápida do paciente ao lado.",
      },
      {
        target: "proxima",
        title: "Próxima sessão em destaque",
        body: "Quem é, há quanto tempo acompanha, o foco do trabalho, a situação financeira e o que ficou da última sessão. Tudo para entrar preparado.",
        example: "Camila é primeira sessão: aparece o que ela contou na triagem.",
      },
      {
        target: "pendencias",
        title: "Pendências do dia",
        body: "A lista se monta sozinha: contatos sem resposta, sessões sem confirmação, pagamentos atrasados e evoluções por registrar. As urgentes vêm primeiro.",
      },
      {
        target: "tarefa",
        title: "Marcar como feito",
        body: "Cada item tem um atalho para resolver e uma caixa para marcar quando estiver feito. O contador e a barra acompanham seu progresso.",
        example: "Experimente marcar uma pendência e veja o contador mudar.",
      },
      {
        target: "abrir-agenda",
        title: "Ir para a agenda",
        body: "Quando precisar ver a semana inteira, a agenda completa está a um clique. Nesta prévia o botão fica desativado.",
      },
    ],
  },

  "portal-paciente": {
    timeSavedDetail: "com pacientes pedindo link, recibo ou outro horário",
    lead: "O paciente resolve sozinho o que hoje chega como mensagem para você: ver a próxima sessão, pegar o link da sala, remarcar dentro das suas regras e baixar recibos. Tudo com a sua marca.",
    routine: [
      {
        moment: "Cinco minutos antes da sessão online",
        before: "Paciente pede o link de novo pelo WhatsApp.",
        after: "O link está no portal, junto com a próxima sessão.",
      },
      {
        moment: "Quando surge um imprevisto",
        before: "Trocar várias mensagens até achar outro horário.",
        after:
          "O paciente remarca sozinho, com a antecedência mínima que você definiu.",
      },
      {
        moment: "Na hora do reembolso do plano ou do imposto",
        before: "Pedidos de recibos antigos chegando em todo começo de ano.",
        after: "O paciente baixa os recibos que precisar, quando precisar.",
      },
    ],
    steps: [
      {
        target: "celular",
        title: "O que o paciente vê",
        body: "Uma prévia do portal no celular do paciente, com o seu nome e as suas cores, não as do sistema.",
      },
      {
        target: "abas-paciente",
        title: "Sessão, remarcar e recibos",
        body: "Três abas simples. O paciente vê a próxima sessão e o link da sala, escolhe outro horário e baixa recibos.",
        example: "Experimente tocar em “Recibos” dentro do celular.",
      },
      {
        target: "regras",
        title: "Suas regras",
        body: "Você decide o que o paciente pode fazer sozinho: remarcar até 24h antes, ver recibos, pagar por Pix.",
        example:
          "Desligue “Remarcar pelo portal” e veja a aba sumir do celular.",
      },
      {
        target: "link",
        title: "Endereço do portal",
        body: "O portal fica no seu próprio domínio, ao lado do seu site. O paciente entra com um código enviado por e-mail ou WhatsApp, sem senha para decorar.",
      },
    ],
  },

  contatos: {
    timeSavedDetail: "sem caçar mensagens entre e-mail, Instagram e WhatsApp",
    lead: "Quem escreve pelo site, pelo blog, pelo Instagram ou chega por indicação cai no mesmo lugar, com a mensagem, a origem e o consentimento registrados. Você para de depender da memória e de prints.",
    routine: [
      {
        moment: "Segunda, antes do primeiro paciente",
        before:
          "Abrir e-mail, direct e WhatsApp para descobrir quem escreveu no fim de semana.",
        after:
          "Filtrar por “Novo” e ver as 3 pessoas que chegaram, com a mensagem de cada uma.",
      },
      {
        moment: "No intervalo entre duas sessões",
        before: "Reler a conversa inteira para lembrar o que a pessoa pediu.",
        after:
          "O painel mostra a demanda e sugere o próximo passo; você responde em 2 minutos.",
      },
      {
        moment: "No fechamento do mês",
        before: "Não saber de onde vieram os novos pacientes.",
        after:
          "Ver que o blog trouxe 6 dos 9 contatos da semana e decidir escrever mais artigos.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "Indicadores da semana",
        body: "Quatro números para saber, num relance, como está a procura: quantas pessoas estão ativas, quantas chegaram, quanto você demora para responder e quantas autorizaram contato.",
        example:
          "Se o tempo de resposta passar de um dia, é sinal de que vale reservar 15 minutos fixos para retornos.",
      },
      {
        target: "filtros",
        title: "Busca e filtros por status",
        body: "Digite um nome, uma origem (“Blog”, “Indicação”) ou uma demanda (“ansiedade”). Os botões separam quem é novo, quem está em conversa e quem já agendou.",
        example:
          "Experimente agora: clique em “Novo” para ver só quem ainda espera a primeira resposta.",
      },
      {
        target: "lista",
        title: "Lista de pacientes e interessados",
        body: "Cada linha reúne a pessoa, por onde ela chegou, o que procura, a modalidade e a última atualização. Clique numa linha para abrir os detalhes ao lado.",
        example:
          "Lucas veio de um artigo sobre comunicação no casal: você já sabe o assunto antes de responder.",
      },
      {
        target: "detalhe",
        title: "Painel de detalhe",
        body: "Mostra a mensagem que a pessoa enviou, os contatos dela, o selo de consentimento (LGPD) e uma próxima ação sugerida a partir do status.",
        example:
          "Para a Mariana, a sugestão é enviar horários de terça ou quinta após 19h, como ela pediu.",
      },
      {
        target: "acoes-detalhe",
        title: "Próximos passos",
        body: "Daqui você leva a pessoa para o funil do CRM ou já marca a primeira sessão na agenda, sem copiar dados de um lugar para outro.",
      },
      {
        target: "acoes",
        title: "Cadastrar e exportar",
        body: "“Novo contato” serve para quem chegou por telefone ou pessoalmente. “Exportar CSV” leva sua lista para uma planilha quando você precisar.",
        example: "Nesta prévia os botões ficam desativados: nada é gravado.",
      },
    ],
  },

  crm: {
    timeSavedDetail: "e evita interessados esquecidos no meio da conversa",
    lead: "O CRM mostra em que ponto está cada pessoa que procurou você, do primeiro contato até o início do acompanhamento. Fica claro quem precisa de retorno hoje.",
    routine: [
      {
        moment: "Sexta à tarde",
        before: "Tentar lembrar quem ficou sem resposta durante a semana.",
        after:
          "Olhar a coluna “Em conversa” e ver, em destaque, quem precisa de retorno.",
      },
      {
        moment: "Quando alguém pede “me chama amanhã”",
        before: "Anotar num papel ou num lembrete do celular que se perde.",
        after:
          "O cartão do Rafael mostra “Follow-up amanhã 10h” até você retomar a conversa.",
      },
      {
        moment: "Ao planejar a divulgação",
        before: "Divulgar no escuro, sem saber qual canal funciona.",
        after:
          "Ver que quem vem do site agenda mais rápido e investir no que dá resultado.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "Saúde do seu funil",
        body: "Quantas pessoas estão em andamento, quantas chegam à primeira sessão, quanto tempo leva até agendar e quantas já estão em acompanhamento.",
        example:
          "Os números do primeiro e do último cartão mudam quando você move as pessoas no quadro.",
      },
      {
        target: "funil",
        title: "Etapas do acompanhamento",
        body: "Quatro colunas, da esquerda para a direita: novo contato, em conversa, primeira sessão agendada e em acompanhamento. Cada cartão é uma pessoa.",
      },
      {
        target: "cartao",
        title: "Cartão do interessado",
        body: "Mostra a origem, a preferência (online, presencial, horário) e o próximo passo. Em laranja aparecem os retornos urgentes.",
        example:
          "Mariana escreveu hoje e está marcada como “Responder hoje”.",
      },
      {
        target: "avancar",
        title: "Avançar etapa",
        body: "Quando a conversa evolui, um clique leva o cartão para a próxima coluna. Na versão final você também poderá arrastar.",
        example: "Experimente: clique em “Avançar etapa” e veja o cartão mudar de coluna.",
      },
      {
        target: "acoes",
        title: "Resetar e criar oportunidades",
        body: "“Resetar funil” volta a demonstração ao início. “Nova oportunidade” vai servir para incluir alguém manualmente.",
      },
    ],
  },

  agendamento: {
    timeSavedDetail: "em trocas de mensagem para marcar, confirmar e remarcar",
    lead: "Seus horários livres ficam disponíveis num link, as sessões são confirmadas antes e as faltas caem. Você para de negociar horário por mensagem.",
    routine: [
      {
        moment: "Domingo à noite",
        before:
          "Responder várias mensagens perguntando “tem horário essa semana?”.",
        after:
          "A pessoa escolhe sozinha um horário livre no link público, e ele aparece na sua agenda.",
      },
      {
        moment: "Terça, 9h",
        before: "Mandar mensagem a cada paciente para confirmar a sessão.",
        after:
          "O lembrete de 24h já confirmou quase todos; você só fala com quem não respondeu.",
      },
      {
        moment: "Quando alguém precisa remarcar",
        before: "Procurar outro horário e torcer para não ficar um buraco na agenda.",
        after:
          "O horário vago volta para o link e o histórico da remarcação fica registrado.",
      },
    ],
    steps: [
      {
        target: "modalidade",
        title: "Filtro por modalidade",
        body: "Mostre a semana inteira ou só as sessões online ou presenciais. Útil para saber em que dias você precisa ir ao consultório.",
        example: "Experimente “Presencial” e veja quais dias exigem deslocamento.",
      },
      {
        target: "kpis",
        title: "Resumo da semana",
        body: "Total de sessões, quantas já estão confirmadas, quem ainda não respondeu e quantos horários seguem livres no seu link.",
      },
      {
        target: "semana",
        title: "A semana por horário",
        body: "Cada sessão fica no horário certo, com a cor da modalidade. Listrados são horários livres do seu link; cinza, os seus bloqueios. A linha vermelha marca o agora.",
      },
      {
        target: "status-sessao",
        title: "Quem ainda não respondeu",
        body: "Sessões sem confirmação aparecem tracejadas em laranja, para você ver de longe com quem vale falar.",
        example: "Juliana ainda não respondeu o lembrete da sessão das 15h.",
      },
      {
        target: "detalhes",
        title: "Detalhes e histórico",
        body: "Toque em qualquer sessão ou horário livre: aparece quando foi marcada, se o lembrete saiu, se a pessoa confirmou e o próximo passo.",
        example: "Veja o João Pedro: ele remarcou sozinho pelo portal do paciente.",
      },
      {
        target: "link-publico",
        title: "Seu link de agendamento",
        body: "É o que o paciente vê: só os horários livres, dentro das suas regras de antecedência. Quem escolhe um horário entra direto na agenda.",
      },
      {
        target: "novo-agendamento",
        title: "Nova sessão",
        body: "Para marcar uma sessão você mesmo, por exemplo quando a pessoa liga para o consultório.",
        example: "Nesta prévia o botão fica desativado.",
      },
    ],
  },

  whatsapp: {
    timeSavedDetail: "em lembretes, links de sala e primeiras respostas",
    lead: "Mensagens que você repete toda semana saem sozinhas pelo WhatsApp oficial: acolhimento para quem chega, confirmação na véspera e link da sala online. Conversa clínica continua sempre com você.",
    routine: [
      {
        moment: "23h, chega um contato pelo site",
        before: "A pessoa espera até a manhã seguinte sem resposta.",
        after:
          "Recebe na hora uma mensagem acolhedora dizendo que você retorna em breve.",
      },
      {
        moment: "Toda véspera de atendimento",
        before: "Enviar 15 a 20 lembretes manualmente.",
        after: "O lembrete de 24h sai às 9h e a resposta confirma a sessão na agenda.",
      },
      {
        moment: "Antes da sessão online",
        before: "Copiar e colar o link da sala para cada paciente.",
        after: "O link seguro chega 2h antes, só para quem é atendido online.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "O que a automação fez por você",
        body: "Quantas mensagens saíram, quantas sessões foram confirmadas sem você digitar nada e em quanto tempo quem chega recebe a primeira resposta.",
      },
      {
        target: "fluxos",
        title: "Fluxos pela jornada do paciente",
        body: "Cada fluxo é uma situação da rotina: do primeiro contato até o recibo do mês. Eles ficam organizados na ordem em que acontecem.",
        example: "Clique em “Preparação da 1ª sessão” para ver outro exemplo.",
      },
      {
        target: "alternar",
        title: "Ligar e pausar",
        body: "Cada fluxo pode ser pausado a qualquer momento, por exemplo nas suas férias ou se preferir fazer o primeiro contato pessoalmente.",
        example: "Pause as boas-vindas e veja o tempo de primeira resposta voltar para 9h.",
      },
      {
        target: "regras",
        title: "Mensagem e regras",
        body: "Os campos em destaque, como nome e horário, são preenchidos sozinhos. Abaixo fica o que acontece com a resposta: confirmar na agenda, mandar o link de remarcação ou avisar você.",
      },
      {
        target: "conversa",
        title: "Como o paciente recebe",
        body: "A mesma mensagem já preenchida, como chega no celular, com os botões de resposta rápida.",
      },
      {
        target: "api",
        title: "WhatsApp oficial e consentimento",
        body: "O envio usa a API oficial do WhatsApp com modelos aprovados e só para quem autorizou. Seu número não corre risco de bloqueio.",
      },
    ],
  },

  financeiro: {
    timeSavedDetail: "no fechamento do mês e na organização de recibos",
    lead: "Cada sessão da agenda vira um lançamento. Você enxerga o que está previsto, o que entrou e o que está em aberto, sem cruzar extrato com caderno.",
    routine: [
      {
        moment: "No fim do mês",
        before: "Conferir o extrato do banco sessão por sessão.",
        after: "Ver previsto, recebido e em aberto lado a lado, já somados.",
      },
      {
        moment: "Quando um pagamento atrasa",
        before: "Perceber só semanas depois, e com constrangimento.",
        after:
          "O filtro “Em aberto” mostra a Juliana e você envia um lembrete gentil no mesmo dia.",
      },
      {
        moment: "Na hora dos recibos e do imposto",
        before: "Montar recibo por recibo e procurar valores antigos.",
        after:
          "CPF, valor e data de cada sessão já organizados para o Receita Saúde ou para a nota fiscal.",
      },
    ],
    steps: [
      {
        target: "filtros",
        title: "Filtro por situação",
        body: "Separe os lançamentos pagos, previstos e em aberto. A tabela de baixo responde na hora.",
        example: "Experimente “Em aberto” para ver quem ainda não pagou.",
      },
      {
        target: "kpis",
        title: "O mês em quatro números",
        body: "Quanto você deve receber, quanto já entrou, quanto falta e o valor médio por sessão.",
        example:
          "Se pacotes mensais são 68% da receita, vale oferecer pacote a quem faz sessões avulsas.",
      },
      {
        target: "grafico",
        title: "Evolução da receita",
        body: "Os últimos seis meses lado a lado, para perceber crescimento, meses mais fracos e planejar férias com tranquilidade.",
      },
      {
        target: "lancamentos",
        title: "Lançamentos",
        body: "Cada linha liga o paciente à sessão ou ao pacote, com vencimento, forma de pagamento, valor e situação.",
      },
      {
        target: "fiscal",
        title: "Recibos e notas fiscais",
        body: "Quem atende como pessoa física precisa lançar os recibos no Receita Saúde. O MindCare deixa CPF, valor e data de cada sessão organizados para isso. Quem atende como empresa emite nota fiscal (NFS-e).",
        example:
          "Dois recibos de novembro ainda faltam: o painel avisa antes do prazo.",
      },
      {
        target: "exportar",
        title: "Preparar recibos",
        body: "Reúne os recibos do período com os dados já preenchidos. Nesta prévia o botão fica desativado.",
      },
    ],
  },

  clinicas: {
    timeSavedDetail: "na coordenação de equipe, salas e repasses",
    lead: "Para quem divide consultório ou tem uma clínica: profissionais, salas, recepção e repasses no mesmo lugar, cada pessoa vendo só o que precisa.",
    routine: [
      {
        moment: "Às 13h50, chega um paciente sem reserva de sala",
        before: "Perguntar no grupo da clínica qual sala está livre.",
        after: "A aba de salas mostra a ocupação de cada uma em tempo real.",
      },
      {
        moment: "No dia a dia da recepção",
        before:
          "A recepção pede informações aos profissionais o tempo todo, ou vê mais do que deveria.",
        after:
          "Ela agenda, confirma e cuida dos contatos, sem acesso a prontuários.",
      },
      {
        moment: "No fechamento, dia 05",
        before: "Calcular repasses numa planilha a partir das agendas de cada um.",
        after: "Os repasses saem das sessões realizadas, por profissional.",
      },
    ],
    steps: [
      {
        target: "abas",
        title: "Equipe ou salas",
        body: "Alterne entre o corpo clínico e a ocupação das salas físicas e online.",
        example: "Experimente “Salas e ocupação” para ver qual sala está livre.",
      },
      {
        target: "kpis",
        title: "Visão da unidade",
        body: "Tamanho da equipe, ocupação média das salas, sessões no mês e repasses previstos para o próximo fechamento.",
      },
      {
        target: "lista",
        title: "Profissionais e salas",
        body: "Na equipe aparecem registro, sala, volume de sessões e tipo de vínculo. Nas salas aparece a ocupação e quem está usando agora.",
        example:
          "Amanda, da recepção, cuida da agenda e dos contatos, mas não lê prontuários.",
      },
      {
        target: "adicionar",
        title: "Adicionar profissional",
        body: "Convide colegas com um papel definido: gestão, recepção ou corpo clínico. Cada papel tem permissões próprias.",
      },
    ],
  },

  prontuario: {
    timeSavedDetail: "no registro e na preparação para o próximo atendimento",
    lead: "Evoluções, documentos e histórico de cada paciente num só lugar, protegidos e com acesso restrito a você. Registrar fica rápido e reler antes da sessão leva segundos.",
    routine: [
      {
        moment: "Logo depois da sessão",
        before: "Anotações em caderno ou em arquivos soltos no computador.",
        after:
          "Registrar tema, resumo e encaminhamento em poucos minutos, num modelo padronizado.",
      },
      {
        moment: "Cinco minutos antes do próximo atendimento",
        before: "Procurar o que foi combinado na sessão anterior.",
        after:
          "Ler o encaminhamento da última evolução e retomar exatamente de onde parou.",
      },
      {
        moment: "Quando você precisa de um documento",
        before: "Procurar contrato e termo de consentimento em pastas diferentes.",
        after:
          "Os documentos ficam vinculados ao paciente, com registro de quem acessou e quando.",
      },
    ],
    steps: [
      {
        target: "pacientes",
        title: "Escolha o paciente",
        body: "Troque entre os prontuários. Na versão final haverá busca para quem atende muitas pessoas.",
        example: "Experimente selecionar João Pedro Alves.",
      },
      {
        target: "sigilo",
        title: "Sigilo em primeiro lugar",
        body: "Só a profissional responsável lê o prontuário. Recepção e administradores não têm acesso ao conteúdo clínico.",
      },
      {
        target: "evolucoes",
        title: "Evoluções por sessão",
        body: "Cada registro traz data, modalidade, tema trabalhado, resumo, encaminhamento e assinatura, do mais recente para o mais antigo.",
        example:
          "Antes da sessão #15 da Ana Paula, o encaminhamento lembra de revisar o diário de gatilhos.",
      },
      {
        target: "documentos",
        title: "Resumo, documentos e auditoria",
        body: "Frequência do acompanhamento, documentos vinculados e a trilha de auditoria, que registra cada acesso.",
      },
      {
        target: "nova-evolucao",
        title: "Nova evolução",
        body: "Abre o modelo de registro da sessão. Nesta prévia o botão fica desativado e nenhum dado clínico é gravado.",
      },
    ],
  },
};

export function getBetaGuide(slug: BetaModuleSlug): BetaModuleGuide {
  return BETA_GUIDES[slug];
}
