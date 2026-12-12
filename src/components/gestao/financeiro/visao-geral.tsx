"use client";

import { useState, type CSSProperties } from "react";

import type { LedgerApi } from "@/components/gestao/financeiro/ledger-store";
import { Obj3D } from "@/components/gestao/financeiro/objects";
import { forecastNext, type Model } from "@/components/gestao/financeiro/state";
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
  SOURCE_LABEL,
  TiltCard,
  Waterfall3D,
  brl,
  type Entry,
  type EntryKind,
} from "@/components/gestao/financeiro/ui";
import { FI_AGENDA_NOV, FI_SESSION_PRICE, fiPct } from "@/lib/gestao/financeiro-data";
import {
  dayMonth,
  itemsBy,
  monthName,
  monthShort,
  monthTotals,
  periodMonths,
  sumTotals,
  ymOf,
  ymYear,
  type LedgerCat,
} from "@/lib/gestao/financeiro-ledger";

/* --------------------------------------------------------------------------
   Meta de líquido
   -------------------------------------------------------------------------- */
function GoalCard({ goal, onGoal, net, months }: { goal: number; onGoal: (v: number) => void; net: number; months: number }) {
  const [editing, setEditing] = useState(false);
  const target = goal * months;
  const pct = Math.max(0, Math.min(100, Math.round((net / target) * 100)));
  const missing = Math.max(0, target - net);
  return (
    <section className="fx-panel fx-goal" aria-label="Meta de líquido" data-tour="fin-meta">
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
   Previsão do mês seguinte (média recente − fixas − extras conhecidos)
   -------------------------------------------------------------------------- */
function ForecastCard({ L }: { L: LedgerApi }) {
  const f = forecastNext(L.entries, L.data.fixed, L.todayYm, L.mode);
  const now = monthTotals(L.entries, L.todayYm);
  const W = 260;
  const base = 120;
  const max = Math.max(1, now.gross, f.gross) * 1.1;
  const h = (v: number) => (Math.max(0, v) / max) * 95;
  const next = monthName(f.ym);
  return (
    <section className="fx-panel fx-forecast" aria-label={`Previsão de ${next}`}>
      <header className="fx-panel-head">
        <Obj3D kind="crystal" size="sm" />
        <div>
          <h3>Previsão de {next}</h3>
          <p>{f.hasBase ? "Pela média das receitas recentes e suas despesas fixas" : "Aparece quando houver receitas lançadas"}</p>
        </div>
        <span className="fx-tag">Projeção</span>
      </header>
      <div className="fx-forecast-body">
        <svg viewBox={`0 0 ${W} 140`} role="img" aria-label={`${monthName(L.todayYm)} real e ${next} previsto`}>
          <Prism x={30} base={base} w={46} h={Math.max(1, h(now.net))} color={COLORS.liquido} />
          <Prism x={30} base={base - h(now.net)} w={46} h={h(now.gross - Math.max(0, now.net))} color="#9fb5aa" delay={120} />
          <g className="fx-ghost">
            <Prism x={150} base={base} w={46} h={Math.max(1, h(f.net))} color={COLORS.liquido} delay={240} />
            <Prism x={150} base={base - h(f.net)} w={46} h={h(f.gross - Math.max(0, f.net))} color="#9fb5aa" delay={360} />
          </g>
          <text x={30 + 23 + DEPTH_X / 2} y={136} className="fx-axis fx-axis-dark">
            {monthShort(L.todayYm)} (real)
          </text>
          <text x={150 + 23 + DEPTH_X / 2} y={136} className="fx-axis fx-axis-dark">
            {monthShort(f.ym)} (previsto)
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
            <li>
              <span>Carnê-leão estimado</span>
              <b>− {brl(f.taxes)}</b>
            </li>
            {f.extras.map((e) => (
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
   Comparar períodos (anterior ou mesmo período do ano passado)
   -------------------------------------------------------------------------- */
function CompareSection({ model }: { model: Model }) {
  const { t, prev, lastYear, period } = model;
  const [mode, setMode] = useState<"prev" | "year">(prev ? "prev" : "year");
  const other = mode === "prev" && prev ? prev : lastYear;
  const otherName = mode === "prev" && prev ? period.prevName : period.lastYearName;
  const rows: { id: LedgerCat | "bruto" | "liquido"; label: string; now: number; then: number; inverse?: boolean; color: string }[] = [
    { id: "bruto", label: "Faturamento bruto", now: t.gross, then: other.gross, color: "#2f6b52" },
    { id: "liquido", label: "Faturamento líquido", now: t.net, then: other.net, color: COLORS.liquido },
    { id: "funcionarios", label: "Funcionário", now: t.cats.funcionarios, then: other.cats.funcionarios, inverse: true, color: COLORS.funcionarios },
    { id: "manutencao", label: "Manutenção da clínica", now: t.cats.manutencao, then: other.cats.manutencao, inverse: true, color: COLORS.manutencao },
    { id: "carreira", label: "Investimento na carreira", now: t.cats.carreira, then: other.cats.carreira, color: COLORS.carreira },
    { id: "outros", label: "Outras despesas", now: t.cats.outros, then: other.cats.outros, inverse: true, color: COLORS.outros },
  ];
  const max = Math.max(1, ...rows.map((r) => Math.max(r.now, r.then)));
  const w = (v: number) => `${(Math.max(0, v) / max) * 100}%`;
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
            Mesmo período de {ymYear(period.lastYear[0]!)}
          </button>
        </div>
      </header>
      <ul className="fx-compare-rows">
        {rows.map((r) => (
          <li key={r.id} style={{ "--c": r.color } as CSSProperties}>
            <span className="fx-compare-label">{r.label}</span>
            <span className="fx-compare-bars">
              <span className="fx-bar3d" style={{ width: w(r.now) }}>
                <b>{brl(r.now)}</b>
              </span>
              <span className="fx-bar3d fx-bar3d-then" style={{ width: w(r.then) }}>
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
type Alert = { tone: "warn" | "info" | "ok"; text: string; action?: { label: string; filter: Filter } };

function alertsFor(L: LedgerApi, model: Model): Alert[] {
  const { t, period } = model;
  const n = period.months.length;
  const list: Alert[] = [];
  const toConfirm = L.entries.filter((e) => e.estimated && period.months.includes(ymOf(e.date)));
  if (toConfirm.length) {
    list.push({
      tone: "warn",
      text: `${toConfirm.length === 1 ? "1 conta entrou" : `${toConfirm.length} contas entraram`} com valor estimado (${toConfirm.map((e) => e.label).join(", ")}). Confirme quando chegar.`,
      action: { label: "Confirmar", filter: "confirmar" },
    });
  }
  if (!t.gross && !t.cats.funcionarios && !t.cats.manutencao && !t.cats.carreira && !t.cats.outros) {
    list.push({ tone: "info", text: `Nada lançado em ${period.name} ainda. Comece pelas receitas do mês.` });
    return list;
  }
  const margin = fiPct(t.net, t.gross);
  const target = L.data.goal * n;
  list.push(
    t.net >= target
      ? { tone: "ok", text: `Meta batida: o líquido passou ${brl(t.net - target)} do que você queria.` }
      : { tone: "warn", text: `O líquido ficou ${brl(target - t.net)} abaixo da meta. A margem foi de ${margin}%.` },
  );
  const year = periodMonths(period.ym, "ano");
  const yearT = sumTotals(L.entries, year);
  const manAvg = yearT.cats.manutencao / year.length;
  const manPerMonth = t.cats.manutencao / n;
  if (manAvg > 0) {
    if (manPerMonth > manAvg * 1.05)
      list.push({ tone: "warn", text: `Manutenção ${Math.round((manPerMonth / manAvg - 1) * 100)}% acima da sua média do ano.`, action: { label: "Ver", filter: "manutencao" } });
    else list.push({ tone: "ok", text: `Manutenção da clínica dentro da média do ano (${brl(manAvg)} por mês).` });
  }
  if (t.convenio) list.push({ tone: "info", text: `${brl(t.convenio)} vieram de convênio e ficam fora do carnê-leão.` });
  const paused = L.data.fixed.filter((f) => !f.active).length;
  if (paused) list.push({ tone: "info", text: `${paused} despesa${paused > 1 ? "s fixas pausadas" : " fixa pausada"}: não ${paused > 1 ? "entram" : "entra"} nos próximos meses.` });
  if (L.mode === "exemplo") list.push({ tone: "info", text: "13º da secretária: a 2ª parcela de R$ 950 vence em 20/12." });
  const budget = L.data.careerBudget;
  list.push({
    tone: yearT.cats.carreira > budget * 0.85 ? "warn" : "info",
    text: `Carreira: ${brl(yearT.cats.carreira)} de ${brl(budget)} do orçamento de ${ymYear(period.ym)} (${fiPct(yearT.cats.carreira, budget)}%).`,
  });
  if (L.mode === "exemplo") {
    const owed = FI_AGENDA_NOV.noShows.reduce((s, x) => s + x.value, 0);
    list.push({ tone: "warn", text: `${FI_AGENDA_NOV.noShows.length} faltas sem aviso somam ${brl(owed)} a cobrar.` });
  }
  return list;
}

/* --------------------------------------------------------------------------
   Lançamentos: procurar, filtrar, editar, lançar de novo e excluir
   -------------------------------------------------------------------------- */
export type Filter = "all" | "in" | "out" | "confirmar" | Exclude<EntryKind, "receita">;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "in", label: "Entradas" },
  { id: "out", label: "Saídas" },
  { id: "funcionarios", label: "Funcionário" },
  { id: "manutencao", label: "Manutenção" },
  { id: "carreira", label: "Carreira" },
  { id: "outros", label: "Outras" },
  { id: "confirmar", label: "A confirmar" },
];

const matches = (e: Entry, f: Filter) =>
  f === "all" ||
  (f === "in" ? e.kind === "receita" : f === "out" ? e.kind !== "receita" : f === "confirmar" ? Boolean(e.estimated) : e.kind === f);

function EntryRow({ e, onEdit, onRemove, showYear }: { e: Entry; onEdit: (e: Entry) => void; onRemove?: (e: Entry) => void; showYear?: boolean }) {
  return (
    <li data-estimated={e.estimated ? "true" : undefined}>
      <span className="fx-ledger-date">
        {dayMonth(e.date)}
        {showYear ? <small>{e.date.slice(0, 4)}</small> : null}
      </span>
      <span className="fx-chip" data-kind={e.kind}>
        {e.kind === "receita" && e.source && e.source !== "particular" ? SOURCE_LABEL[e.source] : KIND_LABEL[e.kind]}
      </span>
      <button type="button" className="fx-ledger-label" onClick={() => onEdit(e)}>
        {e.label}
        {e.estimated ? <small data-tone="warn">estimado · confirmar</small> : e.fixedId ? <small>despesa fixa</small> : null}
      </button>
      <b data-in={e.kind === "receita" ? "true" : undefined}>
        {e.kind === "receita" ? "+ " : "− "}
        {brl(e.value)}
      </b>
      {onRemove ? (
        <span className="fx-ledger-actions">
          <button type="button" onClick={() => onEdit(e)} aria-label={`Editar ${e.label}`} title="Editar">
            ✎
          </button>
          <button type="button" onClick={() => onRemove(e)} aria-label={`Excluir ${e.label}`} title="Excluir">
            ×
          </button>
        </span>
      ) : null}
    </li>
  );
}

export function LancamentosTab({
  L,
  model,
  filter,
  onFilter,
  onLaunch,
  onEdit,
}: {
  L: LedgerApi;
  model: Model;
  filter: Filter;
  onFilter: (f: Filter) => void;
  onLaunch: () => void;
  onEdit: (e: Entry) => void;
}) {
  const [query, setQuery] = useState("");
  const [allMonths, setAllMonths] = useState(false);
  const [removed, setRemoved] = useState<Entry | null>(null);
  const [limit, setLimit] = useState(40);
  const months = model.period.months;
  const q = query.trim().toLowerCase();
  const rows = L.entries.filter(
    (e) => (allMonths || months.includes(ymOf(e.date))) && matches(e, filter) && (!q || e.label.toLowerCase().includes(q)),
  );
  const totalIn = rows.filter((e) => e.kind === "receita").reduce((s, e) => s + e.value, 0);
  const totalOut = rows.filter((e) => e.kind !== "receita").reduce((s, e) => s + e.value, 0);
  const scope = allMonths ? "todos os meses" : model.period.name;

  // Agrupa por mês quando a busca passa por vários meses.
  const groups: { ym: string; items: Entry[] }[] = [];
  for (const e of rows.slice(0, limit)) {
    const ym = ymOf(e.date);
    const g = groups[groups.length - 1];
    if (g && g.ym === ym) g.items.push(e);
    else groups.push({ ym, items: [e] });
  }

  return (
    <section className="fx-panel fx-ledger" aria-label="Lançamentos">
      <header className="fx-panel-head">
        <Obj3D kind="receipt" size="sm" />
        <div>
          <h3>Lançamentos · {scope}</h3>
          <p>
            {rows.length} {rows.length === 1 ? "lançamento" : "lançamentos"} · entrou {brl(totalIn)} · saiu {brl(totalOut)}
          </p>
        </div>
        <button type="button" className="fx-btn-primary" onClick={onLaunch}>
          ＋ Lançar
        </button>
      </header>
      <div className="fx-ledger-tools">
        <input
          className="fx-ledger-search"
          type="search"
          placeholder="Procurar (ex.: aluguel, contador)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Procurar lançamento"
        />
        <label className="fx-check">
          <input type="checkbox" checked={allMonths} onChange={(e) => setAllMonths(e.target.checked)} />
          Em todos os meses
        </label>
      </div>
      <div className="fx-filter-chips" role="tablist" aria-label="Filtrar">
        {FILTERS.map((f) => (
          <button key={f.id} type="button" role="tab" aria-selected={filter === f.id} data-kind={f.id} onClick={() => onFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      {removed ? (
        <div className="fx-undo" role="status">
          <span>“{removed.label}” excluído.</span>
          <button
            type="button"
            onClick={() => {
              L.restoreEntry(removed);
              setRemoved(null);
            }}
          >
            Desfazer
          </button>
        </div>
      ) : null}
      {rows.length === 0 ? (
        <p className="fx-ledger-empty">{q || filter !== "all" ? "Nada encontrado com esse filtro." : `Nenhum lançamento em ${scope}.`}</p>
      ) : (
        groups.map((g) => (
          <div key={g.ym} className="fx-ledger-group">
            {allMonths || months.length > 1 ? (
              <h4 className="fx-ledger-month">
                {monthName(g.ym)} de {ymYear(g.ym)}
              </h4>
            ) : null}
            <ul className="fx-ledger-list">
              {g.items.map((e) => (
                <EntryRow
                  key={e.id}
                  e={e}
                  onEdit={onEdit}
                  onRemove={(x) => {
                    L.removeEntry(x.id);
                    setRemoved(x);
                  }}
                />
              ))}
            </ul>
          </div>
        ))
      )}
      {rows.length > limit ? (
        <button type="button" className="fx-btn-ghost fx-add" onClick={() => setLimit((v) => v + 60)}>
          Mostrar mais ({rows.length - limit})
        </button>
      ) : null}
    </section>
  );
}

/* --------------------------------------------------------------------------
   Primeiro uso (dados reais ainda vazios)
   -------------------------------------------------------------------------- */
function StartCard({ onLaunch, onFixed, onExamples }: { onLaunch: () => void; onFixed: () => void; onExamples: () => void }) {
  return (
    <section className="fx-start" aria-label="Comece por aqui">
      <Obj3D kind="piggy" size="lg" />
      <div className="fx-start-text">
        <h3>Seu financeiro começa aqui</h3>
        <p>Três passos e o painel passa a mostrar quanto entra, quanto sai e quanto fica com você.</p>
        <ol>
          <li>
            <button type="button" onClick={onLaunch}>
              <b>1</b> Lance as receitas do mês
            </button>
          </li>
          <li>
            <button type="button" onClick={onFixed}>
              <b>2</b> Cadastre as despesas fixas (aluguel, secretária…)
            </button>
          </li>
          <li>
            <button type="button" onClick={onLaunch}>
              <b>3</b> Lance o que for saindo no dia a dia
            </button>
          </li>
        </ol>
        <button type="button" className="fx-start-examples" onClick={onExamples}>
          Prefere ver com exemplos primeiro?
        </button>
      </div>
    </section>
  );
}

/* ==========================================================================
   Visão geral: só o que se olha todo dia
   ========================================================================== */
export function VisaoGeral({
  L,
  model,
  onLaunch,
  onEdit,
  onPickMonth,
  onGoFixed,
  onShowEntries,
}: {
  L: LedgerApi;
  model: Model;
  onLaunch: () => void;
  onEdit: (e: Entry) => void;
  onPickMonth: (ym: string) => void;
  onGoFixed: () => void;
  onShowEntries: (f: Filter) => void;
}) {
  const { period, t, prev } = model;
  const n = period.months.length;
  const margin = fiPct(t.net, t.gross);
  const alerts = alertsFor(L, model);
  const empty = !L.entries.some((e) => e.kind === "receita");
  const recent = L.entries.filter((e) => period.months.includes(ymOf(e.date))).slice(0, 5);

  return (
    <>
      {empty ? <StartCard onLaunch={onLaunch} onFixed={onGoFixed} onExamples={() => L.setMode("exemplo")} /> : null}

      {/* Destaque: bruto → líquido, margem e evolução em 3D */}
      <section className="fx-hero" aria-label="Faturamento" data-tour="fin-destaque">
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
            <span className="fx-eyebrow">Mês a mês em {model.year}</span>
            <span className="fx-key">
              <i style={{ background: COLORS.liquido }} /> líquido <i style={{ background: "#4a6b5d" }} /> despesas e impostos
            </span>
          </div>
          <MonthsChart3D months={model.chart} highlight={model.highlight} onPick={onPickMonth} />
        </div>
      </section>

      {/* As três despesas que elas pediram: tocar abre os lançamentos daquela despesa */}
      <div className="fx-expenses" data-tour="fin-despesas">
        {EXPENSES.map((e, i) => {
          const value = t.cats[e.id];
          const pct = fiPct(value, t.gross);
          const top = itemsBy(L.entries, period.months, e.id).slice(0, 2);
          return (
            <TiltCard
              key={e.id}
              className="fx-expense"
              label={`${e.label}: ${brl(value)}, ${pct}% do bruto. Ver lançamentos`}
              style={{ "--c": COLORS[e.id], animationDelay: `${i * 90}ms` } as CSSProperties}
              onClick={() => onShowEntries(e.id)}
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
                <b>{t.gross ? `${pct}% do bruto` : "sem receitas no período"}</b>
                <Delta now={value} before={prev?.cats[e.id] ?? null} inverse={e.id !== "carreira"} />
              </span>
              <span className="fx-expense-top">
                {top.length ? (
                  top.map((it) => (
                    <span key={it.label}>
                      {it.label}
                      <b>{brl(it.value)}</b>
                    </span>
                  ))
                ) : (
                  <span>Nada lançado ainda</span>
                )}
              </span>
            </TiltCard>
          );
        })}
      </div>
      {t.cats.outros ? (
        <button type="button" className="fx-others-line" onClick={() => onShowEntries("outros")}>
          <i style={{ background: COLORS.outros }} />
          Outras despesas (contador, conselho, cartão…): <b>{brl(t.cats.outros)}</b>
          <span>ver lançamentos →</span>
        </button>
      ) : null}

      {/* Alertas e últimos lançamentos */}
      <div className="fx-row">
        <section className="fx-panel fx-insights" aria-label="Alertas" data-tour="fin-alertas">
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
                <span>
                  {a.text}
                  {a.action ? (
                    <button type="button" className="fx-alert-action" onClick={() => onShowEntries(a.action!.filter)}>
                      {a.action.label} →
                    </button>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="fx-panel fx-ledger" aria-label="Últimos lançamentos" data-tour="fin-ultimos">
          <header className="fx-panel-head">
            <Obj3D kind="receipt" size="sm" />
            <div>
              <h3>Últimos lançamentos</h3>
              <p>{period.name}</p>
            </div>
            <button type="button" className="fx-btn-ghost" onClick={() => onShowEntries("all")}>
              Ver todos
            </button>
          </header>
          {recent.length ? (
            <ul className="fx-ledger-list fx-ledger-compact">
              {recent.map((e) => (
                <EntryRow key={e.id} e={e} onEdit={onEdit} />
              ))}
            </ul>
          ) : (
            <p className="fx-ledger-empty">Nenhum lançamento em {period.name}.</p>
          )}
        </section>
      </div>

      {/* Meta, previsão e agenda */}
      <div className={L.mode === "exemplo" ? "fx-row fx-row-3 fx-row-plan" : "fx-row"}>
        <GoalCard goal={L.data.goal} onGoal={L.setGoal} net={t.net} months={n} />
        <ForecastCard L={L} />
        {L.mode === "exemplo" ? <AgendaCard /> : null}
      </div>
    </>
  );
}

/* ==========================================================================
   Relatório: os gráficos de análise (cascata, rosca e comparação)
   ========================================================================== */
export function RelatorioGraficos({ model }: { model: Model }) {
  const [focus, setFocus] = useState<LedgerCat | "liquido">("liquido");
  const { t } = model;
  return (
    <>
      <div className="fx-row">
        <section className="fx-panel" aria-label="Do bruto ao líquido">
          <header className="fx-panel-head">
            <div>
              <h3>Do bruto ao líquido · {model.period.name}</h3>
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
      <CompareSection model={model} />
    </>
  );
}
