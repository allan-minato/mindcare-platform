/**
 * Termos que um paciente provavelmente digita no Google para encontrar este
 * profissional, montados a partir de dados que o site já tem (conselho,
 * áreas de atuação, cidade e modalidade). Sem IA e sem custo: serve para o
 * profissional ver se o título e a descrição falam a língua de quem busca.
 */

export type SearchTerm = {
  term: string;
  /** O termo (ou variações próximas) já aparece no título ou na descrição. */
  covered: boolean;
};

const STOPWORDS = new Set([
  "para",
  "com",
  "sem",
  "dos",
  "das",
  "por",
  "que",
  "uma",
  "terapia",
  "relacionada",
  "relacionado",
]);

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/** Raiz curta para casar variações (psicólogo, psicóloga, psicologia…). */
function stem(word: string): string {
  return word.slice(0, Math.min(word.length, 6));
}

function tokens(value: string): string[] {
  return normalize(value)
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length >= 3 && !STOPWORDS.has(word));
}

export function isTermCovered(term: string, text: string): boolean {
  const available = new Set(tokens(text).map(stem));
  const needed = tokens(term);
  return needed.length > 0 && needed.every((word) => available.has(stem(word)));
}

function lowerFirst(value: string): string {
  return value.charAt(0).toLowerCase() + value.slice(1);
}

export function buildSearchTerms(input: {
  council?: string | null;
  areas: string[];
  city?: string | null;
  serviceScope: "local" | "online" | "hybrid";
}): string[] {
  const profession = input.council?.toUpperCase() === "CRM" ? "psiquiatra" : "psicólogo";
  const city = input.city?.trim();
  const terms: string[] = [];

  if (input.serviceScope !== "local") {
    terms.push(`${profession} online`);
  }
  if (city && input.serviceScope !== "online") {
    terms.push(`${profession} em ${city}`);
  }
  if (city && input.serviceScope === "online") {
    terms.push(`${profession} online ${city}`);
  }

  for (const area of input.areas) {
    const clean = area.trim().replace(/[.;]+$/, "");
    if (!clean || clean.length > 34) {
      continue;
    }
    terms.push(`terapia para ${lowerFirst(clean)}`);
    if (terms.length >= 6) {
      break;
    }
  }

  return [...new Set(terms)].slice(0, 6);
}

export function checkSearchTerms(terms: string[], text: string): SearchTerm[] {
  return terms.map((term) => ({ term, covered: isTermCovered(term, text) }));
}
