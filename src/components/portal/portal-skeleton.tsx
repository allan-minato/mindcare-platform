import { PortalPage } from "@/components/portal/portal-page";

type PortalPageSkeletonProps = {
  variant?: "list" | "workspace";
  wide?: boolean;
};

export function PortalPageSkeleton({
  variant = "list",
  wide = false,
}: PortalPageSkeletonProps) {
  return (
    <PortalPage wide={wide}>
      <div
        className="portal-skeleton-page"
        role="status"
        aria-live="polite"
        aria-busy="true"
        aria-label="Carregando página"
      >
        <div className="portal-skeleton-header">
          <div className="portal-skeleton-copy">
            <span className="portal-skeleton-bar portal-skeleton-kicker" />
            <span className="portal-skeleton-bar portal-skeleton-title" />
            <span className="portal-skeleton-bar portal-skeleton-lead" />
          </div>
          <span className="portal-skeleton-bar portal-skeleton-action" />
        </div>

        {variant === "workspace" ? (
          <div className="portal-skeleton-stack">
            <div className="portal-card portal-skeleton-card">
              <span className="portal-skeleton-bar portal-skeleton-heading" />
              <span className="portal-skeleton-bar portal-skeleton-line" />
              <span className="portal-skeleton-bar portal-skeleton-line portal-skeleton-line-short" />
            </div>
            <div className="portal-card portal-skeleton-card">
              <span className="portal-skeleton-bar portal-skeleton-heading" />
              <div className="portal-skeleton-fields">
                <span className="portal-skeleton-bar portal-skeleton-input" />
                <span className="portal-skeleton-bar portal-skeleton-input" />
                <span className="portal-skeleton-bar portal-skeleton-textarea" />
              </div>
            </div>
          </div>
        ) : (
          <div className="portal-skeleton-stack">
            <div className="portal-card portal-skeleton-row">
              <div className="portal-skeleton-row-copy">
                <span className="portal-skeleton-bar portal-skeleton-heading" />
                <span className="portal-skeleton-bar portal-skeleton-line portal-skeleton-line-short" />
              </div>
              <span className="portal-skeleton-bar portal-skeleton-chip" />
            </div>
            <div className="portal-card portal-skeleton-row">
              <div className="portal-skeleton-row-copy">
                <span className="portal-skeleton-bar portal-skeleton-heading" />
                <span className="portal-skeleton-bar portal-skeleton-line" />
              </div>
              <span className="portal-skeleton-bar portal-skeleton-chip" />
            </div>
            <div className="portal-card portal-skeleton-row">
              <div className="portal-skeleton-row-copy">
                <span className="portal-skeleton-bar portal-skeleton-heading" />
                <span className="portal-skeleton-bar portal-skeleton-line portal-skeleton-line-short" />
              </div>
              <span className="portal-skeleton-bar portal-skeleton-chip" />
            </div>
          </div>
        )}
      </div>
    </PortalPage>
  );
}
