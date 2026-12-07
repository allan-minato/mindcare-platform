"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ComponentType } from "react";

import {
  IconAlertCircle,
  IconClock,
  IconEdit,
  IconGlobe,
  IconPlus,
  IconSearch,
  IconUsers,
} from "@/components/portal/icons";
import {
  JOURNEY_STAGE_META,
  type JourneyFilter,
  type ProfessionalOverview,
} from "@/lib/professionals/journey";

type ProfessionalsTableProps = {
  professionals: ProfessionalOverview[];
  canWrite: boolean;
};

type SortKey = "journey" | "name" | "updated";

const FILTER_META: Record<
  JourneyFilter,
  { label: string; foot: string; icon: ComponentType<{ size?: number }> }
> = {
  team: { label: "Precisam da equipe", foot: "Pedidos de publicação e convites", icon: IconAlertCircle },
  access: { label: "Primeiro acesso", foot: "Sem convite ou sem cadastro feito", icon: IconClock },
  building: { label: "Montando o site", foot: "Passo a passo e edição do site", icon: IconEdit },
  live: { label: "Site no ar", foot: "Publicados e atendendo", icon: IconGlobe },
};

/** Ordem da jornada: o que pede a equipe primeiro, depois o que está parado. */
const STAGE_ORDER: Record<ProfessionalOverview["stage"], number> = {
  request: 0,
  no_access: 1,
  first_access: 2,
  onboarding: 3,
  building: 4,
  live: 5,
  archived: 6,
};

