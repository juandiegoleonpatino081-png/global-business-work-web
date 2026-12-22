/* Movimiento: revelado al desplazarse, titulares por palabras, línea de avance y reflejo de los paneles.
   Si el visitante pide movimiento reducido o el navegador no tiene IntersectionObserver, no se agrega
   la clase .anima y todo queda visible desde el inicio. La aurora está en aurora.js. */
(function () {
  "use strict";
  var raiz = document.documentElement, progreso = document.getElementById("progreso");
  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var todos = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  if (reducido || !("IntersectionObserver" in window)) return;

  /* Separa un titular en palabras. Los espacios quedan entre ellas: el texto se lee y se copia igual */
  function separar(el) {
    var palabras = el.textContent.trim().split(/\s+/);
    el.textContent = "";
    return palabras.map(function (t, i) {
      var s = document.createElement("span");
      s.className = "palabra"; s.textContent = t; s.style.setProperty("--i", i);
      if (i) el.appendChild(document.createTextNode(" "));
      el.appendChild(s);
      return s;
    });
  }
  todos("[data-palabras]").forEach(separar);
  var tesis = document.querySelector(".tesis"), frase = tesis ? separar(tesis) : [];
  raiz.classList.add("anima");

  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } });
  }, { rootMargin: "0px 0px -10%" });
  todos(".revela, .hebras, [data-palabras]").forEach(function (el) { io.observe(el); });

  /* El giro se detiene cuando la portada no está a la vista */
  var grabado = document.getElementById("grabado"), portada = document.getElementById("inicio"), enPortada = true;
  new IntersectionObserver(function (es) {
    enPortada = es[es.length - 1].isIntersecting;
    grabado.classList.toggle("pausa", !enPortada);
  }).observe(portada);

  /* Lo que depende del desplazamiento se calcula una sola vez por cuadro */
  var pendiente = false, encendidas = 0;
  function alDesplazar() {
    pendiente = false;
    var alto = window.innerHeight, total = raiz.scrollHeight - alto;
    progreso.style.transform = "scaleX(" + (total > 0 ? Math.min(1, window.scrollY / total) : 0).toFixed(4) + ")";
    if (enPortada) grabado.style.setProperty("--avance", Math.min(1.2, window.scrollY / alto).toFixed(3));
    if (encendidas < frase.length) {
      /* La frase se enciende mientras sube del 88 % al 50 % de la pantalla, y ya no se apaga */
      var avance = (alto * 0.88 - tesis.getBoundingClientRect().top) / (alto * 0.38);
      var hasta = Math.min(frase.length, Math.ceil(avance * frase.length));
      for (; encendidas < hasta; encendidas++) frase[encendidas].classList.add("encendida");
    }
  }
  function pedir() { if (!pendiente) { pendiente = true; requestAnimationFrame(alDesplazar); } }
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", pedir);
  alDesplazar();

  /* Con mouse: el reflejo sigue el cursor sobre cada panel, y las tarjetas se inclinan hacia él */
  if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  todos(".valores > div, .pasos li, .frentes li, .frases, .canales").forEach(function (panel) {
    var inclina = panel.matches(".valores > div, .pasos li"), cuadro = 0, ev = null;
    panel.addEventListener("pointermove", function (e) {
      ev = e;
      if (cuadro) return;
      cuadro = requestAnimationFrame(function () {
        cuadro = 0;
        if (!ev) return;
        var r = panel.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
        panel.style.setProperty("--mx", x.toFixed(0) + "px"); panel.style.setProperty("--my", y.toFixed(0) + "px");
        if (!inclina) return;
        panel.style.setProperty("--ex", (0.5 - y / r.height).toFixed(2));
        panel.style.setProperty("--ey", (x / r.width - 0.5).toFixed(2));
        panel.style.setProperty("--giro", "5deg");
      });
    }, { passive: true });
    panel.addEventListener("pointerleave", function () { ev = null; panel.style.setProperty("--giro", "0deg"); });
  });
})();
