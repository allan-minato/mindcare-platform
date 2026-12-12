/* ==========================================================================
   Livro-caixa do Financeiro (uso do dia a dia, salvo no navegador)
   Funções puras: lançamentos, despesas fixas que entram sozinhas no dia
   certo, totais por mês e os dados de exemplo para a apresentação.
   Nada aqui fala com o banco nem com a OpenAI.
   ========================================================================== */

import {
  FI_GROSS,
  FI_GROSS_2025,
  FI_ITEMS,
  FI_PATIENTS,
  FI_RECURRING,
  fiCarneLeao,
  type FiCat,
} from "@/lib/gestao/financeiro-data";

/** Famílias do livro-caixa: as da demonstração + "outros" (contador, conselho, cartão…). */
export type LedgerCat = FiCat | "outros";
export type ExpenseKind = Exclude<LedgerCat, "impostos">;
export type EntryKind = "receita" | ExpenseKind;
/** De onde veio a receita. Convênio (pessoa jurídica) fica fora do carnê-leão. */
export type IncomeSource = "particular" | "convenio" | "pacote";

/** Um lançamento. `date` no formato AAAA-MM-DD. */
export type LedgerEntry = {
  id: string;
  date: string;
  label: string;
  kind: EntryKind;
  value: number;
  /** Só receitas: particular (padrão), convênio ou pacote. */
  source?: IncomeSource;
  /** Veio de uma despesa fixa (gerado sozinho no mês). */
  fixedId?: string;
  /** Despesa fixa de valor variável ainda não confirmada no mês. */
  estimated?: boolean;
};

/** Despesa que se repete todo mês. `since` no formato AAAA-MM. */
export type FixedExpense = {
  id: string;
  label: string;
  kind: ExpenseKind;
  value: number;
  day: number;
  active: boolean;
  since: string;
  /** Valor muda todo mês (luz, água): entra como estimado até confirmar. */
  variable?: boolean;
};

export type LedgerData = {
  entries: LedgerEntry[];
  fixed: FixedExpense[];
  /** Lançamentos de despesa fixa apagados ou editados ("fixedId:AAAA-MM"). */
  skipped: string[];
  goal: number;
  careerBudget: number;
  /** Recibos marcados como emitidos. */
  receipts: string[];
};

export type LedgerMode = "exemplo" | "real";

export type LedgerStore = {
  v: 1;
  mode: LedgerMode;
  exemplo: LedgerData | null;
  real: LedgerData | null;
};

export type Totals = {
  gross: number;
  net: number;
  cats: Record<LedgerCat, number>;
  /** Receita de convênio (fora da base do carnê-leão). */
  convenio: number;
};

export const emptyCats = (): Record<LedgerCat, number> => ({ impostos: 0, funcionarios: 0, manutencao: 0, carreira: 0, outros: 0 });

/* --------------------------------------------------------------------------
   Datas
   -------------------------------------------------------------------------- */
const MONTH_SHORT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
const MONTH_FULL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

const pad = (n: number) => String(n).padStart(2, "0");

export const ymOf = (date: string) => date.slice(0, 7);
export const ymYear = (ym: string) => Number(ym.slice(0, 4));
export const ymMonth = (ym: string) => Number(ym.slice(5, 7)) - 1;
export const makeYm = (year: number, month0: number) => `${year}-${pad(month0 + 1)}`;

export function addMonths(ym: string, n: number) {
  const total = ymYear(ym) * 12 + ymMonth(ym) + n;
  return makeYm(Math.floor(total / 12), ((total % 12) + 12) % 12);
}

export const monthShort = (ym: string) => MONTH_SHORT[ymMonth(ym)]!;
export const monthName = (ym: string) => MONTH_FULL[ymMonth(ym)]!;
export const monthTitle = (ym: string) => `${monthName(ym).charAt(0).toUpperCase()}${monthName(ym).slice(1)} de ${ymYear(ym)}`;

export function daysIn(ym: string) {
  return new Date(ymYear(ym), ymMonth(ym) + 1, 0).getDate();
}

export function dayMonth(date: string) {
  return `${date.slice(8, 10)}/${date.slice(5, 7)}`;
}