function getInitials(name: string) {
  const parts = name.trim().split(/[\s@.]+/).filter(Boolean);
  if (parts.length === 0) return "MC";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

function matchesFilter(p: ProfessionalOverview, filter: JourneyFilter) {
  // "Sem convite" também é trabalho da equipe.
  if (filter === "team") return p.needsTeam;
  return p.filter === filter;
}

export function ProfessionalsTable({
  professionals,
  canWrite,
}: ProfessionalsTableProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<JourneyFilter | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [sortBy, setSortBy] = useState<SortKey>("journey");

  const current = useMemo(
    () => professionals.filter((p) => p.status !== "archived"),
    [professionals],
  );
  const archivedCount = professionals.length - current.length;

  const counts = useMemo(() => {
    const result = { team: 0, access: 0, building: 0, live: 0 } as Record<JourneyFilter, number>;
    for (const p of current) {
      for (const key of Object.keys(result) as JourneyFilter[]) {
        if (matchesFilter(p, key)) result[key] += 1;
      }
    }
    return result;
  }, [current]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const base = showArchived
      ? professionals.filter((p) => p.status === "archived")
      : current;
    const list = base.filter((p) => {
      if (!showArchived && filter && !matchesFilter(p, filter)) return false;
      if (!q) return true;
      const haystack = [
        p.name,
        p.email ?? "",
        `${p.council ?? ""} ${p.registrationNumber ?? ""}`,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "updated") {
        return Date.parse(b.updatedAt) - Date.parse(a.updatedAt);
      }
      if (sortBy === "journey") {
        const diff = STAGE_ORDER[a.stage] - STAGE_ORDER[b.stage];
        if (diff !== 0) return diff;
      }
      return a.name.localeCompare(b.name, "pt-BR");
    });
  }, [professionals, current, query, filter, showArchived, sortBy]);

  if (professionals.length === 0) {
    return (
      <div className="portal-card portal-card-quiet">
        <div className="portal-empty">
          <span className="portal-empty-icon">
            <IconUsers size={20} />
          </span>
          <p className="portal-section-title" style={{ fontSize: "1.18rem" }}>
            Nenhum profissional cadastrado
          </p>
          <p>
            Libere o acesso do primeiro psicólogo ou psiquiatra: ele recebe o
            convite e monta o site pelo portal.
          </p>
          {canWrite ? (
            <Link
              href="/admin/professionals/liberar"
              className="portal-btn portal-btn-primary mt-2"
            >
              <IconPlus size={15} />
              <span>Liberar acesso</span>
            </Link>
          ) : null}
        </div>
      </div>
    );
  }

  const activeFilterLabel = filter ? FILTER_META[filter].label : null;

  return (
    <div className="grid gap-4">
      <section className="pro-journey-kpis" aria-label="Onde cada profissional está">
        {(Object.keys(FILTER_META) as JourneyFilter[]).map((key) => {
          const meta = FILTER_META[key];
          const Icon = meta.icon;
          const selected = !showArchived && filter === key;
          return (
            <button
              key={key}
              type="button"
              className="pro-journey-kpi"
              data-kind={key}
              data-selected={selected ? "true" : "false"}
              data-empty={counts[key] === 0 ? "true" : "false"}
              aria-pressed={selected}
              onClick={() => {
                setShowArchived(false);
                setFilter(selected ? null : key);
              }}
            >
              <span className="pro-journey-kpi-top">
                <span className="pro-journey-kpi-label">{meta.label}</span>
                <span className="pro-journey-kpi-icon" aria-hidden="true">
                  <Icon size={15} />
                </span>
              </span>
              <span className="pro-journey-kpi-value">{counts[key]}</span>
              <span className="pro-journey-kpi-foot">{meta.foot}</span>
            </button>
          );
        })}
      </section>

      <div className="mc-toolbar">
        <div className="mc-search-box">
          <IconSearch size={15} />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome, e-mail ou CRP/CRM…"
            className="mc-search-input"
            aria-label="Buscar profissionais"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeFilterLabel ? (
            <button
              type="button"
              className="mc-filter-pill"
              data-active="true"
              onClick={() => setFilter(null)}
              aria-label={`Remover filtro ${activeFilterLabel}`}
            >
              {activeFilterLabel} ✕
            </button>
          ) : null}
          {archivedCount > 0 ? (
            <button
              type="button"
              className="mc-filter-pill"
              data-active={showArchived ? "true" : "false"}
              aria-pressed={showArchived}
              onClick={() => {
                setFilter(null);
                setShowArchived((value) => !value);
              }}
            >
              Arquivados ({archivedCount})
            </button>
          ) : null}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Ordenar profissionais"
            className="portal-input"
            style={{ width: "auto", height: "34px", padding: "0 0.65rem", fontSize: "0.8rem" }}
          >
            <option value="journey">Ordenar: Próximas ações</option>
            <option value="name">Ordenar: Nome (A–Z)</option>
            <option value="updated">Ordenar: Recém atualizados</option>
          </select>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {filtered.length}{" "}
        {filtered.length === 1 ? "profissional na lista" : "profissionais na lista"}
      </p>

      {filtered.length === 0 ? (
        <div className="portal-card portal-card-quiet">
          <div className="portal-empty">
            <p className="portal-section-title" style={{ fontSize: "1.08rem" }}>
              {query ? "Nenhum resultado encontrado" : "Ninguém nesta etapa agora"}
            </p>
            <p>
              {query
                ? "Ajuste o termo de busca ou limpe os filtros."
                : "Quando alguém chegar aqui, aparece nesta lista."}
            </p>
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm mt-1"
              onClick={() => {
                setQuery("");
                setFilter(null);
                setShowArchived(false);
              }}
            >
              Ver todos
            </button>
          </div>
        </div>
      ) : (
        <div className="mc-table-wrap">
          <table className="mc-table pro-journey-table">
            <thead>
              <tr>
                <th>Profissional</th>
                <th>Onde está</th>
                <th>Atualizado</th>
                <th style={{ textAlign: "right" }}>Próxima ação</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((professional) => {
                const stageMeta = JOURNEY_STAGE_META[professional.stage];
                const profileHref = `/admin/professionals/${professional.id}`;
                const action =
                  professional.action && (!professional.action.write || canWrite)
                    ? professional.action
                    : null;
                const registration =
                  professional.council && professional.registrationNumber
                    ? `${professional.council.toUpperCase()} ${professional.registrationNumber}`
                    : null;
                return (
                  <tr
                    key={professional.id}
                    className="mc-row-link"
                    data-needs-team={professional.needsTeam ? "true" : undefined}
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest("a, button")) {
                        return;
                      }
                      router.push(profileHref);
                    }}
                  >
                    <td data-label="Profissional">
                      <div className="flex items-center gap-3">
                        <span
                          className="mc-avatar"
                          data-pending={professional.setupPending ? "true" : undefined}
                          aria-hidden="true"
                        >
                          {getInitials(professional.name)}
                        </span>
                        <div className="min-w-0">
                          <Link href={profileHref} className="mc-cell-primary pro-journey-name">
                            {professional.name}
                          </Link>
                          <span className="mc-cell-sub pro-journey-sub">
                            {professional.setupPending
                              ? "Cadastro ainda não preenchido"
                              : [registration ?? "Sem registro", professional.email]
                                  .filter(Boolean)
                                  .join(" · ")}
                            {professional.status === "inactive" ? (
                              <span className="pro-journey-inactive">Inativo</span>
                            ) : null}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td data-label="Onde está">
                      <div className="pro-journey-where">
                        <span className="pro-journey-stage" data-tone={stageMeta.tone}>
                          <span className="pro-journey-dot" aria-hidden="true" />
                          {stageMeta.label}
                        </span>
                        <span className="pro-journey-detail">{professional.detail}</span>
                      </div>
                    </td>
                    <td
                      data-label="Atualizado"
                      className="text-[var(--portal-muted)] whitespace-nowrap"
                    >
                      {formatDate(professional.updatedAt)}
                    </td>
                    <td data-label="Próxima ação">
                      <div className="flex items-center justify-end gap-1.5">
                        {action ? (
                          <Link
                            href={action.href}
                            className={`portal-btn portal-btn-sm ${
                              professional.needsTeam ? "portal-btn-primary" : "portal-btn-ghost"
                            }`}
                          >
                            {action.label}
                          </Link>
                        ) : null}
                        <Link
                          href={profileHref}
                          className="portal-btn portal-btn-ghost portal-btn-sm"
                          aria-label={`Cadastro de ${professional.name}`}
                        >
                          Cadastro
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
