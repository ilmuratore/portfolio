import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { validateStaticLinks } from "../scripts/check-static-links.mjs";

test("i link locali, i file Next e le ancore sono risolti sotto basePath", () => {
  const out = mkdtempSync(join(tmpdir(), "portfolio-links-"));
  try {
    mkdirSync(join(out, "projects", "example"), { recursive: true });
    mkdirSync(join(out, "_next"));
    writeFileSync(join(out, "_next", "app.js"), "");
    writeFileSync(join(out, "cover.svg"), "<svg/>");
    writeFileSync(join(out, "index.html"),
      '<main id="main-content"><a href="/portfolio/projects/example/#details">Scheda</a>' +
      '<script src="/portfolio/_next/app.js"></script><img src="/portfolio/cover.svg" alt="">' +
      '<a href="https://github.com/ilmuratore">GitHub</a></main>');
    writeFileSync(join(out, "projects", "example", "index.html"),
      '<section id="details"><a href="/portfolio/#main-content">Home</a></section>');

    const result = validateStaticLinks(out);
    assert.deepEqual(result, { pages: 2, references: 4, anchors: 2 });
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("il controllo respinge link rotti, ancore inesistenti e protocolli script", () => {
  const out = mkdtempSync(join(tmpdir(), "portfolio-links-invalid-"));
  try {
    const page = join(out, "index.html");
    writeFileSync(page, '<a href="/portfolio/missing/">Errore</a>');
    assert.throws(() => validateStaticLinks(out), /mancante/);
    writeFileSync(page, '<a href="/portfolio/#missing">Errore</a>');
    assert.throws(() => validateStaticLinks(out), /Ancora mancante/);
    writeFileSync(page, '<a href="javascript:alert(1)">Errore</a>');
    assert.throws(() => validateStaticLinks(out), /JavaScript vietato/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
