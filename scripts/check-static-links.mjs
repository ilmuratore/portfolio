import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";

function* htmlFiles(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const file = join(directory, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(file);
    else if (entry.isFile() && entry.name.endsWith(".html")) yield file;
  }
}

export function validateStaticLinks(out = "out", siteUrl = "https://ilmuratore.github.io/portfolio") {
  const root = resolve(out);
  const base = new URL(siteUrl.replace(/\/+$/, "") + "/");
  const pages = [...htmlFiles(root)];
  const contents = new Map(pages.map((file) => [file, readFileSync(file, "utf8")]));
  let references = 0;
  let anchors = 0;

  for (const [file, html] of contents) {
    const page = relative(root, file).split(sep).join("/");
    for (const tag of html.matchAll(/<(?:a|link|script|img|source)\b[^>]*>/gi)) {
      for (const attribute of tag[0].matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) {
        const raw = attribute[1].replaceAll("&amp;", "&");
        assert.ok(!/^\s*javascript:/i.test(raw), "Link JavaScript vietato: " + page);
        const url = new URL(raw, base.href + page);
        if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) continue;

        const destination = decodeURIComponent(url.pathname.slice(base.pathname.length));
        const path = !destination || destination.endsWith("/")
          ? destination + "index.html"
          : destination;
        const target = resolve(root, path);
        assert.ok(target.startsWith(root + sep), "Percorso fuori dalla cartella export: " + raw);
        assert.ok(existsSync(target), "Link o asset mancante in " + page + ": " + raw);
        references++;

        if (url.hash && contents.has(target)) {
          const id = decodeURIComponent(url.hash.slice(1));
          const escaped = id.replace(/[.*+?^$()|[\]{}]/g, "\\$&");
          assert.match(contents.get(target), new RegExp("\\bid=[\"']" + escaped + "[\"']"),
            "Ancora mancante in " + page + ": " + raw);
          anchors++;
        }
      }
    }
  }

  return { pages: pages.length, references, anchors };
}
