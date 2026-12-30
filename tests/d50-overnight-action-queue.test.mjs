import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
const root = new URL("..", import.meta.url).pathname;
const read = (p) => readFileSync(join(root, p), "utf8");

test("D50 student next action is earliest-due, deep-linked, honest on failure", () => {
  const s = read("app/student.js");
  assert.match(s, /dueMs\(a\)-dueMs\(b\)/);
  assert.match(s, /Tarea por entregar:/);
  assert.match(s, /\/mis-tareas\/#tarea-/);
  assert.match(s, /No pudimos comprobar tus tareas/);
  assert.equal((s.match(/id="tarea-\$\{esc\(t\._id\)\}"/g) || []).length, 2);
  assert.match(s, /task-due">Entrega:/);
  assert.ok(read("app/student.css").includes(".task-card:target"));
  assert.ok(read("public/app/student.js").includes("Tarea por entregar:"));
});

test("D50 teacher review queue is real FIFO and assistant-scoped", () => {
  const w = read("src/worker.js"), p = read("app/profesor/index.html"), t = read("app/tareas/index.html");
  assert.match(w, /review_queue:queueRows===null\?null:\{total:/);
  assert.match(w, /ORDER BY ts\.submitted_at IS NULL,ts\.submitted_at ASC,ts\.id ASC LIMIT 1/);
  assert.match(w, /COALESCE\(ts\.status,''\)<>'reviewed'/);
  assert.match(w, /gidFilter\.replaceAll\("s\.group_id","qs\.group_id"\)/);
  assert.match(p, /Por corregir/);
  assert.match(p, /Corregir la más antigua/);
  assert.match(p, /\/app\/tareas\/\?submission=/);
  assert.match(t, /deepSubmission/);
  assert.match(t, /Esa entrega no está en tu lista autorizada/);
  assert.match(t, /\(done\(a\)-done\(b\)\)\|\|when\(a\)-when\(b\)/);
  assert.ok(read("public/app/profesor/index.html").includes("Corregir la más antigua"));
  assert.ok(read("public/app/tareas/index.html").includes("deepSubmission"));
});

test("D50 shell: one header search, contextual filter, connected footer", () => {
  const shell = read("app/teacher-shell.js"), css = read("assets/swm-design-system.css");
  assert.match(shell, /swm-context-search/);
  assert.match(shell, /En esta página/);
  assert.match(css, /\.swm-context-search/);
  assert.match(css, /\.swm-footer-pro/);
  assert.match(css, /\.journey a/);
  assert.ok(!css.includes("#55A6CF"));
  assert.equal(read("public/assets/swm-design-system.css"), css);
  assert.ok(read("public/app/teacher-shell.js").includes("swm-context-search"));
});

test("D50 preview synthetic queue/tasks labelled, writes still blocked", async () => {
  const src = read("preview/worker.js");
  assert.match(src, /review_queue:\{total:1/);
  assert.match(src, /Tarea de prueba · entregar primero/);
  assert.match(src, /no se guardó nada real/);
});
test("D50 review fixes: deep link waits for D1, queue unknown not zero",()=>{
 const t=read("app/tareas/index.html");
 assert.ok(t.indexOf("deepReady=true")>t.indexOf('/api/submissions'),"deepReady set after D1 fetch");
 assert.ok(t.includes("deepSubmission&&deepReady&&!deepHandled"));
 const w=read("src/worker.js");
 assert.ok(w.includes("review_queue:queueRows===null?null"));
 assert.ok(w.includes("ORDER BY ts.submitted_at IS NULL,ts.submitted_at ASC"));
 const s=read("app/student.js");
 assert.ok(s.includes('String(firstTask.due_at).slice(0,10)<today'),"due today not overdue");
});
