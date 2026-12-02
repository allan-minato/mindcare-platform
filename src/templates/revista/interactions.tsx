"use client";

import { useEffect, useRef } from "react";

/** Elemento que de fato rola: a janela no site público, a caixa na prévia do editor. */
function scrollParent(node: HTMLElement): HTMLElement | null {
  let current = node.parentElement;
  while (current && current !== document.body) {
    const { overflowY } = window.getComputedStyle(current);
    if ((overflowY === "auto" || overflowY === "scroll") && current.scrollHeight > current.clientHeight) {
      return current;
    }
    current = current.parentElement;
  }
  return null;
}

/**
 * Comportamentos leves do modelo Revista, sem bibliotecas:
 * - linha de leitura no topo (quanto da página já foi lido);
 * - menu que marca a seção em leitura;
 * - botão de contato flutuante que só aparece depois da abertura e some
 *   quando o contato já está na tela.
 */
export function RevistaInteractions() {
  const markerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = markerRef.current?.closest<HTMLElement>(".revista-root");
    if (!root) return;

    const scroller = scrollParent(root);
    const target: HTMLElement | Window = scroller ?? window;
    let frame = 0;

    const updateProgress = () => {
      frame = 0;
      const top = scroller ? scroller.scrollTop : window.scrollY;
      const max = scroller
        ? scroller.scrollHeight - scroller.clientHeight
        : document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, Math.max(0, top / max)) : 0;
      root.style.setProperty("--rv-progress", value.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress);
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    updateProgress();

    // Botão flutuante: depois da abertura, antes do contato.
    let heroVisible = true;
    let endVisible = false;
    const syncFloat = () => root.classList.toggle("rv-float-on", !heroVisible && !endVisible);
    const hero = root.querySelector("[data-rv-hero]");
    const ends = root.querySelectorAll("[data-rv-end]");
    const endState = new Map<Element, boolean>();
    const floatObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) heroVisible = entry.isIntersecting;
        else endState.set(entry.target, entry.isIntersecting);
      }
      endVisible = [...endState.values()].some(Boolean);
      syncFloat();
    });
    if (hero) floatObserver.observe(hero);
    else heroVisible = false;
    ends.forEach((node) => floatObserver.observe(node));
    syncFloat();

    // Menu: marca a seção que está no meio da tela.
    const links = new Map<string, HTMLAnchorElement[]>();
    root.querySelectorAll<HTMLAnchorElement>("[data-rv-nav] a[href*='#']").forEach((link) => {
      const id = link.getAttribute("href")?.split("#")[1];
      if (!id) return;
      links.set(id, [...(links.get(id) ?? []), link]);
    });
    const sections = [...links.keys()]
      .map((id) => root.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`))
      .filter((node): node is HTMLElement => Boolean(node));
    const spy = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          links.forEach((anchors, id) =>
            anchors.forEach((anchor) => {
              if (id === entry.target.id) anchor.setAttribute("aria-current", "true");
              else anchor.removeAttribute("aria-current");
            }),
          );
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => spy.observe(section));

    return () => {
      target.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
      floatObserver.disconnect();
      spy.disconnect();
    };
  }, []);

  return <span ref={markerRef} hidden />;
}
