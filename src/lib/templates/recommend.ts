import type { CanonicalContentPackage } from "@/lib/ai-content/canonical-schema";
import type { TemplateKey } from "@/lib/templates/registry";

/**
 * Recomenda o modelo do site a partir do que a geração já leu dos PDFs
 * (tom de voz, notas de estilo, como a marca quer ser percebida).
 * Regra fixa, sem chamar a IA de novo: custo zero e resultado explicável.
 */

type Signal = { stem: string; label: string };

const SIGNALS: Record<TemplateKey, Signal[]> = {
  acolhedor: [
    { stem: "acolh", label: "acolhedor" },
    { stem: "human", label: "humano" },
    { stem: "afet", label: "afetivo" },
    { stem: "calor", label: "caloroso" },
    { stem: "calid", label: "caloroso" },
    { stem: "cuidad", label: "cuidadoso" },
    { stem: "gentil", label: "gentil" },
    { stem: "sensív", label: "sensível" },
    { stem: "sensiv", label: "sensível" },
    { stem: "empát", label: "empático" },
    { stem: "empat", label: "empático" },
    { stem: "próxim", label: "próximo" },
    { stem: "proxim", label: "próximo" },
    { stem: "leve", label: "leve" },
    { stem: "delicad", label: "delicado" },
    { stem: "segur", label: "seguro" },
  ],
  minimalista: [
    { stem: "objetiv", label: "objetivo" },
    { stem: "clar", label: "claro" },
    { stem: "diret", label: "direto" },
    { stem: "prátic", label: "prático" },
    { stem: "pratic", label: "prático" },
    { stem: "modern", label: "moderno" },
    { stem: "simples", label: "simples" },
    { stem: "técnic", label: "técnico" },
    { stem: "tecnic", label: "técnico" },
    { stem: "científ", label: "científico" },
    { stem: "cientif", label: "científico" },
    { stem: "evidênc", label: "baseado em evidências" },
    { stem: "evidenc", label: "baseado em evidências" },
    { stem: "didát", label: "didático" },
    { stem: "didat", label: "didático" },
    { stem: "racional", label: "racional" },
  ],
  premium: [
    { stem: "sofistic", label: "sofisticado" },
    { stem: "exclusiv", label: "exclusivo" },
    { stem: "elegan", label: "elegante" },
    { stem: "refin", label: "refinado" },
    { stem: "premium", label: "premium" },
    { stem: "luxo", label: "luxuoso" },
    { stem: "alto padr", label: "alto padrão" },
    { stem: "executiv", label: "executivo" },
    { stem: "requint", label: "requintado" },
    { stem: "autorid", label: "autoridade" },
    { stem: "discre", label: "discreto" },
    { stem: "sóbri", label: "sóbrio" },
    { stem: "sobri", label: "sóbrio" },
  ],
  assinatura: [
    { stem: "marca", label: "marcante" },
    { stem: "identidade", label: "autoral" },
    { stem: "autor", label: "autoral" },
    { stem: "posicion", label: "bem posicionado" },
    { stem: "consisten", label: "consistente" },
    { stem: "reconhec", label: "reconhecível" },
    { stem: "memorá", label: "memorável" },
    { stem: "memora", label: "memorável" },
    { stem: "assinatura", label: "marcante" },
    { stem: "personalidade", label: "com personalidade" },
    { stem: "único", label: "único" },
    { stem: "unico", label: "único" },
  ],
  revista: [
    { stem: "conteúdo", label: "voltado a conteúdo" },
    { stem: "conteudo", label: "voltado a conteúdo" },
    { stem: "educa", label: "educativo" },
    { stem: "didát", label: "didático" },
    { stem: "didat", label: "didático" },
    { stem: "informa", label: "informativo" },
    { stem: "científic", label: "científico" },
    { stem: "cientific", label: "científico" },
    { stem: "evidênc", label: "baseado em evidências" },
    { stem: "evidenc", label: "baseado em evidências" },
    { stem: "contemporâ", label: "contemporâneo" },
    { stem: "contempora", label: "contemporâneo" },
    { stem: "modern", label: "moderno" },
    { stem: "referênc", label: "de referência" },
    { stem: "divulga", label: "de divulgação" },
    { stem: "editorial", label: "editorial" },
  ],
};

