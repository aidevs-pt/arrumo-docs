import { posix } from "node:path";
import type * as PageTree from "fumadocs-core/page-tree";
import { llms, loader } from "fumadocs-core/source";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { icons } from "lucide-react";
import { createElement } from "react";
import { i18n } from "./i18n";
import {
  betaRoute,
  docsRoute,
  markdownPath,
  siteUrl,
  type Version,
} from "./shared";

// The macro reads its options where it is called, so each collection spells them out.
const stable = defineDocs({
  dir: "content/docs-stable",
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

const beta = defineDocs({
  dir: "content/docs",
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

// Pages and folders name a Lucide icon (`icon: Clapperboard`) for the sidebar and cards.
function icon(name: string | undefined) {
  if (name && name in icons) {
    return createElement(icons[name as keyof typeof icons]);
  }
}

/** The docs of the current stable version, at the addresses the docs have always had. */
export const source = loader({
  baseUrl: docsRoute,
  i18n,
  source: stable.toFumadocsSource(),
  icon,
});

/** The docs of the beta. Search engines, the sitemap and `llms.txt` leave them out. */
export const betaSource = loader({
  baseUrl: betaRoute,
  i18n,
  source: beta.toFumadocsSource(),
  icon,
});

export const versionSource = (version: Version) =>
  version === "beta" ? betaSource : source;

const versionFolder = {
  stable: {
    icon: "BadgeCheck",
    en: ["Stable", "The released version"],
    es: ["Estable", "La versión publicada"],
    pt: ["Estável", "A versão publicada"],
  },
  beta: {
    icon: "FlaskConical",
    en: ["Beta", "Changes before they are released"],
    es: ["Beta", "Cambios antes de publicarse"],
    pt: ["Beta", "Alterações antes de serem publicadas"],
  },
};

/** A copy of a version's node for the tree of both versions. File paths and ids get the
 * version in front, so the same page is told apart and found again in the other version. A
 * section becomes a root of its own type, listed under the version it belongs to. */
function inVersion<Node extends PageTree.Node>(
  node: Node,
  version: Version,
): Node {
  const id = node.$id && `${version}:${node.$id}`;
  if (node.type === "page") {
    return { ...node, $id: id, $ref: node.$ref && `${version}/${node.$ref}` };
  }
  if (node.type !== "folder") return { ...node, $id: id };
  return {
    ...node,
    $id: id,
    $ref: node.$ref && {
      folder: `${version}/${node.$ref.folder}`,
      meta: node.$ref.meta && `${version}/${node.$ref.meta}`,
    },
    root: node.root === true ? "section" : node.root,
    index: node.index && inVersion(node.index, version),
    children: node.children.map((child) => inVersion(child, version)),
  };
}

/** Both versions as one page tree, each a root folder holding its sections. The sidebar then
 * offers the version first and the section under it, and changing version stays on the same
 * page when the other version has it, or goes to that version's home. The version being read
 * is the tree; the other one is kept aside, so an address the tree doesn't know still shows
 * one version's pages. */
export function versionTree(lang: string, reading: Version): PageTree.Root {
  const text = (version: Version) =>
    versionFolder[version][lang as "en" | "es" | "pt"] ??
    versionFolder[version].en;
  const folder = (version: Version): PageTree.Folder => {
    const tree = versionSource(version).getPageTree(lang);
    const [name, description] = text(version);
    return {
      type: "folder",
      $id: `version:${version}:${lang}`,
      // A page's path starts at its language's folder (`user/brand.mdx`).
      $ref: { folder: version },
      root: true,
      name,
      description,
      icon: icon(versionFolder[version].icon),
      children: tree.children.map((node) => inVersion(node, version)),
    };
  };
  const other: Version = reading === "stable" ? "beta" : "stable";
  return {
    name: "Arrumo",
    $id: `versions:${reading}:${lang}`,
    children: [folder(reading)],
    fallback: {
      name: "Arrumo",
      $id: `versions:${other}:${lang}:aside`,
      children: [folder(other)],
    },
  };
}

/** Content links to other pages by relative file path (`../plugins/index.mdx`). This finds the
 * page in the same language, so the site and the Markdown can link to its address instead. */
export function linkedPage(
  href: string,
  from: string,
  lang: string,
  version: Version = "stable",
) {
  const file = href.split("#", 1)[0];
  if (!/\.mdx?$/.test(file)) return undefined;
  // Page paths include the language folder (`pt/user/brand.mdx`).
  const within = from.startsWith(`${lang}/`)
    ? from.slice(lang.length + 1)
    : from;
  const path = posix.normalize(posix.join(posix.dirname(within), file));
  const slugs = path
    .replace(/\.mdx?$/, "")
    .split("/")
    .filter((part) => part && part !== "index");
  return versionSource(version).getPage(slugs, lang);
}

/** Markdown for agents: relative page links become the linked page's Markdown address, and
 * site paths (images, videos) become full addresses. */
function absoluteLinks(
  markdown: string,
  from: string,
  lang: string,
  version: Version,
) {
  const address = (href: string) => {
    if (href.startsWith("/")) return `${siteUrl}${href}`;
    if (/^([a-z]+:|#)/i.test(href)) return href;
    const target = linkedPage(href, from, lang, version);
    if (!target) return href;
    const hash = href.includes("#") ? `#${href.split("#")[1]}` : "";
    return `${siteUrl}${markdownPath(target.url)}${hash}`;
  };
  return markdown
    .replace(/ \[#[^\]\s]+\]$/gm, "")
    .replace(/\]\(([^)\s]+)\)/g, (_, href: string) => `](${address(href)})`)
    .replace(
      /\bhref="([^"]+)"/g,
      (_, href: string) => `href="${address(href)}"`,
    );
}

const betaNote = {
  en: "This page describes the beta of Arrumo, which gets changes before the stable version does.",
  es: "Esta página describe la beta de Arrumo, que recibe los cambios antes que la versión estable.",
  pt: "Esta página descreve a beta do Arrumo, que recebe as alterações antes da versão estável.",
};

function versionLlms(version: Version) {
  return llms(versionSource(version), {
    renderPage: async (page) => {
      const lang = page.locale ?? i18n.defaultLanguage;
      const note =
        version === "beta"
          ? `\n\n${betaNote[lang as keyof typeof betaNote] ?? betaNote.en}`
          : "";
      return `# ${page.data.title}

> ${page.data.description ?? ""}

Source: ${siteUrl}${page.url}${note}

${absoluteLinks(await page.data.getText("processed"), page.path, lang, version)}`;
    },
    renderUrl: (item) => {
      const markdown = /^(\/.*)\.md$/.exec(item.url);
      return markdown
        ? `${siteUrl}${markdownPath(markdown[1])}`
        : `${siteUrl}${item.url}`;
    },
  });
}

/** `llms.txt`, `llms-full.txt` and each stable page's Markdown. */
export const docsLlms = versionLlms("stable");
/** Only the Markdown of the beta's pages is served; it has no `llms.txt`. */
export const betaLlms = versionLlms("beta");
