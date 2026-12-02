import type { CanonicalContentPackage } from "@/lib/ai-content/canonical-schema";

/**
 * Confere se os documentos parecem ser do mesmo profissional do perfil.
 * Evita aplicar ao site de alguém o conteúdo gerado com os PDFs de outra
 * pessoa (fácil de acontecer com muitos mentorados). Só avisa; não bloqueia.
 */

export type ProfileIdentity = {
  full_name?: string | null;
  professional_name?: string | null;
  council?: string | null;
  registration_number?: string | null;
};

const HONORIFICS = new Set(["dr", "dra", "psi", "prof", "profa", "psicologo", "psicologa"]);

function nameTokens(value: string | null | undefined): Set<string> {
  return new Set(
    (value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .split(/[^a-z]+/)
      .filter((word) => word.length > 2 && !HONORIFICS.has(word)),
  );
}

/** Registros como "CRP 06/12345" → "0612345", para comparar só os números. */
function registrationDigits(value: string | null | undefined): string | null {
  const match = (value ?? "").match(/\b(?:CRP|CRM)\b[^0-9]*([0-9][0-9./\s-]{1,14}[0-9])/i);
  if (!match) {
    return null;
  }
  const digits = match[1].replace(/\D/g, "");
  return digits.length >= 3 ? digits : null;
}

export function identityWarnings(
  pkg: CanonicalContentPackage,
  profile: ProfileIdentity,
): string[] {
  const warnings: string[] = [];

  const docName = pkg.professional_facts.display_name?.trim();
  const profileTokens = new Set([
    ...nameTokens(profile.professional_name),
    ...nameTokens(profile.full_name),
  ]);
  if (docName && profileTokens.size > 0) {
    const shared = [...nameTokens(docName)].some((word) => profileTokens.has(word));
    if (!shared) {
      const profileName =
        profile.professional_name?.trim() || profile.full_name?.trim() || "o perfil";
      warnings.push(
        `Os documentos falam de "${docName}", mas o perfil deste site é de "${profileName}".`,
      );
    }
  }

  const docRegistration = registrationDigits(pkg.professional_facts.credentials_summary);
  const profileRegistration = profile.registration_number
    ? profile.registration_number.replace(/\D/g, "")
    : null;
  if (
    docRegistration &&
    profileRegistration &&
    profileRegistration.length >= 3 &&
    docRegistration !== profileRegistration
  ) {
    const council = profile.council?.toUpperCase() ?? "Registro";
    warnings.push(
      `O registro citado nos documentos (${pkg.professional_facts.credentials_summary?.trim()}) é diferente do registro do perfil (${council} ${profile.registration_number?.trim()}).`,
    );
  }

  return warnings;
}

const STOPWORDS = new Set(["com", "das", "dos", "para", "por", "que", "uma", "seu", "sua"]);

function conceptTokens(value: string): string[] {
  return [
    ...new Set(
      value
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length >= 3 && !STOPWORDS.has(word)),
    ),
  ];
}

function mentions(text: string, tokens: string[]): boolean {
  if (tokens.length === 0) {
    return true;
  }
  const words = new Set(conceptTokens(text));
  const found = tokens.filter((token) => words.has(token)).length;
  return found >= Math.ceil((tokens.length * 2) / 3);
}

/**
 * A regra 17 pede o conceito característico explicado na Abertura e no Sobre.
 * O modelo às vezes esquece; aqui o sistema confere e avisa na revisão.
 */
export function conceptWarnings(pkg: CanonicalContentPackage): string[] {
  const concept = pkg.positioning.signature_concept?.name?.trim();
  if (!concept) {
    return [];
  }
  const tokens = conceptTokens(concept);
  const { hero, about } = pkg.site_copy;
  const missing = [
    mentions(`${hero.headline ?? ""} ${hero.support ?? ""}`, tokens) ? null : "Abertura",
    mentions(`${about.title ?? ""} ${about.body ?? ""}`, tokens) ? null : "Sobre",
  ].filter((place): place is string => place !== null);

  if (missing.length === 0) {
    return [];
  }
  return [
    `O conceito característico "${concept}" não aparece em ${missing.join(" nem em ")}. Vale incluí-lo no editor depois de aplicar, ou gerar de novo.`,
  ];
}

