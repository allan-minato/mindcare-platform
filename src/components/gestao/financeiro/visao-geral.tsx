"use client";

import { useState, type CSSProperties } from "react";

import { Obj3D } from "@/components/gestao/financeiro/objects";
import {
  COLORS,
  CountUp,
  Delta,
  DEPTH_X,
  Donut3D,
  EXPENSES,
  KIND_LABEL,
  MarginRing,
  MonthsChart3D,
  Prism,
  RECENT,
  TiltCard,
  Waterfall3D,
  brl,
  type Entry,
  type ExpenseCat,
} from "@/components/gestao/financeiro/ui";
import type { Totals } from "@/components/gestao/financeiro/state";
import {
  FI_AGENDA_NOV,
  FI_CAREER_BUDGET,
  FI_DEC,
  FI_ITEMS,
  FI_PERIODS,
  FI_RECURRING,
  FI_SESSION_PRICE,
  fiMonth,
  fiPct,
  fiTotals,
  type FiCat,
} from "@/lib/gestao/financeiro-data";

type Period = (typeof FI_PERIODS)[number];

/* --------------------------------------------------------------------------
   Previsão de dezembro (agenda × preço − faltas esperadas − fixas − extras)
   -------------------------------------------------------------------------- */
export function decemberForecast() {
  const sessions = Math.round(FI_DEC.booked * (1 - FI_DEC.noShowRate));
  const gross = sessions * FI_SESSION_PRICE;
  const taxes = Math.round(gross * 0.075);
  const fixed = FI_RECURRING.reduce((s, r) => s + r.value, 0);
  const extras = FI_DEC.extras.reduce((s, e) => s + e.value, 0);
  const net = gross - taxes - fixed - extras;
  return { sessions, gross, taxes, fixed, extras, net, low: net - 2 * FI_SESSION_PRICE, high: net + 2 * FI_SESSION_PRICE };
}

/* --------------------------------------------------------------------------
   Meta de líquido
   -------------------------------------------------------------------------- */
