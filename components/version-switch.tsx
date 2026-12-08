"use client";
import Link from "fumadocs-core/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import type { Version } from "@/lib/shared";

/** Switches between the stable and beta docs, staying on the same page when the other version
 * has it and going to that version's home when it doesn't. */
export function VersionSwitch({
  version,
  homes,
  others,
  text,
}: {
  version: Version;
  /** Each version's docs home in the reader's language. */
  homes: Record<Version, string>;
  /** The pages the other version has in this language. */
  others: string[];
  text: { label: string; stable: string; beta: string };
}) {
  // A preview deployment serves English under `/en` too; aidevs.pt never does.
  const path = usePathname()
    .replace(/^\/en(?=\/)/, "")
    .replace(/\/$/, "");
  const other: Version = version === "stable" ? "beta" : "stable";
  const within = path.startsWith(homes[version])
    ? path.slice(homes[version].length)
    : "";
  // The stable home is the start of every beta address, so the rest is cut from the beta's.
  const same = `${homes[other]}${within}`;
  const target = { [version]: path, [other]: same } as Record<Version, string>;
  if (!others.includes(same)) target[other] = homes[other];

  return (
    <nav
      aria-label={text.label}
      className="mb-2 grid grid-cols-2 gap-1 rounded-lg border bg-fd-muted p-1 text-sm"
    >
      {(["stable", "beta"] as const).map((item) => (
        <Link
          key={item}
          href={target[item]}
          aria-current={item === version ? "true" : undefined}
          className={cn(
            "rounded-md px-2 py-1 text-center font-medium transition-colors",
            item === version
              ? "bg-fd-background text-fd-foreground shadow-sm"
              : "text-fd-muted-foreground hover:text-fd-foreground",
          )}
        >
          {text[item]}
        </Link>
      ))}
    </nav>
  );
}
