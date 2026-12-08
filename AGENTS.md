# Arrumo Docs

This site is built with [Fumadocs](https://fumadocs.dev) on Next.js as a static export. Fumadocs' APIs may differ from your training data; check https://fumadocs.dev/llms.txt before changing the framework code.

- Write every page in English, Spanish and Portuguese under `content/docs/<lang>/`, and run `pnpm check:locales`.
- `content/docs/` is published as the beta docs (`…/docs/beta/…`). `content/docs-stable/` is the stable docs at the usual addresses: a copy made by `pnpm docs:promote` when a stable version of Arrumo is released. Change it only for a fix that applies to the current stable version, with the same change in `content/docs/`. Media is shared, so don't rename or delete a file the stable docs use.
- Code that reads the content takes a version: `versionSource(version)` and `linkedPage(…, version)` in `lib/source.ts`. The sitemap, `llms.txt` and `llms-full.txt` list stable pages only.
- Link pages with relative file paths (`../brand.mdx`) so the reader stays in their language. Card `href`s follow the same rule.
- Pages are MDX with the components registered in `components/mdx.tsx`, so `{` and `<` in prose must be escaped or avoided. Keep settings, limits and commands readable in the Markdown that agents get.
- Name the app's real controls in each language, as the editor's `locales/*.json` spells them.
- Keep the site static: no proxy, rewrites or server routes. aidevs.pt serves it, so the export mirrors its paths: pages under `app/[lang]/tools/arrumo/docs` (aidevs.pt drops the `en` prefix) and everything else under `/tools/arrumo/static`. Use `staticRoute` and `localized()` from `lib/shared.ts` for URLs; never root-absolute paths of your own.
- Store screenshots and other media under `public/tools/arrumo/static/media/` through Git LFS.
- Keep the consent banner on the aidevs.pt contract in `lib/consent.ts`.
- Verify with `pnpm lint`, `pnpm types:check` and `pnpm build`. Page Markdown addresses (`<page>.md`) come from the `vercel.json` rewrites on Vercel and from `scripts/markdown-pages.mjs` elsewhere; keep both in step. The other `vercel.json` rewrites only let a Vercel preview, which serves the export at its root, answer the paths aidevs.pt maps: `/`, the English pages without `/en` and `/tools/arrumo/static/_next`. None of them exist in the export, so they never shadow a file.
