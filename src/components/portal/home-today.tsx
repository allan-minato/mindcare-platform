"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { useLedger } from "@/components/gestao/financeiro/ledger-store";
import { pendingFor } from "@/components/gestao/financeiro/pending";
import { forecastNext } from "@/components/gestao/financeiro/state";
import { Obj3D } from "@/components/gestao/financeiro/objects";
import { IconArrowRight, IconCalendar, IconCheckCircle, IconClipboard, IconMessageCircle, IconUsers } from "@/components/portal/icons";
import { addMonths, monthName, monthShort, monthTotals } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   Início enxuto: saudação, o que resolver hoje, o mês no financeiro (lido
   do livro-caixa do navegador) e o que ainda está para chegar.
   ========================================================================== */

const noopSubscribe = () => () => {};

function todayLabel() {
  const label = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

function greetingWord() {
  const h = new Date().getHours();
  return h < 5 ? "Boa noite" : h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite";
}

function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

const SOON = [
  { label: "Agenda", icon: IconCalendar },
  { label: "Pacientes", icon: IconUsers },
  { label: "Mensagens", icon: IconMessageCircle },
  { label: "Prontuário", icon: IconClipboard },
];

export function HomeHello({ firstName, storageKey }: { firstName: string; storageKey: string }) {
  const date = useSyncExternalStore(noopSubscribe, todayLabel, () => "Hoje");
  const hello = useSyncExternalStore(noopSubscribe, greetingWord, () => "Olá");
  const L = useLedger(storageKey);
  const t = monthTotals(L.entries, L.todayYm);
  const month = monthName(L.todayYm);
  const summary = t.gross
    ? `Em ${month} entraram ${brl(t.gross)} e ficaram ${brl(t.net)} com você.`
    : `Nada lançado em ${month} ainda. Comece pelas receitas do mês.`;

  return (
    <section className="home3-hello" aria-label="Boas-vindas">
      <div className="home3-hello-main">
        <Obj3D kind="clock" size="lg" />
        <div className="home3-hello-text">
          <span className="home3-date">{date}</span>
          <h2>
            {hello}, {firstName}
          </h2>
          <p>{summary}</p>
        </div>
      </div>
      <div className="home3-hello-actions">
        <Link href="/app/financeiro?lancar=1" className="home3-btn home3-btn-primary">
          ＋ Lançar receita ou despesa
        </Link>
      </div>
    </section>
  );
}

/** Para resolver: as mesmas pendências do número ao lado do Financeiro no menu. */
export function HomeTodo({ storageKey }: { storageKey: string }) {
  const L = useLedger(storageKey);
  const list = pendingFor(L);

  return (
    <section className="home2-card home3-todo" aria-label="Para resolver">
      <span className="home2-card-head">
        <span className="home2-card-label">Para resolver</span>
        {list.length ? <span className="home3-todo-count">{list.length}</span> : null}
      </span>
      {list.length ? (
        <ul className="home3-todo-list">
          {list.map((item) => (
            <li key={item.id}>
              <Link href={item.href} className="home3-todo-item" data-id={item.id}>
                <span className="home3-todo-dot" aria-hidden="true" />
                <span className="home3-todo-text">
                  <strong>{item.title}</strong>
                  <small>{item.detail}</small>
                </span>
                <span className="home3-todo-cta">
                  {item.cta}
                  <IconArrowRight size={13} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="home3-todo-empty">
          <IconCheckCircle size={18} />
          Tudo em dia por aqui.
        </p>
      )}
      {L.mode === "exemplo" ? <span className="home2-card-foot">Pendências do consultório de exemplo.</span> : null}
    </section>
  );
}

/** O que ainda vai chegar: uma linha discreta no fim da página. */
export function HomeSoon() {
  return (
    <div className="home3-soon" aria-label="Chegando em breve">
      <span className="home3-soon-label">Em breve no MindCare</span>
      <ul>
        {SOON.map(({ label, icon: Icon }) => (
          <li key={label}>
            <Icon size={13} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HomeFinCard({ storageKey }: { storageKey: string }) {
  const L = useLedger(storageKey);
  const months = [-4, -3, -2, -1, 0].map((n) => addMonths(L.todayYm, n));
  const bars = months.map((ym) => ({ ym, label: monthShort(ym), net: monthTotals(L.entries, ym).net }));
  const now = monthTotals(L.entries, L.todayYm);
  const maxNet = Math.max(1, ...bars.map((b) => b.net));
  const month = monthName(L.todayYm);
  const goal = L.data.goal;
  const goalPct = goal > 0 ? Math.max(0, Math.round((now.net / goal) * 100)) : 0;
  const next = forecastNext(L.entries, L.data.fixed, L.todayYm, L.mode);

  return (
    <Link href="/app/financeiro" className="home2-card home2-fin">
      <span className="home2-card-head">
        <span className="home2-card-label">
          Financeiro · {month.charAt(0).toUpperCase() + month.slice(1)}
          {L.mode === "exemplo" ? " · exemplo" : ""}
        </span>
        <IconArrowRight size={14} className="home2-card-arrow" />
      </span>
      <span className="home2-fin-hero">
        <Obj3D kind="piggy" size="lg" />
        <span className="home2-fin-numbers">
          <span>
            <small>Ficou com você</small>
            <strong className="home2-fin-net">{brl(now.net)}</strong>
          </span>
          <span>
            <small>Entrou no mês</small>
            <strong>{brl(now.gross)}</strong>
          </span>
        </span>
      </span>
      <span className="home2-fin-bars" aria-hidden="true">
        {bars.map((bar, index) => (
          <span key={bar.ym} data-current={index === bars.length - 1 ? "true" : undefined}>
            <i style={{ height: `${(Math.max(0, bar.net) / maxNet) * 100}%`, animationDelay: `${index * 0.08}s` }} />
            <small>{bar.label}</small>
          </span>
        ))}
      </span>
      {goal > 0 ? (
        <span className="home3-goal">
          <span className="home3-goal-head">
            <small>Meta de {brl(goal)} por mês</small>
            <b>{goalPct}%</b>
          </span>
          <span className="home3-goal-bar" aria-hidden="true">
            <i style={{ width: `${Math.min(100, goalPct)}%` }} />
          </span>
        </span>
      ) : null}
      {next.hasBase ? (
        <span className="home3-forecast">
          Previsão de {monthName(next.ym)}: cerca de <b>{brl(next.net)}</b> com você
        </span>
      ) : null}
    </Link>
  );
}
