"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { DespesasTab } from "@/components/gestao/financeiro/despesas";
import { FechamentoTab } from "@/components/gestao/financeiro/fechamento";
import { ImpostosTab } from "@/components/gestao/financeiro/impostos";
import { useLedger } from "@/components/gestao/financeiro/ledger-store";
import { Obj3D, type ObjKind } from "@/components/gestao/financeiro/objects";
import { buildModel, type PeriodId } from "@/components/gestao/financeiro/state";
import { LaunchSheet, type Entry } from "@/components/gestao/financeiro/ui";
import { LancamentosTab, RelatorioGraficos, VisaoGeral, type Filter } from "@/components/gestao/financeiro/visao-geral";
import { addMonths, monthTitle, monthTotals, ymOf } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   Financeiro do consultório (uso do dia a dia, salvo no navegador)
   Quatro abas: visão geral (bruto → líquido, metas, previsão, comparação,
   lançamentos e alertas), despesas (fixas que entram sozinhas, equipe,
   carreira e sala compartilhada), impostos e recibos, e o fechamento do mês.
   Dois modos: exemplos (apresentação) e seus dados (uso real).
   ========================================================================== */

type Tab = "geral" | "lancamentos" | "despesas" | "impostos" | "relatorio";

const TABS: { id: Tab; label: string; hint: string; obj: ObjKind }[] = [
  { id: "geral", label: "Visão geral", hint: "O mês num relance", obj: "piggy" },
  { id: "lancamentos", label: "Lançamentos", hint: "Procurar e corrigir", obj: "receipt" },
  { id: "despesas", label: "Despesas fixas", hint: "Fixas, equipe e carreira", obj: "calendar" },
  { id: "impostos", label: "Impostos e recibos", hint: "Carnê-leão e recibos", obj: "coins" },
  { id: "relatorio", label: "Relatório", hint: "Gráficos e PDF do mês", obj: "document" },
];

const PERIODS: { id: PeriodId; label: string }[] = [
  { id: "mes", label: "Mês" },
  { id: "tri", label: "3 meses" },
  { id: "ano", label: "Ano até o mês" },
];

type Sheet = { open: false } | { open: true; initial?: Entry; preset?: Entry };

const noopSubscribe = () => () => {};
/** Veio do Início pelo "+ Lançar": abre o lançamento direto. */
const launchFromUrl = () => new URLSearchParams(window.location.search).get("lancar") === "1";
/** Atalhos do Início: ?ver=confirmar abre os lançamentos a confirmar; ?aba=impostos, os recibos. */
const intentFromUrl = () => {
  const q = new URLSearchParams(window.location.search);
  return q.get("ver") === "confirmar" ? "confirmar" : q.get("aba") === "impostos" ? "impostos" : "";
};

