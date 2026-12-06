/** Contexto de UI/actions do editor de conteúdo do site. */
export type ContentPortal = "admin" | "app" | "onboarding";

export function isAppLikePortal(portal: ContentPortal): boolean {
  return portal === "app" || portal === "onboarding";
}

export function siteEditorBase(portal: ContentPortal, siteId: string): string {
  if (portal === "admin") return `/admin/sites/${siteId}`;
  if (portal === "onboarding") return "/app/onboarding";
  return `/app/sites/${siteId}`;
}

export function aiReviewHref(
  portal: ContentPortal,
  siteId: string,
  runId: string,
): string {
  if (portal === "onboarding") {
    return `/app/onboarding/revisar/${runId}`;
  }
  return `${siteEditorBase(portal, siteId)}/ai/${runId}`;
}
