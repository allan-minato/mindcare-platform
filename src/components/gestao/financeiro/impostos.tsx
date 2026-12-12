"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

import type { LedgerApi } from "@/components/gestao/financeiro/ledger-store";
import { Obj3D } from "@/components/gestao/financeiro/objects";
import { DEPTH_X, Prism, brl } from "@/components/gestao/financeiro/ui";
import { FI_PATIENTS, fiCarneLeao } from "@/lib/gestao/financeiro-data";
import {
  addMonths,
  carneInputs,
  dayMonth,
  monthName,
  monthShort,
  monthTotals,
  periodMonths,
  ymOf,
  ymYear,
  type LedgerEntry,
} from "@/lib/gestao/financeiro-ledger";

function carneOf(entries: LedgerEntry[], ym: string) {
  const m = monthTotals(entries, ym);
  const { pf, deductible } = carneInputs(m);
  // "gross" aqui é só a receita de pessoa física (convênio fica de fora).
  return { ...fiCarneLeao(pf, deductible), gross: pf, deductible, convenio: m.convenio };
}

const brl2 = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/* --------------------------------------------------------------------------
   Carnê-leão do mês + resumo para a declaração
   -------------------------------------------------------------------------- */
function CarneLeao({ L, ym }: { L: LedgerApi; ym: string }) {
  const [picked, setPicked] = useState<string | null>(null);
  const months = periodMonths(L.todayYm < `${ymYear(ym)}-12` && ymYear(L.todayYm) === ymYear(ym) ? L.todayYm : `${ymYear(ym)}-12`, "ano");
  const month = picked && months.includes(picked) ? picked : ym;
  const c = carneOf(L.entries, month);
  const all = months.map((m) => carneOf(L.entries, m));
  const year = all.reduce(
    (s, m) => ({ gross: s.gross + m.gross, deductible: s.deductible + m.deductible, tax: s.tax + m.tax }),
    { gross: 0, deductible: 0, tax: 0 },
  );
  const max = Math.max(1, ...all.map((m) => m.tax));
  const W = 560;
  const base = 130;
  const slot = (W - 20) / Math.max(all.length, 6);
  const w = slot * 0.5;

  return (
    <div className="fx-row">
      <section className="fx-panel fx-carne" aria-label="Carnê-leão">
        <header className="fx-panel-head">
          <Obj3D kind="document" />
          <div>
            <h3>Carnê-leão de {monthName(month)}</h3>
            <p>Estimativa com a tabela mensal e o redutor de 2026.</p>
          </div>
          <select aria-label="Mês" value={month} onChange={(e) => setPicked(e.target.value)} className="fx-select">
            {months.map((m) => (
              <option key={m} value={m}>
                {monthName(m)}
              </option>
            ))}
          </select>
        </header>
        <ol className="fx-calc">
          <li>
            <span>Recebido de pacientes (pessoa física)</span>
            <b>{brl2(c.gross)}</b>
          </li>
          {c.convenio ? (
            <li className="fx-calc-note">
              <span>Convênio (já tributado na fonte, fora da conta)</span>
              <b>{brl2(c.convenio)}</b>
            </li>
          ) : null}
          <li>
            <span>Livro-caixa: funcionário e manutenção da clínica</span>
            <b>− {brl2(c.deductible)}</b>
          </li>
          <li className="fx-calc-sum">
            <span>Base de cálculo</span>
            <b>{brl2(c.base)}</b>
          </li>
          <li>
            <span>Alíquota da faixa</span>
            <b>{(c.rate * 100).toLocaleString("pt-BR")}%</b>
          </li>
        </ol>
        <div className="fx-darf">
          <div>
            <span>Imposto estimado</span>
            <strong>{brl2(c.tax)}</strong>
          </div>
          <div>
            <span>Pagar o DARF até</span>
            <strong>último dia útil de {monthName(addMonths(month, 1))}</strong>
          </div>
        </div>
        <p className="fx-hint">
          Estimativa para planejar. Confirme os valores no Carnê-Leão Web ou com seu contador.
        </p>
      </section>

      <section className="fx-panel" aria-label="Resumo para a declaração">
        <header className="fx-panel-head">
          <Obj3D kind="coins" />
          <div>
            <h3>Resumo para a declaração {ymYear(month) + 1}</h3>
            <p>
              Janeiro a {monthName(months[months.length - 1]!)} de {ymYear(month)}, pronto para o contador.
            </p>
          </div>
        </header>
        <svg viewBox={`0 0 ${W} 160`} role="img" aria-label="Carnê-leão estimado mês a mês">
          {all.map((m, i) => {
            const x = 10 + slot * i + (slot - w) / 2 - DEPTH_X / 2;
            const h = (m.tax / max) * 100;
            const on = months[i] === month;
            return (
              <g key={months[i]} onClick={() => setPicked(months[i]!)} className="fx-month" data-on={on ? "true" : undefined}>
                <rect x={10 + slot * i} y={0} width={slot} height={160} fill="transparent" />
                <Prism x={x} base={base} w={w} h={Math.max(2, h)} color={on ? "#d98a4f" : "#e8c3a3"} delay={i * 40} />
                <text x={x + w / 2} y={base + 22} className="fx-axis fx-axis-dark" data-on={on ? "true" : undefined}>
                  {monthShort(months[i]!)}
                </text>
              </g>
            );
          })}
        </svg>
        <ul className="fx-irpf">
          <li>
            <span>Rendimentos de pessoa física</span>
            <b>{brl(year.gross)}</b>
          </li>
          <li>
            <span>Despesas do livro-caixa</span>
            <b>{brl(year.deductible)}</b>
          </li>
          <li>
            <span>Carnê-leão estimado no ano</span>
            <b>{brl(year.tax)}</b>
          </li>
        </ul>
      </section>
    </div>
  );
}

