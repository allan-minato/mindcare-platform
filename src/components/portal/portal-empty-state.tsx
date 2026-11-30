import type { ComponentType, ReactNode } from "react";

import type { IconProps } from "@/components/portal/icons";

type PortalEmptyStateProps = {
  icon: ComponentType<IconProps>;
  title: string;
  description?: ReactNode;
  /** Próximo passo (botão ou link). */
  action?: ReactNode;
  /** Versão menor para dentro de cards e painéis laterais. */
  compact?: boolean;
};

/**
 * Estado vazio com ilustração leve e um próximo passo claro, em vez de uma
 * frase solta. Mesmo visual em todo o app.
 */
export function PortalEmptyState({
  icon: Icon,
  title,
  description,
  action,
  compact = false,
}: PortalEmptyStateProps) {
  return (
    <div className={`portal-empty${compact ? " portal-empty-compact" : ""}`}>
      <span className="portal-empty-icon" aria-hidden="true">
        <Icon size={compact ? 18 : 20} />
      </span>
      <p className="portal-empty-title">{title}</p>
      {description ? <p>{description}</p> : null}
      {action ? <div className="portal-empty-action">{action}</div> : null}
    </div>
  );
}
