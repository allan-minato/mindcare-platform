"use client";

import Link from "next/link";
import { useState } from "react";

import { IconPlus } from "@/components/portal/icons";

const FIRST = 3;

/** Sugestões de título em pílulas; as primeiras três e "ver mais". */
export function BlogIdeas({ ideas, base }: { ideas: string[]; base: string }) {
  const [all, setAll] = useState(false);
  const shown = all ? ideas : ideas.slice(0, FIRST);
  const hidden = ideas.length - shown.length;

  return (
    <section className="blog-ideas" aria-label="Ideias de artigos">
      <div className="blog-ideas-head">
        <span className="blog-ideas-title">Sem ideia do que escrever?</span>
        <span className="blog-ideas-sub">
          Sugestões tiradas das suas áreas de atuação e das perguntas frequentes do site.
        </span>
      </div>
      <div className="blog-ideas-pills">
        {shown.map((idea) => (
          <Link
            key={idea}
            href={`${base}/new?titulo=${encodeURIComponent(idea)}`}
            className="blog-idea-pill"
          >
            <IconPlus size={14} aria-hidden="true" />
            {idea}
          </Link>
        ))}
        {hidden > 0 ? (
          <button type="button" className="blog-ideas-more" onClick={() => setAll(true)}>
            Ver mais {hidden} {hidden === 1 ? "ideia" : "ideias"}
          </button>
        ) : null}
      </div>
    </section>
  );
}
