import Link from "next/link";

import {
  PIPELINE_STAGE_META,
  pipelineStages,
  type PipelineSite,
} from "@/lib/sites/pipeline";
import { templateLabel } from "@/lib/templates/registry";

type SitePipelineBoardProps = {
  sites: PipelineSite[];
  /** Quantos nomes listar por etapa antes de resumir em "+N". */
  maxPerStage?: number;
};

/**
 * Quadro de acompanhamento: quantos sites estão em cada etapa e qual é o
 * próximo passo de cada um. Pensado para o cadastro em lote de uma mentoria.
 */
export function SitePipelineBoard({
  sites,
  maxPerStage = 4,
}: SitePipelineBoardProps) {
  const total = sites.length;
  const liveCount = sites.filter((site) => site.stage === "live").length;
  const progress = total > 0 ? Math.round((liveCount / total) * 100) : 0;

  return (
    <div className="pipeline">
      <div className="pipeline-summary">
        <div className="pipeline-summary-text">
          <strong>
            {liveCount} de {total} {total === 1 ? "site" : "sites"} no ar
          </strong>
          <span>
            Cada site avança por documentos, geração com IA, revisão e publicação.
          </span>
        </div>
        <div className="pipeline-summary-bar" aria-hidden="true">
          {pipelineStages.map((stage) => {
            const count = sites.filter((site) => site.stage === stage).length;
            if (count === 0) {
              return null;
            }
            return (
              <span
                key={stage}
                className="pipeline-bar-segment"
                data-stage={stage}
                style={{ flexGrow: count }}
                title={`${PIPELINE_STAGE_META[stage].label}: ${count}`}
              />
            );
          })}
        </div>
        <span className="pipeline-summary-pct">{progress}% publicado</span>
      </div>

      <ol className="pipeline-columns">
        {pipelineStages.map((stage, index) => {
          const meta = PIPELINE_STAGE_META[stage];
          const stageSites = sites.filter((site) => site.stage === stage);
          const visible = stageSites.slice(0, maxPerStage);
          const hidden = stageSites.length - visible.length;
          return (
            <li key={stage} className="pipeline-column" data-stage={stage}>
              <div className="pipeline-column-head">
                <span className="pipeline-step">{index + 1}</span>
                <span className="pipeline-column-label">{meta.label}</span>
                <span className="pipeline-count">{stageSites.length}</span>
              </div>
              <p className="pipeline-column-hint">{meta.hint}</p>
              {stageSites.length === 0 ? (
                <p className="pipeline-empty">Nenhum site nesta etapa</p>
              ) : (
                <ul className="pipeline-sites">
                  {visible.map((site) => (
                    <li key={site.id}>
                      <Link
                        href={meta.path(site.id)}
                        className="pipeline-site"
                        title={`${meta.action}: ${site.name}`}
                      >
                        <span className="pipeline-site-name">
                          {site.professional_name}
                        </span>
                        <span className="pipeline-site-action">
                          {templateLabel(site.template_key)} · {meta.action} →
                        </span>
                      </Link>
                    </li>
                  ))}
                  {hidden > 0 ? (
                    <li className="pipeline-more">+{hidden} sites</li>
                  ) : null}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
