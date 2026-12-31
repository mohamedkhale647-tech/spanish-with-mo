/* Pass 4 · Build the Study Book (Libro de estudio) for B1.1 sessions.
 *
 * Single source of truth: the canonical student lesson in es/clase/<slug>/.
 * This tool renders that lesson in headless Chromium, extracts the seven
 * sections, strips everything that must never reach a student book
 * (hidden answers / answer keys, teacher material, session controls,
 * buttons, timers, video players, board links) and typesets the rest as
 * a continuous educational book at sesiones/b1/b1-1/0N/libro/index.html.
 * Arabic support stays (visible, scoped RTL) for after-class review.
 * No content is invented or hand-duplicated: regenerate, never hand-edit
 * the generated book pages.
 *
 * Usage:
 *   node tools/build-study-book.mjs            # all 8 sessions, HTML books
 *   node tools/build-study-book.mjs 1 4 6 8    # selected sessions
 *   node tools/build-study-book.mjs --pdf      # also libro.pdf per session
 *   node tools/build-study-book.mjs --check    # audit only, write nothing
 *
 * PDF: Chromium print-to-PDF (A4, running header/footer, page numbers)
 * from the same book HTML + assets/swm-book.css @media print rules.
 * Dev-only tool; nothing here ships as a production dependency.
 */
