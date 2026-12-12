"use client";

import { useState, type CSSProperties, type FormEvent } from "react";

import type { LedgerApi } from "@/components/gestao/financeiro/ledger-store";
import { Obj3D } from "@/components/gestao/financeiro/objects";
import { COLORS, DEPTH_X, Prism, brl, type ExpenseCat } from "@/components/gestao/financeiro/ui";
import { FI_EMPLOYEE, FI_FORMATION, FI_SHARED_ROOM } from "@/lib/gestao/financeiro-data";
import { itemsBy, monthName, monthTotals, periodMonths, ymYear, type FixedExpense } from "@/lib/gestao/financeiro-ledger";

const CAT_LABEL: Record<ExpenseCat, string> = {
  funcionarios: "Funcionário",
  manutencao: "Manutenção",
  carreira: "Carreira",
  outros: "Outras",
};

/* --------------------------------------------------------------------------
   Despesas fixas: cadastra uma vez e entram sozinhas todo mês
   -------------------------------------------------------------------------- */
function FixedExpenses({ L }: { L: LedgerApi }) {
  const items = L.data.fixed;
  const [adding, setAdding] = useState(items.length === 0);
  const [removing, setRemoving] = useState<string | null>(null);
  const [form, setForm] = useState({ label: "", value: "", day: "10", cat: "manutencao" as ExpenseCat, variable: false });
  const [error, setError] = useState<string | null>(null);

  const active = items.filter((i) => i.active);
  const total = active.reduce((s, i) => s + i.value, 0);
  const byDay = new Map<number, FixedExpense[]>();
  for (const it of active) byDay.set(it.day, [...(byDay.get(it.day) ?? []), it]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = Number(form.value.split(",")[0]!.replace(/\D/g, ""));
    const day = Number(form.day);
    if (!form.label.trim()) return setError("Escreva o nome da despesa.");
    if (!value || value <= 0) return setError("Informe um valor maior que zero.");
    if (!day || day < 1 || day > 31) return setError("O dia precisa estar entre 1 e 31.");
    L.addFixed({ label: form.label.trim(), kind: form.cat, value, day, ...(form.variable ? { variable: true } : {}) });
    setForm({ label: "", value: "", day: "10", cat: "manutencao", variable: false });
    setAdding(false);
    setError(null);
  };

  return (
    <section className="fx-panel fx-fixed" aria-label="Despesas fixas">
      <header className="fx-panel-head">
        <Obj3D kind="calendar" />
        <div>
          <h3>Despesas fixas do mês</h3>
          <p>Cadastre uma vez: entram sozinhas nos lançamentos, no dia certo, todo mês.</p>
        </div>
        <div className="fx-fixed-total">
          <span>Total por mês</span>
          <strong>{brl(total)}</strong>
        </div>
      </header>

      <div className="fx-month-strip" aria-label="Dias do mês com despesas">
        {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => {
          const here = byDay.get(d);
          return (
            <span key={d} data-has={here ? "true" : undefined} title={here?.map((h) => `${h.label}: ${brl(h.value)}`).join("\n")}>
              <b>{d}</b>
              {here ? (
                <span className="fx-strip-dots">
                  {here.map((h) => (
                    <i key={h.id} style={{ background: COLORS[h.kind] }} />
                  ))}
                </span>
              ) : null}
            </span>
          );
        })}
      </div>

      {items.length === 0 ? (
        <p className="fx-ledger-empty">Nenhuma despesa fixa ainda. Comece pelo aluguel, pela secretária e pelas contas da sala.</p>
      ) : null}
      <ul className="fx-fixed-list">
        {items
          .slice()
          .sort((a, b) => a.day - b.day)
          .map((it) => (
            <li key={it.id} data-off={it.active ? undefined : "true"}>
              <span className="fx-day">
                dia <b>{it.day}</b>
              </span>
              <span className="fx-fixed-label">
                {it.label}
                <small>
                  <i style={{ background: COLORS[it.kind] }} /> {CAT_LABEL[it.kind]}
                  {it.active ? null : " · pausada"}
                  <button
                    type="button"
                    className="fx-variable"
                    data-on={it.variable ? "true" : undefined}
                    onClick={() => L.toggleVariable(it.id)}
                    title={it.variable ? "Entra como estimado e você confirma o valor no mês" : "Marque se o valor muda todo mês"}
                  >
                    {it.variable ? "valor varia" : "valor fixo"}
                  </button>
                </small>
              </span>
              <b>{brl(it.value)}</b>
              {removing === it.id ? (
                <span className="fx-fixed-confirm">
                  <button
                    type="button"
                    onClick={() => {
                      L.removeFixed(it.id);
                      setRemoving(null);
                    }}
                  >
                    Excluir
                  </button>
                  <button type="button" onClick={() => setRemoving(null)}>
                    Manter
                  </button>
                </span>
              ) : (
                <span className="fx-fixed-tools">
                  <button
                    type="button"
                    className="fx-switch"
                    role="switch"
                    aria-checked={it.active}
                    aria-label={`${it.active ? "Pausar" : "Retomar"} ${it.label}`}
                    onClick={() => L.toggleFixed(it.id)}
                  >
                    <i />
                  </button>
                  <button type="button" className="fx-icon-btn" onClick={() => setRemoving(it.id)} aria-label={`Excluir ${it.label}`} title="Excluir">
                    ×
                  </button>
                </span>
              )}
            </li>
          ))}
      </ul>

      {adding ? (
        <form className="fx-inline-form" onSubmit={submit}>
          <input
            aria-label="Nome da despesa"
            placeholder="Contador"
            value={form.label}
            onChange={(e) => {
              setForm({ ...form, label: e.target.value });
              setError(null);
            }}
            autoFocus
          />
          <input
            aria-label="Valor"
            placeholder="R$ 250"
            inputMode="decimal"
            value={form.value}
            onChange={(e) => {
              setForm({ ...form, value: e.target.value });
              setError(null);
            }}
          />
          <input
            aria-label="Dia do mês"
            placeholder="Dia"
            inputMode="numeric"
            value={form.day}
            onChange={(e) => {
              setForm({ ...form, day: e.target.value });
              setError(null);
            }}
          />
          <select aria-label="Categoria" value={form.cat} onChange={(e) => setForm({ ...form, cat: e.target.value as ExpenseCat })}>
            <option value="funcionarios">Funcionário</option>
            <option value="manutencao">Manutenção</option>
            <option value="carreira">Carreira</option>
            <option value="outros">Outras</option>
          </select>
          <label className="fx-check">
            <input type="checkbox" checked={form.variable} onChange={(e) => setForm({ ...form, variable: e.target.checked })} />
            Valor muda todo mês
          </label>
          <button type="submit" className="fx-btn-primary">
            Adicionar
          </button>
          {error ? <p className="fx-sheet-error">{error}</p> : null}
        </form>
      ) : (
        <button type="button" className="fx-btn-ghost fx-add" onClick={() => setAdding(true)}>
          ＋ Nova despesa fixa
        </button>
      )}
    </section>
  );
}