function GoalCard({ goal, onGoal, net, months }: { goal: number; onGoal: (v: number) => void; net: number; months: number }) {
  const [editing, setEditing] = useState(false);
  const target = goal * months;
  const pct = Math.min(100, Math.round((net / target) * 100));
  const missing = Math.max(0, target - net);
  return (
    <section className="fx-panel fx-goal" aria-label="Meta de líquido">
      <header className="fx-panel-head">
        <Obj3D kind="target" size="sm" />
        <div>
          <h3>Meta de líquido</h3>
          <p>{months > 1 ? `${brl(goal)} por mês · ${brl(target)} no período` : `${brl(goal)} por mês`}</p>
        </div>
        <button type="button" className="fx-btn-ghost" onClick={() => setEditing((v) => !v)}>
          {editing ? "Pronto" : "Mudar meta"}
        </button>
      </header>
      {editing ? (
        <label className="fx-goal-edit">
          <span>Quanto você quer que sobre por mês?</span>
          <input
            type="range"
            min={3000}
            max={12000}
            step={250}
            value={goal}
            onChange={(e) => onGoal(Number(e.target.value))}
          />
          <b>{brl(goal)}</b>
        </label>
      ) : null}
      <div className="fx-goal-bar" style={{ "--p": `${pct}%` } as CSSProperties}>
        <i />
        <span className="fx-goal-flag" aria-hidden="true" />
      </div>
      <div className="fx-goal-foot">
        <strong>{pct}%</strong>
        <span>{missing > 0 ? `faltaram ${brl(missing)} para a meta` : `meta batida com ${brl(net - target)} de folga`}</span>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------
   Previsão de dezembro
   -------------------------------------------------------------------------- */
function ForecastCard() {
  const f = decemberForecast();
  const nov = fiMonth(10);
  const W = 260;
  const base = 120;
  const max = Math.max(nov.gross, f.gross) * 1.1;
  const h = (v: number) => (v / max) * 95;
  return (
    <section className="fx-panel fx-forecast" aria-label="Previsão de dezembro">
      <header className="fx-panel-head">
        <Obj3D kind="crystal" size="sm" />
        <div>
          <h3>Previsão de dezembro</h3>
          <p>
            {FI_DEC.booked} sessões na agenda · {Math.round(FI_DEC.noShowRate * 100)}% de faltas esperadas
          </p>
        </div>
        <span className="fx-tag">Projeção</span>
      </header>
      <div className="fx-forecast-body">
        <svg viewBox={`0 0 ${W} 140`} role="img" aria-label="Novembro real e dezembro previsto">
          <Prism x={30} base={base} w={46} h={h(nov.net)} color={COLORS.liquido} />
          <Prism x={30} base={base - h(nov.net)} w={46} h={h(nov.gross - nov.net)} color="#9fb5aa" delay={120} />
          <g className="fx-ghost">
            <Prism x={150} base={base} w={46} h={h(f.net)} color={COLORS.liquido} delay={240} />
            <Prism x={150} base={base - h(f.net)} w={46} h={h(f.gross - f.net)} color="#9fb5aa" delay={360} />
          </g>
          <text x={30 + 23 + DEPTH_X / 2} y={136} className="fx-axis fx-axis-dark">
            Nov (real)
          </text>
          <text x={150 + 23 + DEPTH_X / 2} y={136} className="fx-axis fx-axis-dark">
            Dez (previsto)
          </text>
        </svg>
        <div className="fx-forecast-numbers">
          <span className="fx-eyebrow fx-eyebrow-dark">Líquido previsto</span>
          <strong>{brl(f.net)}</strong>
          <small>
            entre {brl(f.low)} e {brl(f.high)}
          </small>
          <ul>
            <li>
              <span>Bruto previsto</span>
              <b>{brl(f.gross)}</b>
            </li>
            <li>
              <span>Despesas fixas</span>
              <b>− {brl(f.fixed)}</b>
            </li>
            {FI_DEC.extras.map((e) => (
              <li key={e.label}>
                <span>{e.label}</span>
                <b>− {brl(e.value)}</b>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------------------
   Da agenda para o financeiro
   -------------------------------------------------------------------------- */
function AgendaCard() {
  const [charged, setCharged] = useState<string[]>([]);
  const a = FI_AGENDA_NOV;
  const owed = a.noShows.filter((n) => !charged.includes(n.id)).reduce((s, n) => s + n.value, 0);
  return (
    <section className="fx-panel fx-agenda" aria-label="Da agenda para o financeiro">
      <header className="fx-panel-head">
        <Obj3D kind="calendar" size="sm" />
        <div>
          <h3>Da agenda para o financeiro</h3>
          <p>Cada sessão realizada já entra como receita.</p>
        </div>
        <span className="fx-tag fx-tag-live">
          <i /> Automático
        </span>
      </header>
      <div className="fx-agenda-stats">
        <div>
          <strong>{a.done}</strong>
          <span>sessões realizadas</span>
          <b>{brl(a.done * FI_SESSION_PRICE)}</b>
        </div>
        <div>
          <strong>{a.toReceive.length}</strong>
          <span>a receber</span>
          <b>{brl(a.toReceive.reduce((s, r) => s + r.value, 0))}</b>
        </div>
        <div data-warn={owed > 0 ? "true" : undefined}>
          <strong>{a.noShows.length}</strong>
          <span>faltas sem aviso</span>
          <b>{brl(owed)}</b>
        </div>
      </div>
      <ul className="fx-noshows">
        {a.noShows.map((n) => {
          const done = charged.includes(n.id);
          return (
            <li key={n.id}>
              <span>
                {n.patient}
                <small>faltou em {n.date}</small>
              </span>
              <button
                type="button"
                className={done ? "fx-btn-done" : "fx-btn-ghost"}
                onClick={() => setCharged((list) => (done ? list.filter((x) => x !== n.id) : [...list, n.id]))}
              >
                {done ? "✓ Cobrança enviada" : `Cobrar ${brl(n.value)}`}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------------------------
   Comparar períodos (anterior ou mesmo período de 2025)
   -------------------------------------------------------------------------- */
function CompareSection({ t, prev, lastYear, period }: { t: Totals; prev: Totals | null; lastYear: Totals; period: Period }) {
  const [mode, setMode] = useState<"prev" | "year">(prev ? "prev" : "year");
  const other = mode === "prev" && prev ? prev : lastYear;
  const otherName = mode === "prev" && prev ? period.prevName : `${period.name} de 2025`;
  const rows: { id: FiCat | "bruto" | "liquido"; label: string; now: number; then: number; inverse?: boolean; color: string }[] = [
    { id: "bruto", label: "Faturamento bruto", now: t.gross, then: other.gross, color: "#2f6b52" },
    { id: "liquido", label: "Faturamento líquido", now: t.net, then: other.net, color: COLORS.liquido },
    { id: "funcionarios", label: "Funcionário", now: t.cats.funcionarios, then: other.cats.funcionarios, inverse: true, color: COLORS.funcionarios },
    { id: "manutencao", label: "Manutenção da clínica", now: t.cats.manutencao, then: other.cats.manutencao, inverse: true, color: COLORS.manutencao },
    { id: "carreira", label: "Investimento na carreira", now: t.cats.carreira, then: other.cats.carreira, color: COLORS.carreira },
  ];
  const max = Math.max(...rows.map((r) => Math.max(r.now, r.then)));
  return (
    <section className="fx-panel fx-compare" aria-label="Comparar períodos">
      <header className="fx-panel-head">
        <Obj3D kind="document" size="sm" />
        <div>
          <h3>Comparar períodos</h3>
          <p>
            {period.name} contra {otherName}
          </p>
        </div>
        <div className="fx-segments fx-segments-sm" role="tablist" aria-label="Comparar com">
          {prev ? (
            <button type="button" role="tab" aria-selected={mode === "prev"} onClick={() => setMode("prev")}>
              Período anterior
            </button>
          ) : null}
          <button type="button" role="tab" aria-selected={mode === "year"} onClick={() => setMode("year")}>
            Mesmo período de 2025
          </button>
        </div>
      </header>
      <ul className="fx-compare-rows">
        {rows.map((r) => (
          <li key={r.id} style={{ "--c": r.color } as CSSProperties}>
            <span className="fx-compare-label">{r.label}</span>
            <span className="fx-compare-bars">
              <span className="fx-bar3d" style={{ width: `${(r.now / max) * 100}%` }}>
                <b>{brl(r.now)}</b>
              </span>
              <span className="fx-bar3d fx-bar3d-then" style={{ width: `${(r.then / max) * 100}%` }}>
                <b>{brl(r.then)}</b>
              </span>
            </span>
            <Delta now={r.now} before={r.then} inverse={r.inverse} />
          </li>
        ))}
      </ul>
      <p className="fx-compare-key">
        <i /> {period.name} <i className="fx-then" /> {otherName}
      </p>
    </section>
  );
}

/* --------------------------------------------------------------------------
   Alertas (regras simples sobre os números, sem IA)
   -------------------------------------------------------------------------- */
function alertsFor(t: Totals, period: Period, goal: number) {
  const n = period.months.length;
  const avg = (cat: FiCat) => fiTotals([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).cats[cat] / 11;
  const list: { tone: "warn" | "info" | "ok"; text: string }[] = [];
  const margin = fiPct(t.net, t.gross);
  const target = goal * n;
  list.push(
    t.net >= target
      ? { tone: "ok", text: `Meta batida: o líquido passou ${brl(t.net - target)} do que você queria.` }
      : { tone: "warn", text: `O líquido ficou ${brl(target - t.net)} abaixo da meta. A margem foi de ${margin}%.` },
  );
  const manPerMonth = t.cats.manutencao / n;
  const manAvg = avg("manutencao");
  if (manPerMonth > manAvg * 1.05)
    list.push({ tone: "warn", text: `Manutenção ${Math.round((manPerMonth / manAvg - 1) * 100)}% acima da sua média do ano.` });
  else list.push({ tone: "ok", text: `Manutenção da clínica dentro da média do ano (${brl(manAvg)} por mês).` });
  list.push({ tone: "info", text: "13º da secretária: a 2ª parcela de R$ 950 vence em 20/12." });
  const yearCareer = fiTotals([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).cats.carreira;
  list.push({
    tone: yearCareer > FI_CAREER_BUDGET * 0.85 ? "warn" : "info",
    text: `Carreira: ${brl(yearCareer)} de ${brl(FI_CAREER_BUDGET)} do orçamento do ano (${fiPct(yearCareer, FI_CAREER_BUDGET)}%).`,
  });
  const owed = FI_AGENDA_NOV.noShows.reduce((s, x) => s + x.value, 0);
  list.push({ tone: "warn", text: `${FI_AGENDA_NOV.noShows.length} faltas sem aviso somam ${brl(owed)} a cobrar.` });
  return list;
}

/* ========================================================================== */

export function VisaoGeral({
  period,
  t,
  prev,
  lastYear,
  extras,
  added,
  goal,
  onGoal,
  onLaunch,
}: {
  period: Period;
  t: Totals;
  prev: Totals | null;
  lastYear: Totals;
  extras: Totals;
  added: Entry[];
  goal: number;
  onGoal: (v: number) => void;
  onLaunch: () => void;
}) {
  const [focus, setFocus] = useState<FiCat | "liquido">("carreira");
  const n = period.months.length;
  const margin = fiPct(t.net, t.gross);
  const focusCat: ExpenseCat = focus === "liquido" || focus === "impostos" ? "carreira" : focus;
  const detail = FI_ITEMS.filter((it) => it.cat === focusCat)
    .map((it) => ({ label: it.label, note: it.note, value: period.months.reduce((s, i) => s + it.values[i]!, 0) }))
    .concat(added.filter((e) => e.kind === focusCat).map((e) => ({ label: e.label, note: "Lançado agora", value: e.value })))
    .filter((it) => it.value > 0)
    .sort((a, b) => b.value - a.value);
  const detailMax = Math.max(1, ...detail.map((d) => d.value));
  const alerts = alertsFor(t, period, goal);
  const recent = [...added.slice().reverse(), ...RECENT];

  return (
    <>
      {/* Destaque: bruto → líquido, margem e evolução em 3D */}
      <section className="fx-hero" aria-label="Faturamento">
        <div className="fx-hero-numbers">
          <div className="fx-hero-main">
            <Obj3D kind="piggy" size="lg" />
            <div>
              <span className="fx-eyebrow">Ficou com você · {period.name}</span>
              <CountUp value={t.net} className="fx-hero-value" />
              <Delta now={t.net} before={prev?.net ?? null} />
              <p className="fx-hero-note">Faturamento líquido: o que sobra depois de impostos e despesas.</p>
            </div>
          </div>
          <div className="fx-hero-split">
            <Obj3D kind="coins" />
            <div className="fx-hero-gross">
              <span className="fx-eyebrow">Entrou · faturamento bruto</span>
              <CountUp value={t.gross} className="fx-hero-sub" />
              <Delta now={t.gross} before={prev?.gross ?? null} />
              {n > 1 ? <small>média de {brl(t.gross / n)} por mês</small> : <small>tudo o que as sessões geraram</small>}
            </div>
            <MarginRing pct={margin} />
          </div>
        </div>
        <div className="fx-hero-chart">
          <div className="fx-hero-chart-head">
            <span className="fx-eyebrow">Mês a mês em 2026</span>
            <span className="fx-key">
              <i style={{ background: COLORS.liquido }} /> líquido <i style={{ background: "#4a6b5d" }} /> despesas e impostos
            </span>
          </div>
          <MonthsChart3D highlight={period.months} extras={{ gross: extras.gross, net: extras.net }} />
        </div>
      </section>

      {/* Meta, previsão e agenda */}
      <div className="fx-row fx-row-3 fx-row-plan">
        <GoalCard goal={goal} onGoal={onGoal} net={t.net} months={n} />
        <ForecastCard />
        <AgendaCard />
      </div>

      {/* As três despesas que elas pediram */}
      <div className="fx-expenses">
        {EXPENSES.map((e, i) => {
          const value = t.cats[e.id];
          const pct = fiPct(value, t.gross);
          const top = FI_ITEMS.filter((it) => it.cat === e.id)
            .map((it) => ({ label: it.label, value: period.months.reduce((s, m) => s + it.values[m]!, 0) }))
            .filter((it) => it.value > 0)
            .sort((a, b) => b.value - a.value)
            .slice(0, 2);
          return (
            <TiltCard
              key={e.id}
              className="fx-expense"
              label={`${e.label}: ${brl(value)}, ${pct}% do bruto. Ver detalhes`}
              style={{ "--c": COLORS[e.id], animationDelay: `${i * 90}ms` } as CSSProperties}
              onClick={() => setFocus(e.id)}
              pressed={focusCat === e.id}
            >
              <span className="fx-expense-head">
                <Obj3D kind={e.id === "funcionarios" ? "team" : e.id === "manutencao" ? "clinic" : "cap"} />
                <span>
                  <strong>{e.label}</strong>
                  <small>{e.hint}</small>
                </span>
              </span>
              <CountUp value={value} className="fx-expense-value" />
              <span className="fx-meter" aria-hidden="true">
                <i style={{ width: `${Math.min(100, pct * 2.5)}%` }} />
              </span>
              <span className="fx-expense-foot">
                <b>{pct}% do bruto</b>
                <Delta now={value} before={prev?.cats[e.id] ?? null} inverse={e.id !== "carreira"} />
              </span>
              <span className="fx-expense-top">
                {top.map((it) => (
                  <span key={it.label}>
                    {it.label}
                    <b>{brl(it.value)}</b>
                  </span>
                ))}
              </span>
            </TiltCard>
          );
        })}
      </div>

      {/* Cascata e rosca */}
      <div className="fx-row">
        <section className="fx-panel" aria-label="Do bruto ao líquido">
          <header className="fx-panel-head">
            <div>
              <h3>Do bruto ao líquido</h3>
              <p>Cada degrau é o que sai antes do dinheiro chegar em você.</p>
            </div>
          </header>
          <Waterfall3D gross={t.gross} cats={t.cats} net={t.net} />
        </section>
        <section className="fx-panel" aria-label="Para onde vai cada R$ 100">
          <header className="fx-panel-head">
            <div>
              <h3>Para onde vai cada R$ 100</h3>
              <p>Toque numa fatia da legenda para ver o valor.</p>
            </div>
          </header>
          <Donut3D gross={t.gross} cats={t.cats} net={t.net} focus={focus} onFocus={setFocus} />
        </section>
      </div>

      <CompareSection t={t} prev={prev} lastYear={lastYear} period={period} />

      {/* Detalhe, alertas e lançamentos */}
      <div className="fx-row fx-row-3">
        <section className="fx-panel" aria-label="Detalhe da despesa">
          <header className="fx-panel-head">
            <div>
              <h3>{EXPENSES.find((e) => e.id === focusCat)!.label}</h3>
              <p>
                {brl(t.cats[focusCat])} em {period.name}
              </p>
            </div>
            <div className="fx-mini-tabs">
              {EXPENSES.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  aria-pressed={focusCat === e.id}
                  style={{ "--c": COLORS[e.id] } as CSSProperties}
                  onClick={() => setFocus(e.id)}
                  aria-label={e.label}
                >
                  <i />
                </button>
              ))}
            </div>
          </header>
          <ul className="fx-detail" style={{ "--c": COLORS[focusCat] } as CSSProperties}>
            {detail.map((d) => (
              <li key={d.label}>
                <span>
                  <strong>{d.label}</strong>
                  <small>{d.note}</small>
                </span>
                <b>{brl(d.value)}</b>
                <span className="fx-detail-bar">
                  <i style={{ width: `${(d.value / detailMax) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="fx-panel fx-insights" aria-label="Alertas">
          <header className="fx-panel-head">
            <Obj3D kind="bell" size="sm" />
            <div>
              <h3>Alertas</h3>
              <p>Gerados pelos seus números, sem custo extra.</p>
            </div>
          </header>
          <ul className="fx-alerts">
            {alerts.map((a, i) => (
              <li key={i} data-tone={a.tone} style={{ animationDelay: `${i * 90}ms` }}>
                <i aria-hidden="true">{a.tone === "warn" ? "!" : a.tone === "ok" ? "✓" : "i"}</i>
                {a.text}
              </li>
            ))}
          </ul>
        </section>

        <section className="fx-panel" aria-label="Últimos lançamentos">
          <header className="fx-panel-head">
            <Obj3D kind="receipt" size="sm" />
            <div>
              <h3>Últimos lançamentos</h3>
              <p>Receitas e despesas de novembro.</p>
            </div>
            <button type="button" className="fx-btn-ghost" onClick={onLaunch}>
              ＋ Lançar
            </button>
          </header>
          <ul className="fx-entries">
            {recent.slice(0, 6).map((e) => (
              <li key={e.id} data-new={e.date === "Agora" ? "true" : undefined}>
                <span className="fx-chip" data-kind={e.kind}>
                  {KIND_LABEL[e.kind]}
                </span>
                <span className="fx-entry-label">
                  {e.label}
                  <small>
                    {e.date}
                    {e.kind === "receita" && e.date !== "Agora" ? " · da agenda" : ""}
                  </small>
                </span>
                <b data-in={e.kind === "receita" ? "true" : undefined}>
                  {e.kind === "receita" ? "+ " : "− "}
                  {brl(e.value)}
                </b>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
