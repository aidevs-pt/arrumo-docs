<p align="center">
  <img src="public/docs/static/icon.svg" width="88" height="88" alt="">
</p>

<h1 align="center">Arrumo AI Video Editor documentation</h1>

<p align="center">Guides, a tutorial and the full developer reference for <b>Arrumo AI Video Editor</b>, in English, Spanish and Portuguese.</p>

<p align="center">
  <a href="LICENSE"><img alt="License: AGPL-3.0" src="https://img.shields.io/badge/license-AGPL--3.0-2337B4"></a>
  <img alt="English, Spanish and Portuguese" src="https://img.shields.io/badge/languages-EN%20%C2%B7%20ES%20%C2%B7%20PT-111">
  <img alt="Built with Fumadocs" src="https://img.shields.io/badge/built%20with-Fumadocs-111">
</p>

<p align="center">
  <a href="https://www.arrumo.app/docs"><b>Read the docs</b></a> · <a href="https://www.arrumo.app/docs/user/tutorials/website-to-video">Tutorial</a> · <a href="https://www.arrumo.app/docs/developer">Developers</a> · <a href="https://github.com/aidevs-pt/arrumo-video-editor">The editor</a>
</p>

[![From brief to finished video, made entirely in Arrumo](.github/media/from-brief-to-finished-video.gif)](https://youtu.be/l4gjf3jTlhU)

The documentation covers [Arrumo AI Video Editor](https://github.com/aidevs-pt/arrumo-video-editor), the free, open-source desktop app where an AI agent writes, designs, voices and cuts videos and you review each step. It is published at [arrumo.app/docs](https://www.arrumo.app/docs), with every page in English, Spanish and Portuguese, real app screenshots, and the showcase videos made with Arrumo.

## Content

Pages live in `content/docs/<language>/`, one folder per language with the same files in each:

- `user/`: guides for creators, with step-by-step walkthroughs in `user/tutorials/`.
- `developer/`: connecting through the CLI, MCP and A2A, the agent skill and the Plugin SDK.
- `plugins/<plugin-id>/`: one folder per official plugin.

`meta.json` files order the sidebar; the section folders are sidebar roots. Link to other pages with relative file paths (`../plugins/index.mdx`) so links stay in the reader's language. Spanish says "complementos" for plugins; Portuguese says "plugins".

`pnpm check:locales` fails when a page or folder is missing from a language.

### Stable and beta

The site has two versions of the docs, and readers switch between them at the top of the sidebar.

| Folder                 | Version                                                         | Address        |
| ---------------------- | --------------------------------------------------------------- | -------------- |
| `content/docs/`        | Beta: what `main` of the app does. Write pages here             | `/docs/beta/…` |
| `content/docs-stable/` | Stable: a copy made when a stable version of Arrumo is released | `/docs/…`      |

- Document a feature in `content/docs/` when it merges in the app. It reaches the stable docs with the next stable release.
- A fix that also applies to the current stable version goes in both folders in the same pull request.
- `pnpm docs:promote` replaces `content/docs-stable/` with a copy of `content/docs/`. Run it when a stable version is released and send the result as one pull request.
- Media is shared. Until the next promotion, add files and don't rename or delete one the stable docs use. `pnpm docs:promote` lists the files neither version uses, and deletes them with `--prune`.
- Beta pages say they describe the beta, ask search engines not to index them, and are left out of the sitemap, `llms.txt` and `llms-full.txt`. Every beta address, their Markdown copies included, is also served with `X-Robots-Tag: noindex` (see `vercel.json`; set the same header on another static host). Each version has its own search.

Pages are MDX. Besides Markdown, every page can use these components without importing them: `Cards`/`Card`, `Callout`, `Steps`/`Step`, `Tabs`/`Tab`, `Accordions`/`Accordion`, `TypeTable`, `Files`/`Folder`/`File` and `Icon` (a [Lucide](https://lucide.dev/icons) icon by name, such as `<Icon name="Mic" />`). Pages and folders name their sidebar icon the same way, with `icon:` in the front matter or `meta.json`. Images zoom when clicked, except video thumbnails, which open the video. Use components where they help a reader, and keep reference data that agents need, such as settings and limits, readable as text.

Screenshots and video thumbnails live in `public/docs/static/media/` and are stored with Git LFS (run `git lfs install` before cloning). Use the same file for all three languages unless the screenshot is about wording. Reference them from Markdown as `/docs/static/media/...`. Link a video by its thumbnail: `[![Title](/docs/static/media/videos/<name>.webp)](https://youtu.be/<id>)`; a play badge marks it.

## For AI agents

Each language has `llms.txt` and `llms-full.txt` (`/llms.txt`, `/pt/llms.txt`, …), each section has its own `llms-full.txt`, and every page is available as Markdown at its own address plus `.md` (`/docs/user/install.md`; the docs home is `/docs/index.md`). On Vercel, `vercel.json` rewrites those addresses to the Markdown the export renders under `/docs/static/md/`; for other static hosts, `scripts/markdown-pages.mjs` copies it beside the pages after `next build`. Each page links its Markdown version and has **Copy Markdown** and **Open** actions.

## Build and hosting

```sh
pnpm install
pnpm dev            # http://localhost:3000/en/docs
pnpm build          # static site in out/
```

The site is a static export with static search. It is served at [arrumo.app/docs](https://www.arrumo.app/docs) by the website that also serves the Arrumo landing page, under these language paths: English at `/docs/…`, Spanish at `/es/docs/…` and Portuguese at `/pt/docs/…`. The export mirrors them (English under `out/en/`), scripts, search, Markdown and images live under `/docs/static/`, and `out/sitemap.xml` lists every page with its translations. Deploy `out/` to any static host with clean URLs (see `vercel.json`) and point the website's `ARRUMO_APP_DOCS_ORIGIN` at it.

The pages ask for and honour the same cookie choice as the landing page, and load analytics only when `NEXT_PUBLIC_GTAG_ID` (a Google tag or Tag Manager container, the same one as the landing page's), `NEXT_PUBLIC_AHREFS_KEY` and `NEXT_PUBLIC_OPENAI_PIXEL_ID` are set at build time.

## Contributing

Contributions are welcome: read [CONTRIBUTING.md](CONTRIBUTING.md) and our [Code of Conduct](CODE_OF_CONDUCT.md). Report security problems privately as described in [SECURITY.md](SECURITY.md).

## License

Copyright © 2026 DEVS.AI UNIPESSOAL LDA. Licensed under the [GNU Affero General Public License v3.0](LICENSE). Plugin icons and the brands they show belong to their owners. Built by [DEVS AI](https://aidevs.pt), who make custom AI solutions for companies.
