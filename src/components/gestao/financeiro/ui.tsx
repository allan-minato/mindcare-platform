"use client";

import { createPortal } from "react-dom";
import { useEffect, useId, useRef, useState, type CSSProperties, type FormEvent, type PointerEvent, type ReactNode } from "react";

import {
  FI_CATS,
  FI_MONTH_LABELS,
  fiMonth,
  type FiCat,
} from "@/lib/gestao/financeiro-data";

/* ==========================================================================
   Financeiro do consultório (demonstração)
   Bruto → líquido em destaque, as três famílias de despesa que as
   profissionais pediram e gráficos em 3D (SVG em perspectiva e CSS 3D).
   Tudo determinístico; o "Lançar" só altera o estado da tela.
   ========================================================================== */

export type ExpenseCat = Exclude<FiCat, "impostos">;
export type EntryKind = "receita" | ExpenseCat;
export type Entry = { id: string; date: string; label: string; kind: EntryKind; value: number };

/* Cores para fundo escuro e claro (mais vivas que as da demonstração BETA). */
export const COLORS: Record<FiCat | "liquido", string> = {
  impostos: "#a9a196",
  funcionarios: "#e0a46e",
  manutencao: "#7fa6d6",
  carreira: "#b896d6",
  liquido: "#5fc496",
};

export const EXPENSES: { id: ExpenseCat; label: string; hint: string }[] = [
  { id: "funcionarios", label: "Despesas com funcionário", hint: "Salário, encargos e 13º" },
  { id: "manutencao", label: "Manutenção da clínica", hint: "Aluguel, contas, limpeza e reparos" },
  { id: "carreira", label: "Investimento na carreira", hint: "Cursos, formações, supervisão e eventos" },
];

export const KIND_LABEL: Record<EntryKind, string> = {
  receita: "Receita",
  funcionarios: "Funcionário",
  manutencao: "Manutenção",
  carreira: "Carreira",
};

