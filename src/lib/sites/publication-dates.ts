/** Datas do pedido de publicação: prazo em dias úteis e formatos em pt-BR (fuso de São Paulo). */

export const TIME_ZONE = "America/Sao_Paulo";
/** Mesmo prazo de PUBLISH_SLA_BUSINESS_DAYS (aquele módulo é só do servidor). */
export const SLA_BUSINESS_DAYS = 2;

/** Data (no fuso de São Paulo) somada de N dias úteis, sem sábado e domingo. */
export function addBusinessDays(iso: string, days: number): Date {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
  const [year, month, day] = parts.split("-").map(Number);
  // Meio-dia UTC: a data não "pula" de dia ao formatar no fuso de São Paulo.
  const date = new Date(Date.UTC(year, month - 1, day, 12));
  let added = 0;
  while (added < days) {
    date.setUTCDate(date.getUTCDate() + 1);
    const weekday = date.getUTCDay();
    if (weekday !== 0 && weekday !== 6) added += 1;
  }
  return date;
}

/** Dias úteis de hoje (São Paulo) até a data, sem contar hoje. */
export function businessDaysUntil(due: Date): number {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [year, month, day] = today.split("-").map(Number);
  const cursor = new Date(Date.UTC(year, month - 1, day, 12));
  let days = 0;
  while (cursor.getTime() < due.getTime()) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    const weekday = cursor.getUTCDay();
    if (weekday !== 0 && weekday !== 6) days += 1;
  }
  return days;
}

export function formatSentAt(iso: string) {
  const date = new Date(iso);
  const day = formatDay(date);
  const time = new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  return `${day}, às ${time}`;
}

/** O prazo (fim do dia) já passou? */
export function isPastDue(due: Date) {
  return due.getTime() + 12 * 60 * 60 * 1000 < Date.now();
}

export function formatDay(date: Date, withWeekday = false) {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: TIME_ZONE,
    weekday: withWeekday ? "long" : undefined,
    day: "numeric",
    month: "short",
  })
    .format(date)
    .replace(".", "");
}
