"use client";

import { useEffect, useRef, useState } from "react";

import { DespesasTab } from "@/components/gestao/financeiro/despesas";
import { FechamentoTab } from "@/components/gestao/financeiro/fechamento";
import { ImpostosTab } from "@/components/gestao/financeiro/impostos";
import { useLedger } from "@/components/gestao/financeiro/ledger-store";
import { Obj3D, type ObjKind } from "@/components/gestao/financeiro/objects";
import { buildModel, type PeriodId } from "@/components/gestao/financeiro/state";
import { LaunchSheet, type Entry } from "@/components/gestao/financeiro/ui";
import { VisaoGeral } from "@/components/gestao/financeiro/visao-geral";
import { addMonths, monthTitle, monthTotals, ymOf } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   Financeiro do consultório (uso do dia a dia, salvo no navegador)
   Quatro abas: visão geral (bruto → líquido, metas, previsão, comparação,
   lançamentos e alertas), despesas (fixas que entram sozinhas, equipe,
   carreira e sala compartilhada), impostos e recibos, e o fechamento do mês.
   Dois modos: exemplos (apresentação) e seus dados (uso real).
   ========================================================================== */

type Tab = "geral" | "despesas" | "impostos" | "fechamento";

const TABS: { id: Tab; label: string; hint: string; obj: ObjKind }[] = [
  { id: "geral", label: "Visão geral", hint: "Bruto, líquido e metas", obj: "piggy" },
  { id: "despesas", label: "Despesas", hint: "Fixas, equipe e carreira", obj: "calendar" },
  { id: "impostos", label: "Impostos e recibos", hint: "Carnê-leão e recibos", obj: "receipt" },
  { id: "fechamento", label: "Fechamento", hint: "Relatório em PDF", obj: "document" },
];

const PERIODS: { id: PeriodId; label: string }[] = [
  { id: "mes", label: "Mês" },
  { id: "tri", label: "3 meses" },
  { id: "ano", label: "Ano até o mês" },
];

type Sheet = { open: false } | { open: true; initial?: Entry };

function ModeBar({ L }: { L: ReturnType<typeof useLedger> }) {
  const [confirm, setConfirm] = useState<null | "reset" | "clear">(null);
  const isExample = L.mode === "exemplo";
  return (
    <div className="fx-modebar" data-mode={L.mode}>
      <span className="fx-modebar-dot" aria-hidden="true" />
      <span className="fx-modebar-text">
        <strong>{isExample ? "Dados de exemplo" : "Seus dados"}</strong>
        <span>{isExample ? "Para conhecer e apresentar. Pode mexer à vontade." : "Salvos neste navegador. Ninguém mais vê."}</span>
      </span>
      {confirm ? (
        <span className="fx-modebar-confirm">
          <span>{confirm === "reset" ? "Voltar os exemplos ao original?" : "Apagar todos os seus lançamentos?"}</span>
          <button
            type="button"
            className="fx-btn-ghost"
            onClick={() => {
              if (confirm === "reset") L.resetExamples();
              else L.clearReal();
              setConfirm(null);
            }}
          >
            Sim
          </button>
          <button type="button" className="fx-btn-ghost" onClick={() => setConfirm(null)}>
            Não
          </button>
        </span>
      ) : (
        <span className="fx-modebar-actions">
          {isExample ? (
            <>
              <button type="button" className="fx-btn-ghost" onClick={() => setConfirm("reset")}>
                Restaurar exemplos
              </button>
              <button type="button" className="fx-btn-primary" onClick={() => L.setMode("real")}>
                Começar do zero
              </button>
            </>
          ) : (
            <>
              <button type="button" className="fx-btn-ghost" onClick={() => L.setMode("exemplo")}>
                Ver com exemplos
              </button>
              {L.entries.length || L.data.fixed.length ? (
                <button type="button" className="fx-btn-ghost fx-btn-danger" onClick={() => setConfirm("clear")}>
                  Apagar meus dados
                </button>
              ) : null}
            </>
          )}
        </span>
      )}
    </div>
  );
}