/**
 * Trechos que costumam ferir as regras de ética (11 e 13). O modelo às vezes
 * escapa; o sistema aponta na revisão para o profissional ajustar.
 */
const SENSITIVE_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\bespecialist[ao]s?\b|\bespecializad[oa]s?\b|\bespecializa[cç][aã]o em\b/i,
    reason: "\"especialista\" só com título registrado no conselho",
  },
  { pattern: /\bcura(r|do|da)?\b/i, reason: "promessa de cura" },
  { pattern: /\bgarant(ia|ido|ida|imos|o)\b/i, reason: "promessa de resultado" },
  {
    pattern: /antes que [^.!?]{0,40}(pior|agrav|tarde)/i,
    reason: "apelo ao medo",
  },
  {
    pattern: /\b(o|a) melhor (psic[oó]log|psiquiatr|profissional|terapeut)/i,
    reason: "afirmação de superioridade",
  },
  { pattern: /resultados? (r[aá]pid|imediat)/i, reason: "promessa de rapidez" },
];

function collectTexts(pkg: CanonicalContentPackage): Array<{ place: string; text: string }> {
  const copy = pkg.site_copy;
  const items: Array<{ place: string; text: string | null | undefined }> = [
    { place: "Abertura", text: [copy.hero.headline, copy.hero.support].join(" ") },
    { place: "Sobre", text: [copy.about.title, copy.about.body].join(" ") },
    {
      place: "Abordagem",
      text: copy.approach_pillars.map((item) => `${item.title} ${item.body}`).join(" "),
    },
    {
      place: "Serviços",
      text: copy.services.map((item) => `${item.title} ${item.body}`).join(" "),
    },
    {
      place: "Para quem",
      text: [copy.audience_section.title, copy.audience_section.body].join(" "),
    },
    {
      place: "Diferenciais",
      text: copy.recognition_items.map((item) => `${item.title} ${item.detail}`).join(" "),
    },
    {
      place: "Perguntas frequentes",
      text: copy.faq.map((item) => `${item.question} ${item.answer}`).join(" "),
    },
    { place: "Google", text: [copy.seo.title, copy.seo.description].join(" ") },
  ];
  return items
    .filter((item): item is { place: string; text: string } => Boolean(item.text?.trim()))
    .map((item) => ({ place: item.place, text: item.text }));
}

function excerpt(text: string, index: number, length: number): string {
  const start = Math.max(0, text.lastIndexOf(" ", Math.max(0, index - 30)) + 1);
  const end = Math.min(text.length, index + length + 40);
  return `${start > 0 ? "…" : ""}${text.slice(start, end).trim()}${end < text.length ? "…" : ""}`;
}

/** Abordagens que só podem aparecer como prática com formação citada (regra 27). */
const APPROACHES: Array<{ label: string; pattern: RegExp }> = [
  { label: "TCC", pattern: /\bTCC\b|cognitivo[- ]comportamental/i },
  { label: "DBT", pattern: /\bDBT\b|comportamental dial[eé]tica/i },
  { label: "ACT", pattern: /\bACT\b|aceita[cç][aã]o e compromisso/i },
  { label: "EMDR", pattern: /\bEMDR\b/i },
  { label: "Mindfulness", pattern: /mindfulness|aten[cç][aã]o plena/i },
  { label: "Terapia do Esquema", pattern: /terapia (do|de) esquemas?/i },
  { label: "Psicanálise", pattern: /psican[aá]lis/i },
  { label: "Gestalt", pattern: /gestalt/i },
];

/**
 * Abordagens citadas no texto do site que não aparecem na formação
 * extraída dos documentos. Pode ser prática real sem formação listada, mas
 * vale o profissional confirmar antes de publicar.
 */
function approachWarnings(pkg: CanonicalContentPackage): string[] {
  const education = [
    ...pkg.professional_facts.education,
    ...pkg.site_copy.education_items,
    ...(pkg.site_copy.professional_suggestions.education ?? []),
  ].join(" ");
  const copyText = collectTexts(pkg)
    .map((item) => item.text)
    .concat(pkg.site_copy.hero.badges)
    .join(" ");
  return APPROACHES.filter(
    ({ pattern }) => pattern.test(copyText) && !pattern.test(education),
  ).map(
    ({ label }) =>
      `${label} aparece no texto, mas não na formação encontrada nos PDFs. Se você usa como recurso, deixe claro que complementa a sua base (ex.: "TCC como base, com recursos de ${label}"); se for só estudo ou interesse, tire do texto.`,
  );
}

