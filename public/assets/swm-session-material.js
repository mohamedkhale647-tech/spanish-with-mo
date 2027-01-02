/* D49B · Material de la sesión (PDF) desde la fuente canonical.
   One owner for student session-material download. It reads the rendered
   same-origin lesson, removes hidden answers/teacher material/controls,
   and builds a real A4 PDF locally. No external service, no student data
   leaves the browser, no generated image/content. Photos and Arabic
   support remain in the online session; captions/credits are retained. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.SWMSessionMaterial = api;
  if (typeof document !== "undefined") api.bind(document);
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";
  const SECTION_NAMES = ["Escucha", "Gramática", "Vídeo", "Vocabulario y lectura", "Conversación", "Práctica", "Cierre"];
  const SECTION_MINUTES = [15, 30, 15, 20, 25, 10, 5];

  function decodeEntities(s) {
    return String(s || "")
      .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
      .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
      .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
  }
  function cleanText(s) {
    return decodeEntities(String(s || "").replace(/<[^>]+>/g, " "))
      .replace(/\s+/g, " ").trim();
  }
  function removeBlocks(html, pattern) {
    let out = html, prev;
    do { prev = out; out = out.replace(pattern, " "); } while (out !== prev);
    return out;
  }
  function sanitizeHtml(html) {
    let out = String(html || "");
    out = out.replace(/<!--[\s\S]*?-->/g, " ");
    out = removeBlocks(out, /<(script|style|nav|header|footer|form|button|iframe|video|audio|svg|select|textarea)\b[^>]*>[\s\S]*?<\/\1\s*>/gi);
    out = out.replace(/<(input|img|source|track)\b[^>]*>/gi, " ");
    // Hidden answers and teacher-only material never enter the student PDF.
    out = removeBlocks(out, /<details\b[^>]*class="[^"]*\bresp\b[^"]*"[^>]*>[\s\S]*?<\/details\s*>/gi);
    // D57: some canonical sections hand-write answer details without
    // class="resp" (S07 01/02 leaked Modelo: into the student PDF).
    // The summary label is the contract, not only the class.
    out = out.replace(/<details\b[^>]*>\s*<summary\b[^>]*>\s*Ver opciones[\s\S]*?<\/summary>([\s\S]*?)<\/details\s*>/gi,
      (m, inner) => inner.replace(/<([a-z][\w-]*)\b[^>]*class="[^"]*\bretro\b[^"]*"[^>]*>[\s\S]*?<\/\1\s*>/gi, " "));
    out = removeBlocks(out, /<details\b[^>]*>\s*<summary\b[^>]*>\s*(?:Ver respuesta|Ver la frase|Mostrar la frase|¿Cómo hablo|بالعربي)[\s\S]*?<\/details\s*>/gi);
    out = removeBlocks(out, /<([a-z][\w-]*)\b[^>]*class="[^"]*\b(?:resp|pv-respuesta|respuesta|respuesta-esperada|teacher|guia-mohamed|panel-profesor)\b[^"]*"[^>]*>[\s\S]*?<\/\1\s*>/gi);
    out = removeBlocks(out, /<([a-z][\w-]*)\b[^>]*(?:data-teacher|data-answer|aria-hidden="true"|hidden(?:\s|>))[^>]*>[\s\S]*?<\/\1\s*>/gi);
    // Arabic support stays online: the embedded PDF font is WinAnsi and
    // silently dropping glyphs inside a sentence would be worse than a
    // clearly labelled Spanish print material.
    out = removeBlocks(out, /<([a-z][\w-]*)\b[^>]*\blang="ar"[^>]*>[\s\S]*?<\/\1\s*>/gi);
    return out;
  }
  function sectionChunks(html) {
    const starts = [];
    const re = /<section\b[^>]*\bid="s([1-7])"[^>]*>/gi;
    let m;
    while ((m = re.exec(html))) starts.push({ n: +m[1], index: m.index });
    if (!starts.length) return [{ n: 0, html }];
    return starts.map((s, i) => ({ n: s.n, html: html.slice(s.index, starts[i + 1] ? starts[i + 1].index : html.length) }));
  }
  function blocksFromHtml(html, title) {
    const clean = sanitizeHtml(html);
    const blocks = [
      { kind: "title", text: title || "Material de la sesión" },
      { kind: "meta", text: "B1.1 · Clase en directo por Zoom · 120 minutos · 7 pasos" },
      { kind: "body", text: "Objetivo: hablar en español con la estructura de hoy. Preguntar, escuchar y resumir, responder. Las respuestas ocultas y las notas del profesor no están en este material." },
      { kind: "body", text: "Las fotos y la ayuda en árabe siguen en tu sesión en línea. Aquí quedan el texto, las preguntas, el vocabulario y los créditos de foto." },
    ];
    const seenLong = new Set();
    for (const chunk of sectionChunks(clean)) {
      if (chunk.n) blocks.push({ kind: "section", text: `0${chunk.n} · ${SECTION_NAMES[chunk.n - 1]} · ${SECTION_MINUTES[chunk.n - 1]} min` });
      const tagRe = /<(h2|h3|h4|p|li|td|th|figcaption|blockquote)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
      let m, last = "";
      while ((m = tagRe.exec(chunk.html))) {
        const text = cleanText(m[2]);
        if (!text || text.length < 2 || text === last) continue;
        if (/^(Ver respuesta esperada|Guía de Mohamed|Presentar|Panel|Libro|Repaso PDF)$/i.test(text)) continue;
        if (/Ver respuesta esperada|Guía de Mohamed/i.test(text) && text.length < 80) continue;
        const key = chunk.n + ":" + text.toLowerCase();
        if (text.length > 48 && seenLong.has(key)) continue;
        if (text.length > 48) seenLong.add(key);
        last = text;
        blocks.push({ kind: /^h[234]$/.test(m[1]) ? "heading" : (m[1] === "figcaption" ? "caption" : "body"), text });
        if (blocks.length >= 1400) break;
      }
      if (blocks.length >= 1400) break;
    }
    blocks.push({ kind: "section", text: "Salida de la sesión" });
    blocks.push({ kind: "body", text: "Escribe tus 3 frases corregidas y graba 1 minuto hablando. En la próxima sesión recuperamos tu reto al empezar." });
    return blocks;
  }
  function pdfText(s) {
    const map = { "—": "-", "–": "-", "“": '"', "”": '"', "‘": "'", "’": "'", "…": "...", "·": "-", "→": "->", "←": "<-", "↺": "", "▶": "", "⏸": "" };
    return String(s || "").replace(/[—–“”‘’…·→←↺▶⏸]/g, c => map[c] || "")
      .replace(/[^\x00-\xFF]/g, "")
      .replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
  }
  function wrap(text, max) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = []; let cur = "";
    for (const w of words) {
      if ((cur + " " + w).trim().length > max && cur) { lines.push(cur); cur = w; }
      else cur = (cur + " " + w).trim();
      while (cur.length > max) { lines.push(cur.slice(0, max)); cur = cur.slice(max); }
    }
    if (cur) lines.push(cur);
    return lines.length ? lines : [""];
  }
  function buildPdfBytes(blocks, title) {
    const pages = []; let ops = [], y = 0;
    function page() {
      ops = []; pages.push(ops);
      ops.push("0.06 0.15 0.27 rg 0 776 595 66 re f");
      ops.push("1 1 1 rg BT /F2 15 Tf 48 812 Td (Spanish with Mo) Tj ET");
      ops.push("0.79 0.60 0.18 rg 48 776 499 3 re f");
      ops.push("1 1 1 rg BT /F1 10 Tf 48 792 Td (Material de la sesion - B1.1) Tj ET");
      y = 744;
    }
    function line(text, size, bold, navy, indent) {
      if (y < 58) page();
      const color = navy ? "0.06 0.15 0.27" : "0.14 0.20 0.27";
      ops.push(`${color} rg BT /${bold ? "F2" : "F1"} ${size} Tf ${48 + (indent || 0)} ${y} Td (${pdfText(text)}) Tj ET`);
      y -= size + 7;
    }
    page();
    for (const b of blocks || []) {
      if (b.kind === "title") { wrap(b.text, 42).forEach(t => line(t, 21, true, true)); y -= 4; }
      else if (b.kind === "meta") { wrap(b.text, 78).forEach(t => line(t, 11, true, false)); y -= 6; }
      else if (b.kind === "section") { y -= 10; if (y < 110) page(); wrap(b.text, 58).forEach(t => line(t, 15, true, true)); y -= 2; }
      else if (b.kind === "heading") { y -= 4; wrap(b.text, 68).forEach(t => line(t, 12, true, true)); }
      else if (b.kind === "caption") { wrap(b.text, 92).forEach(t => line(t, 9, false, false, 8)); }
      else { wrap(b.text, 88).forEach(t => line(t, 11, false, false)); y -= 3; }
    }
    pages.forEach((p, i) => {
      p.push(`0.32 0.40 0.48 rg BT /F1 9 Tf 48 34 Td (${pdfText(title || "Spanish with Mo")}) Tj ET`);
      p.push(`0.32 0.40 0.48 rg BT /F1 9 Tf 500 34 Td (Pagina ${i + 1} de ${pages.length}) Tj ET`);
    });
    const objs = []; const offsets = [];
    const obj = s => { objs.push(s); return objs.length; };
    const font1 = obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
    const font2 = obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
    const pageIds = pages.map(p => {
      const stream = p.join("\n");
      const content = obj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      return obj(`<< /Type /Page /Parent PAGES /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${font1} 0 R /F2 ${font2} 0 R >> >> /Contents ${content} 0 R >>`);
    });
    const pagesId = obj(`<< /Type /Pages /Kids [${pageIds.map(id => id + " 0 R").join(" ")}] /Count ${pageIds.length} >>`);
    for (let i = 0; i < objs.length; i++) objs[i] = objs[i].replace("PAGES", pagesId + " 0 R");
    const catalog = obj(`<< /Type /Catalog /Pages ${pagesId} 0 R >>`);
    let out = "%PDF-1.4\n";
    objs.forEach((o, i) => { offsets[i] = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    offsets.forEach(o => { out += String(o).padStart(10, "0") + " 00000 n \n"; });
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R >>\nstartxref\n${xref}\n%%EOF`;
    const bytes = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return bytes;
  }
  async function renderedLessonHtml(slug) {
    const url = `/es/clase/${slug}/`;
    if (typeof document !== "undefined") {
      try {
        const html = await new Promise((resolve, reject) => {
          const frame = document.createElement("iframe");
          frame.hidden = true; frame.setAttribute("aria-hidden", "true");
          frame.setAttribute("sandbox", "allow-same-origin allow-scripts");
          const timer = setTimeout(() => { frame.remove(); reject(new Error("timeout")); }, 15000);
          frame.onload = () => setTimeout(() => {
            try {
              const doc = frame.contentDocument;
              const text = doc && doc.documentElement ? doc.documentElement.outerHTML : "";
              clearTimeout(timer); frame.remove();
              if (text.length > 1000) resolve(text); else reject(new Error("empty"));
            } catch (e) { clearTimeout(timer); frame.remove(); reject(e); }
          }, 700);
          frame.src = url;
          document.body.appendChild(frame);
        });
        return html;
      } catch (_) { /* fall through to same-origin fetch */ }
    }
    const res = await fetch(url, { credentials: "same-origin" });
    if (!res.ok) throw new Error("lesson-" + res.status);
    return res.text();
  }
  async function download(button) {
    const slug = button.getAttribute("data-session-slug");
    const title = button.getAttribute("data-session-title") || "Material de la sesión";
    const status = document.getElementById(button.getAttribute("aria-describedby") || "");
    const say = t => { if (status) status.textContent = t; };
    if (!slug || button.getAttribute("aria-busy") === "true") return;
    button.setAttribute("aria-busy", "true"); button.disabled = true;
    say("Creando tu material PDF…");
    try {
      const html = await renderedLessonHtml(slug);
      const blocks = blocksFromHtml(html, title);
      if (blocks.length < 12) throw new Error("material-incompleto");
      const bytes = buildPdfBytes(blocks, title);
      const blob = new Blob([bytes], { type: "application/pdf" });
      if (!blob.size) throw new Error("pdf-vacio");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = `material-${slug}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      say("Se abrió la descarga del material PDF: revisa tus descargas.");
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (_) {
      say("No se pudo crear el material PDF. Inténtalo otra vez.");
    } finally {
      button.removeAttribute("aria-busy"); button.disabled = false;
    }
  }
  function bind(doc) {
    const run = () => doc.querySelectorAll("[data-swm-session-material]").forEach(btn => {
      if (btn.dataset.swmMaterialBound) return;
      btn.dataset.swmMaterialBound = "1";
      btn.addEventListener("click", () => download(btn));
    });
    if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", run); else run();
  }
  return { SECTION_NAMES, SECTION_MINUTES, sanitizeHtml, blocksFromHtml, buildPdfBytes, download, bind };
});