import { chromium } from "@playwright/test";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SESSIONS = [
  [1, "b11-s01-anecdotas", "Anécdotas", "Cuenta una anécdota real en pasado: qué te pasó, en qué orden y cómo terminó."],
  [2, "b11-s02-antes-y-ahora", "Antes y ahora", "Compara tu vida de antes con la de ahora: hábitos, barrio, trabajo y cambios."],
  [3, "b11-s03-metas-y-suenos", "Metas y sueños", "Habla de tus metas y sueños: qué quieres conseguir, qué piensas hacer y qué te gustaría lograr en español."],
  [4, "b11-s04-harias-tu", "¿Qué harías tú?", "Situaciones imaginarias y decisiones: qué harías tú, qué aconsejarías y por qué."],
  [5, "b11-s05-oportunidad", "Una oportunidad inesperada", "Una oportunidad llega de repente: aceptarla o no, ventajas, riesgos y tu decisión final."],
  [6, "b11-s06-quiero-que", "Quiero que…", "Pide, desea y aconseja a otros: quiero que…, te pido que…, es importante que…."],
  [7, "b11-s07-te-recomiendo-que", "Te recomiendo que…", "Recomienda y aconseja como en la vida real: te recomiendo que…, es mejor que…."],
  [8, "b11-s08-evaluacion", "Mi evaluación B1.1", "Cierre del nivel: compruebas todo lo aprendido en B1.1 hablando, escuchando, leyendo y escribiendo."],
];
const CHAPTERS = [
  ["01", "Escucha", 15, "Escucha sin leer. Después di en voz alta lo que entendiste."],
  ["02", "Gramática", 30, "Nota la estructura en los ejemplos. Después crea tu frase y dila."],
  ["03", "Vídeo", 15, "Mira a la persona real. Después responde hablando, no solo eligiendo."],
  ["04", "Vocabulario y lectura", 20, "Lee el texto completo, responde las preguntas y usa 3 palabras del banco en frases tuyas en voz alta."],
  ["05", "Conversación", 25, "Preguntar, escuchar y resumir, responder. Escribe tus 3 frases antes de hablar."],
  ["06", "Práctica", 10, "Intenta primero sin mirar la respuesta. Corrige después y repite en voz alta."],
  ["07", "Cierre", 5, "Di tu reto de la semana en voz alta y déjalo listo para la próxima sesión."],
];
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* Runs inside the rendered lesson page. Returns per-chapter book HTML. */
function extractChapters() {
  const ANSWER_SUMMARY = /^(Ver respuesta|Ver la frase|Mostrar la frase|Mostrar el texto|Ver la forma|¿Cómo hablo|Imita:|Habla un minuto|Pizarra)/i;
  const DROP = [
    "script", "style", "button", "iframe", "audio", "video", "input",
    "select", "textarea", "nav", "form", "svg", "canvas",
    ".paso-head", ".orden", ".instrucciones", ".flujo-clase", ".stepbar",
    ".menu-pasos", ".floating-dock", ".libro-timer", ".timer-bloque-total",
    ".cuenta", ".metrica", ".respuesta-esperada", ".pv-respuesta",
    ".retro", ".teacher", ".guia-mohamed", ".panel-profesor",
    "[data-teacher]", "[data-answer]", ".video-marco", ".video",
    ".controles", ".navegacion-pasos", ".siguiente", ".ir-bloque",
    ".timer-fase", ".fase-tiempo", ".libro-cabecera .libro-timer",
    "[id*=Pizarra]", ".pizarra-cabecera", ".pizarra", ".metrica-escucha", ".pv-contador", "[class*=metrica]",
    ".swm-live-focus", ".swm-modebar", ".swm-lesson-nav", ".pv-campo-foto",
  ].join(",");

  function cleanClone(section) {
    const root = section.cloneNode(true);
    // 1. Arabic support first: it is review material, not an answer key,
    //    even when the source marks it class="resp ar-det" (D60 lesson).
    root.querySelectorAll("details.ar-det, details.arabe-video").forEach((d) => {
      const aside = document.createElement("aside");
      aside.className = "book-ar";
      aside.setAttribute("lang", "ar");
      const label = document.createElement("p");
      label.className = "book-ar-label";
      label.textContent = "بالعربي · افهمها بسرعة";
      aside.appendChild(label);
      const dentro = d.querySelector(".dentro") || d;
      [...dentro.childNodes].forEach((n) => {
        if (n.nodeType === 1 && n.tagName === "SUMMARY") return;
        aside.appendChild(n.cloneNode(true));
      });
      d.replaceWith(aside);
    });
    // 2. Answer-bearing details never enter the book.
    for (let guard = 0; guard < 8 && root.querySelector("details"); guard++) root.querySelectorAll("details").forEach((d) => {
      const summary = (d.querySelector(":scope > summary")?.textContent || "").trim();
      if (/^Ver opciones/i.test(summary)) {
        const frag = document.createDocumentFragment();
        [...d.childNodes].forEach((n) => {
          if (n.nodeType === 1 && n.tagName === "SUMMARY") return;
          frag.appendChild(n);
        });
        d.replaceWith(frag);
      } else if (ANSWER_SUMMARY.test(summary) || d.classList.contains("resp")) {
        d.remove();
      } else {
        // Study material (tabla resumen, irregulares, segunda escucha…):
        // keep the content, summary becomes a subheading.
        const frag = document.createDocumentFragment();
        if (summary && !/^بالعربي/.test(summary)) {
          const h = document.createElement("h4");
          h.textContent = summary.replace(/[▾▸]\s*$/, "").trim();
          frag.appendChild(h);
        }
        [...d.childNodes].forEach((n) => {
          if (n.nodeType === 1 && n.tagName === "SUMMARY") return;
          frag.appendChild(n);
        });
        d.replaceWith(frag);
      }
    });
    // 3. Controls, players, teacher/answer residue.
    root.querySelectorAll(DROP).forEach((el) => el.remove());
    root.querySelectorAll(".resp").forEach((el) => el.remove());
    // Internal production placeholders never ship in the student book.
    root.querySelectorAll("p,li,span,div").forEach((el) => {
      const t=(el.textContent || "").trim(); if (/^DESDE EL INICIO\b/.test(t) && t.length < 220) el.remove();
    });
    root.querySelectorAll("*").forEach((el) => {
      [...el.attributes].forEach((a) => {
        if (/^(data-ok|data-opcion|data-esperada|data-ir|data-cuenta|data-minutos|onclick|style)$/i.test(a.name)) {
          el.removeAttribute(a.name);
        }
      });
      if (el.hasAttribute("hidden")) el.remove();
    });
    // 4. Links: video references stay as printed references; in-lesson
    //    anchors and board links unwrap to plain text.
    root.querySelectorAll("a").forEach((a) => {
      const href = a.getAttribute("href") || "";
      if (/youtube\.com|youtu\.be/i.test(href)) {
        const p = document.createElement("p");
        p.className = "book-video-ref";
        const label = a.textContent.trim() || "Ver el clip en tu sesión en línea";
        p.innerHTML = "";
        const link = document.createElement("a");
        link.href = href;
        link.textContent = label;
        p.appendChild(document.createTextNode("Clip en tu sesión en línea: "));
        p.appendChild(link);
        a.replaceWith(p);
      } else {
        a.replaceWith(...a.childNodes);
      }
    });
    // 4b. Drop the live "PASO 0N DE 07" eyebrow: the chapter head says it.
    root.querySelectorAll(".etiqueta").forEach((el) => {
      if (/^PASO\s+0[1-7]\s+DE\s+07/i.test(el.textContent.trim())) el.remove();
    });
    root.querySelectorAll("figcaption .credito, figcaption").forEach((el) => {
      el.childNodes.forEach((n) => {
        if (n.nodeType === 3) n.textContent = n.textContent.replace(/^\s*\d+[.)]\s*(?=Foto:)/, "");
      });
    });
    // 5. Headings: chapter title is ours; demote the rest one level.
    root.querySelectorAll("h1").forEach((h) => h.remove());
    root.querySelectorAll("h2").forEach((h) => {
      const h3 = document.createElement("h3");
      h3.innerHTML = h.innerHTML;
      h.replaceWith(h3);
    });
    // 6. Figures: keep at most two credited photos per chapter, resized
    //    for print; the rest are live-session material.
    let kept = 0;
    root.querySelectorAll("figure").forEach((fig) => {
      const img = fig.querySelector("img");
      const credit = fig.querySelector(".credito, figcaption");
      const creditText = credit ? credit.textContent : "";
      const credited = /Foto:\s*[^·<]+·\s*Pexels/.test(creditText) && !/Foto:\s*Pexels\s*$/.test(creditText.trim());
      if (!img || kept >= 2 || !credited) { fig.remove(); return; }
      kept += 1;
      img.removeAttribute("loading");
      img.removeAttribute("width");
      img.removeAttribute("height");
      if (credit && !/Foto:/.test(credit.textContent)) fig.querySelector("figcaption")?.remove();
    });
    root.querySelectorAll("img").forEach((img) => {
      if (!img.closest("figure")) img.remove();
    });
    root.querySelectorAll(".mini-credito, .credito-foto, .credito").forEach((el) => {
      if (!el.closest("figure")) el.remove();
    });
    // 7. Tables get a scroll-safe wrapper on screen, full width in print.
    root.querySelectorAll("table").forEach((t) => {
      const wrap = document.createElement("div");
      wrap.className = "book-table-wrap";
      wrap.tabIndex = 0;
      wrap.setAttribute("role", "region");
      wrap.setAttribute("aria-label", "Tabla de la sesión");
      t.replaceWith(wrap);
      wrap.appendChild(t);
    });
    // 7b. Fused-label guard (Pass 4 fix): live CSS separates some inline
    //     labels with flex gap/pills (pv-chip pairs «CIENCIA»+«Vida real»,
    //     stat «0/16»+«Tu habla», banco de frases spans) but the source has
    //     no whitespace between them, so the book fused them into one word.
    //     Insert a real space between adjacent inline elements when the
    //     left side is a whole label/phrase (contains a space, is all-caps
    //     or ends in a digit/ellipsis); word-internal fragments such as
    //     habl<b>o</b> are left untouched.
    root.querySelectorAll("span,b,strong,em,i,small,mark").forEach((el) => {
      const next = el.nextSibling;
      if (!next || next.nodeType !== 1) return;
      if (!/^(SPAN|B|STRONG|EM|I|SMALL|MARK)$/.test(next.tagName)) return;
      const left = el.textContent, right = next.textContent;
      if (!left || !right || /\s$/.test(left) || /^\s/.test(right)) return;
      if (!/[0-9A-Za-zÁÉÍÓÚÑáéíóúñ…]$/.test(left)) return;
      if (!/^[0-9A-Za-zÁÉÍÓÚÑáéíóúñ¡¿]/.test(right)) return;
      const wholeLabel = /\s/.test(left.trim()) || /^[0-9A-ZÁÉÍÓÚÑ·/]+$/.test(left.trim()) || /…$/.test(left);
      if (wholeLabel) el.after(document.createTextNode(" "));
    });
    // 8. Drop empty shells left by removed controls (keep write lines).
    let changed = true;
    while (changed) {
      changed = false;
      root.querySelectorAll("div, span, p, li, section, article").forEach((el) => {
        if (!el.textContent.trim() && !el.querySelector("img, table, hr")) {
          el.remove();
          changed = true;
        }
      });
    }
    return root.innerHTML;
  }

  const chapters = [];
  for (let n = 1; n <= 7; n += 1) {
    const section = document.getElementById("s" + n);
    chapters.push(section ? cleanClone(section) : "");
  }
  // Resize kept photos through canvas so the book/PDF stays light.
  return Promise.all(chapters.map(async (html) => {
    const holder = document.createElement("div");
    holder.innerHTML = html;
    for (const img of holder.querySelectorAll("figure img")) {
      try {
        const bmp = await createImageBitmap(await (await fetch(img.src)).blob());
        const scale = Math.min(1, 760 / bmp.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(bmp.width * scale);
        canvas.height = Math.round(bmp.height * scale);
        canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
        img.src = canvas.toDataURL("image/jpeg", 0.68);
      } catch { /* keep original src */ }
    }
    return holder.innerHTML;
  }));
}

