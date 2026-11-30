/**
 * Traduz o erro técnico de uma geração (OpenAI, rede, validação) em uma
 * mensagem clara em português, com o que fazer a seguir. O texto original
 * continua disponível como detalhe técnico.
 */
export type FriendlyAiError = {
  title: string;
  description: string;
};

export function friendlyAiError(raw: string | null | undefined): FriendlyAiError {
  const message = (raw ?? "").toLowerCase();

  if (
    message.includes("credits") ||
    message.includes("quota") ||
    message.includes("billing") ||
    message.includes("insufficient_quota")
  ) {
    return {
      title: "A conta da OpenAI está sem créditos",
      description:
        "A geração não começou porque a chave da OpenAI usada pelo MindCare ficou sem saldo. Adicione créditos na conta da OpenAI e gere de novo. Nenhum conteúdo do site foi alterado.",
    };
  }

  if (message.includes("429") || message.includes("rate limit")) {
    return {
      title: "Muitas gerações ao mesmo tempo",
      description:
        "A OpenAI pediu para esperar um pouco. Aguarde um minuto e gere de novo. Nenhum conteúdo do site foi alterado.",
    };
  }

  if (message.includes("api_key") || message.includes("api key") || message.includes("401")) {
    return {
      title: "A chave da OpenAI não foi aceita",
      description:
        "Confira a OPENAI_API_KEY configurada no servidor e gere de novo. Nenhum conteúdo do site foi alterado.",
    };
  }

  if (message.includes("timeout") || message.includes("timed out") || message.includes("network")) {
    return {
      title: "A geração demorou demais",
      description:
        "A conexão com a IA caiu ou demorou além do esperado. Tente gerar de novo em instantes. Nenhum conteúdo do site foi alterado.",
    };
  }

  if (message.includes("schema") || message.includes("json")) {
    return {
      title: "A resposta da IA veio incompleta",
      description:
        "A IA devolveu um conteúdo fora do formato esperado e ele foi descartado por segurança. Gere de novo. Nenhum conteúdo do site foi alterado.",
    };
  }

  return {
    title: "Não foi possível gerar os conteúdos",
    description:
      "Algo deu errado durante a geração. Tente de novo; se continuar, veja o detalhe técnico abaixo. Nenhum conteúdo do site foi alterado.",
  };
}
