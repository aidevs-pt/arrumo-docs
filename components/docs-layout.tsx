import { Banner } from "fumadocs-ui/components/banner";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import type { ReactNode } from "react";
import { RepoInfo } from "@/components/repo-info";
import { VersionSwitch } from "@/components/version-switch";
import { baseOptions } from "@/lib/layout.shared";
import {
  betaRoute,
  docsRoute,
  gitConfig,
  localized,
  type Version,
} from "@/lib/shared";
import { versionSource } from "@/lib/source";

const announcement = {
  en: { text: "Arrumo is now open source.", link: "Follow the roadmap" },
  es: {
    text: "Arrumo ya es de código abierto.",
    link: "Sigue la hoja de ruta",
  },
  pt: { text: "O Arrumo já é de código aberto.", link: "Acompanha o roteiro" },
};

const versionText = {
  en: { label: "Version", stable: "Stable", beta: "Beta" },
  es: { label: "Versión", stable: "Estable", beta: "Beta" },
  pt: { label: "Versão", stable: "Estável", beta: "Beta" },
};

/** The docs of one version: its own sidebar, with the switch to the other version. */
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
  const other = versionSource(version === "stable" ? "beta" : "stable");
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
        tree={versionSource(version).getPageTree(lang)}
        {...base}
        nav={{
          ...base.nav,
          url: localized(lang, version === "beta" ? betaRoute : docsRoute),
        }}
        links={[
          {
            type: "custom",
            on: "all",
            children: (
              <VersionSwitch
                version={version}
                homes={{
                  stable: localized(lang, docsRoute),
                  beta: localized(lang, betaRoute),
                }}
                others={other.getPages(lang).map((page) => page.url)}
                text={
                  versionText[lang as keyof typeof versionText] ??
                  versionText.en
                }
              />
            ),
          },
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
