/* Dados de demonstração do Financeiro (consultório fictício, meses fechados
   de 2026). Determinísticos: nada aqui chama a OpenAI nem o banco. Usados
   pela tela /app/financeiro e pela demonstração BETA. */

export type FiCat = "impostos" | "funcionarios" | "manutencao" | "carreira";
export type FiPeriod = "mes" | "tri" | "ano";

export const FI_MONTH_LABELS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov"];
export const FI_GROSS = [10200, 10600, 11400, 11100, 11800, 11500, 11900, 12400, 12100, 13200, 13800];
export const FI_TAX_RATE = 0.075;

const fiEvery = (v: number) => FI_MONTH_LABELS.map(() => v);
const fiOnly = (values: Record<number, number>) => FI_MONTH_LABELS.map((_, i) => values[i] ?? 0);

export const FI_ITEMS: { cat: Exclude<FiCat, "impostos">; label: string; note: string; values: number[] }[] = [
  { cat: "funcionarios", label: "Secretária (meio período)", note: "Salário mensal", values: fiEvery(1900) },
  { cat: "funcionarios", label: "Encargos e benefícios", note: "INSS, FGTS e vale-transporte", values: fiEvery(380) },
  { cat: "funcionarios", label: "13º salário", note: "1ª parcela em novembro", values: fiOnly({ 10: 950 }) },
  { cat: "manutencao", label: "Aluguel da sala", note: "Contrato até 2027", values: fiEvery(1800) },
  { cat: "manutencao", label: "Condomínio e IPTU", note: "Mensal", values: fiEvery(420) },
  { cat: "manutencao", label: "Limpeza", note: "Duas vezes por semana", values: fiEvery(320) },
  { cat: "manutencao", label: "Luz, água e internet", note: "Mensal", values: fiEvery(260) },
  { cat: "manutencao", label: "Sistemas (MindCare e outros)", note: "Assinaturas", values: fiEvery(140) },
  { cat: "manutencao", label: "Reparos e equipamentos", note: "Ar-condicionado em março, pintura em agosto", values: fiOnly({ 2: 600, 7: 450 }) },
  { cat: "carreira", label: "Supervisão clínica", note: "Quinzenal", values: fiEvery(350) },
  { cat: "carreira", label: "Cursos e formações", note: "Formação em TCC, parcelada", values: fiOnly({ 1: 1200, 2: 600, 3: 600, 4: 600, 5: 600, 6: 600, 10: 600 }) },
  { cat: "carreira", label: "Congressos e eventos", note: "Congresso de setembro", values: fiOnly({ 8: 1450 }) },
  { cat: "carreira", label: "Livros e assinaturas", note: "Material técnico", values: fiOnly({ 4: 120, 9: 380 }) },
];

export const FI_CATS: { id: FiCat; label: string; short: string; color: string }[] = [
  { id: "impostos", label: "Impostos e taxas", short: "Impostos", color: "#b9b2a6" },
  { id: "funcionarios", label: "Despesas com funcionários", short: "Funcionários", color: "#c98a5a" },
  { id: "manutencao", label: "Manutenção da clínica", short: "Manutenção", color: "#7d8fa6" },
  { id: "carreira", label: "Investimento na carreira", short: "Carreira", color: "#9a7bb0" },
];

export const FI_PERIODS: { id: FiPeriod; label: string; months: number[]; prev: number[] | null; name: string; prevName: string }[] = [
  { id: "mes", label: "Novembro", months: [10], prev: [9], name: "novembro", prevName: "outubro" },
  { id: "tri", label: "Últimos 3 meses", months: [8, 9, 10], prev: [5, 6, 7], name: "set a nov", prevName: "jun a ago" },
  { id: "ano", label: "2026 até agora", months: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], prev: null, name: "jan a nov", prevName: "" },
];

export function fiMonth(i: number) {
  const gross = FI_GROSS[i];
  const cats: Record<FiCat, number> = { impostos: Math.round(gross * FI_TAX_RATE), funcionarios: 0, manutencao: 0, carreira: 0 };
  for (const item of FI_ITEMS) cats[item.cat] += item.values[i];
  const net = gross - cats.impostos - cats.funcionarios - cats.manutencao - cats.carreira;
  return { gross, cats, net };
}

export function fiTotals(months: number[]) {
  const sum = { gross: 0, net: 0, cats: { impostos: 0, funcionarios: 0, manutencao: 0, carreira: 0 } as Record<FiCat, number> };
  for (const i of months) {
    const m = fiMonth(i);
    sum.gross += m.gross;
    sum.net += m.net;
    for (const c of FI_CATS) sum.cats[c.id] += m.cats[c.id];
  }
  return sum;
}

export function fiPct(part: number, whole: number) {
  return whole ? Math.round((part / whole) * 100) : 0;
}

/* --------------------------------------------------------------------------
   Comparação: o mesmo consultório em 2025 (bruto menor, despesas parecidas)
   -------------------------------------------------------------------------- */
export const FI_GROSS_2025 = [8900, 9300, 9800, 9600, 10100, 9900, 10300, 10800, 10500, 11200, 11600];

export function fiMonth2025(i: number) {
  const gross = FI_GROSS_2025[i]!;
  const cats: Record<FiCat, number> = {
    impostos: Math.round(gross * FI_TAX_RATE),
    funcionarios: 2150 + (i === 10 ? 880 : 0),
    manutencao: 2580 + (i === 6 ? 380 : 0),
    carreira: 350 + (i === 3 ? 900 : 0) + (i === 8 ? 1100 : 0),
  };
  const net = gross - cats.impostos - cats.funcionarios - cats.manutencao - cats.carreira;
  return { gross, cats, net };
}

