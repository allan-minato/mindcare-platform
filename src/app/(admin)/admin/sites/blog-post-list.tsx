"use client";

import Link from "next/link";
import { useState } from "react";

import { IconChevronRight } from "@/components/portal/icons";
import { SegmentedControl } from "@/components/portal/segmented-tabs";

export type BlogListItem = {
  id: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  /** Assunto do artigo (campo "Assunto" do editor). */
  topic: string | null;
  ready: boolean;
  /** draft: só você vê · ready: entra na próxima publicação · live: no ar · changed: no ar, com mudanças a publicar. */
  state: "draft" | "ready" | "live" | "changed";
  updatedLabel: string;
  minutes: number;
  href: string;
};

type Filter = "all" | "draft" | "ready";

const STATE_LABEL: Record<BlogListItem["state"], { label: string; hint: string }> = {
  draft: { label: "Rascunho", hint: "Só você vê" },
  ready: { label: "Pronto", hint: "Entra no site na próxima publicação" },
  live: { label: "No site", hint: "Publicado e visível" },
  changed: { label: "No site", hint: "Mudanças entram na próxima publicação" },
};

export function BlogPostList({ items }: { items: BlogListItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const drafts = items.filter((item) => !item.ready).length;
  const ready = items.length - drafts;
  // Filtro só quando ajuda: há rascunhos e prontos ao mesmo tempo.
  const showFilter = drafts > 0 && ready > 0;
  const active = showFilter ? filter : "all";
  const visible = items.filter((item) =>
    active === "all" ? true : active === "ready" ? item.ready : !item.ready,
  );

  return (
    <div className="blog-list">
      <div className="blog-list-head">
        <h2 className="blog-list-title">Seus artigos</h2>
        <p className="blog-list-sub">
          Toque num artigo para abrir e editar. Rascunhos só você vê; os prontos entram no
          site quando ele é publicado.
        </p>
      </div>
      {showFilter ? (
        <SegmentedControl
          label="Filtrar artigos"
          size="sm"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Todos", count: items.length },
            { value: "draft", label: "Rascunhos", count: drafts },
            { value: "ready", label: "Prontos", count: ready },
          ]}
        />
      ) : null}

      {visible.length === 0 ? (
        <p className="mc-empty-note">
          {active === "draft" ? "Nenhum rascunho." : "Nenhum artigo pronto ainda."}
        </p>
      ) : (
        <div className="mc-group mc-rise-children">
          {visible.map((item) => (
            <Link key={item.id} href={item.href} className="mc-row mc-row-link blog-row">
              <span className="blog-row-cover" aria-hidden="true">
                {item.coverUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.coverUrl} alt="" />
                ) : (
                  <span className="blog-row-cover-card">{item.title}</span>
                )}
              </span>
              <span className="mc-row-text">
                {item.topic ? <span className="blog-row-topic">{item.topic}</span> : null}
                <span className="mc-row-title">{item.title}</span>
                {item.excerpt ? <span className="blog-row-excerpt">{item.excerpt}</span> : null}
                <span className="mc-row-sub">
                  {item.updatedLabel} · {item.minutes} min de leitura
                </span>
              </span>
              <span className="blog-row-status" data-state={item.state}>
                <span className="blog-row-status-label">{STATE_LABEL[item.state].label}</span>
                <span className="blog-row-status-hint">{STATE_LABEL[item.state].hint}</span>
              </span>
              <span className="blog-row-edit">
                Editar
                <IconChevronRight size={15} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
