import test from "node:test";
import assert from "node:assert/strict";
import { parseRemoteSha } from "../scripts/git-refs.mjs";

const sha = "1230de27aa986c25905de156212c02956051ae71";

test("git ls-remote: separa lo SHA dal ref con tab, spazi e fine riga", () => {
  assert.equal(parseRemoteSha(sha + "\trefs/heads/main\n"), sha);
  assert.equal(parseRemoteSha(sha + "  refs/heads/main\r\n"), sha);
  assert.equal(parseRemoteSha(sha + "\trefs/heads/gh-pages\n"), sha);
});

test("git ls-remote: gestisce ref assente e rifiuta output non valido", () => {
  assert.equal(parseRemoteSha(""), "");
  assert.throws(() => parseRemoteSha("non-uno-sha\trefs/heads/main\n"), /SHA atteso/);
});
