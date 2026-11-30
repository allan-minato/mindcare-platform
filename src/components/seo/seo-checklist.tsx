import Link from "next/link";

import {
  summarizeSeoChecklist,
  type SeoChecklistGroup,
  type SeoChecklistItem,
} from "@/lib/sites/seo";

type SeoChecklistProps = {
  items: SeoChecklistItem[];
  /** Esconde o anel quando a nota já aparece em outro lugar da página. */
  hideScore?: boolean;
};

const groupMeta: Record<
  SeoChecklistGroup,
  { label: string; blurb: string }
> = {
  basico: {
    label: "O básico",
    blurb: "O mínimo para aparecer bem na busca.",
  },
  descoberta: {
    label: "Ser encontrado",
    blurb: "Ajuda o Google a saber quem você é, onde e como atende.",
  },
  conteudo: {
    label: "Conteúdo",
    blurb: "Artigos mostram seu conhecimento; resumo e capa ajudam o clique.",
  },
};

const groupOrder: SeoChecklistGroup[] = ["basico", "descoberta", "conteudo"];

export function SeoChecklist({ items, hideScore = false }: SeoChecklistProps) {
  // A nota conta só o que o profissional consegue fazer; publicar e conectar
  // domínio ficam num grupo à parte, "Com a equipe MindCare".
  const { done, total, percent } = summarizeSeoChecklist(items);
  const ownItems = items.filter((item) => item.owner !== "team");
  const teamItems = items.filter((item) => item.owner === "team");

  return (
    <div className="seo-check">
      <div className="seo-check-summary" hidden={hideScore}>
        <div className="seo-check-score" aria-hidden="true">
          <svg viewBox="0 0 36 36" className="seo-check-ring">
            <path
              className="seo-check-ring-bg"
              d="M18 2.5a15.5 15.5 0 1 1 0 31 15.5 15.5 0 1 1 0-31"
            />
            <path
              className="seo-check-ring-fg"
              strokeDasharray={`${percent}, 100`}
              d="M18 2.5a15.5 15.5 0 1 1 0 31 15.5 15.5 0 1 1 0-31"
            />
          </svg>
          <span className="seo-check-score-label">{percent}%</span>
        </div>
        <div className="seo-check-summary-copy">
          <p className="seo-check-summary-title">
            {done} de {total} prontos
          </p>
          <p className="seo-check-summary-desc">
            Cada item ajuda o site a ser encontrado e entendido pelo Google e por
            buscas com inteligência artificial.
          </p>
        </div>
      </div>

      <div className="seo-check-groups">
        {groupOrder.map((group) => {
          const groupItems = ownItems.filter((item) => item.group === group);
          if (groupItems.length === 0) {
            return null;
          }
          const groupDone = groupItems.filter((item) => item.ok).length;
          const meta = groupMeta[group];

          return (
            <section key={group} className="seo-check-group">
              <header className="seo-check-group-head">
                <div>
                  <h3 className="seo-check-group-title">{meta.label}</h3>
                  <p className="seo-check-group-blurb">{meta.blurb}</p>
                </div>
                <span className="seo-check-group-count">
                  {groupDone}/{groupItems.length}
                </span>
              </header>
              <ul className="seo-check-list">
                {groupItems.map((item) => (
                  <li
                    key={item.id}
                    className={`seo-check-item${item.ok ? " is-ok" : " is-todo"}`}
                  >
                    <span className="seo-check-mark" aria-hidden="true">
                      {item.ok ? "✓" : "!"}
                    </span>
                    <div className="seo-check-item-copy">
                      <p className="seo-check-item-label">{item.label}</p>
                      {item.hint ? (
                        <p className="seo-check-item-hint">{item.hint}</p>
                      ) : item.ok ? (
                        <p className="seo-check-item-hint">Pronto.</p>
                      ) : null}
                    </div>
                    {!item.ok && item.resolveHref ? (
                      <Link
                        href={item.resolveHref}
                        className="seo-check-resolve"
                      >
                        Resolver
                        <span aria-hidden="true">→</span>
                      </Link>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        {teamItems.length > 0 ? (
          <section className="seo-check-group seo-check-group-team">
            <header className="seo-check-group-head">
              <div>
                <h3 className="seo-check-group-title">Com a equipe MindCare</h3>
                <p className="seo-check-group-blurb">
                  Não depende de você e não entra na nota.
                </p>
              </div>
            </header>
            <ul className="seo-check-list">
              {teamItems.map((item) => (
                <li
                  key={item.id}
                  className={`seo-check-item${item.ok ? " is-ok" : " is-team"}`}
                >
                  <span className="seo-check-mark" aria-hidden="true">
                    {item.ok ? "✓" : "·"}
                  </span>
                  <div className="seo-check-item-copy">
                    <p className="seo-check-item-label">{item.label}</p>
                    {item.hint ? <p className="seo-check-item-hint">{item.hint}</p> : null}
                  </div>
                  {!item.ok && item.resolveHref ? (
                    <Link href={item.resolveHref} className="seo-check-resolve">
                      Resolver
                      <span aria-hidden="true">→</span>
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}
