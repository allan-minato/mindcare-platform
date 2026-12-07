"use client";

import { useEffect, useSyncExternalStore, type RefObject } from "react";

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
) {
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
  };
}