/* --------------------------------------------------------------------------
   Funcionária: custo real do mês e calendário do que vence
   -------------------------------------------------------------------------- */
function EmployeeCard() {
  const e = FI_EMPLOYEE;
  const vacation = Math.round((e.salary * 4) / 3 / 12);
  const thirteenth = Math.round(e.salary / 12);
  const parts = [
    { label: "Salário", value: e.salary, color: "#e0a46e" },
    { label: "Encargos e benefícios", value: e.charges, color: "#c98552" },
    { label: "Reserva do 13º", value: thirteenth, color: "#efc49a" },
    { label: "Reserva de férias", value: vacation, color: "#f5dcc0" },
  ];
  const total = parts.reduce((s, p) => s + p.value, 0);
  return (
    <section className="fx-panel fx-employee" aria-label="Funcionária">
      <header className="fx-panel-head">
        <div className="fx-person">
          <Obj3D kind="team" />
          <div>
            <h3>{e.name}</h3>
            <p>
              {e.role} · desde {e.since}
            </p>
          </div>
        </div>
        <div className="fx-fixed-total">
          <span>Custo real por mês</span>
          <strong>{brl(total)}</strong>
        </div>
      </header>
      <div className="fx-stack3d" role="img" aria-label="Composição do custo mensal">
        {parts.map((p) => (
          <span key={p.label} style={{ flexGrow: p.value, "--c": p.color } as CSSProperties} title={`${p.label}: ${brl(p.value)}`} />
        ))}
      </div>
      <ul className="fx-stack-legend">
        {parts.map((p) => (
          <li key={p.label}>
            <i style={{ background: p.color }} />
            {p.label}
            <b>{brl(p.value)}</b>
          </li>
        ))}
      </ul>
      <p className="fx-hint">
        Guardar {brl(thirteenth + vacation)} por mês evita o susto do 13º e das férias.
      </p>
      <h4 className="fx-subhead">Próximos pagamentos</h4>
      <ol className="fx-timeline">
        {e.calendar.map((c) => (
          <li key={c.date + c.label} data-kind={c.kind}>
            <span className="fx-tl-date">{c.date}</span>
            <span className="fx-tl-label">{c.label}</span>
            <b>{brl(c.value)}</b>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* --------------------------------------------------------------------------
   Carreira: orçamento do ano, por tipo, e parcelas da formação
   -------------------------------------------------------------------------- */
function CareerCard({ L }: { L: LedgerApi }) {
  const budget = L.data.careerBudget;
  const year = ymYear(L.todayYm);
  const types = itemsBy(L.entries, periodMonths(L.todayYm, "ano"), "carreira").slice(0, 6);
  const spent = types.reduce((s, t) => s + t.value, 0);
  const pct = Math.min(100, Math.round((spent / budget) * 100));
  const max = Math.max(1, ...types.map((t) => t.value));
  const W = 320;
  const base = 120;
  const slot = (W - 20) / types.length;
  const shades = ["#b896d6", "#9c79c4", "#cdb3e6", "#8a68b0"];
  const f = FI_FORMATION;
  return (
    <section className="fx-panel fx-career" aria-label="Investimento na carreira">
      <header className="fx-panel-head">
        <Obj3D kind="cap" />
        <div>
          <h3>Investimento na carreira em {year}</h3>
          <p>
            {brl(spent)} de {brl(budget)} planejados
          </p>
        </div>
        <label className="fx-budget">
          <span>Orçamento do ano</span>
          <input
            type="range"
            min={4000}
            max={24000}
            step={500}
            value={budget}
            onChange={(e) => L.setCareerBudget(Number(e.target.value))}
            aria-label="Orçamento de carreira do ano"
          />
        </label>
      </header>
      <div className="fx-goal-bar" style={{ "--p": `${pct}%`, "--c": COLORS.carreira } as CSSProperties}>
        <i />
      </div>
      <p className="fx-hint">
        {pct}% usado · {spent > budget ? `${brl(spent - budget)} acima do planejado` : `ainda cabem ${brl(budget - spent)} em ${year}`}
      </p>
      {types.length === 0 ? <p className="fx-ledger-empty">Cursos, supervisão e congressos lançados como Carreira aparecem aqui.</p> : null}
      {types.length ? (
      <svg viewBox={`0 0 ${W} 150`} role="img" aria-label="Carreira por tipo de investimento">
        {types.map((t, i) => {
          const w = slot * 0.5;
          const x = 10 + slot * i + (slot - w) / 2 - DEPTH_X / 2;
          const h = (t.value / max) * 90;
          return (
            <g key={t.label}>
              <Prism x={x} base={base} w={w} h={h} color={shades[i % shades.length]!} delay={i * 100} />
              <text x={x + w / 2 + DEPTH_X / 2} y={base - h - 12} className="fx-wf-value">
                {brl(t.value)}
              </text>
              <text x={x + w / 2} y={base + 22} className="fx-axis fx-axis-dark">
                {t.label.split(" ")[0]}
              </text>
            </g>
          );
        })}
      </svg>
      ) : null}
      {L.mode === "exemplo" ? (
        <>
          <h4 className="fx-subhead">
            {f.name} · {f.paid} de {f.total} parcelas pagas
          </h4>
          <div className="fx-installments" aria-label={`${f.paid} de ${f.total} parcelas pagas`}>
            {Array.from({ length: f.total }, (_, i) => (
              <i key={i} data-paid={i < f.paid ? "true" : undefined} style={{ animationDelay: `${i * 60}ms` }} />
            ))}
          </div>
          <p className="fx-hint">
            Faltam {brl((f.total - f.paid) * f.installment)} em {f.total - f.paid} parcelas (dezembro, janeiro e fevereiro).
          </p>
        </>
      ) : null}
    </section>
  );
}

/* --------------------------------------------------------------------------
   Sala compartilhada: rateio das contas com outra profissional
   -------------------------------------------------------------------------- */
function SharedRoomCard({ L }: { L: LedgerApi }) {
  const [on, setOn] = useState(L.mode === "exemplo");
  const [mine, setMine] = useState(50);
  const partner = L.mode === "exemplo" ? FI_SHARED_ROOM.partner : "A outra profissional";
  const costs = L.data.fixed.filter((f) => f.active && f.kind === "manutencao").map((f) => ({ label: f.label, value: f.value }));
  const room = { partner, costs };
  const total = room.costs.reduce((s, c) => s + c.value, 0);
  const myPart = Math.round((total * mine) / 100);
  const saving = total - myPart;
  const nov = monthTotals(L.entries, L.todayYm);
  return (
    <section className="fx-panel fx-share" aria-label="Sala compartilhada">
      <header className="fx-panel-head">
        <Obj3D kind="door" />
        <div>
          <h3>Sala compartilhada</h3>
          <p>Divida aluguel e contas com quem atende na mesma sala.</p>
        </div>
        <button
          type="button"
          className="fx-switch"
          role="switch"
          aria-checked={on}
          aria-label="Dividir a sala"
          onClick={() => setOn((v) => !v)}
        >
          <i />
        </button>
      </header>
      {on && costs.length === 0 ? (
        <p className="fx-hint">Cadastre o aluguel e as contas da sala como despesas fixas (Manutenção) para calcular o rateio.</p>
      ) : on ? (
        <>
          <div className="fx-share-people">
            <span>
              <b>Você</b> {mine}%
            </span>
            <input
              type="range"
              min={20}
              max={80}
              step={5}
              value={mine}
              onChange={(e) => setMine(Number(e.target.value))}
              aria-label="Sua parte da sala"
              style={{ "--p": `${mine}%` } as CSSProperties}
            />
            <span>
              <b>{room.partner}</b> {100 - mine}%
            </span>
          </div>
          <ul className="fx-share-list">
            {room.costs.map((c) => (
              <li key={c.label}>
                <span>{c.label}</span>
                <small>{brl(c.value)}</small>
                <b>{brl(Math.round((c.value * mine) / 100))}</b>
              </li>
            ))}
          </ul>
          <div className="fx-share-result">
            <div>
              <span>Você economiza por mês</span>
              <strong>{brl(saving)}</strong>
            </div>
            <div>
              <span>Líquido de {monthName(L.todayYm)} dividindo</span>
              <strong>{brl(nov.net + saving)}</strong>
            </div>
          </div>
          <p className="fx-hint">
            {room.partner} paga {brl(saving)} por mês. Dá para mandar a cobrança junto com o recibo.
          </p>
        </>
      ) : (
        <p className="fx-hint">Hoje as contas da sala ficam todas com você: {brl(total)} por mês.</p>
      )}
    </section>
  );
}

export function DespesasTab({ L }: { L: LedgerApi }) {
  return (
    <>
      <FixedExpenses L={L} />
      {L.mode === "exemplo" ? (
        <div className="fx-row">
          <EmployeeCard />
          <CareerCard L={L} />
        </div>
      ) : (
        <CareerCard L={L} />
      )}
      <SharedRoomCard L={L} />
    </>
  );
}
