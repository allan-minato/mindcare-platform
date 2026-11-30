"use client";

import { useEffect, useRef, useState } from "react";

import { IconAlertCircle, IconCheckCircle, IconX } from "@/components/portal/icons";

/**
 * Avisos rápidos de confirmação ("Salvo", "Publicado"…), iguais em todo o
 * painel. `toast()` pode ser chamado de qualquer componente cliente; o
 * <Toaster /> fica montado uma vez no PortalShell.
 */

type ToastTone = "success" | "error";
type ToastItem = { id: number; message: string; tone: ToastTone };

const TOAST_EVENT = "mc-toast";
const TOAST_DURATION_MS = 3800;

export function toast(message: string, tone: ToastTone = "success") {
  if (typeof window === "undefined") {
    return;
  }
  window.dispatchEvent(
    new CustomEvent<Omit<ToastItem, "id">>(TOAST_EVENT, {
      detail: { message, tone },
    }),
  );
}

/**
 * Dispara um aviso quando uma ação de formulário termina: sucesso se não
 * houver erro no estado; erro opcional (os erros já aparecem no formulário).
 */
export function useActionToast(
  pending: boolean,
  state: { error?: string },
  successMessage: string | ((state: { error?: string }) => string | null),
) {
  const wasPending = useRef(false);
  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      const message =
        typeof successMessage === "function"
          ? successMessage(state)
          : successMessage;
      if (message) {
        toast(message);
      }
    }
    wasPending.current = pending;
  }, [pending, state, successMessage]);
}

export function Toaster() {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  useEffect(() => {
    function onToast(event: Event) {
      const detail = (event as CustomEvent<Omit<ToastItem, "id">>).detail;
      if (!detail?.message) {
        return;
      }
      const id = nextId.current++;
      setItems((current) => [...current.slice(-2), { id, ...detail }]);
      window.setTimeout(() => {
        setItems((current) => current.filter((item) => item.id !== id));
      }, TOAST_DURATION_MS);
    }
    window.addEventListener(TOAST_EVENT, onToast);
    return () => window.removeEventListener(TOAST_EVENT, onToast);
  }, []);

  return (
    <div className="mc-toaster" role="status" aria-live="polite">
      {items.map((item) => (
        <div key={item.id} className="mc-toast" data-tone={item.tone}>
          {item.tone === "success" ? (
            <IconCheckCircle size={16} />
          ) : (
            <IconAlertCircle size={16} />
          )}
          <span className="mc-toast-message">{item.message}</span>
          <button
            type="button"
            className="mc-toast-close"
            aria-label="Fechar aviso"
            onClick={() =>
              setItems((current) => current.filter((entry) => entry.id !== item.id))
            }
          >
            <IconX size={13} />
          </button>
        </div>
      ))}
    </div>
  );
}