export const RECENT: Entry[] = [
  { id: "r1", date: "28/11", label: "Sessões da semana · 8 pacientes", kind: "receita", value: 2400 },
  { id: "r2", date: "27/11", label: "Secretária · 1ª parcela do 13º", kind: "funcionarios", value: 950 },
  { id: "r3", date: "25/11", label: "Sessões da semana · 7 pacientes", kind: "receita", value: 2100 },
  { id: "r4", date: "20/11", label: "Formação em TCC · parcela 7 de 10", kind: "carreira", value: 600 },
  { id: "r5", date: "10/11", label: "Aluguel da sala", kind: "manutencao", value: 1800 },
  { id: "r6", date: "05/11", label: "Secretária · salário de outubro", kind: "funcionarios", value: 1900 },
];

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
  if (before == null || before === 0) return <span className="fx-delta">acumulado do ano</span>;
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
export function MonthsChart3D({ highlight, extras }: { highlight: number[]; extras: { gross: number; net: number } }) {
  const [hover, setHover] = useState<number | null>(null);
  const W = 600;
  const H = 230;
  const base = 190;
  const slot = (W - 40) / FI_MONTH_LABELS.length;
  const barW = slot * 0.5;
  const months = FI_MONTH_LABELS.map((label, i) => {
    const m = fiMonth(i);
    return i === FI_MONTH_LABELS.length - 1
      ? { label, i, gross: m.gross + extras.gross, net: m.net + extras.net }
      : { label, i, gross: m.gross, net: m.net };
  });
  const max = Math.max(...months.map((m) => m.gross)) * 1.08;
  const scale = (v: number) => (v / max) * (base - 30);
  const active = hover ?? highlight[highlight.length - 1]!;
  const shown = months[active]!;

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
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Faturamento bruto e líquido de janeiro a novembro, em barras 3D">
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
              className="fx-month"
            >
              <rect x={20 + slot * idx} y="0" width={slot} height={H} fill="transparent" />
              <Prism x={x} base={base} w={barW} h={hNet} color={COLORS.liquido} delay={idx * 45} dim={dim} />
              <Prism x={x} base={base - hNet} w={barW} h={hRest} color="#4a6b5d" delay={idx * 45 + 120} dim={dim} />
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
export function Waterfall3D({ gross, cats, net }: { gross: number; cats: Record<FiCat, number>; net: number }) {
  const W = 600;
  const H = 250;
  const floor = 205;
  const top = 40;
  const scale = (v: number) => (gross ? (v / gross) * (floor - top) : 0);
  const steps: { id: string; label: string; value: number; color: string; start: number }[] = [];
  let running = gross;
  steps.push({ id: "bruto", label: "Bruto", value: gross, color: "#2f6b52", start: 0 });
  for (const c of FI_CATS) {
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
        const base = floor - scale(s.start);
        const h = scale(s.value);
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
  cats: Record<FiCat, number>;
  net: number;
  focus: FiCat | "liquido";
  onFocus: (id: FiCat | "liquido") => void;
}) {
  const parts = [
    { id: "liquido" as const, label: "Fica com você", value: net },
    ...FI_CATS.map((c) => ({ id: c.id, label: c.short, value: cats[c.id] })),
  ];
  let acc = 0;
  const stops = parts
    .map((p) => {
      const from = (acc / gross) * 100;
      acc += p.value;
      const to = (acc / gross) * 100;
      const color = p.id === focus ? COLORS[p.id] : shade(COLORS[p.id], 0.92);
      return `${color} ${from}% ${to}%`;
    })
    .join(", ");
  const current = parts.find((p) => p.id === focus) ?? parts[0]!;

  return (
    <div className="fx-donut-wrap">
      <div className="fx-donut-scene" aria-hidden="true">
        <div className="fx-donut" style={{ "--fx-grad": `conic-gradient(${stops})` } as CSSProperties}>
          {Array.from({ length: 16 }, (_, i) => (
            <span
              key={i}
              className="fx-donut-layer"
              style={{ "--z": 16 - i, "--b": i === 15 ? 1 : 0.5 + i * 0.015 } as CSSProperties}
            />
          ))}
        </div>
        <div className="fx-donut-center">
          <strong>R$ {Math.round((current.value / gross) * 100)}</strong>
          <span>de cada R$ 100</span>
        </div>
      </div>
      <ul className="fx-legend">
        {parts.map((p) => (
          <li key={p.id}>
            <button type="button" data-on={p.id === focus ? "true" : undefined} onClick={() => onFocus(p.id)}>
              <i style={{ background: COLORS[p.id] }} />
              <span>{p.label}</span>
              <b>R$ {Math.round((p.value / gross) * 100)}</b>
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
          strokeDasharray={`${(pct / 100) * c} ${c}`}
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
export function LaunchSheet({ onClose, onAdd }: { onClose: () => void; onAdd: (e: Entry) => void }) {
  const [kind, setKind] = useState<EntryKind>("receita");
  const [label, setLabel] = useState("");
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const amount = Math.round(Number(value.replace(/\./g, "").replace(",", ".")));
    if (!label.trim()) return setError("Escreva uma descrição.");
    if (!amount || amount <= 0) return setError("Informe um valor maior que zero.");
    onAdd({ id: `n${label}${amount}${kind}`, date: "Agora", label: label.trim(), kind, value: amount });
  };

  return createPortal(
    <div className="fx-sheet-backdrop" onClick={onClose}>
      <form className="fx-sheet" onClick={(e) => e.stopPropagation()} onSubmit={submit} aria-label="Novo lançamento">
        <header>
          <strong>Novo lançamento</strong>
          <button type="button" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </header>
        <div className="fx-kinds" role="radiogroup" aria-label="Tipo">
          {(Object.keys(KIND_LABEL) as EntryKind[]).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              data-kind={k}
              onClick={() => setKind(k)}
            >
              {KIND_LABEL[k]}
            </button>
          ))}
        </div>
        <label>
          Descrição
          <input
            value={label}
            onChange={(e) => {
              setLabel(e.target.value);
              setError(null);
            }}
            placeholder={kind === "receita" ? "Sessões da semana" : kind === "carreira" ? "Curso de terapia do esquema" : "Conta de luz"}
            autoFocus
          />
        </label>
        <label>
          Valor (R$)
          <input
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            inputMode="decimal"
            placeholder="350"
          />
        </label>
        {error ? <p className="fx-sheet-error">{error}</p> : null}
        <p className="fx-sheet-note">Demonstração: entra nos números de novembro, mas não é gravado.</p>
        <button type="submit" className="fx-btn-primary">
          Lançar
        </button>
      </form>
    </div>,
    document.body,
  );
}

