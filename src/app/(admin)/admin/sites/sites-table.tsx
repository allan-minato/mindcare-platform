"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { StatusChip } from "@/components/portal";
import {
  IconExternalLink,
  IconGlobe,
  IconPlus,
  IconSearch,
  IconSparkles,
} from "@/components/portal/icons";
import type { SiteListItem } from "@/lib/sites/schema";
import { templateLabel } from "@/lib/templates/registry";

type SitesTableProps = {
  sites: SiteListItem[];
  canWrite: boolean;
};

type StatusFilter = "all" | "live" | "draft";
type SortKey = "updated" | "name";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function SitesTable({ sites, canWrite }: SitesTableProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [templateFilter, setTemplateFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortKey>("updated");

  const templates = useMemo(
    () => Array.from(new Set(sites.map((s) => s.template_key))),
    [sites],
  );

  const counts = useMemo(
    () => ({
      all: sites.length,
      live: sites.filter((s) => Boolean(s.live_publication_id)).length,
      draft: sites.filter((s) => !s.live_publication_id).length,
    }),
    [sites],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = sites.filter((site) => {
      const isLive = Boolean(site.live_publication_id);
      if (statusFilter === "live" && !isLive) return false;
      if (statusFilter === "draft" && isLive) return false;
      if (templateFilter !== "all" && site.template_key !== templateFilter) {
        return false;
      }
      if (!q) return true;
      return (
        site.name.toLowerCase().includes(q) ||
        site.slug.toLowerCase().includes(q) ||
        site.professional_name.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === "name") {
        return a.name.localeCompare(b.name, "pt-BR");
      }
      return Date.parse(b.updated_at) - Date.parse(a.updated_at);
    });
  }, [sites, query, statusFilter, templateFilter, sortBy]);

  if (sites.length === 0) {
    return (
      <div className="portal-card portal-card-quiet">
        <div className="portal-empty">
          <span className="portal-empty-icon">
            <IconGlobe size={20} />
          </span>
          <p className="portal-section-title" style={{ fontSize: "1.18rem" }}>
            Nenhum site criado ainda
          </p>
          <p>
            Crie o primeiro site profissional escolhendo um template e
            vinculando a um profissional ativo.
          </p>
          {canWrite ? (
            <Link
              href="/admin/sites/new"
              className="portal-btn portal-btn-sage mt-2"
            >
              <IconPlus size={15} />
              <span>Criar novo site</span>
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div className="mc-toolbar">
        <div className="mc-search-box">
          <IconSearch size={15} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome do site, slug ou profissional…"
            className="mc-search-input"
            aria-label="Buscar sites"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="mc-filter-group" role="group" aria-label="Filtrar por publicação">
            {(
              [
                { id: "all", label: `Todos (${counts.all})` },
                { id: "live", label: `No ar (${counts.live})` },
                { id: "draft", label: `Rascunhos (${counts.draft})` },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="mc-filter-pill"
                data-active={statusFilter === opt.id ? "true" : "false"}
                onClick={() => setStatusFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {templates.length > 1 ? (
            <select
              value={templateFilter}
              onChange={(e) => setTemplateFilter(e.target.value)}
              aria-label="Filtrar por template"
              className="portal-input"
              style={{ width: "auto", height: "34px", padding: "0 0.65rem", fontSize: "0.8rem" }}
            >
              <option value="all">Template: Todos</option>
              {templates.map((t) => (
                <option key={t} value={t}>
                  {templateLabel(t)}
                </option>
              ))}
            </select>
          ) : null}

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Ordenar sites"
            className="portal-input"
            style={{ width: "auto", height: "34px", padding: "0 0.65rem", fontSize: "0.8rem" }}
          >
            <option value="updated">Ordenar: Recém atualizados</option>
            <option value="name">Ordenar: Nome (A–Z)</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="portal-card portal-card-quiet">
          <div className="portal-empty">
            <p className="portal-section-title" style={{ fontSize: "1.08rem" }}>
              Nenhum site encontrado
            </p>
            <p>Tente outro termo de busca ou redefina os filtros acima.</p>
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm mt-1"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setTemplateFilter("all");
              }}
            >
              Limpar filtros
            </button>
          </div>
        </div>
      ) : (
        <div className="mc-table-wrap">
          <table className="mc-table">
            <thead>
              <tr>
                <th>Site</th>
                <th>Profissional</th>
                <th>Template</th>
                <th>Status</th>
                <th>Atualizado</th>
                <th style={{ textAlign: "right" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((site) => {
                const live = Boolean(site.live_publication_id);
                return (
                  <tr key={site.id}>
                    <td>
                      <Link
                        href={`/admin/sites/${site.id}`}
                        className="mc-cell-primary"
                      >
                        {site.name}
                      </Link>
                      <span className="mc-cell-sub">/{site.slug}</span>
                    </td>
                    <td>
                      <Link
                        href={`/admin/professionals/${site.professional_id}`}
                        className="text-[var(--portal-ink-soft)] underline-offset-4 hover:text-[var(--portal-ink)] hover:underline"
                      >
                        {site.professional_name}
                      </Link>
                    </td>
                    <td>
                      <span className="beta-pill">
                        {templateLabel(site.template_key)}
                      </span>
                    </td>
                    <td>
                      <StatusChip
                        live={live}
                        label={
                          live
                            ? `No ar · v${site.published_version ?? "—"}`
                            : "Rascunho"
                        }
                      />
                    </td>
                    <td className="text-[var(--portal-muted)] whitespace-nowrap">
                      {formatDate(site.updated_at)}
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/sites/${site.id}/ai`}
                          className="portal-btn portal-btn-soft portal-btn-sm"
                          title="Criar ou melhorar com IA"
                        >
                          <IconSparkles size={13} />
                          <span>IA</span>
                        </Link>
                        <Link
                          href={`/admin/sites/${site.id}`}
                          className="portal-btn portal-btn-primary portal-btn-sm"
                        >
                          Editor
                        </Link>
                        <Link
                          href={`/preview/${site.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mc-icon-btn"
                          title="Abrir prévia ao vivo"
                          aria-label={`Abrir prévia de ${site.name}`}
                        >
                          <IconExternalLink size={14} />
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
