// Dev-only summary of toolchain evidence counts.
import { readFileSync, existsSync } from "node:fs";
const dir = new URL("../docs/evidence/toolchain-20261230/", import.meta.url).pathname;
const read = (f) => (existsSync(dir + f) ? JSON.parse(readFileSync(dir + f, "utf8")) : null);
const es = read("eslint.json"),
  hv = read("html-validate.json"),
  pw = read("playwright.json");
console.log(
  JSON.stringify(
    {
      eslint: es
        ? {
            files: es.length,
            errors: es.reduce((a, f) => a + f.errorCount, 0),
            warnings: es.reduce((a, f) => a + f.warningCount, 0),
          }
        : null,
      htmlValidate: hv ? { files: hv.files, errors: hv.errors, warnings: hv.warnings } : null,
      playwright: pw ? { stats: pw.stats, status: "NOT RUN - browser launch blocked" } : null,
      lighthouse: "NOT RUN",
    },
    null,
    1
  )
);