function bookHtml([n, slug, title, summary], chapters) {
  const nn = String(n).padStart(2, "0");
  const toc = CHAPTERS.map(([num, name, min, why], i) =>
    `      <li><a href="#capitulo-${i + 1}"><span class="toc-num">${num}</span><span><span class="toc-name">${name}</span> <span class="toc-why">· ${esc(why)}</span></span><span class="toc-min">${min} min en clase</span></a></li>`,
  ).join("\n");
  const body = chapters.map((html, i) => {
    const [num, name, min, why] = CHAPTERS[i];
    return `    <section class="book-chapter" id="capitulo-${i + 1}" aria-labelledby="capitulo-${i + 1}-titulo">
      <div class="book-chapter-head">
        <p class="book-chapter-kicker">Capítulo ${num} · En clase: ${min} minutos</p>
        <h2 id="capitulo-${i + 1}-titulo">${name}</h2>
        <p class="book-chapter-goal"><b>Tu meta:</b> ${esc(why)}</p>
      </div>
${html}
    </section>`;
  }).join("\n");
  const next = n < 8
    ? `<a class="book-next-main" href="/sesiones/b1/b1-1/${String(n + 1).padStart(2, "0")}/">Siguiente sesión: Sesión ${n + 1} →</a>`
    : `<a class="book-next-main" href="/progreso/">Mi progreso →</a>`;
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Libro de estudio · B1.1 Sesión ${n} · ${esc(title)} — Spanish with Mo</title>
<meta name="description" content="Libro de estudio de la Sesión ${n} de B1.1 (${esc(title)}): gramática, vocabulario, lectura, conversación y repaso para estudiar después de clase, en el móvil o impreso.">
<meta name="robots" content="noindex,nofollow">
<link rel="icon" href="/favicon.svg">
<link rel="stylesheet" href="/assets/swm-type.css?v=20261229-type1">
<link rel="stylesheet" href="/assets/swm-book.css?v=20261231-d67">
</head>
<body class="book-body">
<header class="book-top">
  <div class="book-top-in">
    <a class="book-brand" href="/sesiones/b1/b1-1/${nn}/"><img src="/assets/logo-mo.png" alt="">Spanish with Mo</a>
    <span class="book-mode">Libro de estudio</span>
    <nav aria-label="Modos de la sesión">
      <a href="/es/clase/${slug}/">En clase</a>
      <a href="/sesiones/b1/b1-1/${nn}/libro/" aria-current="page" aria-label="Libro de estudio">Libro</a>
      <a href="/sesiones/b1/b1-1/${nn}/libro/libro.pdf" download aria-label="Descargar PDF">PDF</a>
      <button type="button" onclick="window.print()">Imprimir</button>
      <a href="/repaso/">Repaso</a>
    </nav>
  </div>
</header>
<main class="book-sheet">
  <section class="book-cover" aria-labelledby="book-title">
    <img class="book-logo" src="/assets/logo-mo.png" alt="Spanish with Mo">
    <p class="book-publisher">Spanish with Mo · El Cervantino</p>
    <p class="book-level">Nivel B1.1 · Sesión ${n} de 8</p>
    <h1 id="book-title">${esc(title)}</h1>
    <p class="book-subtitle">${esc(summary)}</p>
    <p><span class="book-kind">Libro de estudio</span></p>
    <p class="book-cover-note">Este es tu libro para después de la clase en vivo: lee, repasa y practica a tu ritmo, en el móvil o impreso. Las respuestas no están aquí: primero intenta tú, en voz alta, y comprueba después en tu sesión en línea.</p>
  </section>

  <nav class="book-toc" aria-labelledby="book-toc-title">
    <h2 id="book-toc-title">Índice</h2>
    <ol>
${toc}
      <li><a href="#repaso-final"><span class="toc-num">✓</span><span><span class="toc-name">Repaso y recuperación</span> <span class="toc-why">· Lo que revisas antes de la próxima sesión</span></span></a></li>
    </ol>
  </nav>

  <section class="book-how" aria-labelledby="book-how-title">
    <h2 id="book-how-title">Cómo usar este libro</h2>
    <p>En clase trabajaste con tu profesor en siete pasos: escucha, gramática, vídeo, vocabulario y lectura, conversación, práctica y cierre. Este libro sigue el mismo orden para que encuentres cada cosa donde la viviste.</p>
    <ol>
      <li><b>El mismo día:</b> lee el capítulo de gramática y di cada ejemplo en voz alta, cambiando una palabra por una tuya.</li>
      <li><b>Al día siguiente:</b> tapa las frases modelo, responde las preguntas del libro hablando y después comprueba en tu sesión en línea con «Ver respuesta esperada».</li>
      <li><b>Antes de la próxima sesión:</b> haz el repaso final de este libro y trae tu reto listo: la próxima clase empieza recuperándolo.</li>
    </ol>
    <p>La ayuda en árabe está en las cajas «بالعربي · افهمها بسرعة»: úsala para entender rápido y vuelve siempre a la frase en español, en voz alta.</p>
  </section>

${body}

  <section class="book-review" id="repaso-final" aria-labelledby="book-review-title">
    <h2 id="book-review-title">Repaso y recuperación</h2>
    <p>Antes de la próxima sesión, comprueba que puedes hacer esto sin mirar:</p>
    <ol>
      <li>Decir la estructura de hoy en tres frases tuyas, en voz alta.</li>
      <li>Usar cinco palabras del banco de palabras en frases sobre tu vida.</li>
      <li>Responder a las preguntas de la lectura y de la conversación hablando, sin leer.</li>
      <li>Escribir tus 3 frases corregidas de la sesión y grabar 1 minuto hablando con ellas.</li>
      <li>Traer tu reto de la semana listo: la próxima sesión empieza recuperándolo.</li>
    </ol>
    <p>Después sigue en tu espacio: repasa tus palabras, mira tus tareas y entra a la próxima sesión.</p>
    <nav class="book-next" aria-label="Después del libro">
      <a href="/repaso/">Ir a Repaso</a>
      <a href="/mis-tareas/">Mis tareas</a>
      <a href="/es/clase/${slug}/">Volver a En clase</a>
      ${next}
    </nav>
  </section>

  <footer class="book-colophon">
    <span>© 2026 Spanish with Mo</span>
    <span>B1.1 · Sesión ${n} de 8 · ${esc(title)} · Libro de estudio</span>
  </footer>
</main>
<script>if(new URLSearchParams(location.search).get("print")==="1"){window.addEventListener("load",function(){setTimeout(function(){window.print()},350)})}</script>
</body>
</html>
`;
}

const LEAK_PATTERNS = [
  [/Ver respuesta esperada/i, "answer reveal label"],
  [/Guía de Mohamed|guía del profesor|panel del profesor/i, "teacher material"],
  [/data-ok|data-opcion/i, "answer key attribute"],
  [/Repetir el fragmento/i, "live video control"],
  [/ziteboard/i, "board link"],
  [/<button/i, "interactive button"],
  [/<iframe|<audio|<video/i, "media player"],
  [/class="[^"]*\bretro\b/i, "exercise feedback"],
  [/class="[^"]*\bresp\b/i, "hidden answer block"],
  [/<details[\s>]/i, "closed details block"],
  [/DESDE EL INICIO · el minuto exacto está pendiente/i, "internal placeholder"],
  [/brief-habla/i, "hidden speaking brief"],
];

async function main() {
  const args = process.argv.slice(2);
  const wantPdf = args.includes("--pdf");
  const checkOnly = args.includes("--check");
  const picked = args.filter((a) => /^[1-8]$/.test(a)).map(Number);
  const todo = SESSIONS.filter(([n]) => !picked.length || picked.includes(n));
  const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".pdf": "application/pdf" };
  const server = createServer(async (req, res) => {
    try {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      const f = path.join(ROOT, path.normalize(p).replace(/^(\.\.[\/\\])+/, ""));
      if (!(await stat(f)).isFile()) throw 0;
      res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream", "cache-control": "no-store" });
      res.end(await readFile(f));
    } catch { res.writeHead(404); res.end("404"); }
  });
  await new Promise((r) => server.listen(4179, "127.0.0.1", r));
  const browser = await chromium.launch();
  const audit = [];
  for (const session of todo) {
    const [n, slug] = session;
    const nn = String(n).padStart(2, "0");
    const page = await browser.newPage();
    const file = path.join(ROOT, "es/clase", slug, "index.html");
    await page.goto(`http://127.0.0.1:4179/es/clase/${slug}/`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(600);
    const chapters = await page.evaluate(extractChapters);
    await page.close();
    const html = bookHtml(session, chapters);
    const chapterText = chapters.join("\n").replace(/data:image[^"']+/g, "DATA");
    const leaks = LEAK_PATTERNS.filter(([re]) => re.test(chapterText)).map(([, label]) => label);
    // Fused-label audit: visible text with inline tags stripped without a
    // space (as rendered) must not contain ALL-CAPS+Capitalized or
    // digit+Capitalized fusions («CIENCIAVida», «0/16Tu»).
    const visible = chapterText
      .replace(/<\/?(p|div|section|article|li|h[1-6]|tr|td|th|figure|figcaption|aside|ol|ul|table)(\s[^>]*)?>/gi, "\n")
      .replace(/<[^>]+>/g, "");
    const fused = visible.match(/\b[A-ZÁÉÍÓÚÑ]{3,}[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+|\d\/\d+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+/g) || [];
    if (fused.length) leaks.push("fused labels: " + [...new Set(fused)].join(", "));
    const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
    const arabic = (html.match(/book-ar-label/g) || []).length;
    const photos = (html.match(/<figure[ >]/g) || []).length;
    const credits = (html.match(/Foto: [^<]*· Pexels/g) || []).length;
    audit.push({ session: n, slug, bytes: Buffer.byteLength(html), words, arabicBlocks: arabic, photos, credits, leaks,
      chapterChars: chapters.map((c) => c.replace(/<[^>]+>/g, " ").trim().length) });
    console.log(`S${nn} ${slug}: ${words} words, ${arabic} Arabic blocks, ${photos} photos (${credits} credited), leaks: ${leaks.join(", ") || "none"}`);
    if (leaks.length) process.exitCode = 1;
    if (!checkOnly) {
      const dir = path.join(ROOT, "sesiones/b1/b1-1", nn, "libro");
      await mkdir(dir, { recursive: true });
      await writeFile(path.join(dir, "index.html"), html);
      if (wantPdf) {
        const pdfPage = await browser.newPage();
        await pdfPage.goto(`http://127.0.0.1:4179/sesiones/b1/b1-1/${nn}/libro/`, { waitUntil: "networkidle" }).catch(() => {});
        await pdfPage.waitForTimeout(800);
        await pdfPage.emulateMedia({ media: "print" });
        await pdfPage.pdf({
          path: path.join(dir, "libro.pdf"),
          format: "A4",
          printBackground: true,
          displayHeaderFooter: true,
          headerTemplate: `<div style="width:100%;font-family:Archivo,system-ui,sans-serif;font-size:8.5pt;color:#5A6B7C;padding:0 17mm;display:flex;justify-content:space-between"><span>Spanish with Mo · B1.1 · Sesión ${n} · ${esc(session[2])}</span><span>Libro de estudio</span></div>`,
          footerTemplate: `<div style="width:100%;font-family:Archivo,system-ui,sans-serif;font-size:8.5pt;color:#5A6B7C;padding:0 17mm;display:flex;justify-content:space-between"><span>© 2026 Spanish with Mo</span><span>Página <span class="pageNumber"></span> de <span class="totalPages"></span></span></div>`,
          margin: { top: "19mm", bottom: "21mm", left: "17mm", right: "17mm" },
        });
        await pdfPage.close();
        console.log(`S${nn} libro.pdf written`);
      }
    }
  }
  await browser.close();
  server.close();
  const evidenceDir = path.join(ROOT, "..", "your_files", "swm-pass4-two-modes");
  await mkdir(evidenceDir, { recursive: true });
  await writeFile(path.join(evidenceDir, "book-audit.json"), JSON.stringify(audit, null, 2));
  console.log("Audit:", path.join(evidenceDir, "book-audit.json"));
}

main().catch((err) => { console.error(err); process.exit(1); });
