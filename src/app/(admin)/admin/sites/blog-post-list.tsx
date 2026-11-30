"use client";

import Link from "next/link";
import { useState } from "react";

import { StatusChip } from "@/components/portal";
import { IconBookOpen, IconChevronRight } from "@/components/portal/icons";
import { SegmentedTab } from "@/components/portal/segmented-tab";

export type BlogListItem = {
  id: string;
  title: string;
  excerpt: string;
  coverUrl: string | null;
  ready: boolean;
  updatedLabel: string;
  minutes: number;
  href: string;
};

type Filter = "all" | "draft" | "ready";

export function BlogPostList({ items }: { items: BlogListItem[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const drafts = items.filter((item) => !item.ready).length;
  const ready = items.length - drafts;
  const visible = items.filter((item) =>
    filter === "all" ? true : filter === "ready" ? item.ready : !item.ready,
  );

  return (
    <div className="blog-list">
      <div className="blog-list-filter">
        <SegmentedTab active={filter === "all"} onClick={() => setFilter("all")} size="sm">
          Todos ({items.length})
        </SegmentedTab>
        <SegmentedTab active={filter === "draft"} onClick={() => setFilter("draft")} size="sm">
          Rascunhos ({drafts})
        </SegmentedTab>
        <SegmentedTab active={filter === "ready"} onClick={() => setFilter("ready")} size="sm">
          Prontos ({ready})
        </SegmentedTab>
      </div>

      {visible.length === 0 ? (
        <p className="mc-empty-note">
          {filter === "draft" ? "Nenhum rascunho." : "Nenhum artigo pronto ainda."}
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
                  <IconBookOpen size={18} />
                )}
              </span>
              <span className="mc-row-text">
                <span className="mc-row-title">{item.title}</span>
                {item.excerpt ? <span className="blog-row-excerpt">{item.excerpt}</span> : null}
                <span className="mc-row-sub">
                  {item.updatedLabel} · {item.minutes} min de leitura
                </span>
              </span>
              <StatusChip
                live={item.ready}
                pending={!item.ready}
                label={item.ready ? "Pronto para o site" : "Rascunho"}
              />
              <IconChevronRight size={16} className="mc-row-chevron" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
