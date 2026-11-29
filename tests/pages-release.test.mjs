import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { projects, caseStudies } from "../src/content/projects.mjs";
import { siteConfig } from "../src/config/site.js";

const source = (path) => readFileSync(new URL(path, import.meta.url), "utf8");

test("la modalità anteprima non cambia e non viene indicizzata", () => {
  assert.equal(siteConfig.published, false);
  const preview = source("../scripts/build-static.mjs");
  assert.match(preview, /NEXT_PUBLIC_PORTFOLIO_PUBLISHED: "false"/);
  assert.match(source("../src/app/robots.js"), /disallow: '\/'/);
});

test("la build pubblica usa URL GitHub Pages e file .nojekyll", () => {
  const build = source("../scripts/build-pages.mjs");
  assert.match(build, /NEXT_PUBLIC_PORTFOLIO_PUBLISHED: "true"/);
  assert.match(build, /NEXT_PUBLIC_BASE_PATH: "\/portfolio"/);
  assert.match(build, /ilmuratore\.github\.io\/portfolio/);
  assert.match(build, /\.nojekyll/);
  assert.match(build, /prepareSocialAssets\("out"\)/);
});

test("metadata indicizzabili solo nella modalità pubblicata", () => {
  const layouts = [
    "../src/app/about/page.js",
    "../src/app/contact/page.js",
    "../src/app/projects/page.js",
    "../src/app/projects/[slug]/page.js"
  ];
  for (const page of layouts) {
    const contents = source(page);
    assert.match(contents, /siteConfig\.published/);
    assert.match(contents, /index: false, follow: false/);
    assert.match(contents, /index: true, follow: true/);
  }
});

test("i case study usano SEO condizionale anche dentro generateMetadata", () => {
  const detail = source("../src/app/projects/[slug]/page.js");
  const begin = detail.indexOf("    description: project.description,");
  assert.ok(begin !== -1, "Metadata dinamici progetto mancanti");
  const end = detail.indexOf("\n  };", begin);
  assert.ok(end > begin, "Blocco metadata progetto mancante");
  const metadata = detail.slice(begin, end);
  assert.match(metadata, /robots:\s*siteConfig\.published\s*\?/);
  assert.match(metadata, /index: true, follow: true/);
  assert.match(metadata, /index: false, follow: false/);
  assert.doesNotMatch(metadata, /robots:\s*\{\s*index:\s*false/);
  assert.match(detail, /Progetto non trovato.*robots:\s*\{\s*index:\s*false/);
});

test("sitemap completa e coerente con il catalogo pubblico", () => {
  const contents = source("../src/app/sitemap.js");
  assert.match(contents, /if \(!siteConfig\.published\) return \[\]/);
  assert.match(contents, /caseStudies\.map/);
  assert.equal(projects.length, 6);
  assert.equal(caseStudies.length, 8);
});

test("deploy manuale evita pubblicazioni da altri branch e force push ciechi", () => {
  const deploy = source("../scripts/deploy-pages.mjs");
  assert.match(deploy, /branch !== "main"/);
  assert.match(deploy, /status", "--porcelain"/);
  assert.match(deploy, /force-with-lease/);
  assert.match(deploy, /refs\/heads\/gh-pages/);
  assert.match(deploy, /mainBeforePush !== localCommit/);
  assert.match(deploy, /origin\/main è cambiato durante la build/);
  assert.doesNotMatch(deploy, /--force"/);
  const pkg = JSON.parse(source("../package.json"));
  assert.equal(pkg.scripts["deploy:pages"], "node scripts/deploy-pages.mjs");
});

test("il controllo release verifica SEO, icone, preview social e file statici", () => {
  const check = source("../scripts/check-pages.mjs");
  assert.match(check, /validateStaticLinks\(out\)/);
  for (const needle of [".nojekyll", "opengraph-image.png", "twitter-image.png", "sitemap.xml", "robots.txt", "noindex", "projects/"]) {
    assert.ok(check.includes(needle), "Manca un controllo: " + needle);
  }
});