export type TemplateRecommendation = {
  key: TemplateKey;
  /** Frase curta do porquê, para mostrar ao profissional. */
  reason: string;
  /** Palavras dos documentos que pesaram na escolha. */
  matched: string[];
};

function normalize(text: string) {
  return text.toLowerCase();
}

type RecommendInput = Pick<CanonicalContentPackage, "voice" | "positioning"> | null | undefined;

export type TemplateScore = { key: TemplateKey; score: number; matched: string[] };

/**
 * Todos os modelos, do que mais combina com os PDFs ao que menos combina.
 * Empates ficam na ordem do registro de modelos.
 */
export function rankTemplates(pkg: RecommendInput, options: { hasLogo?: boolean } = {}): TemplateScore[] {
  const scores = scoreTemplates(pkg, options);
  const top = recommendTemplate(pkg, options).key;
  return [...scores].sort((a, b) =>
    a.key === top ? -1 : b.key === top ? 1 : b.score - a.score,
  );
}

function scoreTemplates(pkg: RecommendInput, options: { hasLogo?: boolean }): TemplateScore[] {
  const keys = Object.keys(SIGNALS) as TemplateKey[];
  if (!pkg) {
    return keys.map((key) => ({ key, score: key === "assinatura" && options.hasLogo ? 3 : 0, matched: [] }));
  }
  const weighted: Array<{ text: string; weight: number }> = [
    ...pkg.voice.tone_keywords.map((text) => ({ text, weight: 3 })),
    { text: pkg.voice.style_notes ?? "", weight: 1 },
    ...pkg.positioning.perception_goals.map((text) => ({ text, weight: 2 })),
    { text: pkg.positioning.brand_promise ?? "", weight: 1 },
  ].map((item) => ({ ...item, text: normalize(item.text) }));

  return keys.map((key) => {
    const matched = new Set<string>();
    let score = 0;
    for (const signal of SIGNALS[key]) {
      for (const item of weighted) {
        if (item.text.includes(signal.stem)) {
          score += item.weight;
          matched.add(signal.label);
        }
      }
    }
    if (key === "assinatura" && options.hasLogo) score += 3;
    return { key, score, matched: [...matched] };
  });
}

export function recommendTemplate(
  pkg: RecommendInput,
  options: { hasLogo?: boolean } = {},
): TemplateRecommendation {
  const logoPick: TemplateRecommendation = {
    key: "assinatura",
    reason: "Você já tem um logo: este modelo dá destaque a ele em todo o site.",
    matched: [],
  };
  const fallback: TemplateRecommendation = {
    key: "acolhedor",
    reason: "É o modelo mais usado em consultórios: tons quentes e leitura tranquila.",
    matched: [],
  };
  if (!pkg) return options.hasLogo ? logoPick : fallback;

  // O tom de voz pesa mais; estilo e percepção desejada completam.
  const weighted: Array<{ text: string; weight: number }> = [
    ...pkg.voice.tone_keywords.map((text) => ({ text, weight: 3 })),
    { text: pkg.voice.style_notes ?? "", weight: 1 },
    ...pkg.positioning.perception_goals.map((text) => ({ text, weight: 2 })),
    { text: pkg.positioning.brand_promise ?? "", weight: 1 },
  ].map((item) => ({ ...item, text: normalize(item.text) }));

  const scores = (Object.keys(SIGNALS) as TemplateKey[]).map((key) => {
    const matched = new Set<string>();
    let score = 0;
    for (const signal of SIGNALS[key]) {
      for (const item of weighted) {
        if (item.text.includes(signal.stem)) {
          score += item.weight;
          matched.add(signal.label);
        }
      }
    }
    return { key, score, matched: [...matched] };
  });

  // Quem já tem logo ganha um empurrão para o modelo que valoriza a marca.
  if (options.hasLogo) {
    const signature = scores.find((item) => item.key === "assinatura");
    if (signature) signature.score += 3;
  }

  scores.sort((a, b) => b.score - a.score);
  const best = scores[0];
  if (!best || best.score === 0) return fallback;
  if (best.key === "assinatura" && best.matched.length === 0) return logoPick;

  const words = best.matched.slice(0, 3);
  const list =
    words.length > 1 ? `${words.slice(0, -1).join(", ")} e ${words[words.length - 1]}` : words[0];
  return {
    key: best.key,
    reason: `Seus documentos descrevem uma marca de tom ${list}.`,
    matched: best.matched,
  };
}
