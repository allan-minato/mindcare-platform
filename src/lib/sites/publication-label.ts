/** Rótulo curto do estado de publicação, usado no cabeçalho das telas do site. */
export function sitePublicationChipLabel(input: {
  isLive: boolean;
  hasPendingChanges: boolean;
  publishedVersion: number | null;
}): string {
  if (!input.isLive) {
    return "Rascunho";
  }

  const version = `v${input.publishedVersion ?? "—"}`;
  return input.hasPendingChanges
    ? `No ar · ${version} · republicar`
    : `No ar · ${version} · atualizado`;
}
