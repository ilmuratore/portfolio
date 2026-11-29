import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { caseStudies } from "../src/content/projects.mjs";
import { siteConfig } from "../src/config/site.js";
import { validateStaticLinks } from "./check-static-links.mjs";

const base = "https://ilmuratore.github.io/portfolio";
const out = "out";
const files = [
  "index.html", "404.html", "robots.txt", "sitemap.xml", ".nojekyll",
  "opengraph-image.png", "twitter-image.png",
  "about/index.html", "contact/index.html", "projects/index.html",
  ...caseStudies.map((project) => `projects/${project.slug}/index.html`)
];
for (const file of files) {
  assert.ok(existsSync(join(out, file)), `File Pages mancante: ${file}`);
}
assert.ok(existsSync(join(out, "_next")), "Mancano gli asset Next.js.");
for (const project of caseStudies.filter((item) => item.cover)) {
  assert.ok(existsSync(join(out, project.cover.slice(1))), `Copertina mancante: ${project.cover}`);
}
assert.equal(readFileSync(join(out, ".nojekyll"), "utf8"), "");
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
for (const image of ["opengraph-image.png", "twitter-image.png"]) {
  const buffer = readFileSync(join(out, image));
  assert.ok(buffer.subarray(0, 8).equals(pngSignature), "Immagine social non PNG: " + image);
  assert.equal(buffer.readUInt32BE(16), 1200);
  assert.equal(buffer.readUInt32BE(20), 630);
}
for (const image of ["opengraph-image", "twitter-image"]) {
  assert.ok(!existsSync(join(out, image)), "Asset social senza estensione rimasto nella release: " + image);
}
for (const file of ["index.html", "index.txt"]) {
  assert.ok(existsSync(join(out, file)), "Payload Next mancante: " + file);
  const content = readFileSync(join(out, file), "utf8");
  for (const image of ["opengraph-image", "twitter-image"]) {
    assert.ok(content.includes(base + "/" + image + ".png"), "URL social PNG mancante: " + file);
    assert.ok(!content.includes(base + "/" + image + "?"), "URL social legacy nel payload Next: " + file);
  }
}


const pages = files.filter((file) => file.endsWith(".html") && file !== "404.html");
const expectedTitles = new Map([
  ["index.html", siteConfig.title],
  ["about/index.html", "Chi sono — " + siteConfig.name],
  ["contact/index.html", "Contatti — " + siteConfig.name],
  ["projects/index.html", "Progetti — " + siteConfig.name],
  ...caseStudies.map((project) => [
    `projects/${project.slug}/index.html`,
    `${project.title} — ${siteConfig.name}`
  ])
]);
const readMeta = (html, attribute, value) => {
  const tag = (html.match(/<meta\b[^>]*>/g) ?? [])
    .find((item) => item.includes(`${attribute}="${value}"`));
  return tag?.match(/\bcontent="([^"]*)"/)?.[1]?.replaceAll("&amp;", "&").replaceAll("&quot;", '"') ?? null;
};
for (const path of pages) {
  const html = readFileSync(join(out, path), "utf8");
  const robotsTag = html.match(/<meta\b[^>]*name=["']robots["'][^>]*>/i)?.[0] ?? "";
  assert.ok(!/noindex/i.test(robotsTag), "Pagina ancora noindex: " + path + " (" + robotsTag + ")");
  assert.ok(/og:image/i.test(html), "Open Graph mancante: " + path);
  assert.ok(/twitter:image/i.test(html), "Twitter image mancante: " + path);
  assert.ok(html.includes(base + "/opengraph-image.png"), "URL Open Graph non valido: " + path);
  assert.ok(html.includes(base + "/twitter-image.png"), "URL Twitter non valido: " + path);
  const route = path === "index.html" ? "/" : "/" + path.replace(/index\.html$/, "");
  assert.equal(readMeta(html, "property", "og:url"), base + route, "Open Graph URL errato: " + path);
  assert.equal(readMeta(html, "property", "og:title"), expectedTitles.get(path), "Open Graph title errato: " + path);
  assert.equal(readMeta(html, "name", "twitter:title"), expectedTitles.get(path), "Twitter title errato: " + path);
  assert.ok(html.includes("/portfolio/_next/"), `Asset con basePath errato: ${path}`);
}

const robots = readFileSync(join(out, "robots.txt"), "utf8");
assert.match(robots, /Allow:\s*\//i);
assert.doesNotMatch(robots, /Disallow:\s*\//i);
assert.ok(robots.includes(base + "/sitemap.xml"));

const sitemap = readFileSync(join(out, "sitemap.xml"), "utf8");
const routes = ["/", "/about/", "/contact/", "/projects/", ...caseStudies.map((p) => `/projects/${p.slug}/`)];
for (const route of routes) {
  assert.ok(sitemap.includes(base + route), `URL mancante nella sitemap: ${route}`);
}
const catalog = readFileSync(join(out, "projects/index.html"), "utf8");
for (const project of caseStudies) {
  assert.ok(catalog.includes(`/portfolio/projects/${project.slug}/`), `Link al progetto non valido: ${project.slug}`);
  if (project.cover) {
    assert.ok(catalog.includes("/portfolio" + project.cover), "Copertina non collegata nel catalogo: " + project.slug);
    const page = readFileSync(join(out, `projects/${project.slug}/index.html`), "utf8");
    assert.ok(page.includes("/portfolio" + project.cover), "Copertina mancante nel case study: " + project.slug);
  }
  if (!project.repositoryUrl) {
    const detail = readFileSync(join(out, `projects/${project.slug}/index.html`), "utf8");
    assert.ok(detail.includes("CODICE PRIVATO"), `Scheda privata priva di indicazione di riservatezza: ${project.slug}`);
    assert.ok(!/github\.com\/ilmuratore\/(?:torven|il-presidente)/i.test(detail), `Link a repository privato: ${project.slug}`);
  }
}
for (const name of ["python", "openjdk", "react", "github", "postgresql", "sqlite", "fastapi"]) {
  assert.ok(existsSync(join(out, "icons", "tech", name + ".svg")), `Icona mancante: ${name}`);
}
const linkAudit = validateStaticLinks(out);
console.log(`Link locali verificati: ${linkAudit.references} riferimenti in ${linkAudit.pages} file HTML (${linkAudit.anchors} ancore).`);
console.log(`Release GitHub Pages verificata: ${pages.length} pagine e ${routes.length} URL indicizzabili.`);
