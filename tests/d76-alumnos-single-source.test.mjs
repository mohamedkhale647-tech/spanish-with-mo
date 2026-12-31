import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const al = readFileSync(new URL("../app/alumnos/index.html", import.meta.url), "utf8");

// Extract the pure normalisers + single-source student loader and run them.
function extract(start, end) {
  const a = al.indexOf(start), b = al.indexOf(end, a);
  assert.ok(a >= 0 && b > a, start);
  return al.slice(a, b);
}
const helpers = extract("const phoneOf=", "function groupsOfAl");
const studentsFn = extract("/* D76: alumnos SOLO de D1", "async function load()");
const LEVELS = ["A1.1","A1.2","A1.3","A2.1","A2.2","A2.3","B1.1","B1.2","B1.3","B2.1","B2.2","B2.3"];
const { groupLabelAl, studentsOfAl } = new Function(
  "LEVELS", helpers + studentsFn + ";return{groupLabelAl,studentsOfAl};"
)(LEVELS);

test("D76 alumnos: no legacy fallback code remains", () => {
  for (const gone of ["copia anterior", "grabFB", "soloCopia", "allowed_students",
    "getFirestore", "mergeStudents", "tu cuenta + copia"]) {
    assert.ok(!al.includes(gone), gone);
  }
  // Firebase is login only on this page
  assert.match(al, /firebase-auth\.js/);
  assert.doesNotMatch(al, /firebase-firestore/);
});

test("D76 alumnos: single D1 load feeds list + all six KPIs", () => {
  for (const ep of ["/api/groups", "/api/students", "/api/notifications",
    "/api/sessions", "/api/tasks", "/api/submissions"]) {
    assert.ok(al.includes(`apiD1("GET","${ep}")`), ep);
  }
  for (const kpi of ["Solicitudes pendientes", "Alumnos activos", "Grupos",
    "Sesiones programadas", "Entregas", "Avisos sin leer"]) {
    assert.ok(al.includes(`k("${kpi}"`), kpi);
  }
  assert.match(al, /Fuente única: tu cuenta/);
});

test("D76 alumnos: studentsOfAl is D1-only, deduped, malformed = incomplete", () => {
  const { rows, bad } = studentsOfAl([
    { id: 1, email: "A@x.com", full_name: "Ana", status: "active", level: "b1.1", group_id: 7 },
    { id: 1, email: "a@x.com", phone: "201012345678" },
    { email: "sin-id@x.com", full_name: "Legacy" },
    { id: 2, email: "mal", full_name: "Bad" },
    { id: 3, email: "b@x.com", full_name: "Beto", status: "pending" },
  ]);
  assert.equal(rows.length, 2);
  assert.equal(bad, 2);
  assert.equal(rows[0].level, "B1.1");
  assert.equal(rows[0].phone, "201012345678");
  assert.ok(rows.every(r => r.d1_id));
  // KPI derivations from the same rows
  assert.equal(rows.filter(r => r.status === "pending").length, 1);
  assert.equal(rows.filter(r => r.status === "active").length, 1);
});

test("D76 alumnos: group names canonical, levelCode wins", () => {
  assert.equal(groupLabelAl({ name: "b1.1", level: "B1.1" }), "B1.1");
  assert.equal(groupLabelAl({ name: "b1.1 · A1.3", level: "B1.1" }), "B1.1");
  assert.equal(groupLabelAl({ name: "Grupo 1", level: "b1.1" }), "Grupo 1 · B1.1");
  assert.equal(groupLabelAl({ name: "A1.3 mañana", level: "A1.3" }), "mañana · A1.3");
  assert.equal(groupLabelAl({ name: "", level: "" }), "Grupo sin nombre");
});

test("D76 alumnos: Todos clears level, store/URL never flips to a level", () => {
  assert.match(al, /PanelState\.levelFilter=g\?\(g\.level\|\|""\):""/);
  assert.match(al, /SWMStore\.set\(\{levelCode:PanelState\.levelFilter,/);
  assert.doesNotMatch(al, /levelCode:PanelState\.levelFilter\|\|"B1\.1"/);
  assert.match(al, /get\("level"\)\?st\.levelCode\|\|"":""/);
});

test("D76 alumnos: incomplete load has working Reintentar, guards honest", () => {
  assert.match(al, /Alumnos no cargados por completo/);
  assert.match(al, /data-action="retryLoad">Reintentar</);
  assert.match(al, /retryLoad\(\)\{[\s\S]{0,220}load\(\)\}/);
  // actions disabled + aria-disabled + tooltip when d1Online === false
  assert.match(al, /const guard=\(ok,why\)=>ok\?"":` disabled aria-disabled="true" title=/);
  assert.match(al, /\["manualStudentTop","newGroupTop"\]/);
  assert.match(al, /PanelState\.d1Online=!!\(groupsNorm&&studentsNorm\)/);
  // incomplete counts are labelled, never fake zero
  assert.match(al, /d1AlumnosBad\?"—":pending\(\)\.length/);
  assert.match(al, /alumnosBad\?"—":act/);
});