export function FinanceiroDashboard({ professional, storageKey }: { professional: string; storageKey: string }) {
  const L = useLedger(storageKey);
  const [tab, setTab] = useState<Tab>("geral");
  const [periodId, setPeriodId] = useState<PeriodId>("mes");
  // Mês escolhido vale só para o modo em que foi escolhido.
  const [pickedRaw, setPickedRaw] = useState<{ mode: string; ym: string } | null>(null);
  const picked = pickedRaw?.mode === L.mode ? pickedRaw.ym : null;
  const setPicked = (m: string | null) => setPickedRaw(m ? { mode: L.mode, ym: m } : null);
  const [sheet, setSheet] = useState<Sheet>({ open: false });

  const minYm = addMonths(L.todayYm, -24);
  const ym = picked && picked <= L.todayYm && picked >= minYm ? picked : L.todayYm;
  const model = buildModel(L.entries, ym, periodId, L.todayYm);
  const defaultDate = ym === L.todayYm ? L.today : `${ym}-01`;

  const openLaunch = () => setSheet({ open: true });

  // Pausa as animações (objetos 3D, rosca) que estão fora da tela: rolar fica leve.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (items) => {
        for (const it of items) {
          if (it.isIntersecting) it.target.removeAttribute("data-idle");
          else it.target.setAttribute("data-idle", "");
        }
      },
      { rootMargin: "120px 0px" },
    );
    const watch = () => root.querySelectorAll(".o3d, .fx-donut-scene").forEach((el) => io.observe(el));
    watch();
    const mo = new MutationObserver(watch);
    mo.observe(root, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return (
    <div className="fx-dash" ref={rootRef}>
      <ModeBar L={L} />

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

      {tab !== "despesas" ? (
        <div className="fx-toolbar">
          <div className="fx-monthnav" aria-label="Mês">
            <button type="button" onClick={() => setPicked(addMonths(ym, -1))} disabled={ym <= minYm} aria-label="Mês anterior">
              ‹
            </button>
            <strong>{monthTitle(ym)}</strong>
            <button type="button" onClick={() => setPicked(addMonths(ym, 1))} disabled={ym >= L.todayYm} aria-label="Próximo mês">
              ›
            </button>
            {ym !== L.todayYm ? (
              <button type="button" className="fx-monthnav-today" onClick={() => setPicked(null)}>
                Voltar para hoje
              </button>
            ) : null}
          </div>
          {tab === "geral" ? (
            <div className="fx-segments" role="tablist" aria-label="Período">
              {PERIODS.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={p.id === periodId} onClick={() => setPeriodId(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
          ) : null}
          <button type="button" className="fx-btn-primary" onClick={openLaunch}>
            <span aria-hidden="true">＋</span> Lançar receita ou despesa
          </button>
        </div>
      ) : null}

      <div className="fx-tab-body" key={tab}>
        {tab === "geral" ? (
          <VisaoGeral
            L={L}
            model={model}
            onLaunch={openLaunch}
            onEdit={(e) => setSheet({ open: true, initial: e })}
            onPickMonth={(m) => {
              setPicked(m);
              setPeriodId("mes");
            }}
            onGoFixed={() => setTab("despesas")}
          />
        ) : null}
        {tab === "despesas" ? <DespesasTab L={L} /> : null}
        {tab === "impostos" ? <ImpostosTab L={L} ym={ym} professional={professional} /> : null}
        {tab === "fechamento" ? <FechamentoTab L={L} ym={ym} professional={professional} /> : null}
      </div>

      {sheet.open ? (
        <LaunchSheet
          key={sheet.initial?.id ?? "novo"}
          initial={sheet.initial}
          defaultDate={defaultDate}
          netFor={(m) => monthTotals(L.entries, m).net}
          onClose={() => setSheet({ open: false })}
          onSave={(entry) => {
            L.saveEntry(entry);
            const m = ymOf(entry.date);
            if (m <= L.todayYm) setPicked(m);
            setSheet({ open: false });
          }}
          onDelete={
            sheet.initial
              ? () => {
                  L.removeEntry(sheet.initial!.id);
                  setSheet({ open: false });
                }
              : undefined
          }
        />
      ) : null}
    </div>
  );
}
