"use client";

import { Fragment } from "react";

import type { LedgerApi } from "@/components/gestao/financeiro/ledger-store";
import { Obj3D } from "@/components/gestao/financeiro/objects";
import { forecastNext } from "@/components/gestao/financeiro/state";
import { COLORS, EXPENSES, Waterfall3D, brl } from "@/components/gestao/financeiro/ui";
import { FI_AGENDA_NOV, fiCarneLeao, fiPct } from "@/lib/gestao/financeiro-data";
import { addMonths, carneInputs, itemsBy, monthName, monthTitle, monthTotals } from "@/lib/gestao/financeiro-ledger";

/** Relatório de fechamento do mês escolhido (A4), pronto para imprimir ou salvar em PDF. */
export function FechamentoTab({ L, ym, professional }: { L: LedgerApi; ym: string; professional: string }) {
  const t = monthTotals(L.entries, ym);
  const prevYm = addMonths(ym, -1);
  const prev = monthTotals(L.entries, prevYm);
  const goal = L.data.goal;
  const ci = carneInputs(t);
  const carne = fiCarneLeao(ci.pf, ci.deductible);
  const isCurrent = ym === L.todayYm;
  const forecast = isCurrent ? forecastNext(L.entries, L.data.fixed, L.todayYm, L.mode) : null;
  const showAgenda = L.mode === "exemplo" && ym === "2026-11";
  const kpis = [
    { label: "Faturamento bruto", value: t.gross, before: prev.gross, color: "#2f6b52" },
    { label: "Faturamento líquido", value: t.net, before: prev.net, color: COLORS.liquido },
    ...EXPENSES.map((e) => ({ label: e.label, value: t.cats[e.id], before: prev.cats[e.id], color: COLORS[e.id] })),
  ];
  const generated = new Date(`${L.today}T12:00:00`).toLocaleDateString("pt-BR");

  const download = () => {
    document.body.dataset.fxPrint = "report";
    window.print();
    delete document.body.dataset.fxPrint;
  };

  return (
    <div className="fx-report-wrap">
      <div className="fx-report-bar">
        <Obj3D kind="document" size="lg" />
        <div>
          <h3>Fechamento de {monthName(ym)}</h3>
          <p>Um relatório de uma página com tudo do mês, para guardar ou mandar ao contador.</p>
        </div>
        <button type="button" className="fx-btn-primary" onClick={download}>
          Baixar PDF
        </button>
      </div>

      <article className="fx-report fx-print-area" aria-label={`Relatório de fechamento de ${monthName(ym)}`}>
        <header className="fx-report-head">
          <div>
            <span className="fx-report-kicker">Fechamento do mês</span>
            <h2>{monthTitle(ym)}</h2>
            <p>{professional} · consultório</p>
          </div>
          <div className="fx-report-net">
            <span>Ficou com você</span>
            <strong>{brl(t.net)}</strong>
            <small>
              margem de {fiPct(t.net, t.gross)}% · meta {brl(goal)} ({fiPct(t.net, goal)}%)
            </small>
          </div>
        </header>

        <div className="fx-report-kpis">
          {kpis.map((k) => (
            <div key={k.label} style={{ borderTopColor: k.color }}>
              <span>{k.label}</span>
              <strong>{brl(k.value)}</strong>
              {k.before ? (
                <small>
                  {k.value >= k.before ? "▲" : "▼"} {Math.abs(Math.round(((k.value - k.before) / k.before) * 100))}% vs {monthName(prevYm)}
                </small>
              ) : null}
            </div>
          ))}
        </div>

        <section>
          <h4>Do bruto ao líquido</h4>
          <Waterfall3D gross={t.gross} cats={t.cats} net={t.net} />
        </section>

        <div className="fx-report-cols">
          <section>
            <h4>Despesas do mês</h4>
            <table>
              <tbody>
                {EXPENSES.map((e) => (
                  <Fragment key={e.id}>
                    <tr className="fx-report-group">
                      <td>
                        <i style={{ background: COLORS[e.id] }} /> {e.label}
                      </td>
                      <td>{brl(t.cats[e.id])}</td>
                    </tr>
                    {itemsBy(L.entries, [ym], e.id).map((it) => (
                      <tr key={it.label}>
                        <td className="fx-report-item">{it.label}</td>
                        <td>{brl(it.value)}</td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
                {t.cats.outros ? (
                  <>
                    <tr className="fx-report-group">
                      <td>
                        <i style={{ background: COLORS.outros }} /> Outras despesas
                      </td>
                      <td>{brl(t.cats.outros)}</td>
                    </tr>
                    {itemsBy(L.entries, [ym], "outros").map((it) => (
                      <tr key={it.label}>
                        <td className="fx-report-item">{it.label}</td>
                        <td>{brl(it.value)}</td>
                      </tr>
                    ))}
                  </>
                ) : null}
                <tr>
                  <td className="fx-report-item">Carnê-leão estimado</td>
                  <td>{brl(t.cats.impostos)}</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section>
            <h4>Receitas</h4>
            <ul className="fx-report-list">
              {itemsBy(L.entries, [ym], "receita")
                .slice(0, 5)
                .map((it) => (
                  <li key={it.label}>
                    <span>
                      {it.label}
                      {it.count > 1 ? ` (${it.count}×)` : ""}
                    </span>
                    <b>{brl(it.value)}</b>
                  </li>
                ))}
              {t.gross === 0 ? (
                <li>
                  <span>Nenhuma receita lançada</span>
                  <b>{brl(0)}</b>
                </li>
              ) : null}
            </ul>
            {showAgenda ? (
              <>
                <h4>Agenda</h4>
                <ul className="fx-report-list">
                  <li>
                    <span>Sessões realizadas</span>
                    <b>{FI_AGENDA_NOV.done}</b>
                  </li>
                  <li>
                    <span>Faltas sem aviso a cobrar</span>
                    <b>{brl(FI_AGENDA_NOV.noShows.reduce((s, n) => s + n.value, 0))}</b>
                  </li>
                </ul>
              </>
            ) : null}
            <h4>Impostos</h4>
            <ul className="fx-report-list">
              <li>
                <span>Base do carnê-leão</span>
                <b>{brl(carne.base)}</b>
              </li>
              <li>
                <span>Carnê-leão estimado (DARF em {monthName(addMonths(ym, 1))})</span>
                <b>{brl(carne.tax)}</b>
              </li>
            </ul>
            {forecast ? (
              <>
                <h4>{monthName(forecast.ym).charAt(0).toUpperCase() + monthName(forecast.ym).slice(1)}</h4>
                <ul className="fx-report-list">
                  <li>
                    <span>Líquido previsto</span>
                    <b>{brl(forecast.net)}</b>
                  </li>
                  <li>
                    <span>Despesas fixas</span>
                    <b>{brl(forecast.fixed)}</b>
                  </li>
                </ul>
              </>
            ) : null}
          </section>
        </div>

        <footer className="fx-report-foot">
          Gerado pelo MindCare em {generated}
          {L.mode === "exemplo" ? " · valores de exemplo" : ""} · impostos são estimativas, confirme com seu contador.
        </footer>
      </article>
    </div>
  );
}