/* --------------------------------------------------------------------------
   Recibos: nos exemplos, por paciente; nos seus dados, um por receita lançada
   -------------------------------------------------------------------------- */
type Receipt = {
  key: string;
  name: string;
  total: number;
  detail: string;
  text: string;
  lines: { label: string; date: string; value: number }[];
};

function receiptsFor(L: LedgerApi, ym: string): Receipt[] {
  if (L.mode === "exemplo") {
    return FI_PATIENTS.map((p) => ({
      key: `p:${p.id}`,
      name: p.name,
      total: p.sessions * p.price,
      detail: `${p.sessions} sessões · ${brl(p.sessions * p.price)}`,
      text: `Recebi de ${p.name} (CPF ${p.cpf}) a quantia de ${brl(p.sessions * p.price)}, referente a ${p.sessions} sessões de psicoterapia realizadas em novembro de 2026, no valor de ${brl(p.price)} cada.`,
      lines: Array.from({ length: p.sessions }, (_, i) => ({ label: `Sessão ${i + 1}`, date: `${String(4 + i * 7).padStart(2, "0")}/11/2026`, value: p.price })),
    }));
  }
  return L.entries
    .filter((e) => e.kind === "receita" && e.source !== "convenio" && ymOf(e.date) === ym)
    .map((e) => ({
      key: `e:${e.id}`,
      name: e.label,
      total: e.value,
      detail: `${dayMonth(e.date)} · ${brl(e.value)}`,
      text: `Recebi a quantia de ${brl(e.value)}, referente a ${e.label}, em ${dayMonth(e.date)}/${ymYear(ym)}.`,
      lines: [{ label: e.label, date: `${dayMonth(e.date)}/${ymYear(ym)}`, value: e.value }],
    }));
}

