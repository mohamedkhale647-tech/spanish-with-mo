// D56 functional regression: one server lesson-shell owner.
// Executes the sync check, both workers' overview/section producers via
// the Preview worker fetch, and the content count/highlight fixes.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import worker from "../preview/worker.js";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("generated lesson-shell block identical in both workers, drift=0", () => {
  const out = execFileSync(process.execPath, ["tools/sync-lesson-shell.mjs", "--check"], {
    cwd: new URL("..", import.meta.url),
    encoding: "utf8",
  });
  assert.match(out, /drift=0/);
  const block = (s) =>
    s.slice(s.indexOf("// <generated:lesson-shell"), s.indexOf("// </generated:lesson-shell>"));
  assert.equal(block(read("src/worker.js")), block(read("preview/worker.js")));
  // S1 title follows the D51 catalog owner everywhere (was drifted).
  assert.ok(!read("preview/worker.js").includes('"Anécdotas: ¡qué me pasó!"'));
});

test("preview overview + section routes use the generated catalog/nav", async () => {
  const env = {
    ASSETS: {
      fetch: async () =>
        new Response(
          '<html><head><title>x</title></head><body><section id="s1"><h2>Escucha</h2><audio src="audio-historia.mp3"></audio></section><section id="s2"><h2>Gramática</h2></section></body></html>',
          { status: 200, headers: { "content-type": "text/html" } }
        ),
    },
  };
  const ov = await worker.fetch(new Request("https://preview.invalid/sesiones/b1/b1-1/01/"), env);
  const ovHtml = await ov.text();
  assert.equal(ov.status, 200);
  assert.match(ovHtml, /Sesión 1 · Anécdotas/);
  for (const slug of ["01-escucha", "02-gramatica", "03-video", "04-vocabulario", "05-conversacion", "06-practica", "07-cierre"])
    assert.ok(ovHtml.includes(`/sesiones/b1/b1-1/01/${slug}/`), slug);
  const sec = await worker.fetch(
    new Request("https://preview.invalid/sesiones/b1/b1-1/01/01-escucha/"),
    env
  );
  const secHtml = await sec.text();
  assert.match(secHtml, /aria-current="step">01 Escucha/);
  assert.match(secHtml, /Siguiente: 02 Gramática/);
  assert.ok(!secHtml.includes("<h2>Gramática</h2>"), "only own section rendered");
  assert.ok(secHtml.includes('src="/es/clase/b11-s01-anecdotas/audio-historia.mp3"'), "relative media rewritten");
  const bad = await worker.fetch(
    new Request("https://preview.invalid/sesiones/b1/b1-1/01/01-foo/"),
    { ASSETS: { fetch: async () => new Response("nf", { status: 404 }) } }
  );
  assert.equal(bad.status, 404, "non-canonical section slug rejected");
});

test("content fixes: S6 bank heading 24, S8 highlights are <mark>", () => {
  assert.ok(read("es/clase/b11-s06-quiero-que/index.html").includes("Las 24 palabras del texto"));
  assert.ok(read("public/es/clase/b11-s06-quiero-que/index.html").includes("Las 24 palabras del texto"));
  const s8 = read("es/clase/b11-s08-evaluacion/index.html");
  assert.equal((s8.match(/<mark class="hl">/g) || []).length, 7);
  assert.ok(!s8.includes('<span class="hl">'));
});
