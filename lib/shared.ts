export const appName = "Arrumo AI Video Editor";

/** The docs are served by aidevs.pt under these paths, which this static export mirrors. */
export const siteUrl = "https://www.aidevs.pt";
export const landingRoute = "/tools/arrumo";
export const docsRoute = "/tools/arrumo/docs";
/** The docs of the beta live under the stable docs, so aidevs.pt serves both with one rule. */
export const betaRoute = `${docsRoute}/beta`;
/** Scripts, styles, search, page Markdown and images, outside the language paths. */
export const staticRoute = "/tools/arrumo/static";

/** A path in the reader's language, the way aidevs.pt spells it: English has no prefix. */
export function localized(lang: string, path: string) {
  return lang === "en" ? path : `/${lang}${path}`;
}

export const gitConfig = {
  user: "aidevs-pt",
  repo: "arrumo-docs",
  branch: "main",
};

/** Where a page's Markdown is served: beside the page (`…/docs/user/brand.md`), and as
 * `…/docs/index.md` for a language's docs home, which has no parent folder of its own. */
export function markdownPath(pageUrl: string) {
  return /\/docs$/.test(pageUrl) ? `${pageUrl}/index.md` : `${pageUrl}.md`;
}

/** The stable docs are a snapshot in `content/docs-stable`, made when a stable version is
 * released (`pnpm docs:promote`). `content/docs`, where pages are written, describes the beta. */
export type Version = "stable" | "beta";
export const contentFolder = {
  stable: "content/docs-stable",
  beta: "content/docs",
};
