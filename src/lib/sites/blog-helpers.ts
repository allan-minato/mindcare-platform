/**
 * Ajudas do blog sem IA: tempo de leitura, ideias de artigos a partir do que
 * o site já tem e modelos de estrutura para começar a escrever.
 */

/** Palavras e minutos de leitura (~200 palavras por minuto). */
export function readingStats(markdown: string): { words: number; minutes: number } {
  const words = markdown
    .replace(/[#>*_`[\]()-]/g, " ")
    .split(/\s+/)
    .filter(Boolean).length;
  return { words, minutes: Math.max(1, Math.round(words / 200)) };
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .trim();
}

function similar(a: string, b: string): boolean {
  const wordsA = new Set(normalize(a).split(" ").filter((word) => word.length > 3));
  const wordsB = normalize(b).split(" ").filter((word) => word.length > 3);
  if (wordsB.length === 0) return false;
  const shared = wordsB.filter((word) => wordsA.has(word)).length;
  return shared / wordsB.length >= 0.6;
}

function lowerFirst(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

/**
 * Ideias de títulos a partir das áreas de atuação e das perguntas frequentes
 * do site, sem repetir artigos que já existem.
 */
export function blogIdeas(input: {
  areas: string[];
  faqQuestions: string[];
  existingTitles: string[];
  limit?: number;
}): string[] {
  const ideas: string[] = [];
  for (const area of input.areas) {
    const clean = area.trim().replace(/[.;]+$/, "");
    if (clean && clean.length <= 40) {
      ideas.push(`${clean}: o que é e como a terapia pode ajudar`);
    }
  }
  for (const question of input.faqQuestions) {
    const clean = question.trim();
    if (clean && clean.length <= 90) {
      ideas.push(clean);
    }
  }
  const seen: string[] = [];
  return ideas
    .filter((idea) => {
      if (input.existingTitles.some((title) => similar(title, idea) || similar(idea, title))) {
        return false;
      }
      if (seen.some((other) => similar(other, idea))) {
        return false;
      }
      seen.push(idea);
      return true;
    })
    .slice(0, input.limit ?? 6);
}

export type BlogTemplate = {
  key: string;
  label: string;
  description: string;
  body: (topic: string) => string;
};

/** Estruturas prontas; o texto entre colchetes é para o profissional trocar. */
export const BLOG_TEMPLATES: BlogTemplate[] = [
  {
    key: "o-que-e",
    label: "O que é…",
    description: "Explica um tema de forma simples",
    body: (topic) => `## O que é ${lowerFirst(topic)}

[Explique o tema em 2 ou 3 frases simples, como explicaria a um paciente.]

## Como aparece no dia a dia

- [Um sinal comum]
- [Outro sinal]
- [Mais um sinal]

## Quando procurar ajuda

[Diga quando vale buscar acompanhamento, sem gerar medo.]

## Como a terapia pode ajudar

[Conte como você trabalha esse tema na prática.]
`,
  },
  {
    key: "como-funciona",
    label: "Como funciona a terapia para…",
    description: "Mostra o processo e tira dúvidas",
    body: (topic) => `## Para quem é

[Descreva quem costuma buscar ajuda para ${lowerFirst(topic)}.]

## Como é o começo

[Conte como são as primeiras sessões.]

## O que trabalhamos juntos

- [Um objetivo comum]
- [Outro objetivo]

## Quanto tempo leva

[Explique que cada processo é único, sem prometer prazos.]
`,
  },
  {
    key: "mitos",
    label: "Mitos e verdades sobre…",
    description: "Desfaz ideias comuns e erradas",
    body: (topic) => `## Mitos e verdades sobre ${lowerFirst(topic)}

### Mito: [uma ideia comum]

[Explique por que não é bem assim.]

### Verdade: [o que de fato acontece]

[Explique com exemplos simples.]

### Mito: [outra ideia comum]

[Explique.]

## Em resumo

[Feche com uma mensagem acolhedora.]
`,
  },
];
