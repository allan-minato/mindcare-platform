import {
  FI_CATS,
  FI_PERIODS,
  fiTotals,
  fiTotals2025,
  type FiCat,
  type FiPeriod,
} from "@/lib/gestao/financeiro-data";

import type { Entry } from "@/components/gestao/financeiro/ui";

export type Totals = { gross: number; net: number; cats: Record<FiCat, number> };

/** Soma o que foi lançado na demonstração (entra em novembro). */
export function extrasFrom(added: Entry[]): Totals {
  const extras: Totals = { gross: 0, net: 0, cats: { impostos: 0, funcionarios: 0, manutencao: 0, carreira: 0 } };
  for (const e of added) {
    if (e.kind === "receita") {
      extras.gross += e.value;
      extras.net += e.value;
    } else {
      extras.cats[e.kind] += e.value;
      extras.net -= e.value;
    }
  }
  return extras;
}

/** Totais do período escolhido, já com os lançamentos da demonstração. */
export function periodTotals(periodId: FiPeriod, added: Entry[]) {
  const period = FI_PERIODS.find((p) => p.id === periodId)!;
  const extras = extrasFrom(added);
  const base = fiTotals(period.months);
  const t: Totals = {
    gross: base.gross + extras.gross,
    net: base.net + extras.net,
    cats: Object.fromEntries(FI_CATS.map((c) => [c.id, base.cats[c.id] + extras.cats[c.id]])) as Record<FiCat, number>,
  };
  const prev = period.prev ? fiTotals(period.prev) : null;
  const lastYear = fiTotals2025(period.months);
  return { period, extras, t, prev, lastYear };
}
