/* Asistente de preguntas frecuentes. Busca la respuesta en config/asistente.js por palabras clave.
   Funciona dentro del navegador: lo que se escribe no se envía, no se guarda y no se mide. */
(function () {
  "use strict";
  var cfg = window.GBW.config, guion = window.GBW.asistente, msj = window.GBW.mensajes, medir = window.GBW.analitica.registrar;
  var $ = function (id) { return document.getElementById(id); };
  var panel = $("asistente"), boton = $("abrir-asistente"), lista = $("asistente-mensajes"), sugeridos = $("asistente-temas");
  var form = $("asistente-form"), campo = $("asistente-pregunta");
  if (!guion || !panel || !panel.show) return;

  /* Búsqueda */
  function normalizar(t) {
    return " " + String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
  }
  function tiene(texto, palabra) { return texto.indexOf(" " + palabra + (palabra.length < 5 ? " " : "")) >= 0; }
  function puntaje(texto, claves) {
    return claves.reduce(function (total, c) {
      if (c.indexOf("+") > 0) return total + (c.split("+").every(function (p) { return tiene(texto, p); }) ? 8 : 0);
      if (c.indexOf(" ") > 0) return total + (texto.indexOf(" " + c) >= 0 ? 4 : 0);
      return total + (tiene(texto, c) ? 2 : 0);
    }, 0);
  }
  function buscar(pregunta) {
    var texto = normalizar(pregunta);
    var orden = guion.temas.map(function (t) { return { tema: t, p: puntaje(texto, t.claves) }; })
      .filter(function (x) { return x.p > 0; }).sort(function (a, b) { return b.p - a.p; });
    if (orden.some(function (x) { return !x.tema.general; })) orden = orden.filter(function (x) { return !x.tema.general; });
    if (orden.length) return { temas: orden.filter(function (x) { return x.p === orden[0].p; }).slice(0, 3).map(function (x) { return x.tema; }) };
    return { temas: [], cortesia: guion.cortesias.filter(function (c) { return puntaje(texto, c.claves) > 0; })[0] };
  }
  function tema(id) { return guion.temas.filter(function (t) { return t.id === id; })[0]; }

  /* Mensajes: siempre con textContent, nunca como HTML */
  function completar(t) {
    return t.replace("{whatsapp}", cfg.whatsappVisible).replace("{correo}", cfg.correo)
      .replace("{telefonos}", cfg.telefonos.map(function (x) { return x.nombre + " (" + x.visible + ")"; }).join(" o a "));
  }
  function crear(etiqueta, clase, texto) {
    var e = document.createElement(etiqueta);
    if (clase) e.className = clase;
    if (texto) e.textContent = texto;
    return e;
  }
  function agregar(quien, parrafos, enlaces) {
    var m = crear("div", "globo " + quien);
    m.appendChild(crear("span", "oculto", quien === "visitante" ? "Usted:" : "Asistente:"));
    parrafos.filter(function (p) { return cfg.correo || p.indexOf("{correo}") < 0; }).forEach(function (p) { m.appendChild(crear("p", "", quien === "visitante" ? p : completar(p))); });
    if (enlaces && enlaces.length) {
      var fila = crear("div", "globo-enlaces");
      enlaces.forEach(function (e) { fila.appendChild(enlace(e)); });
      m.appendChild(fila);
    }
    lista.appendChild(m);
    return m;
  }
  function enlace(e) {
    var a = crear("a", "", e.texto);
    a.href = e.href || "#conversacion";
    if (/^https/.test(a.getAttribute("href"))) a.rel = "noopener";
    if (e.necesidad) a.dataset.necesidad = e.necesidad; // conversacion.js abre el formulario con ese servicio marcado
    if (e.accion === "reunion") a.setAttribute("data-reunion", "");
    if (e.accion === "whatsapp") {
      a.href = msj.enlaceWhatsApp(e.mensaje || cfg.mensajes.general);
      a.target = "_blank"; a.rel = "noopener";
      a.dataset.evento = "whatsapp_clic"; a.dataset.origen = "asistente";
    }
    return a;
  }
  function ofrecer(ids) {
    sugeridos.textContent = "";
    ids.map(tema).filter(Boolean).forEach(function (t) {
      var b = crear("button", "", t.pregunta);
      b.type = "button"; b.dataset.tema = t.id;
      sugeridos.appendChild(b);
    });
  }
  function mostrar(m) { lista.scrollTop = m.offsetTop - lista.offsetTop - 12; } // la pregunta queda arriba y la respuesta se lee completa

  function responderTema(t) {
    agregar("firma", t.respuesta, t.enlaces);
    ofrecer(t.sigue || guion.inicio);
    medir("asistente_tema", { tema: t.id });
  }
  function responder(pregunta) {
    var r = buscar(pregunta);
    if (/\d[\d\s.-]{6,}\d|\S@\S/.test(pregunta)) agregar("firma", [guion.sinDatos]);
    if (r.temas.length === 1) return responderTema(r.temas[0]);
    if (r.temas.length) { agregar("firma", [guion.variosTemas]); return ofrecer(r.temas.map(function (t) { return t.id; })); }
    if (r.cortesia) { agregar("firma", [r.cortesia.respuesta]); return ofrecer(guion.inicio); }
    agregar("firma", [guion.sinRespuesta], [{ texto: "Preguntar por WhatsApp", accion: "whatsapp", mensaje: guion.consulta + msj.limpiar(pregunta) }]);
    ofrecer(guion.inicio);
    medir("asistente_sin_respuesta", {});
  }

  /* Abrir y cerrar. En el celular ocupa la pantalla y atrapa el foco; en el computador convive con la página */
  var celular = window.matchMedia("(max-width:620px)"), origen = boton;
  function abrir(desde) {
    if (panel.open) return;
    origen = desde || boton;
    if (!lista.childElementCount) { agregar("firma", [guion.saludo]); ofrecer(guion.inicio); }
    if (celular.matches) { panel.showModal(); $("asistente-titulo").focus(); } // sin abrir el teclado de una vez
    else { panel.show(); campo.focus(); }
    boton.setAttribute("aria-expanded", "true");
    medir("asistente_abierto", {});
  }
  function cerrar(devolverFoco) {
    if (!panel.open) return;
    panel.close();
    if (devolverFoco) origen.focus({ preventScroll: true });
  }
  panel.addEventListener("close", function () { boton.setAttribute("aria-expanded", "false"); });
  panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); cerrar(true); } });
  $("cerrar-asistente").addEventListener("click", function () { cerrar(true); });
  boton.addEventListener("click", function () { if (panel.open) cerrar(true); else abrir(boton); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-asistente]"), function (b) {
    b.hidden = false;
    b.addEventListener("click", function () { abrir(b); });
  });
  boton.hidden = false;

  sugeridos.addEventListener("click", function (e) {
    var b = e.target.closest("[data-tema]");
    if (!b) return;
    var t = tema(b.dataset.tema), m = agregar("visitante", [t.pregunta]);
    responderTema(t);
    mostrar(m);
    if (sugeridos.firstChild) sugeridos.firstChild.focus({ preventScroll: true });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var pregunta = campo.value.trim();
    if (!pregunta) { campo.focus(); return; }
    var m = agregar("visitante", [pregunta]);
    campo.value = "";
    responder(pregunta);
    mostrar(m);
  });
  /* Los enlaces a secciones de esta página cierran el panel para dejar ver el destino */
  lista.addEventListener("click", function (e) {
    var a = e.target.closest("a");
    if (a && a.getAttribute("href").charAt(0) === "#") cerrar(false);
  });

  /* Fuera de la portada queda solo el ícono, para no tapar el contenido */
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    boton.classList.toggle("compacto", !es[es.length - 1].isIntersecting);
  }, { rootMargin: "-40% 0px 0px" }).observe($("inicio"));

  /* En contacto el botón se retira: allí están el formulario y los canales directos */
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
    boton.classList.toggle("retirado", es[es.length - 1].isIntersecting);
  }, { rootMargin: "0px 0px -25%" }).observe($("contacto"));
})();
