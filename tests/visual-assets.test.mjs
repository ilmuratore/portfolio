import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { techIconMap, techIconSlug } from "../src/content/icon-map.mjs";
import { projects, privateProjects } from "../src/content/projects.mjs";
import { skillAreas, contactChannels } from "../src/content/profile.mjs";

const read = (file) => readFileSync(new URL(file, import.meta.url), "utf8");

test("ogni marchio referenziato ha un SVG locale valido", () => {
  const unique = new Set(Object.values(techIconMap));
  assert.ok(unique.size >= 20);
  for (const slug of unique) {
    const path = "../public/icons/tech/" + slug + ".svg";
    assert.ok(existsSync(new URL(path, import.meta.url)), "Asset mancante: " + path);
    const svg = read(path);
    assert.match(svg, /^<svg\b/);
    assert.match(svg, /viewBox="0 0 24 24"/);
    assert.match(svg, /<path\b/);
    assert.match(svg, /<\/svg>\s*$/);
    assert.ok(!svg.includes("<script"), "SVG non deve includere script");
    assert.ok(!svg.includes("https://"), "SVG non deve scaricare asset esterni");
  }
});

test("icone stack e fallback generico coprono tecnologie del portfolio", () => {
  for (const project of projects) {
    assert.ok(project.tags.some((tag) => techIconSlug(tag)), "Nessuna icona per " + project.title);
  }
  for (const area of skillAreas) {
    assert.ok(area.technologies.some((tag) => techIconSlug(tag)), "Nessuna icona per " + area.name);
  }
  assert.equal(techIconSlug("linguaggio inesistente"), null);
  const component = read("../src/app/components/site/TechIcon.jsx");
  assert.match(component, /NEXT_PUBLIC_BASE_PATH/);
  assert.match(component, /unoptimized/);
  assert.doesNotMatch(component, /cdn\.|simpleicons\.org/);
});

test("icone per game development, sistemi e progetti privati", () => {
  for (const name of ["C#", ".NET", "Unity", "Rust"]) assert.ok(techIconSlug(name), "Icona non mappata: " + name);
  assert.equal(techIconSlug("C#"), "dotnet");
  assert.equal(techIconSlug(".NET"), "dotnet");
  assert.equal(techIconSlug("Unity"), "unity");
  for (const project of privateProjects) {
    assert.ok(project.tags.some((tag) => techIconSlug(tag)), "Logo mancante: " + project.name);
  }
  assert.ok(contactChannels.some((channel) => channel.href.startsWith("mailto:")));
  const cards = read("../src/app/components/site/PrivateProjectCards.jsx");
  assert.match(cards, /privateProjects\.map/);
  assert.doesNotMatch(cards, /repositoryUrl|documentationUrl|github\.com\/ilmuratore\/(?:torven|il-presidente)/);
  assert.match(cards, /href=.*project\.slug/);
});

test("componenti condivisi mostrano loghi con etichette testuali", () => {
  for (const path of [
    "../src/app/components/site/ProjectCard.jsx",
    "../src/app/components/site/ProfileSections.jsx",
    "../src/app/about/page.js",
    "../src/app/projects/[slug]/page.js"
  ]) {
    assert.match(read(path), /TechBadge|TechIcon/);
  }
  const badge = read("../src/app/components/site/TechBadge.jsx");
  assert.match(badge, /<span>{label}<\/span>/);
  const profile = read("../src/app/components/site/ProfileSections.jsx");
  assert.match(profile, /TechIcon label=\{area\.technologies\[0\]\}/);
  assert.match(profile, /"mail"/);
  const icon = read("../src/app/components/site/TechIcon.jsx");
  assert.match(icon, /alt=""/);
});


test("ogni progetto pubblico ha una copertina SVG locale e senza dipendenze esterne", () => {
  for (const project of projects) {
    assert.match(project.cover, /^\/projects\/[a-z0-9-]+-cover\.svg$/);
    const path = "../public" + project.cover;
    const artwork = read(path);
    assert.match(artwork, /^<svg\b/);
    assert.match(artwork, /viewBox="0 0 1200 675"/);
    assert.match(artwork, /<title\b/);
    assert.match(artwork, /<desc\b/);
    assert.doesNotMatch(artwork, /<script\b|<image\b|(?:https?:\/\/)/);
  }
  assert.ok(privateProjects.every((project) => !("cover" in project)));
  const component = read("../src/app/components/site/ProjectCover.jsx");
  assert.match(component, /NEXT_PUBLIC_BASE_PATH/);
  assert.match(component, /unoptimized/);
  assert.match(component, /project\.cover/);
  assert.match(component, /TechIcon/);
});

test("favicon e immagini social non necessitano di CDN o deployment", () => {
  const favicon = read("../src/app/icon.svg");
  const og = read("../src/app/opengraph-image.jsx");
  const twitter = read("../src/app/twitter-image.jsx");
  assert.match(favicon, /viewBox="0 0 64 64"/);
  assert.match(og, /ImageResponse/);
  assert.match(og, /width: 1200, height: 630/);
  assert.match(og, /force-static/);
  assert.match(twitter, /opengraph-image/);
  assert.match(twitter, /export const dynamic = "force-static"/);
  assert.doesNotMatch(twitter, /export\s*\{[^}]*\bdynamic\b/);
  assert.doesNotMatch(og, /fetch\(|https:\/\//);
});

test("copertine dei progetti pubblici locali e senza dipendenze esterne", () => {
  const paths = new Set();
  for (const project of projects) {
    assert.equal(project.cover, "/images/projects/" + project.slug + ".svg");
    assert.ok(!paths.has(project.cover), "Copertina duplicata");
    paths.add(project.cover);
    const svg = read("../public" + project.cover);
    assert.ok(svg.startsWith("<svg"), "Asset non SVG: " + project.slug);
    assert.ok(svg.includes('viewBox="0 0 1200 780"'));
    assert.ok(svg.includes("<title"));
    assert.ok(svg.trimEnd().endsWith("</svg>"));
    assert.ok(!svg.includes("<script"));
    assert.ok(!svg.includes('href="http'), "Dipendenza remota nell'asset");
  }
  const visuals = read("../src/app/components/site/SoftwareVisuals.jsx");
  assert.match(visuals, /NEXT_PUBLIC_BASE_PATH/);
  assert.match(visuals, /unoptimized/);
  assert.match(visuals, /ILLUSTRAZIONE CONCETTUALE/);
});
