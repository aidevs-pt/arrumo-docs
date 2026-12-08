// Makes the docs as they stand the stable docs: `content/docs-stable` becomes a copy of
// `content/docs`. Run it when a stable version of Arrumo is released, and send the result as one
// pull request. Between releases `content/docs` describes the beta.
//
// Media is shared by both versions, so a file the stable docs use must stay until the next
// promotion. Afterwards this lists the media that neither version nor the site's code names;
// `--prune` deletes them. Other sites link some of these files (aidevs.pt, the repositories'
// READMEs), so read the list before pruning.
import { cpSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const beta = "content/docs";
const stable = "content/docs-stable";
const media = "public/tools/arrumo/static/media";
const mediaUrl = "/tools/arrumo/static/media/";

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

rmSync(stable, { recursive: true, force: true });
cpSync(beta, stable, { recursive: true });
console.log(`${stable} now matches ${beta} (${files(stable).length} files).`);

const text = ["content", "app", "components", "lib", "README.md"]
  .flatMap((path) => (statSync(path).isDirectory() ? files(path) : [path]))
  .map((path) => readFileSync(path, "utf8"))
  .join("\n");
const unused = files(media).filter(
  (path) => !text.includes(mediaUrl + path.slice(media.length + 1)),
);
if (unused.length === 0) {
  console.log("Every media file is used.");
} else if (process.argv.includes("--prune")) {
  for (const path of unused) rmSync(path);
  console.log(`Deleted ${unused.length} unused media files.`);
} else {
  console.log(
    `${unused.length} media files are named by neither version (delete them with --prune):\n${unused.map((path) => `  ${path}`).join("\n")}`,
  );
}
