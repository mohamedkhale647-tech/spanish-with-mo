// Dev-only: .agents/skills is canonical; .github/skills is generated mirror. --check = drift gate.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
const root = new URL("..", import.meta.url).pathname,
  check = process.argv.includes("--check");
let drift = 0,
  n = 0;
for (const name of readdirSync(join(root, ".agents/skills"))) {
  const src = join(root, ".agents/skills", name, "SKILL.md");
  if (!existsSync(src)) continue;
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
console.log(JSON.stringify({ skills: n, drift, mode: check ? "check" : "sync" }));
process.exit(drift ? 1 : 0);