export function fiTotals2025(months: number[]) {
  const sum = { gross: 0, net: 0, cats: { impostos: 0, funcionarios: 0, manutencao: 0, carreira: 0 } as Record<FiCat, number> };
  for (const i of months) {
    const m = fiMonth2025(i);
    sum.gross += m.gross;
    sum.net += m.net;
    for (const c of FI_CATS) sum.cats[c.id] += m.cats[c.id];
  }
  return sum;
}

/* --------------------------------------------------------------------------
   Agenda → financeiro (novembro) e previsão de dezembro
   -------------------------------------------------------------------------- */
export const FI_SESSION_PRICE = 300;

export const FI_AGENDA_NOV = {
  done: 46,
  toReceive: [
    { patient: "Rafael Moreira", date: "27/11", value: 300 },
    { patient: "Lívia Campos", date: "28/11", value: 300 },
  ],
  noShows: [
    { id: "f1", patient: "Bruno Teixeira", date: "06/11", value: 300 },
    { id: "f2", patient: "Ana Beatriz Lima", date: "13/11", value: 300 },
    { id: "f3", patient: "Bruno Teixeira", date: "21/11", value: 300 },
  ],
};

export const FI_DEC = {
  booked: 44,
  noShowRate: 0.06,
  extras: [
    { label: "13º salário · 2ª parcela", cat: "funcionarios" as const, value: 950, due: "20/12" },
    { label: "Formação em TCC · parcela 8 de 10", cat: "carreira" as const, value: 600, due: "20/12" },
  ],
};

/** Despesas que se repetem todo mês (com o dia em que entram). */
export const FI_RECURRING_DAYS: Record<string, number> = {
  "Secretária (meio período)": 5,
  "Encargos e benefícios": 20,
  "Aluguel da sala": 10,
  "Condomínio e IPTU": 10,
  Limpeza: 30,
  "Luz, água e internet": 15,
  "Sistemas (MindCare e outros)": 1,
  "Supervisão clínica": 15,
};

export const FI_RECURRING = FI_ITEMS.filter((it) => it.values.every((v) => v > 0 && v === it.values[0])).map((it) => ({
  label: it.label,
  cat: it.cat,
  value: it.values[0]!,
  day: FI_RECURRING_DAYS[it.label] ?? 10,
}));

/* --------------------------------------------------------------------------
   Funcionária, carreira e sala compartilhada
   -------------------------------------------------------------------------- */
export const FI_EMPLOYEE = {
  name: "Marina Alves",
  role: "Secretária · meio período",
  since: "março de 2024",
  salary: 1900,
  charges: 380,
  calendar: [
    { date: "05/12", label: "Salário de novembro", value: 1900, kind: "salario" },
    { date: "19/12", label: "13º salário · 2ª parcela (prazo 20/12)", value: 950, kind: "decimo" },
    { date: "20/12", label: "INSS, FGTS e vale-transporte", value: 380, kind: "encargos" },
    { date: "06/01", label: "Salário de dezembro", value: 1900, kind: "salario" },
    { date: "03/03", label: "Férias de 30 dias (salário + 1/3)", value: 2533, kind: "ferias" },
  ],
};

export const FI_CAREER_BUDGET = 12000;

export const FI_FORMATION = { name: "Formação em TCC", total: 10, paid: 7, installment: 600 };

export const FI_SHARED_ROOM = {
  partner: "Dra. Helena Prado",
  costs: [
    { label: "Aluguel da sala", value: 1800 },
    { label: "Condomínio e IPTU", value: 420 },
    { label: "Limpeza", value: 320 },
    { label: "Luz, água e internet", value: 260 },
  ],
};

/* --------------------------------------------------------------------------
   Carnê-leão (estimativa simplificada · tabela mensal com o redutor de 2026)
   Base = receitas de pessoa física − despesas do livro-caixa (funcionário e
   manutenção). Investimento em carreira não entra na base aqui.
   -------------------------------------------------------------------------- */
const IR_TABLE = [
  { upTo: 2428.8, rate: 0, deduct: 0 },
  { upTo: 2826.65, rate: 0.075, deduct: 182.16 },
  { upTo: 3751.05, rate: 0.15, deduct: 394.16 },
  { upTo: 4664.68, rate: 0.225, deduct: 675.49 },
  { upTo: Infinity, rate: 0.275, deduct: 908.73 },
];

export function fiCarneLeao(gross: number, deductible: number) {
  const base = Math.max(0, gross - deductible);
  const row = IR_TABLE.find((r) => base <= r.upTo)!;
  let tax = Math.max(0, base * row.rate - row.deduct);
  if (base <= 5000) tax = 0;
  else if (base <= 7350) tax = Math.max(0, tax - (978.62 - 0.133145 * base));
  return { base, rate: row.rate, tax: Math.round(tax * 100) / 100 };
}

/* --------------------------------------------------------------------------
   Pacientes de novembro (recibos)
   -------------------------------------------------------------------------- */
export const FI_PATIENTS = [
  { id: "p1", name: "Camila Duarte", cpf: "***.482.317-**", sessions: 4, price: 300, issued: true },
  { id: "p2", name: "Rafael Moreira", cpf: "***.105.928-**", sessions: 4, price: 300, issued: false },
  { id: "p3", name: "Lívia Campos", cpf: "***.733.041-**", sessions: 3, price: 300, issued: false },
  { id: "p4", name: "Bruno Teixeira", cpf: "***.260.584-**", sessions: 2, price: 300, issued: true },
  { id: "p5", name: "Ana Beatriz Lima", cpf: "***.918.672-**", sessions: 3, price: 300, issued: false },
  { id: "p6", name: "Gustavo Rezende", cpf: "***.347.209-**", sessions: 4, price: 300, issued: true },
];
