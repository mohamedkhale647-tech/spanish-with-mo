/* swm-redirect-lang-visible-20261229
   Las páginas de entrada/redirección y el 404 respetan el idioma guardado
   (swm_lang) igual que el resto del sitio: EN o árabe egipcio con RTL.
   Un valor ausente o inválido deja el español original intacto. El observador
   cubre los mensajes dinámicos de /app/ (comprobando / llevando / fallo)
   sin tocar rutas, auth ni handlers. */
(function () {
  "use strict";
  var lang = "";
  try { lang = localStorage.getItem("swm_lang") || ""; } catch (e) {}
  if (lang !== "en" && lang !== "ar") return;

  var D = {
    en: {
      "Spanish with Mo · Página no encontrada": "Spanish with Mo · Page not found",
      "Esta página no existe": "This page does not exist",
      "El enlace puede estar mal escrito o la página ya no está aquí. Vuelve al inicio o mira los niveles para seguir aprendiendo.": "The link may be misspelled or the page is no longer here. Go back home or look at the levels to keep learning.",
      "Volver al inicio": "Back to home",
      "Ver niveles": "See levels",
      "Entrar": "Log in",
      "Tu cuenta": "Your account",
      "Comprobando tu cuenta…": "Checking your account…",
      "Reintentar": "Retry",
      "Mi panel": "My dashboard",
      "Te estamos llevando…": "Taking you there…",
      "Te estamos llevando a la página correcta…": "Taking you to the right page…",
      "Este subnivel aún no está abierto. Te estamos llevando a su página…": "This sublevel is not open yet. Taking you to its page…",
      "No se pudo comprobar tu cuenta. No significa que no tengas sesión ni acceso: puede ser tu conexión. Pulsa «Reintentar» o entra otra vez.": "We could not check your account. It does not mean you have no session or access: it may be your connection. Press “Retry” or log in again.",
      "Panel del profesor": "Teacher dashboard",
      "Clases": "Classes",
      "Expresiones": "Expressions",
      "Gestión de alumnos": "Student Management",
      "Solicitudes": "Requests",
      "Alumnos": "Students",
      "Inicio": "Home",
      "B1.1 activo": "Active B1.1",
      "Abrir panel del profesor →": "Open teacher dashboard →",
      "Abrir clases →": "Open classes →",
      "Abrir expresiones →": "Open expressions →",
      "Abrir gestión de alumnos →": "Open student management →",
      "Abrir solicitudes →": "Open requests →"
    },
    ar: {
      "Spanish with Mo · Página no encontrada": "Spanish with Mo · الصفحة مش موجودة",
      "Esta página no existe": "الصفحة دي مش موجودة",
      "El enlace puede estar mal escrito o la página ya no está aquí. Vuelve al inicio o mira los niveles para seguir aprendiendo.": "ممكن الرابط مكتوب غلط أو الصفحة ما بقتش هنا. ارجع للرئيسية أو شوف المستويات وكمّل تعلّم.",
      "Volver al inicio": "ارجع للرئيسية",
      "Ver niveles": "شوف المستويات",
      "Entrar": "دخول",
      "Tu cuenta": "حسابك",
      "Comprobando tu cuenta…": "بنتأكد من حسابك…",
      "Reintentar": "حاول تاني",
      "Mi panel": "لوحتي",
      "Te estamos llevando…": "بنوديك هناك…",
      "Te estamos llevando a la página correcta…": "بنوديك للصفحة الصح…",
      "Este subnivel aún no está abierto. Te estamos llevando a su página…": "المستوى الفرعي ده لسه ما اتفتحش. بنوديك لصفحته…",
      "No se pudo comprobar tu cuenta. No significa que no tengas sesión ni acceso: puede ser tu conexión. Pulsa «Reintentar» o entra otra vez.": "ما قدرناش نتأكد من حسابك. ده مش معناه إن مفيش جلسة دخول أو وصول: ممكن تكون المشكلة في الاتصال. دوس «حاول تاني» أو ادخل من جديد.",
      "Panel del profesor": "لوحة المدرس",
      "Clases": "الحصص",
      "Expresiones": "تعبيرات",
      "Gestión de alumnos": "إدارة الطلاب",
      "Solicitudes": "الطلبات",
      "Alumnos": "الطلاب",
      "Inicio": "الرئيسية",
      "B1.1 activo": "B1.1 النشط",
      "Abrir panel del profesor →": "افتح لوحة المدرس ←",
      "Abrir clases →": "افتح الحصص ←",
      "Abrir expresiones →": "افتح التعبيرات ←",
      "Abrir gestión de alumnos →": "افتح إدارة الطلاب ←",
      "Abrir solicitudes →": "افتح الطلبات ←"
    }
  }[lang];

  function tr(raw) {
    var s = String(raw || "").replace(/\s+/g, " ").trim();
    if (!s) return null;
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    var m = /^Sesión (\d+) · Próximamente$/.exec(s);
    if (m) return lang === "ar" ? "جلسة " + m[1] + " · قريبًا" : "Session " + m[1] + " · Coming soon";
    m = /^Spanish with Mo · ([A-B]\d\.\d) · Sesión (\d+) · Próximamente$/.exec(s);
    if (m) return lang === "ar"
      ? "Spanish with Mo · " + m[1] + " · جلسة " + m[2] + " · قريبًا"
      : "Spanish with Mo · " + m[1] + " · Session " + m[2] + " · Coming soon";
    m = /^Ver ([A-B]\d\.\d) →$/.exec(s);
    if (m) return lang === "ar" ? "شوف " + m[1] + " ←" : "See " + m[1] + " →";
    m = /^(Panel del profesor|Clases|Expresiones) · Spanish with Mo$/.exec(s);
    if (m) return D[m[1]] + " · Spanish with Mo";
    m = /^Spanish with Mo · (Alumnos|Panel del profesor)$/.exec(s);
    if (m) return "Spanish with Mo · " + D[m[1]];
    return null;
  }

  function paintText(node) {
    if (!node || node.nodeType !== 3) return;
    var parent = node.parentNode;
    if (parent && /^(SCRIPT|STYLE|TEXTAREA)$/.test(parent.nodeName)) return;
    var v = node.nodeValue || "";
    var r = tr(v);
    if (r == null || r === v.trim()) return;
    var m = /^(\s*)[\s\S]*?(\s*)$/.exec(v);
    node.nodeValue = (m ? m[1] : "") + r + (m ? m[2] : "");
  }

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { paintText(node); return; }
    if (node.nodeType !== 1) return;
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  function paint() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    var t = tr(document.title);
    if (t) document.title = t;
    if (document.body) walk(document.body);
  }

  paint();
  if (window.MutationObserver && document.body) {
    var busy = false;
    new MutationObserver(function (records) {
      if (busy) return;
      busy = true;
      try {
        records.forEach(function (rec) {
          if (rec.type === "characterData") paintText(rec.target);
          else rec.addedNodes.forEach(walk);
        });
      } finally { busy = false; }
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
})();
