"use client";

import { useState } from "react";

import { Obj3D, type ObjKind } from "@/components/gestao/financeiro/objects";
import { DespesasTab } from "@/components/gestao/financeiro/despesas";
import { FechamentoTab } from "@/components/gestao/financeiro/fechamento";
import { ImpostosTab } from "@/components/gestao/financeiro/impostos";
import { periodTotals } from "@/components/gestao/financeiro/state";
import { LaunchSheet, type Entry } from "@/components/gestao/financeiro/ui";
import { VisaoGeral } from "@/components/gestao/financeiro/visao-geral";
import { FI_PERIODS, type FiPeriod } from "@/lib/gestao/financeiro-data";

/* ==========================================================================
   Financeiro do consultório (demonstração)
   Quatro abas: visão geral (bruto → líquido, metas, previsão, agenda,
   comparação e alertas), despesas (fixas, funcionário, carreira e sala
   compartilhada), impostos e recibos, e o fechamento do mês em PDF.
   Tudo determinístico; nada é gravado.
   ========================================================================== */

type Tab = "geral" | "despesas" | "impostos" | "fechamento";

const TABS: { id: Tab; label: string; hint: string; obj: ObjKind }[] = [
  { id: "geral", label: "Visão geral", hint: "Bruto, líquido e metas", obj: "piggy" },
  { id: "despesas", label: "Despesas", hint: "Fixas, equipe e carreira", obj: "calendar" },
  { id: "impostos", label: "Impostos e recibos", hint: "Carnê-leão e recibos", obj: "receipt" },
  { id: "fechamento", label: "Fechamento", hint: "Relatório em PDF", obj: "document" },
];

export function FinanceiroDashboard({ professional }: { professional: string }) {
  const [tab, setTab] = useState<Tab>("geral");
  const [periodId, setPeriodId] = useState<FiPeriod>("mes");
  const [launchOpen, setLaunchOpen] = useState(false);
  const [added, setAdded] = useState<Entry[]>([]);
  const [goal, setGoal] = useState(6000);

  const { period, extras, t, prev, lastYear } = periodTotals(periodId, added);
  const nov = periodTotals("mes", added);

  return (
    <div className="fx-dash">
      <nav className="fx-tabs" role="tablist" aria-label="Seções do financeiro">
        {TABS.map((x) => (
          <button key={x.id} type="button" role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)}>
            <Obj3D kind={x.obj} size="sm" />
            <span>
              <strong>{x.label}</strong>
              <small>{x.hint}</small>
            </span>
          </button>
        ))}
      </nav>

      {tab === "geral" ? (
        <div className="fx-toolbar">
          <div className="fx-segments" role="tablist" aria-label="Período">
            {FI_PERIODS.map((p) => (
              <button key={p.id} type="button" role="tab" aria-selected={p.id === periodId} onClick={() => setPeriodId(p.id)}>
                {p.label}
              </button>
            ))}
          </div>
          <button type="button" className="fx-btn-primary" onClick={() => setLaunchOpen(true)}>
            <span aria-hidden="true">＋</span> Lançar receita ou despesa
          </button>
        </div>
      ) : null}

      <div className="fx-tab-body" key={tab}>
        {tab === "geral" ? (
          <VisaoGeral
            period={period}
            t={t}
            prev={prev}
            lastYear={lastYear}
            extras={extras}
            added={added}
            goal={goal}
            onGoal={setGoal}
            onLaunch={() => setLaunchOpen(true)}
          />
        ) : null}
        {tab === "despesas" ? <DespesasTab /> : null}
        {tab === "impostos" ? <ImpostosTab professional={professional} /> : null}
        {tab === "fechamento" ? <FechamentoTab t={nov.t} prev={nov.prev} goal={goal} professional={professional} /> : null}
      </div>

      {launchOpen ? (
        <LaunchSheet
          net={nov.t.net}
          onClose={() => setLaunchOpen(false)}
          onAdd={(entry) => {
            setAdded((list) => [...list, { ...entry, id: `${entry.id}-${list.length}` }]);
            setPeriodId("mes");
            setTab("geral");
            setLaunchOpen(false);
          }}
        />
      ) : null}
    </div>
  );
}
