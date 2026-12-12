"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

import { useLedger } from "@/components/gestao/financeiro/ledger-store";
import { Obj3D } from "@/components/gestao/financeiro/objects";
import { IconArrowRight, IconCalendar, IconClipboard, IconMessageCircle, IconUsers } from "@/components/portal/icons";
import { addMonths, monthName, monthShort, monthTotals } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   Início enxuto: saudação, o mês no financeiro (lido do livro-caixa do
   navegador) e o que ainda está para chegar.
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

export function HomeHello({ firstName, storageKey, hasSite }: { firstName: string; storageKey: string; hasSite: boolean }) {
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
        <Link href="/app/meu-site" className="home3-btn">
          {hasSite ? "Ver meu site" : "Montar meu site"}
          <IconArrowRight size={14} />
        </Link>
      </div>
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
    </section>
  );
}

export function HomeFinCard({ storageKey }: { storageKey: string }) {
  const L = useLedger(storageKey);
  const months = [-4, -3, -2, -1, 0].map((n) => addMonths(L.todayYm, n));
  const bars = months.map((ym) => ({ ym, label: monthShort(ym), net: monthTotals(L.entries, ym).net }));
  const now = monthTotals(L.entries, L.todayYm);
  const maxNet = Math.max(1, ...bars.map((b) => b.net));
  const month = monthName(L.todayYm);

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
      <span className="home2-card-foot">O que ficou com você nos últimos meses · abrir o Financeiro</span>
    </Link>
  );
}