function ModeBar({ L }: { L: ReturnType<typeof useLedger> }) {
  const [confirm, setConfirm] = useState<null | "reset" | "clear">(null);
  const isExample = L.mode === "exemplo";
  return (
    <div className="fx-modebar" data-mode={L.mode} data-tour="fin-modo">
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
  const [tabState, setTabState] = useState<Tab>("geral");
  const [periodId, setPeriodId] = useState<PeriodId>("mes");
  // Mês escolhido vale só para o modo em que foi escolhido.
  const [pickedRaw, setPickedRaw] = useState<{ mode: string; ym: string } | null>(null);
  const picked = pickedRaw?.mode === L.mode ? pickedRaw.ym : null;
  const setPicked = (m: string | null) => setPickedRaw(m ? { mode: L.mode, ym: m } : null);
  const [sheetState, setSheet] = useState<Sheet>({ open: false });
  const [filterState, setFilterState] = useState<Filter>("all");
  const intent = useSyncExternalStore(noopSubscribe, intentFromUrl, () => "");
  const [intentDone, setIntentDone] = useState(false);
  const pendingIntent = intentDone ? "" : intent;
  const tab: Tab = pendingIntent === "confirmar" ? "lancamentos" : pendingIntent === "impostos" ? "impostos" : tabState;
  const filter: Filter = pendingIntent === "confirmar" ? "confirmar" : filterState;
  const leaveIntent = () => {
    if (!pendingIntent) return;
    setIntentDone(true);
    setTabState(tab);
    setFilterState(filter);
    window.history.replaceState(null, "", window.location.pathname);
  };
  const setTab = (t: Tab) => {
    leaveIntent();
    setTabState(t);
  };
  const setFilter = (f: Filter) => {
    leaveIntent();
    setFilterState(f);
  };
  const wantsLaunch = useSyncExternalStore(noopSubscribe, launchFromUrl, () => false);
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [urlHandled, setUrlHandled] = useState(false);
  const sheet: Sheet = sheetState.open ? sheetState : wantsLaunch && !urlHandled ? { open: true } : sheetState;
  const closeSheet = () => {
    setSheet({ open: false });
    if (wantsLaunch && !urlHandled) {
      setUrlHandled(true);
      window.history.replaceState(null, "", window.location.pathname);
    }
  };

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

      <nav className="fx-tabs" role="tablist" aria-label="Seções do financeiro" data-tour="fin-abas">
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
          <div className="fx-monthnav" aria-label="Mês" data-tour="fin-mes">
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
          {tab === "geral" || tab === "lancamentos" || tab === "relatorio" ? (
            <div className="fx-segments" role="tablist" aria-label="Período">
              {PERIODS.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={p.id === periodId} onClick={() => setPeriodId(p.id)}>
                  {p.label}
                </button>
              ))}
            </div>
          ) : null}
          <button type="button" className="fx-btn-primary fx-launch-top" onClick={openLaunch} data-tour="fin-lancar">
            <span aria-hidden="true">＋</span> Lançar receita ou despesa
          </button>
        </div>
      ) : null}

      {/* Celular: lançar sempre à mão (fora do painel para ficar preso à tela) */}
      {isClient && !sheet.open
        ? createPortal(
            <button type="button" className="fx-fab" onClick={openLaunch} aria-label="Lançar receita ou despesa" data-tour="fin-lancar">
              ＋
            </button>,
            document.body,
          )
        : null}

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
            onShowEntries={(f) => {
              setFilter(f);
              setTab("lancamentos");
            }}
          />
        ) : null}
        {tab === "lancamentos" ? (
          <LancamentosTab
            L={L}
            model={model}
            filter={filter}
            onFilter={setFilter}
            onLaunch={openLaunch}
            onEdit={(e) => setSheet({ open: true, initial: e })}
          />
        ) : null}
        {tab === "despesas" ? <DespesasTab L={L} /> : null}
        {tab === "impostos" ? <ImpostosTab L={L} ym={ym} professional={professional} /> : null}
        {tab === "relatorio" ? (
          <>
            <RelatorioGraficos model={model} />
            <FechamentoTab L={L} ym={ym} professional={professional} />
          </>
        ) : null}
      </div>

      {sheet.open ? (
        <LaunchSheet
          key={sheet.initial?.id ?? (sheet.preset ? `copia-${sheet.preset.id}` : "novo")}
          initial={sheet.initial}
          preset={sheet.preset}
          defaultDate={sheet.preset ? L.today : defaultDate}
          netFor={(m) => monthTotals(L.entries, m).net}
          onClose={closeSheet}
          onSave={(entry) => {
            L.saveEntry(entry);
            const m = ymOf(entry.date);
            if (m <= L.todayYm) setPicked(m);
            closeSheet();
          }}
          onDuplicate={sheet.initial ? () => setSheet({ open: true, preset: sheet.initial }) : undefined}
          onDelete={
            sheet.initial
              ? () => {
                  L.removeEntry(sheet.initial!.id);
                  closeSheet();
                }
              : undefined
          }
        />
      ) : null}
    </div>
  );
}
