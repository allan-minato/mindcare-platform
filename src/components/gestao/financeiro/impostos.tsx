"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

import { Obj3D } from "@/components/gestao/financeiro/objects";
import { DEPTH_X, Prism, brl } from "@/components/gestao/financeiro/ui";
import { FI_MONTH_LABELS, FI_PATIENTS, fiCarneLeao, fiMonth } from "@/lib/gestao/financeiro-data";

const MONTHS_FULL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro"];

function carneOf(i: number) {
  const m = fiMonth(i);
  const deductible = m.cats.funcionarios + m.cats.manutencao;
  return { ...fiCarneLeao(m.gross, deductible), gross: m.gross, deductible };
}

const brl2 = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

/* --------------------------------------------------------------------------
   Carnê-leão do mês + resumo para a declaração
   -------------------------------------------------------------------------- */
function CarneLeao() {
  const [month, setMonth] = useState(10);
  const c = carneOf(month);
  const all = FI_MONTH_LABELS.map((_, i) => carneOf(i));
  const year = all.reduce(
    (s, m) => ({ gross: s.gross + m.gross, deductible: s.deductible + m.deductible, tax: s.tax + m.tax }),
    { gross: 0, deductible: 0, tax: 0 },
  );
  const max = Math.max(...all.map((m) => m.tax));
  const W = 560;
  const base = 130;
  const slot = (W - 20) / all.length;
  const w = slot * 0.5;

  return (
    <div className="fx-row">
      <section className="fx-panel fx-carne" aria-label="Carnê-leão">
        <header className="fx-panel-head">
          <Obj3D kind="document" />
          <div>
            <h3>Carnê-leão de {MONTHS_FULL[month]}</h3>
            <p>Estimativa com a tabela mensal e o redutor de 2026.</p>
          </div>
          <select aria-label="Mês" value={month} onChange={(e) => setMonth(Number(e.target.value))} className="fx-select">
            {MONTHS_FULL.map((m, i) => (
              <option key={m} value={i}>
                {m}
              </option>
            ))}
          </select>
        </header>
        <ol className="fx-calc">
          <li>
            <span>Recebido de pacientes (pessoa física)</span>
            <b>{brl2(c.gross)}</b>
          </li>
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
            <strong>{month === 10 ? "31/12" : "último dia útil do mês seguinte"}</strong>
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
            <h3>Resumo para a declaração 2027</h3>
            <p>Janeiro a novembro de 2026, pronto para o contador.</p>
          </div>
        </header>
        <svg viewBox={`0 0 ${W} 160`} role="img" aria-label="Carnê-leão estimado mês a mês">
          {all.map((m, i) => {
            const x = 10 + slot * i + (slot - w) / 2 - DEPTH_X / 2;
            const h = max ? (m.tax / max) * 100 : 0;
            return (
              <g key={i} onClick={() => setMonth(i)} className="fx-month" data-on={i === month ? "true" : undefined}>
                <rect x={10 + slot * i} y={0} width={slot} height={160} fill="transparent" />
                <Prism x={x} base={base} w={w} h={Math.max(2, h)} color={i === month ? "#d98a4f" : "#e8c3a3"} delay={i * 40} />
                <text x={x + w / 2} y={base + 22} className="fx-axis fx-axis-dark" data-on={i === month ? "true" : undefined}>
                  {FI_MONTH_LABELS[i]}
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
   Recibos dos pacientes
   -------------------------------------------------------------------------- */
type Patient = (typeof FI_PATIENTS)[number];

function ReceiptPreview({ patient, professional, onClose, onIssue }: { patient: Patient; professional: string; onClose: () => void; onIssue: () => void }) {
  const total = patient.sessions * patient.price;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return createPortal(
    <div className="fx-sheet-backdrop" onClick={onClose}>
      <div className="fx-receipt" role="dialog" aria-label={`Recibo de ${patient.name}`} onClick={(e) => e.stopPropagation()}>
        <div className="fx-receipt-paper fx-print-area">
          <header>
            <span className="fx-receipt-mark">Recibo</span>
            <strong>{brl(total)}</strong>
          </header>
          <p>
            Recebi de <b>{patient.name}</b> (CPF {patient.cpf}) a quantia de <b>{brl(total)}</b>, referente a{" "}
            {patient.sessions} sessões de psicoterapia realizadas em novembro de 2026, no valor de {brl(patient.price)} cada.
          </p>
          <ul>
            {Array.from({ length: patient.sessions }, (_, i) => (
              <li key={i}>
                <span>Sessão {i + 1}</span>
                <span>{String(4 + i * 7).padStart(2, "0")}/11/2026</span>
                <b>{brl(patient.price)}</b>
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

function Receipts({ professional }: { professional: string }) {
  const [issued, setIssued] = useState<string[]>(() => FI_PATIENTS.filter((p) => p.issued).map((p) => p.id));
  const [open, setOpen] = useState<Patient | null>(null);
  const pending = FI_PATIENTS.filter((p) => !issued.includes(p.id));
  const done = FI_PATIENTS.length - pending.length;
  return (
    <section className="fx-panel fx-receipts" aria-label="Recibos">
      <header className="fx-panel-head">
        <Obj3D kind="receipt" />
        <div>
          <h3>Recibos de novembro</h3>
          <p>
            {done} de {FI_PATIENTS.length} emitidos
          </p>
        </div>
        <button
          type="button"
          className="fx-btn-ghost"
          onClick={() => setIssued(FI_PATIENTS.map((p) => p.id))}
          disabled={pending.length === 0}
        >
          Emitir todos ({pending.length})
        </button>
      </header>
      <div className="fx-goal-bar" style={{ "--p": `${(done / FI_PATIENTS.length) * 100}%` } as CSSProperties}>
        <i />
      </div>
      <ul className="fx-patients">
        {FI_PATIENTS.map((p) => {
          const ok = issued.includes(p.id);
          return (
            <li key={p.id} data-ok={ok ? "true" : undefined}>
              <span className="fx-avatar fx-avatar-sm">
                {p.name
                  .split(" ")
                  .map((s) => s[0])
                  .slice(0, 2)
                  .join("")}
              </span>
              <span className="fx-entry-label">
                {p.name}
                <small>
                  {p.sessions} sessões · {brl(p.sessions * p.price)}
                </small>
              </span>
              <span className="fx-status" data-ok={ok ? "true" : undefined}>
                {ok ? "Emitido" : "Pendente"}
              </span>
              <button type="button" className="fx-btn-ghost" onClick={() => setOpen(p)}>
                {ok ? "Ver" : "Gerar recibo"}
              </button>
            </li>
          );
        })}
      </ul>
      {open ? (
        <ReceiptPreview
          patient={open}
          professional={professional}
          onClose={() => setOpen(null)}
          onIssue={() => {
            setIssued((list) => (list.includes(open.id) ? list : [...list, open.id]));
            setOpen(null);
          }}
        />
      ) : null}
    </section>
  );
}

export function ImpostosTab({ professional }: { professional: string }) {
  return (
    <>
      <CarneLeao />
      <Receipts professional={professional} />
    </>
  );
}
