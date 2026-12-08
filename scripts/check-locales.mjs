// Every page and folder must exist in English, Spanish and Portuguese.
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

// Both versions: the stable snapshot and the beta that pages are written in.
const roots = ["content/docs", "content/docs-stable"];
const languages = ["en", "es", "pt"];

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

const missing = [];
for (const root of roots) {
  const sets = languages.map(
    (lang) =>
      new Set(
        files(join(root, lang)).map((path) => relative(join(root, lang), path)),
      ),
  );
  const all = new Set(sets.flatMap((set) => [...set]));
  for (const path of all) {
    languages.forEach((lang, index) => {
      if (!sets[index].has(path)) missing.push(`${root}/${lang}/${path}`);
    });
  }
  console.log(`${root}: ${all.size} files in each of ${languages.join(", ")}.`);
}
if (missing.length) {
  console.error(
    `Missing translations:\n${missing.map((path) => `  ${path}`).join("\n")}`,
  );
  process.exit(1);
}
