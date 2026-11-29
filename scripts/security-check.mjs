import { readFileSync } from "node:fs";

const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
const checks = [
  ["next", "16.4.6"],
  ["eslint-config-next", "16.4.6"],
  ["react", "19.3.1"],
  ["react-dom", "19.3.1"],
  ["tailwindcss", "4.3.3"],
  ["@tailwindcss/postcss", "4.3.3"],
  ["eslint", "9.39.5"],
  ["postcss", "8.5.29"],
  ["@typescript-eslint/typescript-estree", "8.73.0"]
];
function atLeast(actual, minimum) {
  if (!actual || !/^\d+\.\d+\.\d+$/.test(actual)) return false;
  const left = actual.split(".").map(Number);
  const right = minimum.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (left[i] !== right[i]) return left[i] > right[i];
  }
  return true;
}
let errors = 0;
for (const [name, minimum] of checks) {
  const installed = lock.packages[`node_modules/${name}`]?.version;
  const okay = atLeast(installed, minimum);
  console.log(`${okay ? "OK" : "DA AGGIORNARE"}: ${name} ${installed ?? "mancante"} (minimo ${minimum})`);
  if (!okay) errors++;
}
if (errors) {
  console.error("\nVerificare gli aggiornamenti con npm e rigenerare package-lock.json tramite npm install, poi rieseguire i controlli.");
  process.exit(1);
}
const nestedMinimatch = lock.packages["node_modules/@typescript-eslint/typescript-estree/node_modules/minimatch"]?.version;
if (!atLeast(nestedMinimatch, "11.0.1")) {
  console.error("minimatch usato da typescript-estree deve essere >=11.0.1 (GHSA-g3hv-75wg-m249).");
  process.exit(1);
}
for (const name of ["next", "eslint-config-next"]) {
  const pinned = lock.packages[""].dependencies[name];
  if (pinned !== "16.4.6") {
    console.error("Versione diretta non allineata: " + name + " = " + pinned);
    process.exit(1);
  }
}
console.log("\\nVersioni minime e transitive verificate. Eseguire anche npm audit.");
