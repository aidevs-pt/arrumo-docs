import type { Metadata } from "next";
import { VersionPage, versionMetadata } from "@/components/docs-page";
import { source } from "@/lib/source";

export default async function Page(
  props: PageProps<"/[lang]/tools/arrumo/docs/[[...slug]]">,
) {
  const { slug, lang } = await props.params;
  return <VersionPage lang={lang} slug={slug} version="stable" />;
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/arrumo/docs/[[...slug]]">,
): Promise<Metadata> {
  const { slug, lang } = await props.params;
  return versionMetadata(lang, slug, "stable");
}
