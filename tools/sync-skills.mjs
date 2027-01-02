// Dev-only: .agents/skills is canonical; .github/skills is generated mirror. --check = drift gate.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
const root = new URL("..", import.meta.url).pathname,
  args = process.argv.slice(2),
  check = args.includes("--check");
if (args.some(a => a !== "--check")) {
  console.error("usage: node tools/sync-skills.mjs [--check]");
  process.exit(2);
}
let drift = 0,
  n = 0;
for (const name of readdirSync(join(root, ".agents/skills"))) {
  const src = join(root, ".agents/skills", name, "SKILL.md");
  if (!existsSync(src)) { drift++; console.log("DRIFT missing-canonical", name); continue; }
  for (const f of readdirSync(join(root, ".agents/skills", name))) {
    if (f !== "SKILL.md") { drift++; console.log("DRIFT canonical-extra-file", name + "/" + f); }
  }
  n++;
  const dst = join(root, ".github/skills", name, "SKILL.md");
  const a = readFileSync(src, "utf8");
  if (check) {
    const b = existsSync(dst) ? readFileSync(dst, "utf8") : "";
    if (createHash("sha256").update(a).digest("hex") !== createHash("sha256").update(b).digest("hex")) {
      drift++;
      console.log("DRIFT", name);
    }
  } else {
    mkdirSync(join(root, ".github/skills", name), { recursive: true });
    writeFileSync(dst, a);
  }
}
// Orphan mirrors / extra files are drift too (D79 audit: --check was blind
// to a stale mirror dir and non-SKILL.md files while diff -rq failed).
const canonical = new Set(readdirSync(join(root, ".agents/skills")));
const mirrorRoot = join(root, ".github/skills");
if (existsSync(mirrorRoot)) {
  for (const name of readdirSync(mirrorRoot)) {
    const dir = join(mirrorRoot, name);
    if (!canonical.has(name) || !existsSync(join(root, ".agents/skills", name, "SKILL.md"))) {
      drift++; console.log("DRIFT orphan-mirror", name); continue;
    }
    for (const f of readdirSync(dir)) {
      if (f !== "SKILL.md" && statSync(join(dir, f)).isFile()) {
        drift++; console.log("DRIFT extra-file", name + "/" + f);
      }
    }
  }
}
console.log(JSON.stringify({ skills: n, drift, mode: check ? "check" : "sync" }));
process.exit(drift ? 1 : 0);