export function sensitiveCopyWarnings(pkg: CanonicalContentPackage): string[] {
  const warnings: string[] = [...approachWarnings(pkg)];
  for (const { place, text } of collectTexts(pkg)) {
    for (const { pattern, reason } of SENSITIVE_PATTERNS) {
      const match = pattern.exec(text);
      if (match) {
        warnings.push(`${place} (${reason}): "${excerpt(text, match.index, match[0].length)}"`);
      }
    }
  }
  return warnings.slice(0, 8);
}

/** Nome da parte (como em collectTexts) → chave da seção na revisão. */
const PLACE_TO_KEY: Record<string, string> = {
  Abertura: "hero",
  Sobre: "about",
  Abordagem: "approach",
  Serviços: "services",
  "Para quem": "audience",
  Diferenciais: "recognition",
  "Perguntas frequentes": "faq",
  Google: "seo",
};

/**
 * Os mesmos avisos de ética, abordagem e conceito, mas agrupados pela seção
 * onde aparecem: na revisão, cada aviso fica dentro do card que ele afeta.
 */
export function sectionReviewNotes(pkg: CanonicalContentPackage): Record<string, string[]> {
  const notes: Record<string, string[]> = {};
  const add = (key: string | undefined, text: string) => {
    if (!key) return;
    notes[key] = [...(notes[key] ?? []), text];
  };

  const texts = collectTexts(pkg);
  const heroBadges = pkg.site_copy.hero.badges.join(" ");

  // Abordagem citada sem formação nos PDFs (regra 27): avisa onde ela aparece.
  const education = [
    ...pkg.professional_facts.education,
    ...pkg.site_copy.education_items,
    ...(pkg.site_copy.professional_suggestions.education ?? []),
  ].join(" ");
  for (const { label, pattern } of APPROACHES) {
    if (pattern.test(education)) continue;
    const places = texts
      .filter((item) => pattern.test(item.place === "Abertura" ? `${item.text} ${heroBadges}` : item.text))
      .map((item) => item.place);
    if (places.length === 0 && pattern.test(heroBadges)) places.push("Abertura");
    for (const place of places) {
      add(
        PLACE_TO_KEY[place],
        `"${label}" aparece aqui, mas não na formação dos seus PDFs. Se você usa como recurso, deixe claro (ex.: "TCC como base, com recursos de ${label}"); se for só estudo ou interesse, tire do texto.`,
      );
    }
  }

  // Trechos que costumam ferir a ética profissional.
  for (const { place, text } of texts) {
    for (const { pattern, reason } of SENSITIVE_PATTERNS) {
      const match = pattern.exec(text);
      if (match) {
        add(
          PLACE_TO_KEY[place],
          `Cuidado com ${reason}: "${excerpt(text, match.index, match[0].length)}". Ajuste o trecho depois de aplicar ou deixe esta parte de fora.`,
        );
      }
    }
  }

  // Conceito característico que deveria estar na Abertura e no Sobre.
  const concept = pkg.positioning.signature_concept?.name?.trim();
  if (concept) {
    const tokens = conceptTokens(concept);
    const { hero, about } = pkg.site_copy;
    if (!mentions(`${hero.headline ?? ""} ${hero.support ?? ""}`, tokens)) {
      add("hero", `O seu conceito "${concept}" não aparece aqui. Vale incluí-lo depois de aplicar.`);
    }
    if (!mentions(`${about.title ?? ""} ${about.body ?? ""}`, tokens)) {
      add("about", `O seu conceito "${concept}" não aparece aqui. Vale incluí-lo depois de aplicar.`);
    }
  }

  return notes;
}

/**
 * O mesmo verificador de ética aplicado a um texto livre (ex.: artigo do
 * blog). Devolve o motivo e o trecho, para o profissional revisar.
 */
export function sensitivePhrases(
  text: string,
): Array<{ reason: string; excerpt: string }> {
  const found: Array<{ reason: string; excerpt: string }> = [];
  for (const { pattern, reason } of SENSITIVE_PATTERNS) {
    const match = pattern.exec(text);
    if (match) {
      found.push({ reason, excerpt: excerpt(text, match.index, match[0].length) });
    }
  }
  return found;
}
