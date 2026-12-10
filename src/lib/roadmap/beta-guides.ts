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
        body: "O portal no celular da paciente, com o seu nome, seu registro e suas cores. Funciona como um aplicativo, sem precisar instalar nada.",
      },
      {
        target: "confirmar",
        title: "Confirmar a sessão",
        body: "A próxima sessão aparece em destaque, com endereço ou link da sala. A paciente confirma com um toque.",
        example: "Toque em “Confirmar presença” e veja o aviso chegar em “Atividade no portal”.",
      },
      {
        target: "abas-paciente",
        title: "Sessões, pagamentos e documentos",
        body: "Na barra de baixo a paciente remarca dentro das suas regras, paga por Pix e baixa recibos e documentos assinados.",
        example: "Abra “Sessões”, escolha um horário e confirme a troca.",
      },
      {
        target: "regras",
        title: "Suas regras",
        body: "Você decide o que o paciente faz sozinho: remarcar até 24h antes, pagar por Pix, baixar recibos e ver um aviso seu no topo.",
        example: "Desligue “Remarcar sozinho”: no celular aparece “fale com o consultório”.",
      },
      {
        target: "atividade",
        title: "Atividade no portal",
        body: "Tudo que os pacientes fazem sozinhos aparece aqui: confirmações, remarcações, pagamentos e recibos baixados.",
      },
      {
        target: "link",
        title: "Endereço do portal",
        body: "O portal fica no seu próprio domínio, ao lado do seu site. O paciente entra com um código enviado por e-mail ou WhatsApp, sem senha para decorar.",
      },
    ],
  },

  contatos: {
    timeSavedDetail: "sem procurar dados entre planilha, agenda, WhatsApp e banco",
    lead: "Cada pessoa que você acompanha tem uma ficha com a próxima sessão, o histórico, o financeiro e os documentos. Quem precisa de atenção aparece sozinho, sem depender da sua memória.",
    routine: [
      {
        moment: "Segunda, antes do primeiro paciente",
        before: "Lembrar de cabeça quem faltou, quem está devendo e quem sumiu.",
        after: "O grupo “Precisam de atenção” mostra as faltas seguidas e os pagamentos em aberto.",
      },
      {
        moment: "No intervalo entre duas sessões",
        before: "Procurar em vários lugares a frequência, o valor combinado e o telefone.",
        after: "A ficha reúne tudo, com o histórico de sessões, pagamentos e mensagens em ordem.",
      },
      {
        moment: "Na primeira sessão",
        before: "Descobrir na hora que o contrato ou a ficha inicial ainda não foram preenchidos.",
        after: "A aba “Documentos” mostra o que já está assinado e o que falta, antes de a pessoa chegar.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "Seu consultório em números",
        body: "Quantas pessoas você acompanha, quantas chegaram no mês, quanto tempo em média elas ficam e quantas pedem um olhar seu agora.",
      },
      {
        target: "filtros",
        title: "Busca e grupos",
        body: "Procure por nome, origem ou foco do trabalho. Os grupos separam quem está em acompanhamento, quem é novo, quem está em pausa ou teve alta.",
        example: "Clique em “Precisam de atenção”: aparecem só faltas seguidas e pagamentos em aberto.",
      },
      {
        target: "lista",
        title: "Lista de pacientes",
        body: "Cada linha mostra a próxima sessão, há quanto tempo a pessoa está com você e como está o financeiro. O ponto laranja indica que algo precisa da sua atenção.",
      },
      {
        target: "detalhe",
        title: "Ficha do paciente",
        body: "Ao clicar numa pessoa, a ficha mostra o foco do trabalho, frequência, valor, de onde ela veio e o contato de emergência, com o alerta no topo quando houver.",
        example: "Juliana está com a mensalidade de novembro em aberto há 8 dias.",
      },
      {
        target: "abas",
        title: "Histórico e documentos",
        body: "“Histórico” junta sessões, faltas, pagamentos e mensagens em ordem. “Documentos” mostra contrato, consentimento LGPD e ficha inicial, com o que ainda falta.",
        example: "Abra a Camila em “Documentos”: o contrato fica para assinar na 1ª sessão.",
      },
      {
        target: "acoes-detalhe",
        title: "Próximos passos",
        body: "Daqui você abre o prontuário, marca uma sessão ou fala pelo WhatsApp, sem copiar dados de um lugar para outro.",
      },
      {
        target: "acoes",
        title: "Cadastrar e exportar",
        body: "“Novo paciente” serve para quem chegou por telefone ou pessoalmente. “Exportar” leva sua lista para uma planilha quando você precisar.",
        example: "Nesta prévia os botões ficam desativados: nada é gravado.",
      },
    ],
  },

  crm: {
    timeSavedDetail: "e evita interessados esquecidos no meio da conversa",
    lead: "O Funil mostra em que ponto está cada pessoa que procurou você, do primeiro contato até virar paciente, quem está esperando sua resposta e de onde vêm as pessoas que de fato começam.",
    routine: [
      {
        moment: "No intervalo da manhã",
        before: "Tentar lembrar quem ficou sem resposta desde ontem.",
        after: "Os cartões em laranja mostram quem espera você há mais de 24h, com o próximo passo sugerido.",
      },
      {
        moment: "Quando alguém pede “me chama amanhã”",
        before: "Anotar num papel ou num lembrete do celular que se perde.",
        after: "O cartão do Rafael mostra “retorno combinado amanhã, 10h” até você retomar a conversa.",
      },
      {
        moment: "Ao planejar a divulgação",
        before: "Divulgar no escuro, sem saber qual canal traz pacientes de verdade.",
        after: "Ver que a indicação converte 60% e o Instagram 17%, e decidir onde investir seu tempo.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "O mês em quatro números",
        body: "Quantas pessoas chegaram, quantas viraram pacientes, quanto tempo leva até a primeira sessão e quantas esperam sua resposta há mais de um dia.",
      },
      {
        target: "conversao",
        title: "Onde as pessoas ficam pelo caminho",
        body: "Cada barra é uma etapa do mês, com a porcentagem que passou da etapa anterior. Mostra se o gargalo é responder, marcar ou manter.",
      },
      {
        target: "origens",
        title: "De onde vêm os pacientes",
        body: "Para cada canal, quantas pessoas chegaram (barra clara) e quantas viraram pacientes (parte verde).",
        example: "Indicação: 3 de 5 viraram pacientes. Blog: 3 chegaram, nenhum ainda começou.",
      },
      {
        target: "funil",
        title: "Quadro por etapa",
        body: "Cada coluna é uma etapa e cada cartão é uma pessoa, com a demanda, o canal e há quanto tempo está ali. “Não seguiu” guarda o motivo, para você aprender com ele.",
      },
      {
        target: "cartao",
        title: "Quem espera você",
        body: "Cartões em laranja estão sem retorno há mais de 24h. É por eles que vale começar.",
        example: "Thiago leu seu artigo sobre esgotamento e está esperando desde ontem.",
      },
      {
        target: "detalhe",
        title: "Ficha do interessado",
        body: "A mensagem que a pessoa mandou, o histórico da conversa e o próximo passo sugerido. Daqui você move o cartão de etapa ou marca que não seguiu, com o motivo.",
        example: "Experimente “Mover para Conversa” e veja os números de cima mudarem.",
      },
      {
        target: "acoes",
        title: "Recomeçar e cadastrar",
        body: "“Recomeçar demonstração” volta o quadro ao início. “Novo interessado” serve para quem ligou ou chegou pessoalmente.",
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
    timeSavedDetail: "no fechamento do mês, nas cobranças e nos recibos",
    lead: "Cada sessão da agenda vira um lançamento. Você vê o que entrou, o que está para entrar, quem está devendo e quanto sobrou depois das despesas, sem cruzar extrato com caderno.",
    routine: [
      {
        moment: "No fim do mês",
        before: "Conferir o extrato do banco sessão por sessão.",
        after: "Ver recebido, em aberto, despesas e resultado já somados, comparando com os meses anteriores.",
      },
      {
        moment: "Quando um pagamento atrasa",
        before: "Perceber só semanas depois, e com constrangimento.",
        after: "A Juliana aparece em “Cobranças em aberto” e um toque envia um lembrete gentil com o Pix.",
      },
      {
        moment: "Na hora dos recibos e do imposto",
        before: "Montar recibo por recibo e procurar valores antigos.",
        after: "CPF, valor e data de cada sessão já organizados para o Receita Saúde, para o reembolso ou para a nota fiscal.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "O mês em quatro números",
        body: "Quanto entrou em relação ao previsto, quanto está vencido, quanto saiu em despesas e o resultado até agora.",
      },
      {
        target: "grafico",
        title: "Últimos 6 meses",
        body: "Recebido e despesas de cada mês. Em dezembro, a parte tracejada é o que ainda deve entrar pelas sessões já agendadas.",
      },
      {
        target: "cobrancas",
        title: "Cobranças em aberto",
        body: "Quem está com pagamento vencido, há quanto tempo e quanto. Daqui você envia um lembrete ou dá baixa quando o dinheiro cai.",
        example: "Clique em “Recebi” na Juliana: o recebido sobe, o em aberto desce e o recibo é gerado.",
      },
      {
        target: "filtros",
        title: "Filtro dos lançamentos",
        body: "Separe o que já entrou, o que está para entrar, o que está vencido e as despesas.",
      },
      {
        target: "lancamentos",
        title: "Lançamentos",
        body: "Cada linha é uma sessão paga, uma mensalidade ou uma despesa, com data, forma de pagamento e situação.",
      },
      {
        target: "fiscal",
        title: "Recibos e impostos",
        body: "Recibos prontos para o Receita Saúde, recibos de reembolso que saem sozinhos no dia 1º e nota fiscal para quem atende como empresa.",
      },
      {
        target: "exportar",
        title: "Exportar para o contador",
        body: "Gera a planilha do mês com receitas, despesas e recibos, no formato que o contador pede.",
        example: "Nesta prévia o botão fica desativado.",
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
        after: "O selo verde “Livre agora” mostra na hora qual sala está vaga e até quando.",
      },
      {
        moment: "No dia a dia da recepção",
        before: "A recepção pede informações aos profissionais o tempo todo, ou vê mais do que deveria.",
        after: "Ela agenda, confirma e cobra para toda a clínica, sem nunca abrir um prontuário.",
      },
      {
        moment: "No fechamento, dia 05",
        before: "Calcular repasses e aluguéis numa planilha a partir das agendas de cada um.",
        after: "Repasses e aluguéis de sala saem calculados das sessões realizadas e pagas.",
      },
    ],
    steps: [
      {
        target: "kpis",
        title: "Visão da clínica",
        body: "Tamanho da equipe, ocupação das salas hoje, sessões no mês e o total de repasses do próximo fechamento.",
      },
      {
        target: "abas",
        title: "Salas, equipe, permissões e repasses",
        body: "Quatro visões da clínica. Em “Permissões”, o prontuário aparece como regra fixa: só o próprio profissional lê.",
        example: "Depois do tour, abra “Repasses” para ver o cálculo de cada profissional.",
      },
      {
        target: "salas",
        title: "Hoje nas salas",
        body: "Cada coluna é uma sala, com quem está usando em cada horário e a linha vermelha do agora. Toque num nome para destacar só aquela pessoa.",
        example: "Toque em “Larissa” e veja a sala lúdica dela.",
      },
      {
        target: "livre-agora",
        title: "Livre agora",
        body: "Mostra na hora quais salas estão vagas e até quando, sem perguntar para ninguém.",
      },
      {
        target: "adicionar",
        title: "Convidar pessoa",
        body: "Convide colegas com um papel definido: gestão, profissional ou recepção. Cada papel tem permissões próprias.",
        example: "Nesta prévia o botão fica desativado.",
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
        body: "O nome no topo troca de prontuário. Ao lado ficam idade, tempo de acompanhamento e número de sessões.",
        example: "Experimente abrir a Camila: ela ainda não teve sessão, só a ficha inicial.",
      },
      {
        target: "sigilo",
        title: "Sigilo em primeiro lugar",
        body: "Só você lê o conteúdo clínico. Recepção e financeiro veem agenda e pagamentos, nunca as evoluções.",
      },
      {
        target: "evolucoes",
        title: "Linha do tempo",
        body: "Todas as evoluções e a anamnese em ordem, da mais recente para a mais antiga, com o tema de cada sessão.",
        example: "Clique na sessão 80 para ver a revisão de objetivos.",
      },
      {
        target: "registro",
        title: "Evolução estruturada",
        body: "Tema, intervenções, observações e plano, num modelo que você define. Depois de assinada, a evolução não muda: correções entram como adendo, como pede o CFP.",
      },
      {
        target: "resumo",
        title: "Antes da próxima sessão",
        body: "O que ficou combinado da última vez e os objetivos do acompanhamento, para você retomar de onde parou em segundos.",
      },
      {
        target: "escala",
        title: "Escalas ao longo do tempo",
        body: "Quando você aplica uma escala, como GAD-7 ou PHQ-9, o resultado entra no gráfico e mostra a evolução do acompanhamento.",
        example: "A Ana Paula foi de 15 para 5 no GAD-7 desde o início.",
      },
      {
        target: "auditoria",
        title: "Quem acessou",
        body: "Cada abertura e assinatura fica registrada, com data e hora.",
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
