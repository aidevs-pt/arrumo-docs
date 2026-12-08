import { betaLlms, docsLlms } from "@/lib/source";

export const revalidate = false;
// other paths are 404s, never cached responses
export const dynamicParams = false;

// The beta only serves its pages' Markdown: `llms.txt` and `llms-full.txt` list stable pages.
const isIndex = (file: string) => /(^|\/)llms(-full)?\.txt$/.test(file);

export async function GET(
  _req: Request,
  { params }: RouteContext<"/tools/arrumo/static/md/[...path]">,
) {
  const { path } = await params;
  const file = `/${path.join("/")}`;
  return (
    (await docsLlms.serve(file)) ??
    (isIndex(file) ? undefined : await betaLlms.serve(file)) ??
    new Response(null, { status: 404 })
  );
}

export async function generateStaticParams() {
  const params: { path: string[] }[] = [];
  const add = (file: string) =>
    params.push({ path: decodeURI(file).slice(1).split("/") });
  for (const file of await docsLlms.files()) {
    // `/llms.txt` and `/llms-full.txt` have their own routes
    if (!/^\/llms(-full)?\.txt$/.test(file)) add(file);
  }
  for (const file of await betaLlms.files()) {
    if (!isIndex(file)) add(file);
  }
  return params;
}
