import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { socialMetadata } from "../src/config/seo.mjs";
import { siteConfig } from "../src/config/site.js";
import { caseStudies } from "../src/content/projects.mjs";

test("ogni case study ha URL e titolo social specifici", () => {
  for (const project of caseStudies) {
    const title = `${project.title} — ${siteConfig.name}`;
    const social = socialMetadata({
      title,
      description: project.description,
      path: `/projects/${project.slug}/`
    });
    assert.equal(social.openGraph.title, title);
    assert.equal(social.twitter.title, title);
    assert.equal(social.openGraph.url, `${siteConfig.url}/projects/${project.slug}/`);
    assert.equal(social.openGraph.description, project.description);
    assert.equal(social.openGraph.images[0].url, `${siteConfig.url}/opengraph-image.png`);
    assert.equal(social.twitter.images[0], `${siteConfig.url}/twitter-image.png`);
  }
});

test("le pagine pubbliche collegano i metadati social ai propri titoli", () => {
  for (const path of ["about/page.js", "contact/page.js", "projects/page.js", "projects/[slug]/page.js"]) {
    const source = readFileSync(new URL("../src/app/" + path, import.meta.url), "utf8");
    assert.match(source, /\.\.\.socialMetadata\(/);
    assert.match(source, /siteConfig\.published/);
  }
  assert.throws(() => socialMetadata({ title: "x", description: "x", path: "errato" }));
});
