import type * as PageTree from "fumadocs-core/page-tree";
import { Banner } from "fumadocs-ui/components/banner";
import type { LayoutTab } from "fumadocs-ui/layouts/shared";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import type { ReactNode } from "react";
import { RepoInfo } from "@/components/repo-info";
import { baseOptions } from "@/lib/layout.shared";
import {
  betaRoute,
  docsRoute,
  gitConfig,
  localized,
  type Version,
} from "@/lib/shared";
import { versionTree } from "@/lib/source";

const announcement = {
  en: { text: "Arrumo is now open source.", link: "Follow the roadmap" },
  es: {
    text: "Arrumo ya es de código abierto.",
    link: "Sigue la hoja de ruta",
  },
  pt: { text: "O Arrumo já é de código aberto.", link: "Acompanha o roteiro" },
};

/** The sidebar's selectors: one option per version and per section. The layout would make them
 * itself, but it leaves out the version kept aside in the tree, and both are offered here. */
function selectorTabs(tree: PageTree.Root): LayoutTab[] {
  const tabs: LayoutTab[] = [];
  const scan = (nodes: PageTree.Node[]) => {
    for (const node of nodes) {
      if (node.type !== "folder") continue;
      const first =
        node.index ?? node.children.find((child) => child.type === "page");
      if (node.root && first?.type === "page") {
        tabs.push({
          url: first.url,
          title: node.name,
          description: node.description,
          icon: node.icon,
          // The layout matches an option to its folder by id; the folder's pages stay in the tree.
          $folder: { type: "folder", $id: node.$id, name: "", children: [] },
        });
      }
      scan(node.children);
    }
  };
  scan(tree.children);
  scan(tree.fallback?.children ?? []);
  return tabs;
}

/** The docs of one version. The sidebar offers both versions and the sections of this one. */
export function VersionLayout({
  lang,
  version,
  children,
}: {
  lang: string;
  version: Version;
  children: ReactNode;
}) {
  const base = baseOptions(lang);
  const news =
    announcement[lang as keyof typeof announcement] ?? announcement.en;
  const tree = versionTree(lang, version);
  return (
    <>
      <Banner id="arrumo-open-source">
        {news.text}{" "}
        <a
          href="https://github.com/orgs/aidevs-pt/projects/1"
          className="ms-1 underline underline-offset-4"
        >
          {news.link}
        </a>
      </Banner>
      <DocsLayout
        tree={tree}
        tabs={selectorTabs(tree)}
        {...base}
        nav={{
          ...base.nav,
          url: localized(lang, version === "beta" ? betaRoute : docsRoute),
        }}
        links={[
          ...(base.links ?? []),
          {
            type: "custom",
            on: "menu",
            children: (
              <RepoInfo owner={gitConfig.user} repo="arrumo-video-editor" />
            ),
          },
        ]}
        sidebar={{ defaultOpenLevel: 1 }}
      >
        {children}
      </DocsLayout>
    </>
  );
}
