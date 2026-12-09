import type { ReactNode } from "react";

type PortalCardProps = {
  children: ReactNode;
  quiet?: boolean;
  className?: string;
};

export function PortalCard({
  children,
  quiet = false,
  className,
}: PortalCardProps) {
  return (
    <div
      className={`portal-card${quiet ? " portal-card-quiet" : ""}${
        className ? ` ${className}` : ""
      }`}
    >
      {children}
    </div>
  );
}

type PortalSectionProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  /** Marca a seção para o tour da página (`data-tour`). */
  tourId?: string;
};

export function PortalSection({
  title,
  description,
  action,
  children,
  tourId,
}: PortalSectionProps) {
  return (
    <section className="portal-section" data-tour={tourId}>
      <div className="portal-section-head">
        <div>
          <h2 className="portal-section-title">{title}</h2>
          {description ? (
            <p className="portal-section-desc">{description}</p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}
