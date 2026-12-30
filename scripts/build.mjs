import { build } from "vite";
import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const routes = JSON.parse(await readFile("src/routes.json", "utf8"));
await build();
await build({
  build: {
    ssr: "src/render.jsx",
    outDir: ".prerender",
    emptyOutDir: true,
    rollupOptions: { output: { entryFileNames: "render.mjs" } },
  },
});
const { render } = await import("../.prerender/render.mjs");
const manifest = JSON.parse(await readFile("dist/.vite/manifest.json", "utf8"));
const entry = manifest["index.html"];
if (entry.imports?.length || entry.dynamicImports?.length) {
  throw new Error("The public script policy requires a single self-contained entry point.");
}

async function integrity(path) {
  const bytes = await readFile(`dist/${path}`);
  return `sha384-${createHash("sha384").update(bytes).digest("base64")}`;
}

const scriptIntegrity = await integrity(entry.file);
const css = (await Promise.all((entry.css || []).map(async (path) =>
  `<link rel="stylesheet" href="/${path}" integrity="${await integrity(path)}">`
))).join("");
for (const route of routes) {
  const pathname = route.path;
  const filename =
    "dist" + (pathname.endsWith("/") ? pathname + "index.html" : pathname);
  await mkdir(filename.slice(0, filename.lastIndexOf("/")), {
    recursive: true,
  });
  const head = route.head.replace(
    /<meta http-equiv="Content-Security-Policy"[^>]*>/,
    "",
  );
  const html =
    '<!doctype html><html lang="en-GB"><head>' +
    head +
    '<meta name="karstation-country" content="">' +
    '<meta name="karstation-subscription-status" content="unchecked">' +
    '<link rel="preload" href="/assets/noto-sans-sinhala.woff2" as="font" type="font/woff2" crossorigin>' +
    css +
    '</head><body><div id="root">' +
    render(pathname) +
    `</div><script type="module" src="/${entry.file}" integrity="${scriptIntegrity}"></script></body></html>`;
  await writeFile(filename, html);
}
execFileSync("python", ["-m", "scripts.package_worker"], { stdio: "inherit" });
await rm(".prerender", { recursive: true, force: true });
