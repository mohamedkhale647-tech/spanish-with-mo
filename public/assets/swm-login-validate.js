/* D80.1 login/access (2027-01-02): validacion pura correo/telefono.
   Sin prefijo se asume +20 (Egipto). Ningun estado "enviado" vive
   aqui: eso solo lo confirma el proveedor en swm-pages.js. */
export function normalizePhone(v) {
  let x = String(v || "").trim().replace(/[\s\-()]/g, "");
  if (x.startsWith("00")) x = "+" + x.slice(2);
  if (/^01[0125]\d{8}$/.test(x)) x = "+20" + x.slice(1);       // EG local 01xxxxxxxxx
  else if (/^1[0125]\d{8}$/.test(x)) x = "+20" + x;            // EG sin 0 ni prefijo
  return /^\+[1-9]\d{7,14}$/.test(x) ? x : "";
}
export function classifyIdentifier(raw) {
  const v = String(raw || "").trim();
  if (!v) return { ok: false, kind: null, error: "Escribe tu correo o tu teléfono." };
  if (v.includes("@")) {
    const email = v.toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 254
      ? { ok: true, kind: "email", value: email }
      : { ok: false, kind: "email", error: "Ese correo no es válido. Escríbelo como tu@correo.com." };
  }
  const digits = v.replace(/[\s\-()]/g, "");
  if (!/^\+?\d+$/.test(digits))
    return { ok: false, kind: "phone", error: "Escribe tu correo, o tu teléfono solo con números. Sin prefijo usamos +20: por ejemplo 0100 123 4567." };
  const phone = normalizePhone(v);
  if (phone) {
    if (phone.startsWith("+20") && !/^\+201[0125]\d{8}$/.test(phone))
      return { ok: false, kind: "phone", error: "Ese teléfono de Egipto no es válido: después de +20 van 10 números y empieza por 10, 11, 12 o 15." };
    return { ok: true, kind: "phone", value: phone };
  }
  const n = digits.replace(/^\+/, "").length;
  return { ok: false, kind: "phone", error: n < 10
    ? "Ese teléfono es demasiado corto. Sin prefijo usamos +20: escribe tus 11 números, por ejemplo 0100 123 4567."
    : "Ese teléfono es demasiado largo. Revísalo: sin prefijo usamos +20, por ejemplo 0100 123 4567." };
}
export function safeNext(v) {
  return typeof v === "string" && v.length <= 512 && v.startsWith("/") && !v.startsWith("//") &&
    !/[\\\s\u0000-\u001f\u007f]/.test(v) &&
    !/^\/(?:login|register|forgot-password|reset-password|mfa|api)(?:\/|\?|#|$)/.test(v) ? v : null;
}
export function validOtp(v) { return /^\d{6}$/.test(String(v || "").replace(/\s/g, "")); }
