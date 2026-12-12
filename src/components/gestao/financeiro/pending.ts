import type { LedgerApi } from "@/components/gestao/financeiro/ledger-store";
import { FI_AGENDA_NOV, FI_PATIENTS } from "@/lib/gestao/financeiro-data";
import { monthName, ymOf } from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   O que está para resolver no financeiro. Alimenta o cartão "Para resolver"
   do Início e o número ao lado do Financeiro no menu, para os dois baterem.
   Tudo calculado do livro-caixa, sem custo e sem servidor.
   ========================================================================== */

export type Pending = {
  id: string;
  title: string;
  detail: string;
  href: string;
  cta: string;
};

function brl(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
}

function names(list: string[]) {
  return list.length <= 2 ? list.join(" e ") : `${list.slice(0, 2).join(", ")} e mais ${list.length - 2}`;
}

export function pendingFor(L: LedgerApi): Pending[] {
  const ym = L.todayYm;
  const month = monthName(ym);
  const list: Pending[] = [];

  const monthIncome = L.entries.filter((e) => e.kind === "receita" && ymOf(e.date) === ym);
  if (!monthIncome.length) {
    list.push({
      id: "receitas",
      title: `Lançar as receitas de ${month}`,
      detail: "Com elas o painel mostra quanto ficou com você.",
      href: "/app/financeiro?lancar=1",
      cta: "Lançar",
    });
  }

  const toConfirm = L.entries.filter((e) => e.estimated && ymOf(e.date) === ym);
  if (toConfirm.length) {
    list.push({
      id: "confirmar",
      title: toConfirm.length === 1 ? "Confirmar o valor de 1 conta" : `Confirmar o valor de ${toConfirm.length} contas`,
      detail: `${names(toConfirm.map((e) => e.label))} entrou com valor estimado.`,
      href: "/app/financeiro?ver=confirmar",
      cta: "Confirmar",
    });
  }

  const issued = new Set(L.data.receipts);
  const toIssue =
    L.mode === "exemplo"
      ? FI_PATIENTS.filter((p) => !issued.has(`p:${p.id}`)).map((p) => p.name)
      : monthIncome.filter((e) => e.source !== "convenio" && !issued.has(`e:${e.id}`)).map((e) => e.label);
  if (toIssue.length) {
    list.push({
      id: "recibos",
      title: toIssue.length === 1 ? "Emitir 1 recibo" : `Emitir ${toIssue.length} recibos`,
      detail: `De ${month}: ${names(toIssue)}.`,
      href: "/app/financeiro?aba=impostos",
      cta: "Emitir",
    });
  }

  if (L.mode === "exemplo") {
    const owed = FI_AGENDA_NOV.noShows.reduce((s, x) => s + x.value, 0);
    list.push({
      id: "faltas",
      title: `Cobrar ${FI_AGENDA_NOV.noShows.length} faltas sem aviso`,
      detail: `Somam ${brl(owed)} em ${month}.`,
      href: "/app/financeiro",
      cta: "Ver",
    });
  }

  return list;
}
