"use client";

import { Fragment } from "react";

import { Obj3D } from "@/components/gestao/financeiro/objects";
import { COLORS, EXPENSES, Waterfall3D, brl } from "@/components/gestao/financeiro/ui";
import type { Totals } from "@/components/gestao/financeiro/state";
import { decemberForecast } from "@/components/gestao/financeiro/visao-geral";
import { FI_AGENDA_NOV, FI_ITEMS, fiCarneLeao, fiPct } from "@/lib/gestao/financeiro-data";

/** Relatório de fechamento de novembro (A4), pronto para imprimir ou salvar em PDF. */
export function FechamentoTab({
  t,
  prev,
  goal,
  professional,
}: {
  t: Totals;
  prev: Totals | null;
  goal: number;
  professional: string;
}) {
  const carne = fiCarneLeao(t.gross, t.cats.funcionarios + t.cats.manutencao);
  const forecast = decemberForecast();
  const kpis = [
    { label: "Faturamento bruto", value: t.gross, before: prev?.gross ?? null, color: "#2f6b52" },
    { label: "Faturamento líquido", value: t.net, before: prev?.net ?? null, color: COLORS.liquido },
    ...EXPENSES.map((e) => ({ label: e.label, value: t.cats[e.id], before: prev?.cats[e.id] ?? null, color: COLORS[e.id] })),
  ];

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
          <h3>Fechamento de novembro</h3>
          <p>Um relatório de uma página com tudo do mês, para guardar ou mandar ao contador.</p>
        </div>
        <button type="button" className="fx-btn-primary" onClick={download}>
          Baixar PDF
        </button>
      </div>

      <article className="fx-report fx-print-area" aria-label="Relatório de fechamento de novembro">
        <header className="fx-report-head">
          <div>
            <span className="fx-report-kicker">Fechamento do mês</span>
            <h2>Novembro de 2026</h2>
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
                  {k.value >= k.before ? "▲" : "▼"} {Math.abs(Math.round(((k.value - k.before) / k.before) * 100))}% vs outubro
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
                    {FI_ITEMS.filter((it) => it.cat === e.id && it.values[10]! > 0).map((it) => (
                      <tr key={it.label}>
                        <td className="fx-report-item">{it.label}</td>
                        <td>{brl(it.values[10]!)}</td>
                      </tr>
                    ))}
                  </Fragment>
                ))}
                <tr>
                  <td className="fx-report-item">Impostos e taxas (reserva de 7,5%)</td>
                  <td>{brl(t.cats.impostos)}</td>
                </tr>
              </tbody>
            </table>
          </section>
          <section>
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
              <li>
                <span>A receber</span>
                <b>{brl(FI_AGENDA_NOV.toReceive.reduce((s, n) => s + n.value, 0))}</b>
              </li>
            </ul>
            <h4>Impostos</h4>
            <ul className="fx-report-list">
              <li>
                <span>Base do carnê-leão</span>
                <b>{brl(carne.base)}</b>
              </li>
              <li>
                <span>Carnê-leão estimado (DARF até 31/12)</span>
                <b>{brl(carne.tax)}</b>
              </li>
            </ul>
            <h4>Dezembro</h4>
            <ul className="fx-report-list">
              <li>
                <span>Líquido previsto</span>
                <b>{brl(forecast.net)}</b>
              </li>
              <li>
                <span>13º · 2ª parcela até 20/12</span>
                <b>{brl(950)}</b>
              </li>
            </ul>
          </section>
        </div>

        <footer className="fx-report-foot">
          Gerado pelo MindCare em 01/12/2026 · valores de demonstração · impostos são estimativas, confirme com seu contador.
        </footer>
      </article>
    </div>
  );
}
