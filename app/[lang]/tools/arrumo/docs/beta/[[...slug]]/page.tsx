import type { Metadata } from "next";
import { VersionPage, versionMetadata } from "@/components/docs-page";
import { betaSource } from "@/lib/source";

export default async function Page(
  props: PageProps<"/[lang]/tools/arrumo/docs/beta/[[...slug]]">,
) {
  const { slug, lang } = await props.params;
  return <VersionPage lang={lang} slug={slug} version="beta" />;
}

export async function generateStaticParams() {
  return betaSource.generateParams();
}

export async function generateMetadata(
  props: PageProps<"/[lang]/tools/arrumo/docs/beta/[[...slug]]">,
): Promise<Metadata> {
  const { slug, lang } = await props.params;
  return versionMetadata(lang, slug, "beta");
}
