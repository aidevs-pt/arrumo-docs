import Link from "fumadocs-core/link";
import { Callout } from "fumadocs-ui/components/callout";
import { Card } from "fumadocs-ui/components/card";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/spacious/page";
import defaultMdxComponents from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  Children,
  type ComponentProps,
  isValidElement,
  type ReactNode,
} from "react";
import { CookieSettingsButton } from "@/components/consent";
import { getMDXComponents } from "@/components/mdx";
import { i18n } from "@/lib/i18n";
import {
  contentFolder,
  gitConfig,
  markdownPath,
  siteUrl,
  type Version,
} from "@/lib/shared";
import { linkedPage, source, versionSource } from "@/lib/source";

const betaNotice = {
  en: {
    text: "This page describes the beta of Arrumo, which gets changes before the stable version does.",
    stable: "Read it for the stable version",
    added: "It is new in the beta.",
  },
  es: {
    text: "Esta página describe la beta de Arrumo, que recibe los cambios antes que la versión estable.",
    stable: "Léela para la versión estable",
    added: "Es nueva en la beta.",
  },
  pt: {
    text: "Esta página descreve a beta do Arrumo, que recebe as alterações antes da versão estável.",
    stable: "Lê-a para a versão estável",
    added: "É nova na beta.",
  },
};

/** A docs page of one version. Beta pages say so and point to their stable page. */
export async function VersionPage({
  lang,
  slug,
  version,
}: {
  lang: string;
  slug?: string[];
  version: Version;
}) {
  const page = versionSource(version).getPage(slug, lang);
  if (!page) notFound();
  const notice = betaNotice[lang as keyof typeof betaNotice] ?? betaNotice.en;
  const stablePage =
    version === "beta" ? source.getPage(slug, lang) : undefined;

  const MDX = page.data.body;
  const markdownUrl = markdownPath(page.url);
  const githubUrl = `https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/${contentFolder[version]}/${encodeURI(page.path)}`;

  return (
    <DocsPage
      toc={page.data.toc}
      full={page.data.full}
      tableOfContent={{ style: "clerk" }}
      // A page starts its breadcrumb with its section. The docs home is in none, and would
      // start it with the version, which the sidebar already names.
      breadcrumb={{ includeRoot: Boolean(slug?.length) }}
    >
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">
        {page.data.description}
      </DocsDescription>
      <div className="flex flex-row flex-wrap gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
      </div>
      <DocsBody>
        {version === "beta" && (
          <Callout type="info">
            {notice.text}{" "}
            {stablePage ? (
              <Link href={stablePage.url}>{notice.stable}</Link>
            ) : (
              notice.added
            )}
          </Callout>
        )}
        <MDX
          components={getMDXComponents({
            a: ({ href, children, ...props }: ComponentProps<"a">) => (
              <defaultMdxComponents.a
                href={pageHref(href, page.path, lang, version)}
                {...props}
              >
                {plainImages(children)}
              </defaultMdxComponents.a>
            ),
            // biome-ignore lint/correctness/noComponentHookFactories: rendered once on the server; links resolve against this page
            Card: ({ href, ...props }: ComponentProps<typeof Card>) => (
              <Card
                href={pageHref(href, page.path, lang, version)}
                {...props}
              />
            ),
          })}
        />
      </DocsBody>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-4 text-sm">
        <EditOnGitHub href={githubUrl} />
        <CookieSettingsButton />
      </div>
    </DocsPage>
  );
}

/** Content links to other pages by relative file path; this gives the page's address. */
function pageHref(
  href: string | undefined,
  from: string,
  lang: string,
  version: Version,
) {
  const target = href ? linkedPage(href, from, lang, version) : undefined;
  if (!target) return href;
  return href?.includes("#")
    ? `${target.url}#${href.split("#")[1]}`
    : target.url;
}

/** An image inside a link (a video thumbnail that opens YouTube) stays a plain image, so a click
 * follows the link instead of zooming. */
function plainImages(children: ReactNode) {
  return Children.map(children, (child) => {
    if (!isValidElement<ImageProps>(child) || !child.props.src) return child;
    const { src, alt, width, height } = child.props;
    // Fumadocs MDX imports local images, so `src` can be the import rather than a path.
    const url = typeof src === "string" ? src : src.src;
    return (
      // biome-ignore lint/performance/noImgElement: static export has no image optimizer
      <img
        src={url}
        alt={alt ?? ""}
        width={width ?? (typeof src === "string" ? undefined : src.width)}
        height={height ?? (typeof src === "string" ? undefined : src.height)}
      />
    );
  });
}

type ImageProps = Omit<ComponentProps<"img">, "src"> & {
  src?: string | { src: string; width: number; height: number };
};

/** Stable pages name their translations. Beta pages stay out of search engines and name their
 * stable page as the one to index. */
export function versionMetadata(
  lang: string,
  slug: string[] | undefined,
  version: Version,
): Metadata {
  const page = versionSource(version).getPage(slug, lang);
  if (!page) notFound();
  const shared = {
    title: `${page.data.title} | Arrumo AI Video Editor`,
    description: page.data.description,
  };
  const markdown = { "text/markdown": `${siteUrl}${markdownPath(page.url)}` };
  if (version === "beta") {
    const stablePage = source.getPage(slug, lang);
    return {
      ...shared,
      robots: { index: false, follow: true },
      alternates: {
        canonical: stablePage ? `${siteUrl}${stablePage.url}` : undefined,
        types: markdown,
      },
    };
  }
  return {
    ...shared,
    alternates: {
      canonical: `${siteUrl}${page.url}`,
      languages: Object.fromEntries([
        ...i18n.languages.flatMap((other) => {
          const translated = source.getPage(slug, other);
          return translated ? [[other, `${siteUrl}${translated.url}/`]] : [];
        }),
        [
          "x-default",
          `${siteUrl}${source.getPage(slug, "en")?.url ?? page.url}`,
        ],
      ]),
      types: markdown,
    },
  };
}
