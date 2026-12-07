/**
 * Contato da equipe MindCare, usado na página inicial (pedido de acesso) e na
 * Central BETA (interesse nos módulos).
 *
 * ATENÇÃO: número e e-mail FICTÍCIOS por enquanto. Troque aqui pelos reais
 * antes de divulgar; todas as telas leem deste arquivo.
 */
export const TEAM_WHATSAPP_DIGITS = "5511900000000";
export const TEAM_WHATSAPP_LABEL = "(11) 90000-0000";
export const TEAM_EMAIL = "contato@mindcare.com.br";

export function teamWhatsappHref(message: string) {
  return `https://wa.me/${TEAM_WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`;
}

export function teamEmailHref(subject: string, body?: string) {
  const params = new URLSearchParams({ subject });
  if (body) params.set("body", body);
  // URLSearchParams usa "+" para espaço; clientes de e-mail esperam %20.
  return `mailto:${TEAM_EMAIL}?${params.toString().replace(/\+/g, "%20")}`;
}
