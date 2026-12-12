import { FI_DEC, fiCarneLeao } from "@/lib/gestao/financeiro-data";
import {
  addMonths,
  makeYm,
  monthName,
  monthShort,
  monthTotals,
  periodMonths,
  sumTotals,
  ymMonth,
  ymYear,
  type FixedExpense,
  type LedgerEntry,
  type LedgerMode,
} from "@/lib/gestao/financeiro-ledger";

export type { Totals } from "@/lib/gestao/financeiro-ledger";

export type PeriodId = "mes" | "tri" | "ano";

export type Period = {
  id: PeriodId;
  ym: string;
  months: string[];
  prev: string[] | null;
  lastYear: string[];
  /** "novembro", "set a nov", "jan a nov" */
  name: string;
  prevName: string;
  lastYearName: string;
};

const short = (ym: string) => monthShort(ym).toLowerCase();
const span = (months: string[]) => (months.length === 1 ? monthName(months[0]!) : `${short(months[0]!)} a ${short(months[months.length - 1]!)}`);

export function buildPeriod(ym: string, id: PeriodId): Period {
  const months = periodMonths(ym, id);
  const prev = id === "ano" ? null : months.map((m) => addMonths(m, -months.length));
  const lastYear = months.map((m) => addMonths(m, -12));
  return {
    id,
    ym,
    months,
    prev,
    lastYear,
    name: span(months),
    prevName: prev ? span(prev) : "",
    lastYearName: `${span(lastYear)} de ${ymYear(lastYear[0]!)}`,
  };
}

export type ChartMonth = { ym: string; label: string; gross: number; net: number };

/** Números da tela para o mês e o período escolhidos. */
export function buildModel(entries: LedgerEntry[], ym: string, periodId: PeriodId, todayYm: string) {
  const period = buildPeriod(ym, periodId);
  const t = sumTotals(entries, period.months);
  const prev = period.prev ? sumTotals(entries, period.prev) : null;
  const lastYear = sumTotals(entries, period.lastYear);
  const year = ymYear(ym);
  const lastMonth = year === ymYear(todayYm) ? ymMonth(todayYm) : 11;
  const chart: ChartMonth[] = Array.from({ length: lastMonth + 1 }, (_, i) => {
    const m = makeYm(year, i);
    const tot = monthTotals(entries, m);
    return { ym: m, label: monthShort(m), gross: tot.gross, net: tot.net };
  });
  const highlight = chart.map((c, i) => (period.months.includes(c.ym) ? i : -1)).filter((i) => i >= 0);
  return { period, t, prev, lastYear, chart, highlight, year };
}

export type Model = ReturnType<typeof buildModel>;

/** Previsão do mês seguinte: média recente − despesas fixas − extras conhecidos. */
export function forecastNext(entries: LedgerEntry[], fixed: FixedExpense[], todayYm: string, mode: LedgerMode) {
  const ym = addMonths(todayYm, 1);
  // Nos exemplos novembro já fechou; no uso real o mês atual ainda está correndo.
  let base = periodMonths(mode === "exemplo" ? todayYm : addMonths(todayYm, -1), "tri");
  let recent = sumTotals(entries, base);
  // Começando agora: usa o próprio mês enquanto não há histórico.
  if (!recent.gross) {
    base = [todayYm];
    recent = sumTotals(entries, base);
  }
  const gross = Math.round(recent.gross / base.length / 50) * 50;
  const active = fixed.filter((f) => f.active);
  const fixedTotal = active.reduce((s, f) => s + f.value, 0);
  const deductible = active.filter((f) => f.kind !== "carreira").reduce((s, f) => s + f.value, 0);
  const extras =
    mode === "exemplo" ? FI_DEC.extras.map((e) => ({ label: e.label, value: e.value })) : ([] as { label: string; value: number }[]);
  const extrasTotal = extras.reduce((s, e) => s + e.value, 0);
  const taxes = Math.round(fiCarneLeao(gross, deductible).tax);
  const net = gross - taxes - fixedTotal - extrasTotal;
  const swing = Math.round(gross * 0.06);
  return { ym, gross, taxes, fixed: fixedTotal, extras, net, low: net - swing, high: net + swing, hasBase: recent.gross > 0 };
}
