"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

/** Espera após a última mudança antes de salvar sozinho. */
const AUTOSAVE_DELAY_MS = 2500;

export type AutosaveOptions = {
  /** Muda a cada edição (ex.: o retrato serializado do formulário). */
  changeKey: string;
  /** Falso quando o formulário não pode ser enviado agora (ex.: cor inválida). */
  enabled?: boolean;
};

const LEAVE_MESSAGE =
  "Há alterações não salvas no rascunho. Sair desta página e descartar?";

/**
 * Protege um formulário de rascunho: avisa ao fechar a aba ou clicar em
 * links internos com alterações não salvas, e Ctrl/⌘+S envia o formulário.
 * Devolve o rótulo do atalho para mostrar no botão.
 */
export function useUnsavedChanges(
  isDirty: boolean,
  pending: boolean,
  formRef: RefObject<HTMLFormElement | null>,
  autosave?: AutosaveOptions,
) {
  // O último envio foi automático? (a tela não mostra aviso de "salvo" a cada pausa)
  const autoSubmitted = useRef(false);
  // Retrato já tentado: se o envio falhar, não fica tentando de novo sem mudança nova.
  const attemptedKey = useRef<string | null>(null);
  const changeKey = autosave?.changeKey;
  const autosaveOn = Boolean(autosave) && autosave?.enabled !== false;

  useEffect(() => {
    if (!autosaveOn || !isDirty || pending || changeKey === undefined) {
      return;
    }
    if (attemptedKey.current === changeKey) {
      return;
    }
    const timer = window.setTimeout(() => {
      attemptedKey.current = changeKey;
      autoSubmitted.current = true;
      formRef.current?.requestSubmit();
    }, AUTOSAVE_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [autosaveOn, isDirty, pending, changeKey, formRef]);

  const isMac = useSyncExternalStore(
    () => () => {},
    () => /Mac|iPhone|iPad/.test(navigator.platform),
    () => false,
  );

  useEffect(() => {
    if (!isDirty || pending) {
      return;
    }
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault();
    }
    function onLinkClick(event: MouseEvent) {
      const link = (event.target as HTMLElement | null)?.closest("a[href]");
      if (
        !link ||
        link.getAttribute("target") === "_blank" ||
        event.metaKey ||
        event.ctrlKey
      ) {
        return;
      }
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("#")) {
        return;
      }
      if (!window.confirm(LEAVE_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    // Outros formulários da página (ex.: "Continuar" do onboarding, "Sair")
    // navegam por ação do servidor e não passam pelo aviso de links.
    function onOtherFormSubmit(event: SubmitEvent) {
      const form = event.target as HTMLFormElement | null;
      if (!form || form === formRef.current) {
        return;
      }
      if (!window.confirm(LEAVE_MESSAGE)) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("click", onLinkClick, true);
    document.addEventListener("submit", onOtherFormSubmit, true);
    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("click", onLinkClick, true);
      document.removeEventListener("submit", onOtherFormSubmit, true);
    };
  }, [isDirty, pending, formRef]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (isDirty && !pending) {
          autoSubmitted.current = false;
          formRef.current?.requestSubmit();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDirty, pending, formRef]);

  return {
    shortcutLabel: isMac ? "⌘S" : "Ctrl S",
    shortcutTitle: `${isMac ? "⌘" : "Ctrl"}+S`,
    /** Verdadeiro quando o último envio foi o salvamento automático. */
    autoSubmitted,
    /** Chamar no clique do botão de salvar (envio feito pela pessoa). */
    markManualSave: () => {
      autoSubmitted.current = false;
    },
  };
}
