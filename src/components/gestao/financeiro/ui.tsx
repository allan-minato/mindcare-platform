"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent, type ReactNode } from "react";

import { Obj3D, type ObjKind } from "@/components/gestao/financeiro/objects";
import type { ChartMonth } from "@/components/gestao/financeiro/state";
import { ymOf, type EntryKind, type ExpenseKind, type IncomeSource, type LedgerCat, type LedgerEntry } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   Financeiro do consultório (demonstração)
   Bruto → líquido em destaque, as três famílias de despesa que as
   profissionais pediram e gráficos em 3D (SVG em perspectiva e CSS 3D).
   Tudo determinístico; o "Lançar" só altera o estado da tela.
   ========================================================================== */

export type ExpenseCat = ExpenseKind;
/** As três despesas que as profissionais pediram (cartões em destaque). */
export type MainExpense = "funcionarios" | "manutencao" | "carreira";
export type { EntryKind };
export type Entry = LedgerEntry;

/* Cores para fundo escuro e claro (mais vivas que as da demonstração BETA). */
export const COLORS: Record<LedgerCat | "liquido", string> = {
  impostos: "#a9a196",
  funcionarios: "#e0a46e",
  manutencao: "#7fa6d6",
  carreira: "#b896d6",
  outros: "#d2b36f",
  liquido: "#5fc496",
};

/** Ordem do bruto ao líquido nos gráficos. */
export const LEDGER_CATS: { id: LedgerCat; short: string }[] = [
  { id: "impostos", short: "Impostos" },
  { id: "funcionarios", short: "Funcionários" },
  { id: "manutencao", short: "Manutenção" },
  { id: "carreira", short: "Carreira" },
  { id: "outros", short: "Outras" },
];

export const SOURCE_LABEL: Record<IncomeSource, string> = { particular: "Particular", convenio: "Convênio", pacote: "Pacote" };

export const EXPENSES: { id: MainExpense; label: string; hint: string }[] = [
  { id: "funcionarios", label: "Despesas com funcionário", hint: "Salário, encargos e 13º" },
  { id: "manutencao", label: "Manutenção da clínica", hint: "Aluguel, contas, limpeza e reparos" },
  { id: "carreira", label: "Investimento na carreira", hint: "Cursos, formações, supervisão e eventos" },
];

export const KIND_LABEL: Record<EntryKind, string> = {
  receita: "Receita",
  funcionarios: "Funcionário",
  manutencao: "Manutenção",
  carreira: "Carreira",
  outros: "Outras",
};


export function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

/** Clareia (f > 1) ou escurece (f < 1) uma cor #rrggbb — faces do 3D. */
export function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) =>
    Math.round(f >= 1 ? c + (255 - c) * (f - 1) : c * f),
  );
  return `rgb(${ch.join(",")})`;
}

/** Número que corre até o valor novo (escreve direto no DOM, sem re-render). */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const from = useRef(value);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const start = from.current;
    from.current = value;
    if (start === value || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.textContent = brl(value);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 700);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = brl(start + (value - start) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span ref={ref} className={className}>
      {brl(value)}
    </span>
  );
}

export function Delta({ now, before, inverse }: { now: number; before: number | null; inverse?: boolean }) {
  if (before == null) return <span className="fx-delta">acumulado do ano</span>;
  if (before === 0) return <span className="fx-delta">{now ? "sem base para comparar" : "\u00a0"}</span>;
  const change = Math.round(((now - before) / before) * 100);
  if (change === 0) return <span className="fx-delta">igual ao período anterior</span>;
  const good = inverse ? change < 0 : change > 0;
  return (
    <span className="fx-delta" data-good={good ? "true" : "false"}>
      {change > 0 ? "▲" : "▼"} {Math.abs(change)}%
      <em> vs período anterior</em>
    </span>
  );
}

/* --------------------------------------------------------------------------
   Prisma em perspectiva (frente, lateral e topo) — base de todos os gráficos
   -------------------------------------------------------------------------- */
export const DEPTH_X = 11;
export const DEPTH_Y = -7;

