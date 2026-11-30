"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { StatusChip } from "@/components/portal";
import {
  IconPlus,
  IconSearch,
  IconUsers,
} from "@/components/portal/icons";
import {
  councilLabel,
  professionalStatusLabel,
  type ProfessionalListItem,
  type ProfessionalStatus,
} from "@/lib/professionals/schema";

type ProfessionalsTableProps = {
  professionals: ProfessionalListItem[];
  canWrite: boolean;
};

type SortKey = "name" | "updated";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MC";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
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

export function ProfessionalsTable({
  professionals,
  canWrite,
}: ProfessionalsTableProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<"all" | ProfessionalStatus>(
    "all",
  );
  const [sortBy, setSortBy] = useState<SortKey>("name");

  const counts = useMemo(
    () => ({
      all: professionals.length,
      active: professionals.filter((p) => p.status === "active").length,
      inactive: professionals.filter((p) => p.status === "inactive").length,
      archived: professionals.filter((p) => p.status === "archived").length,
    }),
    [professionals],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = professionals.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (!q) return true;
      const reg = `${p.council ?? ""} ${p.registration_number ?? ""}`.toLowerCase();
      return p.full_name.toLowerCase().includes(q) || reg.includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === "updated") {
        return Date.parse(b.updated_at) - Date.parse(a.updated_at);
      }
      return a.full_name.localeCompare(b.full_name, "pt-BR");
    });
  }, [professionals, query, statusFilter, sortBy]);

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
            Cadastre o primeiro psicólogo ou psiquiatra para vincular sites e
            enviar acesso ao portal.
          </p>
          {canWrite ? (
            <Link
              href="/admin/professionals/new"
              className="portal-btn portal-btn-primary mt-2"
            >
              <IconPlus size={15} />
              <span>Cadastrar profissional</span>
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
            placeholder="Buscar por nome ou CRP/CRM…"
            className="mc-search-input"
            aria-label="Buscar profissionais"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="mc-filter-group" role="group" aria-label="Filtrar por status">
            {(
              [
                { id: "all", label: `Todos (${counts.all})` },
                { id: "active", label: `Ativos (${counts.active})` },
                { id: "inactive", label: `Inativos (${counts.inactive})` },
                { id: "archived", label: `Arquivados (${counts.archived})` },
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

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            aria-label="Ordenar profissionais"
            className="portal-input"
            style={{ width: "auto", height: "34px", padding: "0 0.65rem", fontSize: "0.8rem" }}
          >
            <option value="name">Ordenar: Nome (A–Z)</option>
            <option value="updated">Ordenar: Recém atualizados</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="portal-card portal-card-quiet">
          <div className="portal-empty">
            <p className="portal-section-title" style={{ fontSize: "1.08rem" }}>
              Nenhum resultado encontrado
            </p>
            <p>Ajuste o termo de busca ou limpe o filtro de status.</p>
            <button
              type="button"
              className="portal-btn portal-btn-ghost portal-btn-sm mt-1"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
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
                <th>Profissional</th>
                <th>Registro</th>
                <th>Status</th>
                <th>Atualizado</th>
                <th style={{ textAlign: "right" }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((professional) => {
                const active = professional.status === "active";
                return (
                  <tr
                    key={professional.id}
                    className="mc-row-link"
                    onClick={(event) => {
                      if ((event.target as HTMLElement).closest("a, button")) {
                        return;
                      }
                      router.push(`/admin/professionals/${professional.id}`);
                    }}
                  >
                    <td data-label="Profissional">
                      <div className="flex items-center gap-3">
                        <span className="mc-avatar" aria-hidden="true">
                          {getInitials(professional.full_name)}
                        </span>
                        <div className="min-w-0">
                          <Link
                            href={`/admin/professionals/${professional.id}`}
                            className="mc-cell-primary"
                          >
                            {professional.full_name}
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td data-label="Registro">
                      {professional.council && professional.registration_number ? (
                        <span className="font-medium text-[var(--portal-ink-soft)]">
                          {councilLabel(professional.council)}{" "}
                          {professional.registration_number}
                        </span>
                      ) : (
                        <span className="text-[var(--portal-subtle)]">
                          Sem registro
                        </span>
                      )}
                    </td>
                    <td data-label="Status">
                      <StatusChip
                        live={active}
                        label={professionalStatusLabel(professional.status)}
                      />
                    </td>
                    <td data-label="Atualizado" className="text-[var(--portal-muted)] whitespace-nowrap">
                      {formatDate(professional.updated_at)}
                    </td>
                    <td data-label="Ações">
                      <div className="flex items-center justify-end gap-1.5">
                        {canWrite && professional.status !== "archived" ? (
                          <Link
                            href={`/admin/sites/new?professionalId=${professional.id}`}
                            className="portal-btn portal-btn-ghost portal-btn-sm"
                          >
                            Criar site
                          </Link>
                        ) : null}
                        <Link
                          href={`/admin/professionals/${professional.id}`}
                          className="portal-btn portal-btn-ghost portal-btn-sm"
                        >
                          {canWrite ? "Abrir" : "Ver"}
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
