import { createFromSource } from "fumadocs-core/search/server";
import { betaSource } from "@/lib/source";

export const revalidate = false;

/** The beta's own index, so a search in one version never lists the other's pages. */
export const { staticGET: GET } = createFromSource(betaSource, {
  localeMap: {
    en: "english",
    es: "spanish",
    pt: "portuguese",
  },
});
