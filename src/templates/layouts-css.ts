/**
 * Formatos de lista escolhidos no editor (`data-lay` na lista). Valem para
 * os 4 modelos: as cores saem de `currentColor` (funciona em seção clara ou
 * escura) e de dois tokens que cada modelo define na raiz:
 *   --lay-accent  cor de destaque do modelo
 *   --lay-radius  canto dos cartões do modelo
 * Sem `data-lay`, nada aqui se aplica e o modelo usa o próprio desenho.
 * Seletores repetidos (.site-lay.site-lay) para vencer as regras do modelo.
 */
export const siteLayoutCss = `
.site-lay.site-lay[data-lay] {
  display: grid;
  gap: 1rem;
  grid-template-columns: minmax(0, 1fr);
  margin-left: 0;
  margin-right: 0;
  padding: 0;
  list-style: none;
  border: 0;
  background: transparent;
  counter-reset: lay;
}
.site-lay.site-lay[data-lay] > li {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-content: start;
  gap: 0.45rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  transform: none;
  counter-increment: lay;
}
.site-lay.site-lay[data-lay] > li::before,
.site-lay.site-lay[data-lay] > li::after { content: none; }

/* Cartões */
.site-lay.site-lay[data-lay="cartoes"] > li {
  padding: 1.6rem 1.5rem;
  border-radius: var(--lay-radius, 16px);
  background: color-mix(in srgb, currentColor 5%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
}

/* Lista com linhas */
.site-lay.site-lay[data-lay="lista"] { gap: 0; border-top: 1px solid color-mix(in srgb, currentColor 18%, transparent); }
.site-lay.site-lay[data-lay="lista"] > li {
  padding: 1.35rem 0;
  border-bottom: 1px solid color-mix(in srgb, currentColor 14%, transparent);
}

/* Colunas sem caixas */
.site-lay.site-lay[data-lay="colunas"] { gap: 2rem; }
.site-lay.site-lay[data-lay="colunas"] > li {
  padding-top: 1.1rem;
  border-top: 2px solid var(--lay-accent, currentColor);
}

/* Numerada: números grandes ao lado */
.site-lay.site-lay[data-lay="numerada"] { gap: 0; }
.site-lay.site-lay[data-lay="numerada"] > li {
  grid-template-columns: 3.4rem minmax(0, 1fr);
  column-gap: 1rem;
  padding: 1.3rem 0;
  border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.site-lay.site-lay[data-lay="numerada"] > li::before {
  content: counter(lay, decimal-leading-zero);
  position: static;
  inset: auto;
  width: auto;
  height: auto;
  transform: none;
  background: none;
  border: 0;
  opacity: 1;
  grid-row: 1 / span 3;
  font-family: Georgia, serif;
  font-size: 2.1rem;
  line-height: 1;
  color: var(--lay-accent, currentColor);
}
.site-lay.site-lay[data-lay="numerada"] > li > * { grid-column: 2; }

/* Linha do tempo */
.site-lay.site-lay[data-lay="linha"] { gap: 1.8rem; }
.site-lay.site-lay[data-lay="linha"] > li { padding-left: 3.2rem; }
.site-lay.site-lay[data-lay="linha"] > li::before {
  content: counter(lay);
  position: absolute;
  left: 0;
  top: 0;
  right: auto;
  bottom: auto;
  transform: none;
  border: 0;
  display: grid;
  place-items: center;
  width: 2.2rem;
  height: 2.2rem;
  border-radius: 999px;
  background: var(--lay-accent, currentColor);
  color: var(--lay-on-accent, #fff);
  font-weight: 700;
  font-size: 0.9rem;
  font-family: inherit;
  line-height: 1;
  opacity: 1;
}
.site-lay.site-lay[data-lay="linha"] > li::after {
  content: "";
  position: absolute;
  left: 1.07rem;
  top: 2.5rem;
  bottom: -1.6rem;
  right: auto;
  width: 2px;
  height: auto;
  opacity: 1;
  background: color-mix(in srgb, currentColor 16%, transparent);
}
.site-lay.site-lay[data-lay="linha"] > li:last-child::after { content: none; }

/* Números próprios do modelo somem onde o formato já numera. */
.site-lay[data-lay="numerada"] :is(.mn-row-num, .pr-numeral, .as-number, .mn-step-num, .pr-timeline-dot, .as-step-dot, .rv-journey-mark),
.site-lay[data-lay="linha"] :is(.mn-row-num, .pr-numeral, .as-number, .mn-step-num, .pr-timeline-dot, .as-step-dot, .rv-journey-mark) {
  display: none;
}

@container site (min-width: 768px) {
  .site-lay.site-lay[data-lay="cartoes"] { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .site-lay.site-lay[data-lay="colunas"] { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2.5rem; }
}

/* Perguntas frequentes: abre e fecha (para modelos que mostravam tudo aberto) */
.site-faq-acc { border-top: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
.site-faq-acc details { border-bottom: 1px solid color-mix(in srgb, currentColor 14%, transparent); }
.site-faq-acc summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  padding: 1.25rem 0;
  cursor: pointer;
  list-style: none;
}
.site-faq-acc summary::-webkit-details-marker { display: none; }
.site-faq-acc summary::after {
  content: "+";
  flex: none;
  font-size: 1.5rem;
  line-height: 1;
  color: var(--lay-accent, currentColor);
  transition: transform 0.2s ease;
}
.site-faq-acc details[open] summary::after { transform: rotate(45deg); }
.site-faq-acc details > :not(summary) { margin: 0 0 1.25rem; }

/* Perguntas frequentes: tudo aberto (sem clicar) */
.site-faq-open summary { pointer-events: none; cursor: default; }
.site-faq-open summary::after,
.site-faq-open .as-faq-icon { display: none !important; }
`;
