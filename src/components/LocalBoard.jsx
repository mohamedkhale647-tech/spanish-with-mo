import { useEffect, useRef, useState } from "react";

// Private scratch board for one student. Drawn on this device only: nothing is saved or sent anywhere.
const COLS = [["#111111", "Negro"], ["#C0392B", "Rojo"], ["#0E3A6E", "Azul"]];

export default function LocalBoard() {
  const [open, setOpen] = useState(false), [col, setCol] = useState(COLS[0][0]);
  const cv = useRef(null), drawing = useRef(false), last = useRef(null), colRef = useRef(col);
  colRef.current = col;
  useEffect(() => {
    if (!open) return;
    const c = cv.current; if (!c) return;
    const fit = () => { const r = c.getBoundingClientRect(); if (c.width !== Math.round(r.width) || c.height !== Math.round(r.height)) { c.width = Math.round(r.width); c.height = Math.round(r.height); } };
    fit();
    const prev = document.body.style.overflow; document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [open]);
  const pos = (e) => { const r = cv.current.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const down = (e) => { drawing.current = true; last.current = pos(e); cv.current.setPointerCapture?.(e.pointerId); };
  const move = (e) => {
    if (!drawing.current) return; const x = cv.current.getContext("2d"), p = pos(e), l = last.current;
    x.strokeStyle = colRef.current; x.lineWidth = 3; x.lineCap = "round"; x.beginPath(); x.moveTo(l[0], l[1]); x.lineTo(p[0], p[1]); x.stroke(); last.current = p;
  };
  const up = () => { drawing.current = false; };
  const clear = () => { const c = cv.current; c.getContext("2d").clearRect(0, 0, c.width, c.height); };
  return (
    <>
      <div className="no-print fixed inset-x-0 bottom-[64px] z-40 flex justify-center border-t bg-white py-2.5 lg:bottom-0" style={{ borderColor: "#E1DDCB" }}><button type="button" data-testid="board-open" onClick={() => setOpen(true)} className="rounded-full px-8 py-3 text-base font-extrabold tracking-wide text-white hover:opacity-90" style={{ background: "#0E3A6E" }}>ABRIR PIZARRA</button></div>
      {open && (
        <div data-testid="board" className="fixed inset-0 z-[100] flex flex-col bg-white">
          <div className="flex items-center gap-3 border-b px-3 py-2" style={{ borderColor: "#E1DDCB" }}>
            {COLS.map(([c, n]) => <button key={c} type="button" aria-label={n} data-testid={"board-color-" + n} onClick={() => setCol(c)} className="h-8 w-8 rounded-full" style={{ background: c, outline: col === c ? "3px solid #0E3A6E" : "none", outlineOffset: 2 }} />)}
            <button type="button" data-testid="board-clear" onClick={clear} className="ms-auto rounded-full border px-4 py-1.5 text-sm font-semibold" style={{ borderColor: "#0E3A6E", color: "#0E3A6E" }}>Borrar</button>
            <button type="button" data-testid="board-close" onClick={() => setOpen(false)} className="rounded-full px-4 py-1.5 text-sm font-bold text-white" style={{ background: "#0E3A6E" }}>Cerrar</button>
          </div>
          <canvas ref={cv} data-testid="board-canvas" className="min-h-0 flex-1" style={{ touchAction: "none", width: "100%" }} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        </div>
      )}
    </>
  );
}
