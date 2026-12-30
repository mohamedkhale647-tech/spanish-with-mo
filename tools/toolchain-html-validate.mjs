// Dev-only: html-validate over ALL maintained HTML (excl. generated public/).
import { HtmlValidate } from "html-validate";
import { readdirSync, statSync, writeFileSync, mkdirSync } from "node:fs";
import { join, relative } from "node:path";
const root = new URL("..", import.meta.url).pathname;
const files = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    if (["node_modules", "public", "docs", ".agents", ".github"].includes(n)) continue;
    const p = join(d, n);
    statSync(p).isDirectory() ? walk(p) : n.endsWith(".html") && files.push(p);
  }
})(root);
const hv = new HtmlValidate({
  extends: ["html-validate:recommended"],
  rules: {
    "no-inline-style": "off",
    "void-style": "off",
    "attr-quotes": "off",
    "no-trailing-whitespace": "off",
    "doctype-style": "off",
    "attr-delimiter": "off",
    "element-permitted-content": "warn",
    "element-permitted-parent": "warn",
    "no-dup-id": "error",
    "wcag/h37": "error",
    "input-missing-label": "warn",
    "heading-level": "warn",
    "no-implicit-button-type": "warn",
    "prefer-native-element": "off",
    "attribute-allowed-values": "warn",
    "element-name-case": "off",
    "attr-case": "off",
    "no-raw-characters": "warn",
    "valid-id": "warn",
    "aria-label-misuse": "warn",
    "no-conditional-comment": "off",
    deprecated: "warn",
    "long-title": "warn",
    "meta-refresh": "error",
    "require-sri": "off",
    "text-content": "off",
  },
});
let errors = 0,
  warnings = 0;
const byRule = {},
  sample = [];
for (const f of files) {
  const r = await hv.validateFile(f);
  for (const res of r.results)
    for (const m of res.messages) {
      m.severity === 2 ? errors++ : warnings++;
      byRule[m.ruleId] = (byRule[m.ruleId] || 0) + 1;
      if (sample.length < 40 && m.severity === 2)
        sample.push({ file: relative(root, f), line: m.line, rule: m.ruleId, message: m.message });
    }
}
mkdirSync(join(root, "docs/evidence/toolchain-20261230"), { recursive: true });
const out = { tool: "html-validate 11.30.0", files: files.length, errors, warnings, byRule, sampleErrors: sample };
writeFileSync(join(root, "docs/evidence/toolchain-20261230/html-validate.json"), JSON.stringify(out, null, 1));
console.log(
  JSON.stringify({
    files: files.length,
    errors,
    warnings,
    top: Object.entries(byRule)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10),
  })
);