/** "Hoje" do livro: nos exemplos o relógio fica em 30/11/2026. */
export function ledgerToday(mode: LedgerMode, now: Date = new Date()) {
  if (mode === "exemplo") return "2026-11-30";
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Meses de um período terminando em `ym`. */
export function periodMonths(ym: string, period: "mes" | "tri" | "ano") {
  if (period === "mes") return [ym];
  if (period === "tri") return [addMonths(ym, -2), addMonths(ym, -1), ym];
  return Array.from({ length: ymMonth(ym) + 1 }, (_, i) => makeYm(ymYear(ym), i));
}

/* --------------------------------------------------------------------------
   Lançamentos efetivos (os seus + as despesas fixas já vencidas)
   -------------------------------------------------------------------------- */
export function allEntries(data: LedgerData, today: string): LedgerEntry[] {
  const todayYm = ymOf(today);
  const todayDay = Number(today.slice(8, 10));
  const generated: LedgerEntry[] = [];
  for (const f of data.fixed) {
    for (let ym = f.since; ym <= todayYm; ym = addMonths(ym, 1)) {
      // Pausada: não entra mais do mês atual em diante.
      if (!f.active && ym >= todayYm) break;
      const day = Math.min(f.day, daysIn(ym));
      if (ym === todayYm && day > todayDay) break;
      const key = `${f.id}:${ym}`;
      if (data.skipped.includes(key)) continue;
      generated.push({
        id: `fx:${key}`,
        date: `${ym}-${pad(day)}`,
        label: f.label,
        kind: f.kind,
        value: f.value,
        fixedId: f.id,
        // Só o mês corrente pede confirmação; os anteriores ficam como estão.
        ...(f.variable && ym === todayYm ? { estimated: true } : {}),
      });
    }
  }
  return [...data.entries, ...generated].sort((a, b) => (a.date === b.date ? a.id.localeCompare(b.id) : b.date.localeCompare(a.date)));
}

/** Base do carnê-leão de um mês: receita de pessoa física − despesas dedutíveis. */
export function carneInputs(t: Pick<Totals, "gross" | "convenio" | "cats">) {
  // Estimativa conservadora: só equipe e clínica contam como dedutíveis.
  return { pf: t.gross - t.convenio, deductible: t.cats.funcionarios + t.cats.manutencao };
}

/** Totais de um mês. Impostos = carnê-leão estimado do mês. */
export function monthTotals(entries: LedgerEntry[], ym: string): Totals {
  const cats = emptyCats();
  let gross = 0;
  let convenio = 0;
  for (const e of entries) {
    if (ymOf(e.date) !== ym) continue;
    if (e.kind === "receita") {
      gross += e.value;
      if (e.source === "convenio") convenio += e.value;
    } else cats[e.kind] += e.value;
  }
  const c = carneInputs({ gross, convenio, cats });
  cats.impostos = Math.round(fiCarneLeao(c.pf, c.deductible).tax);
  const net = gross - cats.impostos - cats.funcionarios - cats.manutencao - cats.carreira - cats.outros;
  return { gross, cats, net, convenio };
}

export function sumTotals(entries: LedgerEntry[], months: string[]): Totals {
  const sum: Totals = { gross: 0, net: 0, cats: emptyCats(), convenio: 0 };
  for (const ym of months) {
    const m = monthTotals(entries, ym);
    sum.gross += m.gross;
    sum.net += m.net;
    sum.convenio += m.convenio;
    for (const k of Object.keys(sum.cats) as LedgerCat[]) sum.cats[k] += m.cats[k];
  }
  return sum;
}

export function hasEntries(entries: LedgerEntry[], months: string[]) {
  return entries.some((e) => months.includes(ymOf(e.date)));
}

/** Soma por descrição de um tipo, no período (para listas e detalhes). */
export function itemsBy(entries: LedgerEntry[], months: string[], kind: EntryKind) {
  const map = new Map<string, { label: string; value: number; count: number; fixed: boolean }>();
  for (const e of entries) {
    if (e.kind !== kind || !months.includes(ymOf(e.date))) continue;
    const cur = map.get(e.label) ?? { label: e.label, value: 0, count: 0, fixed: false };
    cur.value += e.value;
    cur.count += 1;
    cur.fixed ||= Boolean(e.fixedId);
    map.set(e.label, cur);
  }
  return [...map.values()].sort((a, b) => b.value - a.value);
}

/* --------------------------------------------------------------------------
   Começos: vazio (uso real) e exemplos (apresentação)
   -------------------------------------------------------------------------- */
export function emptyLedger(): LedgerData {
  return { entries: [], fixed: [], skipped: [], goal: 6000, careerBudget: 12000, receipts: [] };
}

const WEEK_DAYS = [7, 14, 21, 28];

function weeklyIncome(ym: string, gross: number, prefix: string): LedgerEntry[] {
  const part = Math.round(gross / 4 / 50) * 50;
  return WEEK_DAYS.map((d, i) => ({
    id: `${prefix}-${ym}-${d}`,
    date: `${ym}-${pad(d)}`,
    label: "Sessões da semana",
    kind: "receita" as const,
    value: i === 3 ? gross - part * 3 : part,
  }));
}

export function exampleLedger(): LedgerData {
  const entries: LedgerEntry[] = [];
  // 2026: receitas semanais e as despesas que não se repetem.
  FI_GROSS.forEach((gross, i) => {
    const ym = makeYm(2026, i);
    entries.push(...weeklyIncome(ym, gross, "ex"));
    for (const item of FI_ITEMS) {
      const constant = item.values.every((v) => v > 0 && v === item.values[0]);
      const value = item.values[i]!;
      if (constant || !value) continue;
      entries.push({ id: `ex-${ym}-${item.label}`, date: `${ym}-20`, label: item.label, kind: item.cat, value });
    }
  });
  // Outras despesas e receitas de convênio/pacote, para o exemplo ficar realista.
  for (let i = 0; i < FI_GROSS.length; i++) {
    const ym = makeYm(2026, i);
    entries.push({ id: `ex-${ym}-contador`, date: `${ym}-10`, label: "Contador", kind: "outros", value: 250 });
    entries.push({ id: `ex-${ym}-cartao`, date: `${ym}-28`, label: "Taxa da maquininha", kind: "outros", value: 90 + (i % 3) * 15 });
  }
  entries.push({ id: "ex-2026-03-crm", date: "2026-03-31", label: "Anuidade do conselho", kind: "outros", value: 780 });
  for (const e of entries) {
    if (e.kind !== "receita" || !e.id.startsWith("ex-2026")) continue;
    if (e.date.endsWith("-07")) Object.assign(e, { source: "pacote", label: "Pacotes mensais" });
    if (e.date.endsWith("-21")) Object.assign(e, { source: "convenio", label: "Repasse do convênio" });
  }
  // 2025: para comparar com o mesmo período do ano anterior.
  FI_GROSS_2025.forEach((gross, i) => entries.push(...weeklyIncome(makeYm(2025, i), gross, "ex25")));
  entries.push(...weeklyIncome("2025-12", 11900, "ex25"));
  entries.push(
    { id: "ex25-ferias", date: "2025-04-18", label: "Curso de terapia do esquema", kind: "carreira", value: 900 },
    { id: "ex25-reparo", date: "2025-07-12", label: "Reparos e equipamentos", kind: "manutencao", value: 380 },
    { id: "ex25-congresso", date: "2025-09-20", label: "Congressos e eventos", kind: "carreira", value: 1100 },
    { id: "ex25-13a", date: "2025-11-28", label: "13º salário", kind: "funcionarios", value: 880 },
    { id: "ex25-13b", date: "2025-12-19", label: "13º salário", kind: "funcionarios", value: 880 },
  );
  const fixed: FixedExpense[] = FI_RECURRING.map((r, i) => ({
    id: `fx${i}`,
    label: r.label,
    kind: r.cat,
    value: r.value,
    day: r.day,
    active: true,
    since: "2025-01",
    ...(/luz|água|agua|internet|telefone/i.test(r.label) ? { variable: true } : {}),
  }));
  return {
    entries,
    fixed,
    skipped: [],
    goal: 6000,
    careerBudget: 12000,
    receipts: FI_PATIENTS.filter((p) => p.issued).map((p) => `p:${p.id}`),
  };
}

export function initialStore(): LedgerStore {
  return { v: 1, mode: "exemplo", exemplo: null, real: null };
}

/** Lê o que veio do navegador; qualquer coisa estranha volta ao começo. */
export function parseStore(raw: string | null): LedgerStore {
  if (!raw) return initialStore();
  try {
    const s = JSON.parse(raw) as Partial<LedgerStore>;
    if (s?.v !== 1 || (s.mode !== "exemplo" && s.mode !== "real")) return initialStore();
    const ok = (d: unknown): d is LedgerData =>
      !!d && typeof d === "object" && Array.isArray((d as LedgerData).entries) && Array.isArray((d as LedgerData).fixed);
    const fill = (d: LedgerData): LedgerData => ({ ...emptyLedger(), ...d });
    return { v: 1, mode: s.mode, exemplo: ok(s.exemplo) ? fill(s.exemplo) : null, real: ok(s.real) ? fill(s.real) : null };
  } catch {
    return initialStore();
  }
}

export function newId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