export function Prism({
  x,
  base,
  w,
  h,
  color,
  delay = 0,
  dim,
}: {
  x: number;
  base: number;
  w: number;
  h: number;
  color: string;
  delay?: number;
  dim?: boolean;
}) {
  if (h <= 0) return null;
  const top = base - h;
  const dx = DEPTH_X;
  const dy = DEPTH_Y;
  return (
    <g className="fx-prism" style={{ animationDelay: `${delay}ms`, opacity: dim ? 0.32 : 1 }}>
      <polygon
        points={`${x + w},${top} ${x + w + dx},${top + dy} ${x + w + dx},${base + dy} ${x + w},${base}`}
        fill={shade(color, 0.62)}
      />
      <rect x={x} y={top} width={w} height={h} fill={color} />
      <rect x={x} y={top} width={w * 0.35} height={h} fill="rgba(255,255,255,0.10)" />
      <polygon
        points={`${x},${top} ${x + dx},${top + dy} ${x + w + dx},${top + dy} ${x + w},${top}`}
        fill={shade(color, 1.35)}
      />
    </g>
  );
}

/* --------------------------------------------------------------------------
   Gráfico 3D: bruto e líquido mês a mês
   -------------------------------------------------------------------------- */
export function MonthsChart3D({
  months,
  highlight,
  onPick,
}: {
  months: ChartMonth[];
  highlight: number[];
  onPick?: (ym: string) => void;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = 230;
  const base = 190;
  const slot = (W - 40) / Math.max(months.length, 6);
  const barW = slot * 0.5;
  const max = Math.max(1, ...months.map((m) => m.gross)) * 1.08;
  const scale = (v: number) => (Math.max(0, v) / max) * (base - 30);
  const active = hover ?? highlight[highlight.length - 1] ?? months.length - 1;
  const shown = months[active] ?? { label: "", gross: 0, net: 0 };

  return (
    <div className="fx-chart3d">
      <div className="fx-chart3d-tip" style={{ left: `clamp(4.2rem, ${((20 + slot * active + slot / 2) / W) * 100}%, calc(100% - 4.2rem))` }}>
        <strong>{shown.label}</strong>
        <span>
          <i style={{ background: COLORS.liquido }} /> Líquido {brl(shown.net)}
        </span>
        <span>
          <i style={{ background: "rgba(255,255,255,0.55)" }} /> Bruto {brl(shown.gross)}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Faturamento bruto e líquido mês a mês, em barras 3D">
        <polygon
          points={`10,${base} ${10 + DEPTH_X * 2},${base + DEPTH_Y * 2} ${W - 6},${base + DEPTH_Y * 2} ${W - 6 - DEPTH_X * 2},${base}`}
          className="fx-floor"
        />
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1="20" x2={W - 14} y1={base - (base - 30) * f} y2={base - (base - 30) * f} className="fx-grid" />
        ))}
        {months.map((m, idx) => {
          const x = 20 + slot * idx + (slot - barW) / 2 - DEPTH_X / 2;
          const hNet = scale(m.net);
          const hRest = scale(m.gross) - hNet;
          const dim = !highlight.includes(idx) && hover !== idx;
          return (
            <g
              key={m.label}
              onPointerEnter={() => setHover(idx)}
              onPointerLeave={() => setHover(null)}
              onClick={() => onPick?.(m.ym)}
              className="fx-month"
              style={onPick ? { cursor: "pointer" } : undefined}
            >
              <rect x={20 + slot * idx} y="0" width={slot} height={H} fill="transparent" />
              <Prism x={x} base={base} w={barW} h={Math.max(hNet, 1)} color={COLORS.liquido} delay={idx * 45} dim={dim} />
              <Prism x={x} base={base - hNet} w={barW} h={Math.max(hRest, 0)} color="#4a6b5d" delay={idx * 45 + 120} dim={dim} />
              <text x={x + barW / 2} y={H - 8} className="fx-axis" data-on={active === idx ? "true" : undefined}>
                {m.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Cascata 3D: do bruto ao líquido
   -------------------------------------------------------------------------- */
export function Waterfall3D({ gross, cats, net }: { gross: number; cats: Record<LedgerCat, number>; net: number }) {
  const W = 600;
  const H = 250;
  const floor = 205;
  const top = 40;
  const scale = (v: number) => (gross ? (v / gross) * (floor - top) : 0);
  const steps: { id: string; label: string; value: number; color: string; start: number }[] = [];
  let running = gross;
  steps.push({ id: "bruto", label: "Bruto", value: gross, color: "#2f6b52", start: 0 });
  for (const c of LEDGER_CATS) {
    if (c.id === "outros" && !cats.outros) continue;
    running -= cats[c.id];
    steps.push({ id: c.id, label: c.short, value: cats[c.id], color: COLORS[c.id], start: running });
  }
  steps.push({ id: "liquido", label: "Líquido", value: net, color: COLORS.liquido, start: 0 });
  const slot = (W - 30) / steps.length;
  const w = slot * 0.52;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="fx-waterfall" role="img" aria-label="Do faturamento bruto ao líquido, passo a passo">
      <polygon
        points={`6,${floor} ${6 + DEPTH_X * 2},${floor + DEPTH_Y * 2} ${W - 4},${floor + DEPTH_Y * 2} ${W - 4 - DEPTH_X * 2},${floor}`}
        className="fx-floor fx-floor-light"
      />
      {steps.map((s, i) => {
        const x = 15 + slot * i + (slot - w) / 2 - DEPTH_X / 2;
        const base = floor - Math.max(0, scale(s.start));
        const h = Math.max(0, Math.min(scale(s.value), floor - top));
        const next = steps[i + 1];
        return (
          <g key={s.id}>
            {next && i < steps.length - 2 ? (
              <line
                x1={x + w + DEPTH_X}
                x2={15 + slot * (i + 1) + (slot - w) / 2 - DEPTH_X / 2}
                y1={floor - scale(s.id === "bruto" ? s.value : s.start)}
                y2={floor - scale(s.id === "bruto" ? s.value : s.start)}
                className="fx-connector"
              />
            ) : null}
            <Prism x={x} base={base} w={w} h={h} color={s.color} delay={i * 110} />
            <text x={x + w / 2 + DEPTH_X / 2} y={base - h - 14} className="fx-wf-value" style={{ animationDelay: `${i * 110 + 350}ms` }}>
              {s.id === "bruto" || s.id === "liquido" ? brl(s.value) : `− ${brl(s.value)}`}
            </text>
            <text x={x + w / 2} y={H - 12} className="fx-axis fx-axis-dark">
              {s.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* --------------------------------------------------------------------------
   Rosca 3D: para onde vai cada R$ 100 (CSS 3D com espessura em camadas)
   -------------------------------------------------------------------------- */
export function Donut3D({
  gross,
  cats,
  net,
  focus,
  onFocus,
}: {
  gross: number;
  cats: Record<LedgerCat, number>;
  net: number;
  focus: LedgerCat | "liquido";
  onFocus: (id: LedgerCat | "liquido") => void;
}) {
  const parts = [
    { id: "liquido" as const, label: "Fica com você", value: net },
    ...LEDGER_CATS.filter((c) => c.id !== "outros" || cats.outros).map((c) => ({ id: c.id, label: c.short, value: cats[c.id] })),
  ];
  // Com prejuízo ou mês vazio, a rosca usa só as partes positivas.
  const total = Math.max(1, parts.reduce((s, p) => s + Math.max(0, p.value), 0));
  const denom = gross > 0 && net >= 0 ? gross : total;
  let acc = 0;
  const stops = parts
    .map((p) => {
      const from = (acc / total) * 100;
      acc += Math.max(0, p.value);
      const to = (acc / total) * 100;
      const color = p.id === focus ? COLORS[p.id] : shade(COLORS[p.id], 0.92);
      return `${color} ${from}% ${to}%`;
    })
    .join(", ");
  const current = parts.find((p) => p.id === focus) ?? parts[0]!;

  return (
    <div className="fx-donut-wrap">
      <div className="fx-donut-scene" aria-hidden="true">
        <div className="fx-donut" style={{ "--fx-grad": `conic-gradient(${stops})` } as CSSProperties}>
          {Array.from({ length: 8 }, (_, i) => (
            <span
              key={i}
              className="fx-donut-layer"
              style={{ "--z": 16 - i * 2, "--b": i === 7 ? 1 : 0.5 + i * 0.03 } as CSSProperties}
            />
          ))}
        </div>
        <div className="fx-donut-center">
          <strong>R$ {Math.round((Math.max(0, current.value) / denom) * 100)}</strong>
          <span>de cada R$ 100</span>
        </div>
      </div>
      <ul className="fx-legend">
        {parts.map((p) => (
          <li key={p.id}>
            <button type="button" data-on={p.id === focus ? "true" : undefined} onClick={() => onFocus(p.id)}>
              <i style={{ background: COLORS[p.id] }} />
              <span>{p.label}</span>
              <b>R$ {Math.round((Math.max(0, p.value) / denom) * 100)}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Anel da margem (quanto do bruto vira líquido)
   -------------------------------------------------------------------------- */
export function MarginRing({ pct }: { pct: number }) {
  const id = useId();
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <div className="fx-ring">
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#b6f0d2" />
            <stop offset="100%" stopColor="#3fa577" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r={r} className="fx-ring-track" />
        <circle
          cx="70"
          cy="70"
          r={r}
          className="fx-ring-bar"
          stroke={`url(#${id}-g)`}
          strokeDasharray={`${(Math.max(0, Math.min(100, pct)) / 100) * c} ${c}`}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div className="fx-ring-label">
        <strong>{pct}%</strong>
        <span>de margem</span>
      </div>
    </div>
  );
}

/** Cartão que inclina em 3D seguindo o ponteiro. */
export function TiltCard({
  children,
  className,
  style,
  onClick,
  pressed,
  label,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  pressed?: boolean;
}) {
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.style.setProperty("--rx", `${(-py * 10).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--ry", `${(px * 12).toFixed(2)}deg`);
    e.currentTarget.style.setProperty("--mx", `${((px + 0.5) * 100).toFixed(1)}%`);
    e.currentTarget.style.setProperty("--my", `${((py + 0.5) * 100).toFixed(1)}%`);
  };
  const leave = (e: PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.style.setProperty("--rx", "0deg");
    e.currentTarget.style.setProperty("--ry", "0deg");
  };
  return (
    <button
      type="button"
      className={`fx-tilt ${className ?? ""}`}
      style={style}
      onPointerMove={move}
      onPointerLeave={leave}
      onClick={onClick}
      aria-pressed={pressed}
      aria-label={label}
    >
      {children}
    </button>
  );
}

/* --------------------------------------------------------------------------
   Lançar (demonstração): entra na tela e nos totais de novembro
   -------------------------------------------------------------------------- */
/* Sugestões de descrição e valores rápidos por tipo de lançamento. */
const LAUNCH_HINTS: Record<EntryKind, { obj: ObjKind; tips: string[]; amounts: number[] }> = {
  receita: { obj: "coins", tips: ["Sessão avulsa", "Pacote mensal", "Sessões da semana", "Avaliação inicial"], amounts: [300, 600, 1200, 2400] },
  funcionarios: { obj: "team", tips: ["Salário da secretária", "Vale-transporte", "13º salário", "Encargos"], amounts: [380, 950, 1900] },
  manutencao: { obj: "clinic", tips: ["Aluguel da sala", "Conta de luz", "Internet", "Limpeza"], amounts: [120, 260, 320, 1800] },
  carreira: { obj: "cap", tips: ["Supervisão clínica", "Parcela da formação", "Congresso", "Livros"], amounts: [150, 350, 600, 1200] },
  outros: { obj: "receipt", tips: ["Contador", "Anuidade do conselho", "Taxa da maquininha", "Sistemas"], amounts: [90, 250, 780] },
};

const EXPENSE_KINDS: { id: ExpenseCat; label: string; hint: string }[] = [
  { id: "funcionarios", label: "Equipe", hint: "Salário e encargos" },
  { id: "manutencao", label: "Clínica", hint: "Aluguel e contas" },
  { id: "carreira", label: "Carreira", hint: "Cursos e supervisão" },
  { id: "outros", label: "Outras", hint: "Contador, conselho, cartão" },
];

const SOURCES: { id: IncomeSource; hint: string }[] = [
  { id: "particular", hint: "Paciente pagou direto" },
  { id: "pacote", hint: "Mensal ou fechado" },
  { id: "convenio", hint: "Fora do carnê-leão" },
];

function parseAmount(raw: string) {
  // Só reais inteiros: o que vier depois da vírgula é ignorado.
  const digits = raw.split(",")[0].replace(/\D/g, "").slice(0, 7);
  return digits ? Number(digits) : 0;
}

export type EntryDraft = Omit<Entry, "id"> & { id?: string };

const signed = (e: { kind: EntryKind; value: number }) => (e.kind === "receita" ? e.value : -e.value);

export function LaunchSheet({
  initial,
  preset,
  defaultDate,
  netFor,
  onClose,
  onSave,
  onDelete,
  onDuplicate,
}: {
  /** Lançamento a editar (sem ele, é um novo). */
  initial?: Entry;
  /** Novo lançamento já preenchido (lançar de novo). */
  preset?: Entry;
  onDuplicate?: () => void;
  defaultDate: string;
  /** Líquido do mês hoje, para mostrar o efeito do lançamento. */
  netFor: (ym: string) => number;
  onClose: () => void;
  onSave: (e: EntryDraft) => void;
  onDelete?: () => void;
}) {
  const base = initial ?? preset;
  const [kind, setKind] = useState<EntryKind>(base?.kind ?? "receita");
  const [source, setSource] = useState<IncomeSource>(base?.source ?? "particular");
  const [label, setLabel] = useState(base?.label ?? "");
  const [value, setValue] = useState(base ? String(base.value) : "");
  const [date, setDate] = useState(initial?.date ?? defaultDate);
  const confirming = Boolean(initial?.estimated);
  const [error, setError] = useState<string | null>(null);
  const amount = parseAmount(value);
  const isIn = kind === "receita";
  const hints = LAUNCH_HINTS[kind];
  const ym = ymOf(date || defaultDate);
  const net = netFor(ym) - (initial && ymOf(initial.date) === ym ? signed(initial) : 0);
  const after = net + (isIn ? amount : -amount);
  const monthLabel = new Date(`${ym}-15T12:00:00`).toLocaleDateString("pt-BR", { month: "long" });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const pickKind = (k: EntryKind) => {
    setKind(k);
    setError(null);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!amount) return setError("Quanto foi? Digite o valor ou toque num dos atalhos.");
    if (!label.trim()) return setError("Dê um nome curto, como \u201cAluguel da sala\u201d.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError("Escolha a data do lançamento.");
    onSave({ id: initial?.id, date, label: label.trim(), kind, value: amount, ...(kind === "receita" ? { source } : {}) });
  };

  return createPortal(
    <div className="fx-sheet-backdrop" onClick={onClose}>
      <form
        className="fx-sheet fx-launch"
        data-flow={isIn ? "in" : "out"}
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        aria-label="Novo lançamento"
      >
        <header className="fx-launch-head">
          <Obj3D kind={hints.obj} />
          <div>
            <strong>{confirming ? "Confirmar valor do mês" : initial ? "Editar lançamento" : preset ? "Lançar de novo" : "Novo lançamento"}</strong>
            <span>{confirming ? "O valor veio da despesa fixa: ajuste se a conta mudou" : `Entra nos números de ${monthLabel}`}</span>
          </div>
          <button type="button" className="fx-launch-close" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>

        <div className="fx-flow" role="radiogroup" aria-label="Entrou ou saiu dinheiro?">
          <button type="button" role="radio" aria-checked={isIn} onClick={() => pickKind("receita")}>
            <i aria-hidden="true">↓</i> Entrou
          </button>
          <button type="button" role="radio" aria-checked={!isIn} onClick={() => {
              if (isIn) pickKind("manutencao");
            }}>
            <i aria-hidden="true">↑</i> Saiu
          </button>
          <span className="fx-flow-thumb" aria-hidden="true" />
        </div>

        {isIn ? (
          <div className="fx-sources" role="radiogroup" aria-label="De onde veio?">
            {SOURCES.map((x) => (
              <button key={x.id} type="button" role="radio" aria-checked={source === x.id} onClick={() => setSource(x.id)}>
                <strong>{SOURCE_LABEL[x.id]}</strong>
                <small>{x.hint}</small>
              </button>
            ))}
          </div>
        ) : (
          <div className="fx-cats" role="radiogroup" aria-label="Com o quê?">
            {EXPENSE_KINDS.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={kind === c.id}
                data-kind={c.id}
                onClick={() => pickKind(c.id)}
              >
                <Obj3D kind={LAUNCH_HINTS[c.id].obj} size="sm" />
                <strong>{c.label}</strong>
                <small>{c.hint}</small>
              </button>
            ))}
          </div>
        )}

        <label className="fx-amount">
          <span className="fx-amount-label">Valor</span>
          <span className="fx-amount-field">
            <em>R$</em>
            <input
              value={amount ? amount.toLocaleString("pt-BR") : ""}
              onChange={(e) => {
                setValue(e.target.value);
                setError(null);
              }}
              inputMode="numeric"
              placeholder="0"
              aria-label="Valor em reais"
              autoFocus
            />
          </span>
          <span className="fx-quick" role="group" aria-label="Valores rápidos">
            {hints.amounts.map((a) => (
              <button
                key={a}
                type="button"
                data-on={amount === a ? "true" : undefined}
                onClick={() => {
                  setValue(String(a));
                  setError(null);
                }}
              >
                {brl(a)}
              </button>
            ))}
          </span>
        </label>

        <div className="fx-desc-row">
        <label className="fx-desc">
          <span className="fx-amount-label">Descrição</span>
          <input
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              setError(null);
            }}
            placeholder={hints.tips[0]}
          />
          <span className="fx-tips" role="group" aria-label="Sugestões">
            {hints.tips.map((t) => (
              <button
                key={t}
                type="button"
                data-on={label === t ? "true" : undefined}
                onClick={() => {
                  setLabel(t);
                  setError(null);
                }}
              >
                {t}
              </button>
            ))}
          </span>
        </label>
        <label className="fx-date">
          <span className="fx-amount-label">Data</span>
          <input
            type="date"
            value={date}
            onChange={(e) => {
              setDate(e.target.value);
              setError(null);
            }}
          />
        </label>
        </div>

        <div className="fx-impact" data-up={after >= net ? "true" : "false"} aria-live="polite">
          <span>Ficou com você em {monthLabel}</span>
          <strong>
            {brl(net)}
            <i aria-hidden="true">→</i>
            <b>{brl(after)}</b>
          </strong>
        </div>

        {error ? <p className="fx-sheet-error">{error}</p> : null}

        <button type="submit" className="fx-launch-submit">
          {confirming ? `Confirmar ${brl(amount)}` : initial ? "Salvar alterações" : amount ? `Lançar ${isIn ? "entrada" : "saída"} de ${brl(amount)}` : "Lançar"}
        </button>
        {initial && onDelete ? (
          <span className="fx-launch-more">
            {onDuplicate ? (
              <button type="button" className="fx-launch-dup" onClick={onDuplicate}>
                Lançar de novo
              </button>
            ) : null}
            <button type="button" className="fx-launch-delete" onClick={onDelete}>
              Excluir
            </button>
          </span>
        ) : (
          <p className="fx-sheet-note">Fica salvo neste navegador.</p>
        )}
      </form>
    </div>,
    document.body,
  );
}
