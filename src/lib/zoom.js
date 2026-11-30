// Fixed Zoom links given by the owner (29 Nov, 01:10). Do not change without his word.
export const ZOOM_A = "https://us05web.zoom.us/j/86912833622?pwd=VOQaQWpV4R7xSZfl3PwGH41Ce8oyiT.1";
export const ZOOM_B = "https://us05web.zoom.us/j/81051688497?pwd=llmLfsdtUMm3qCEAjWOoZa4YaFOg9x.1";
export const groupLetter = (g) => String(g || "").trim().toUpperCase().slice(-1);
// Group A and Group C use link 1, Group B uses link 2 (owner, 29 Nov 01:17).
export const groupZoom = (g) => (groupLetter(g) === "B" ? ZOOM_B : ZOOM_A);
