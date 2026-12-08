"use client";
import { useStaticSearch } from "fumadocs-core/search/client";
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from "fumadocs-ui/components/dialog/search";
import { useI18n } from "fumadocs-ui/contexts/i18n";
import { usePathname } from "next/navigation";
import { betaRoute, staticRoute } from "@/lib/shared";

/** Searches the version being read: each has its own index. */
export default function DefaultSearchDialog(props: SharedProps) {
  const beta = new RegExp(`${betaRoute}(/|$)`).test(usePathname());
  const index = `${staticRoute}/${beta ? "search-beta" : "search"}`;
  // A new dialog per index, so changing version never searches the index loaded before.
  return <VersionSearchDialog key={index} from={index} {...props} />;
}

function VersionSearchDialog({
  from,
  ...props
}: SharedProps & { from: string }) {
  const { locale } = useI18n();
  const search = useStaticSearch({ locale, from });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
