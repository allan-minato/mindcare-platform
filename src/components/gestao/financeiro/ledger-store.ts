"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import {
  allEntries,
  emptyLedger,
  exampleLedger,
  initialStore,
  ledgerToday,
  newId,
  parseStore,
  ymOf,
  type FixedExpense,
  type LedgerData,
  type LedgerEntry,
  type LedgerMode,
  type LedgerStore,
} from "@/lib/gestao/financeiro-ledger";

/* ==========================================================================
   Livro-caixa salvo no navegador (localStorage), sem banco.
   Duas gavetas separadas: "exemplo" (apresentação) e "real" (uso de
   verdade). Trocar de uma para a outra não apaga nada.
   ========================================================================== */

const listeners = new Set<() => void>();
let cache: { key: string; raw: string | null; store: LedgerStore } | null = null;
const SERVER_STORE = initialStore();
const EXAMPLE = exampleLedger();
const EMPTY = emptyLedger();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = () => cb();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function read(key: string): LedgerStore {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = null;
  }
  if (cache && cache.key === key && cache.raw === raw) return cache.store;
  cache = { key, raw, store: parseStore(raw) };
  return cache.store;
}

function write(key: string, store: LedgerStore) {
  try {
    window.localStorage.setItem(key, JSON.stringify(store));
  } catch {
    // Sem espaço ou navegação privada: segue só na tela.
  }
  cache = { key, raw: JSON.stringify(store), store };
  for (const l of listeners) l();
}

export type LedgerApi = ReturnType<typeof useLedger>;

export function useLedger(storageKey: string) {
  const store = useSyncExternalStore(
    subscribe,
    () => read(storageKey),
    () => SERVER_STORE,
  );
  const mode: LedgerMode = store.mode;
  const data: LedgerData = (mode === "exemplo" ? store.exemplo ?? EXAMPLE : store.real) ?? EMPTY;
  const today = ledgerToday(mode);
  const entries = useMemo(() => allEntries(data, today), [data, today]);

  const change = useCallback(
    (fn: (d: LedgerData) => LedgerData) => {
      const cur = read(storageKey);
      const base = (cur.mode === "exemplo" ? cur.exemplo ?? EXAMPLE : cur.real) ?? emptyLedger();
      const next = fn(base);
      write(storageKey, cur.mode === "exemplo" ? { ...cur, exemplo: next } : { ...cur, real: next });
    },
    [storageKey],
  );

  return {
    mode,
    data,
    today,
    todayYm: ymOf(today),
    entries,

    setMode: (m: LedgerMode) => write(storageKey, { ...read(storageKey), mode: m }),
    /** Volta os exemplos ao original. */
    resetExamples: () => write(storageKey, { ...read(storageKey), mode: "exemplo", exemplo: null }),
    /** Apaga os dados reais (começa do zero de novo). */
    clearReal: () => write(storageKey, { ...read(storageKey), mode: "real", real: emptyLedger() }),

    saveEntry: (entry: Omit<LedgerEntry, "id"> & { id?: string }) =>
      change((d) => {
        // Editar um lançamento de despesa fixa: vira um lançamento comum
        // e o gerado daquele mês deixa de aparecer.
        if (entry.id?.startsWith("fx:")) {
          const key = entry.id.slice(3);
          const { fixedId: _fixed, estimated: _est, ...rest } = entry;
          void _fixed;
          void _est;
          return {
            ...d,
            skipped: [...d.skipped, key],
            entries: [...d.entries, { ...rest, id: newId("e") }],
          };
        }
        if (entry.id && d.entries.some((e) => e.id === entry.id)) {
          return { ...d, entries: d.entries.map((e) => (e.id === entry.id ? { ...e, ...entry, id: e.id } : e)) };
        }
        return { ...d, entries: [...d.entries, { ...entry, id: newId("e") }] };
      }),

    removeEntry: (id: string) =>
      change((d) =>
        id.startsWith("fx:")
          ? { ...d, skipped: [...d.skipped, id.slice(3)] }
          : { ...d, entries: d.entries.filter((e) => e.id !== id) },
      ),

    restoreEntry: (entry: LedgerEntry) =>
      change((d) =>
        entry.id.startsWith("fx:")
          ? { ...d, skipped: d.skipped.filter((k) => k !== entry.id.slice(3)) }
          : { ...d, entries: [...d.entries, entry] },
      ),

    toggleVariable: (id: string) =>
      change((d) => ({ ...d, fixed: d.fixed.map((f) => (f.id === id ? { ...f, variable: !f.variable } : f)) })),

    addFixed: (f: Omit<FixedExpense, "id" | "active" | "since">) =>
      change((d) => ({ ...d, fixed: [...d.fixed, { ...f, id: newId("f"), active: true, since: ymOf(today) }] })),

    toggleFixed: (id: string) =>
      change((d) => ({ ...d, fixed: d.fixed.map((f) => (f.id === id ? { ...f, active: !f.active } : f)) })),

    removeFixed: (id: string) =>
      change((d) => {
        // Some daqui em diante; o que já entrou nos meses passados fica.
        const f = d.fixed.find((x) => x.id === id);
        if (!f) return d;
        const past = allEntries({ ...d, fixed: [f] }, today).filter((e) => ymOf(e.date) < ymOf(today));
        return {
          ...d,
          fixed: d.fixed.filter((x) => x.id !== id),
          entries: [...d.entries, ...past.map((e) => ({ ...e, id: newId("e"), fixedId: undefined, estimated: undefined }))],
        };
      }),

    setGoal: (goal: number) => change((d) => ({ ...d, goal })),
    setCareerBudget: (careerBudget: number) => change((d) => ({ ...d, careerBudget })),
    toggleReceipt: (key: string, on?: boolean) =>
      change((d) => {
        const has = d.receipts.includes(key);
        const want = on ?? !has;
        if (want === has) return d;
        return { ...d, receipts: want ? [...d.receipts, key] : d.receipts.filter((k) => k !== key) };
      }),
    issueReceipts: (keys: string[]) => change((d) => ({ ...d, receipts: [...new Set([...d.receipts, ...keys])] })),
  };
}
