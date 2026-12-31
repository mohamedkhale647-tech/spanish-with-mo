// En clase + Libro production candidate gate (2026-12-31).
// Executes src/worker.js fetch unauthenticated with mock ASSETS that
// would happily serve book content: the B1.1 gate must answer first,
// for every spelling of the libro/PDF/overview/section/lesson routes,
// and ASSETS must never be asked for the protected asset.
import test from "node:test";
import assert from "node:assert/strict";

const worker = (await import("../src/worker.js")).default;
let assetCalls = [];
const env = {
  ASSETS: {
    fetch: async (req) => {
      const u = new URL(typeof req === "string" ? req : req.url);
      assetCalls.push(u.pathname);
      return new Response("LIBRO-SECRETO " + u.pathname, {
        headers: { "content-type": "text/html" },
      });
    },
  },
  DB: {
    prepare: () => ({
      bind: () => ({
        first: async () => null,
        all: async () => ({ results: [] }),
        run: async () => ({}),
      }),
    }),
  },
};
const get = (path) =>
  worker.fetch(
    new Request("https://example.test" + path, {
      headers: { accept: "text/html" },
    }),
    env,
  );

test("unauthenticated libro/PDF/overview/section/lesson routes are gated, no leak, no asset fetch", async () => {
  const paths = [
    "/sesiones/b1/b1-1/06/",
    "/sesiones/b1/b1-1/06/01-escucha/",
    "/sesiones/b1/b1-1/06/libro/",
    "/sesiones/b1/b1-1/06/libro",
    "/sesiones/b1/b1-1/06/libro/index.html",
    "/sesiones/b1/b1-1/06/libro/libro.pdf",
    "/sesiones/b1/b1-1/01/libro/",
    "/sesiones/b1/b1-1/08/libro/libro.pdf",
    "/es/clase/b11-s06-quiero-que/",
    "/sesiones//b1/b1-1/06/libro/",
  ];
  for (const path of paths) {
    assetCalls = [];
    const r = await get(path);
    const body = await r.text();
    assert.equal(r.status, 401, path + " gated");
    assert.doesNotMatch(body, /LIBRO-SECRETO/, path + " no content leak");
    assert.deepEqual(assetCalls, [], path + " ASSETS never fetched");
  }
});

test("unknown session/libro spellings do not serve book content unauthenticated", async () => {
  for (const path of [
    "/sesiones/b1/b1-1/09/libro/",
    "/sesiones/b1/b1-1/06/libro/extra/",
    "/sesiones/b1/b1-2/01/libro/",
  ]) {
    const r = await get(path);
    const body = await r.text();
    assert.doesNotMatch(body, /book-chapter|Libro de estudio · B1\.1 Sesión/, path);
  }
});