function ReceiptPreview({ receipt, professional, onClose, onIssue }: { receipt: Receipt; professional: string; onClose: () => void; onIssue: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return createPortal(
    <div className="fx-sheet-backdrop" onClick={onClose}>
      <div className="fx-receipt" role="dialog" aria-label={`Recibo de ${receipt.name}`} onClick={(e) => e.stopPropagation()}>
        <div className="fx-receipt-paper fx-print-area">
          <header>
            <span className="fx-receipt-mark">Recibo</span>
            <strong>{brl(receipt.total)}</strong>
          </header>
          <p>{receipt.text}</p>
          <ul>
            {receipt.lines.map((l, i) => (
              <li key={i}>
                <span>{l.label}</span>
                <span>{l.date}</span>
                <b>{brl(l.value)}</b>
              </li>
            ))}
          </ul>
          <footer>
            <span className="fx-sign">{professional}</span>
            <small>Assinatura · CPF e registro profissional</small>
          </footer>
        </div>
        <p className="fx-hint">
          Desde 2025 o recibo oficial também é emitido no app Receita Saúde. Este recibo já traz os dados para lançar lá.
        </p>
        <div className="fx-receipt-actions">
          <button type="button" className="fx-btn-ghost" onClick={onClose}>
            Fechar
          </button>
          <button
            type="button"
            className="fx-btn-ghost"
            onClick={() => {
              document.body.dataset.fxPrint = "receipt";
              window.print();
              delete document.body.dataset.fxPrint;
            }}
          >
            Imprimir ou salvar PDF
          </button>
          <button type="button" className="fx-btn-primary" onClick={onIssue}>
            Marcar como emitido
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function Receipts({ L, ym, professional }: { L: LedgerApi; ym: string; professional: string }) {
  const [open, setOpen] = useState<Receipt | null>(null);
  const month = L.mode === "exemplo" ? "2026-11" : ym;
  const list = receiptsFor(L, month);
  const issued = L.data.receipts;
  const pending = list.filter((r) => !issued.includes(r.key));
  const done = list.length - pending.length;
  return (
    <section className="fx-panel fx-receipts" aria-label="Recibos">
      <header className="fx-panel-head">
        <Obj3D kind="receipt" />
        <div>
          <h3>Recibos de {monthName(month)}</h3>
          <p>{list.length ? `${done} de ${list.length} emitidos` : "Cada receita lançada no mês vira um recibo aqui."}</p>
        </div>
        <button type="button" className="fx-btn-ghost" onClick={() => L.issueReceipts(pending.map((r) => r.key))} disabled={pending.length === 0}>
          Marcar todos ({pending.length})
        </button>
      </header>
      <div className="fx-goal-bar" style={{ "--p": `${list.length ? (done / list.length) * 100 : 0}%` } as CSSProperties}>
        <i />
      </div>
      <ul className="fx-patients">
        {list.map((r) => {
          const ok = issued.includes(r.key);
          return (
            <li key={r.key} data-ok={ok ? "true" : undefined}>
              <span className="fx-avatar fx-avatar-sm">
                {r.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <span className="fx-entry-label">
                {r.name}
                <small>{r.detail}</small>
              </span>
              <button type="button" className="fx-status" data-ok={ok ? "true" : undefined} onClick={() => L.toggleReceipt(r.key)} title={ok ? "Desmarcar" : "Marcar como emitido"}>
                {ok ? "Emitido" : "Pendente"}
              </button>
              <button type="button" className="fx-btn-ghost" onClick={() => setOpen(r)}>
                {ok ? "Ver" : "Gerar recibo"}
              </button>
            </li>
          );
        })}
      </ul>
      {open ? (
        <ReceiptPreview
          receipt={open}
          professional={professional}
          onClose={() => setOpen(null)}
          onIssue={() => {
            L.toggleReceipt(open.key, true);
            setOpen(null);
          }}
        />
      ) : null}
    </section>
  );
}

export function ImpostosTab({ L, ym, professional }: { L: LedgerApi; ym: string; professional: string }) {
  return (
    <>
      <CarneLeao L={L} ym={ym} />
      <Receipts L={L} ym={ym} professional={professional} />
    </>
  );
}
