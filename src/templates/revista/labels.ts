import type { ModuleKey } from "@/modules/registry";

/**
 * Nome de cada seção no modelo Revista: vira o rótulo acima do título e o
 * item do índice "Nesta página", como as editorias de uma revista.
 */
export const REVISTA_CHAPTERS: Partial<Record<ModuleKey, string>> = {
  recognition: "Diferenciais",
  about: "Perfil",
  approach: "Abordagem",
  services: "Atendimentos",
  specialties: "Áreas de atuação",
  how_it_works: "Primeiros passos",
  location: "Modalidades",
  audience: "Para quem",
  education: "Formação",
  faq: "Dúvidas",
  contact: "Contato",
};

/** Itens que entram no índice da abertura (os demais só têm rótulo). */
export const REVISTA_INDEX_MODULES: ModuleKey[] = [
  "about",
  "approach",
  "services",
  "how_it_works",
  "location",
  "faq",
  "contact",
];

/** Id da seção de artigos na página inicial. */
export const REVISTA_READING_ID = "leituras";
