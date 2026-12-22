/* Historia de «Nosotros»: del desorden al orden, al ritmo del desplazamiento.
   - Un anillo 3D de líneas de luz rodea el mundo en la portada. Al bajar se inclina, se abre y queda como las
     columnas de un libro contable. Se dibuja en un lienzo fijo (#trazo). El logo nunca se gira ni se deforma.
   - Las piezas de vidrio llegan sueltas, se ordenan, reciben su fecha y su soporte, y se unen en un panel.
   - El desplazamiento es el del navegador: aquí solo se lee la posición.
   Sin JavaScript, con movimiento reducido o en pantallas muy bajas, la sección queda como texto y tarjetas. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var raiz = document.documentElement, historia = $("nosotros"), escena = $("escena"), grabado = $("grabado"), lienzo = $("trazo");
  if (!raiz.classList.contains("anima") || !historia || !escena || !lienzo) return; // .anima la pone movimiento.js
  var ctx = lienzo.getContext("2d");
  if (!ctx) return;

  /* Las piezas son decorativas: el contenido está en los textos de la sección */
  var COLUMNAS = [
    ["Contabilidad", ["Facturas de venta", "Facturas de compra", "Extractos bancarios", "Estados financieros"]],
    ["Impuestos", ["IVA", "Retención en la fuente", "ICA", "Información exógena"]],
    ["Nómina", ["Liquidación", "Seguridad social", "Nómina electrónica", "Novedades"]]
  ];
  var FOCO = 1400;                 /* distancia de la cámara, en píxeles */
  var CELESTE = "151,212,229", CLARO = "178,241,249";
  var VUELTA = Math.PI * 2;

  function limitar(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function tramo(x, a, b) { return limitar((x - a) / (b - a)); }
  function suave(x) { return x * x * (3 - 2 * x); }
  function mezcla(a, b, t) { return a + (b - a) * t; }
  function crear(etiqueta, clase, texto, padre) {
    var e = document.createElement(etiqueta);
    e.className = clase;
    if (texto) e.textContent = texto;
    padre.appendChild(e);
    return e;
  }

  /* ---- Elementos ---- */
  var capa = crear("div", "piezas", "", escena), piezas = [], titulos = [];
  capa.setAttribute("aria-hidden", "true");
  COLUMNAS.forEach(function (c, col) {
    titulos.push(crear("b", "columna", c[0], capa));
    c[1].forEach(function (t, fila) {
      var e = crear("div", "pieza", "", capa), n = piezas.length, giro = n * 2.39996; // ángulo áureo: reparte sin amontonar
      crear("span", "", t, e); crear("i", "fecha", "", e); crear("i", "soporte", "", e);
      piezas.push({
        e: e, col: col, fila: fila, orden: fila * 3 + col, angulo: giro, radio: 0.66 + 0.42 * ((n * 7) % 12) / 11,
        z: -300 + 520 * ((n * 5) % 12) / 11, rx: Math.sin(n * 1.7) * 0.5, ry: Math.cos(n * 2.3) * 0.65, rz: Math.sin(n * 3.1) * 0.22,
        visible: true, conFecha: false, conSoporte: false
      });
    });
  });
  var sintesis = crear("div", "sintesis", "", capa), mundo = crear("img", "", "", sintesis);
  mundo.src = "assets/brand/mundo.svg"; mundo.alt = "";
  crear("strong", "", "Todo en un solo lugar", sintesis);
  COLUMNAS.forEach(function (c) {
    var f = crear("p", "", "", sintesis);
    crear("span", "", c[0], f); crear("em", "", "Fecha", f); crear("em", "", "Soporte", f);
  });
  var capitulos = Array.prototype.slice.call(historia.querySelectorAll(".capitulo"));
  var momentos = $("momentos"), saltar = historia.querySelector(".saltar");
  capitulos.forEach(function () { crear("i", "", "", momentos); });

  /* ---- Medidas ---- */
  var ancho = 0, alto = 0, altoEscena = 0, ppp = 1, viva = false, G = {}, lineas = 48, anillos = 12, ligera = false, lentos = 0;
  var suficiente = window.matchMedia("(min-height:481px)");
  function medir() {
    viva = suficiente.matches;
    historia.classList.toggle("viva", viva);
    ancho = lienzo.clientWidth; alto = lienzo.clientHeight; altoEscena = viva ? escena.clientHeight : window.innerHeight;
    ppp = ligera ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);
    lienzo.width = Math.round(ancho * ppp); lienzo.height = Math.round(alto * ppp);
    var amplia = ancho > 960;
    lineas = ligera ? 24 : amplia ? 48 : 30; anillos = ligera ? 8 : amplia ? 12 : 9; // lineas: siempre múltiplo de 3
    var arriba = amplia ? altoEscena * 0.2 : Math.max(258, altoEscena * 0.34), abajo = amplia ? altoEscena * 0.84 : altoEscena - 156;
    G.x = amplia ? ancho * 0.675 : ancho / 2;
    G.y = (arriba + abajo) / 2;
    G.w = amplia ? Math.min(ancho * 0.51, 800) : Math.min(ancho - 32, 640);
    G.h = Math.min(abajo - arriba, amplia ? 480 : 420);
    G.d = amplia ? Math.min(ancho * 0.52, altoEscena * 0.98) : Math.min(ancho * 1.05, 560); // diámetro del anillo
    G.titulo = amplia ? 46 : 30;
    var ph = amplia ? 62 : 48;
    G.filas = Math.max(2, Math.min(4, Math.floor((G.h - G.titulo) / (ph + 6))));
    G.pw = G.w / 3 - (amplia ? 22 : 8); G.ph = Math.min(ph + (amplia ? 14 : 8), (G.h - G.titulo) / G.filas - 8);
    capa.style.setProperty("--pw", G.pw.toFixed(1) + "px"); capa.style.setProperty("--ph", G.ph.toFixed(1) + "px");
    piezas.forEach(function (p) { p.visible = p.fila < G.filas; p.e.hidden = !p.visible; });
    sintesis.style.left = G.x + "px"; sintesis.style.top = G.y + "px";
    despertar(true);
  }

  /* ---- Geometría. y crece hacia abajo y z hacia el visitante, igual que en CSS ---- */
  var cx = 1, sx = 0, cy = 1, sy = 0, V = { x: 0, y: 0, k: 1, z: 0 };
  function orientar(tx, ty) { cx = Math.cos(tx); sx = Math.sin(tx); cy = Math.cos(ty); sy = Math.sin(ty); }
  function proyectar(x, y, z) {
    var y1 = y * cx - z * sx, z1 = y * sx + z * cx, x2 = x * cy + z1 * sy, z2 = -x * sy + z1 * cy, k = FOCO / (FOCO - z2);
    V.x = x2 * k; V.y = y1 * k; V.k = k; V.z = z2;
  }
  /* Punto (u, v) de la superficie: anillo cuando m = 0, plano cuando m = 1. Se abre desde el centro hacia los lados */
  var R = 1, r = 1, giroAnillo = 0, abre = 0, planoW = 1, planoH = 1;
  function superficie(u, v) {
    var m = suave(limitar(abre * 1.5 - 0.5 * Math.abs(2 * u - 1)));
    var a = VUELTA * u + giroAnillo, b = VUELTA * v, q = R + r * Math.cos(b);
    var x = q * Math.cos(a), y = q * Math.sin(a), z = r * Math.sin(b);
    if (m > 0) { x = mezcla(x, (u - 0.5) * planoW, m); y = mezcla(y, (v - 0.5) * planoH, m); z = z * (1 - m) + Math.sin(m * Math.PI) * 90; }
    proyectar(x, y, z);
  }

  /* ---- Dibujo ---- */
  var PASOS = 26, PASOS_ANILLO = 84, NIVELES = [0.28, 0.55, 0.85, 1.25];
  var puntos = new Float32Array(0), nivel = new Uint8Array(0);
  var halo = document.createElement("canvas");
  halo.width = halo.height = 64;
  (function () {
    var h = halo.getContext("2d"), g = h.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(" + CLARO + ",1)"); g.addColorStop(0.18, "rgba(" + CLARO + ",.55)"); g.addColorStop(1, "rgba(" + CELESTE + ",0)");
    h.fillStyle = g; h.fillRect(0, 0, 64, 64);
  })();
  /* Goma de borde suave: desvanece las líneas justo detrás de los textos para que se lean bien */
  var goma = document.createElement("canvas"), rango = document.createRange();
  goma.width = goma.height = 64;
  (function () {
    var h = goma.getContext("2d");
    [[64, 0], [0, 64]].forEach(function (eje, i) {
      var g = h.createLinearGradient(0, 0, eje[0], eje[1]);
      g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(0.2, "#000"); g.addColorStop(0.8, "#000"); g.addColorStop(1, "rgba(0,0,0,0)");
      h.globalCompositeOperation = i ? "destination-in" : "source-over"; h.fillStyle = g; h.fillRect(0, 0, 64, 64);
    });
  })();
  var textosPortada = document.querySelectorAll("#inicio h1, #inicio .marco p, #inicio .marco a");
  function borrar(e) {
    rango.selectNodeContents(e);
    var c = rango.getBoundingClientRect();
    if (!c.width || c.bottom < 0 || c.top > alto) return;
    var mx = c.width * 0.18 + 34, my = c.height * 0.18 + 30;
    ctx.drawImage(goma, c.left - mx, c.top - my, c.width + mx * 2, c.height + my * 2);
  }
  function despejar() {
    ctx.setTransform(ppp, 0, 0, ppp, 0, 0);
    ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = 0.88;
    if (window.scrollY < alto) Array.prototype.forEach.call(textosPortada, borrar);
    if (viva) { borrar(capitulos[capituloActual]); borrar(saltar); }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
  }
  /* Pulsos: luces que viajan por las líneas */
  var pulsos = [];
  for (var i = 0; i < 14; i++) pulsos.push({ v: ((i * 5) % 12) / 12, u: (i * 0.618) % 1, paso: (0.035 + 0.03 * ((i * 3) % 7) / 6) * (i % 3 ? 1 : -1) });

  function curva(n, desde, pasos, leer) {
    for (var j = 0; j <= pasos; j++) {
      leer(j / pasos);
      var c = (desde + j) * 2;
      puntos[c] = V.x; puntos[c + 1] = V.y;
      nivel[desde + j] = Math.max(0, Math.min(3, Math.floor((V.z / (R + r) + 1) * 2)));
    }
  }
  function dibujar(x0, y0, fuerza, columnas, barrido, tiempo) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    if (fuerza < 0.01) return;
    ctx.setTransform(ppp, 0, 0, ppp, x0 * ppp, y0 * ppp);
    var total = (lineas + 1) * (PASOS + 1) + (anillos + 1) * (PASOS_ANILLO + 1), n = 0, k, j, c;
    if (puntos.length < total * 2) { puntos = new Float32Array(total * 2); nivel = new Uint8Array(total); }
    var trenza = 8 / lineas * (1 - suave(limitar(abre * 1.4)));
    for (k = 0; k <= lineas; k++, n += PASOS + 1) curva(k, n, PASOS, function (t) { superficie(k / lineas + trenza * (t - 0.5), t); });
    for (k = 0; k <= anillos; k++, n += PASOS_ANILLO + 1) curva(k, n, PASOS_ANILLO, function (t) { superficie(t, k / anillos); });
    ctx.lineWidth = 1; ctx.lineCap = "round";
    /* Cuatro pasadas según la profundidad: lo que está cerca brilla más */
    for (var q = 0; q < 4; q++) {
      ctx.beginPath();
      for (k = 0, n = 0; k <= lineas + anillos + 1; k++) {
        var pasos = k <= lineas ? PASOS : PASOS_ANILLO, unido = false;
        for (j = 0; j < pasos; j++) {
          c = (n + j) * 2;
          if (nivel[n + j] !== q) { unido = false; continue; }
          if (!unido) ctx.moveTo(puntos[c], puntos[c + 1]);
          ctx.lineTo(puntos[c + 2], puntos[c + 3]);
          unido = true;
        }
        n += pasos + 1;
      }
      ctx.strokeStyle = "rgba(" + CELESTE + "," + (fuerza * NIVELES[q]).toFixed(3) + ")";
      ctx.stroke();
    }
    /* Bordes de las tres columnas */
    if (columnas > 0.01) {
      ctx.beginPath();
      for (k = 0; k <= lineas; k += lineas / 3) trazar(k * (PASOS + 1), PASOS);
      ctx.lineWidth = 1.5; ctx.strokeStyle = "rgba(" + CLARO + "," + (columnas * 0.7).toFixed(3) + ")"; ctx.stroke();
    }
    ctx.globalCompositeOperation = "lighter";
    /* Línea de revisión: recorre las columnas y enciende las que tiene cerca */
    if (barrido > 0 && barrido < 1) {
      var borde = Math.min(1, Math.min(barrido, 1 - barrido) * 8), b;
      for (b = -9; b <= 9; b++) {
        superficie(barrido + b * 0.011, 0); ctx.beginPath(); ctx.moveTo(V.x, V.y);
        superficie(barrido + b * 0.011, 1); ctx.lineTo(V.x, V.y);
        ctx.lineWidth = b ? 7 : 2.5;
        ctx.strokeStyle = "rgba(" + (b ? CELESTE : CLARO) + "," + ((b ? 0.13 * Math.pow(1 - Math.abs(b) / 10, 2) : 0.95) * borde).toFixed(3) + ")";
        ctx.stroke();
      }
    }
    pulsos.forEach(function (p, i) {
      if (i > 7 && ancho < 700 || i > 3 && ligera) return;
      var v = Math.round(p.v * anillos) / anillos, u = p.u + tiempo * p.paso, x = 0, y = 0;
      u -= Math.floor(u);
      var orilla = abre > 0.5 ? limitar(Math.min(u, 1 - u) * 14) : 1; // en el plano no saltan de un borde al otro
      for (var j = 0; j < 9; j++) {
        var antes = u - Math.sign(p.paso) * 0.055 * (1 - j / 9), luego = u - Math.sign(p.paso) * 0.055 * (1 - (j + 1) / 9);
        if (abre > 0.5 && (antes < 0 || antes > 1)) continue;
        superficie(antes, v); ctx.beginPath(); ctx.moveTo(V.x, V.y);
        superficie(luego, v); ctx.lineTo(V.x, V.y); x = V.x; y = V.y;
        ctx.lineWidth = 1 + j * 0.14; ctx.strokeStyle = "rgba(" + CLARO + "," + (Math.min(1, fuerza * 2.4) * orilla * (j + 1) / 10).toFixed(3) + ")"; ctx.stroke();
      }
      if (!x && !y) return;
      var d = (V.z > 0 ? 22 : 13) * Math.min(1, fuerza * 2.6) * orilla;
      ctx.globalAlpha = 0.85; ctx.drawImage(halo, x - d / 2, y - d / 2, d, d); ctx.globalAlpha = 1;
    });
    ctx.globalCompositeOperation = "source-over";
  }
  function trazar(desde, pasos) {
    for (var j = 0; j <= pasos; j++) { var c = (desde + j) * 2; if (j) ctx.lineTo(puntos[c], puntos[c + 1]); else ctx.moveTo(puntos[c], puntos[c + 1]); }
  }

  /* ---- Cada cuadro ---- */
  var p = 0, tiempo = 0, anterior = 0, espera = 0, ultimaY = -1, capituloActual = -1, cursor = [0, 0], meta = [0, 0];
  function marcar(n) {
    if (n === capituloActual) return;
    capituloActual = n;
    capitulos.forEach(function (c, i) { c.classList.toggle("activo", i === n); c.classList.toggle("pasado", i < n); });
    Array.prototype.forEach.call(momentos.children, function (m, i) { m.classList.toggle("listo", i <= n); });
  }
  function alternar(pieza, clave, clase, valor) {
    if (pieza[clave] !== valor) { pieza[clave] = valor; pieza.e.classList.toggle(clase, valor); }
  }
  function cuadro(ahora) {
    espera = 0;
    var caja = historia.getBoundingClientRect();
    if (document.hidden) return;
    if (caja.bottom < -40) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, lienzo.width, lienzo.height); ultimaY = -1; return; } // ya pasó: descansa
    var real = viva ? limitar(-caja.top / Math.max(1, caja.height - altoEscena)) : 0, d = ahora - anterior;
    var moviendo = Math.abs(real - p) > 0.0004 || window.scrollY !== ultimaY;
    if (d < (moviendo ? 12 : 32)) { pedir(); return; } // quieta, a 30 cuadros por segundo
    /* Equipos lentos: si el desplazamiento va a tirones, se dibuja con menos líneas */
    if (!ligera && moviendo && d < 250) {
      lentos = d > 30 ? lentos + 1 : Math.max(0, lentos - 0.5);
      if (lentos > 20) { ligera = true; medir(); }
    }
    anterior = ahora; ultimaY = window.scrollY; d = Math.min(d, 100);
    tiempo += d / 1000;
    p += (real - p) * (1 - Math.pow(0.86, d / 16.7));
    cursor[0] += (meta[0] - cursor[0]) * 0.06; cursor[1] += (meta[1] - cursor[1]) * 0.06;

    var entra = viva ? suave(limitar(1 - caja.top / window.innerHeight)) : 0;
    var g = grabado.getBoundingClientRect(), arribaEscena = viva ? escena.getBoundingClientRect().top : 0;
    var une = suave(tramo(p, 0.8, 0.9)), endereza = suave(tramo(p, 0.38, 0.46)), ladea = suave(tramo(p, 0.58, 0.7));
    abre = tramo(p, 0.17, 0.35);
    var m = suave(abre), D = mezcla(g.width, G.d, entra);
    R = D * 0.363; r = D * 0.135;
    giroAnillo = tiempo * 0.05 + p * 2.2 - VUELTA / 4;
    planoW = G.w * (1 - une * 0.45); planoH = G.h * (1 - une * 0.3);
    /* Inclinación: casi de frente en la portada, como un anillo planetario al llegar, y de frente para leer */
    var tx = mezcla(mezcla(0.16 + cursor[1] * 0.1, 1.05 + cursor[1] * 0.05, entra), mezcla(0.14, 0, endereza), m);
    var ty = mezcla(mezcla(-0.2 + cursor[0] * 0.14, 0.34 + cursor[0] * 0.08, entra), mezcla(-0.3, 0, endereza) + 0.16 * ladea * (1 - une), m);
    orientar(tx, ty);

    var x0 = mezcla(g.left + g.width / 2, G.x, entra), y0 = mezcla(g.top + g.height / 2, arribaEscena + G.y, entra);
    var fuerza = mezcla(mezcla(0.4, 0.46, entra), 0.2, m) * (1 - tramo(p, 0.84, 0.93));
    dibujar(x0, y0, fuerza, m * (1 - tramo(p, 0.82, 0.92)), viva ? tramo(p, 0.61, 0.78) : 0, tiempo);
    despejar();
    if (!viva) { pedir(); return; }

    /* Piezas */
    var barrido = tramo(p, 0.61, 0.78) , aparece = tramo(entra, 0.3, 0.9), filaAlto = (G.h - G.titulo) / G.filas, amplia = ancho > 960;
    piezas.forEach(function (z, i) {
      if (!z.visible) return;
      var o = suave(tramo(p, 0.15 + i * 0.011, 0.27 + i * 0.011));
      var ang = z.angulo + tiempo * 0.05 * (1 - o), lejos = 1 + (1 - aparece) * 0.7;
      var sX = Math.cos(ang) * z.radio * (amplia ? G.d * 0.52 : ancho * 0.36) * lejos, sY = Math.sin(ang) * z.radio * G.h * (amplia ? 0.6 : 0.5) * lejos + Math.sin(tiempo * 0.6 + i) * 7;
      var kS = FOCO / (FOCO - z.z * (amplia ? 1 : 0.5));
      proyectar(((z.col - 1) / 3) * planoW, ((z.fila + 0.5) * filaAlto + G.titulo - G.h / 2) * (planoH / G.h), 6);
      var x = mezcla(sX * kS, V.x, o), y = mezcla(sY * kS, V.y, o), k = mezcla(kS, V.k, o) + Math.sin(o * Math.PI) * 0.16;
      x = mezcla(x, 0, une); y = mezcla(y, 0, une); k *= 1 - une * 0.55;
      var vaiven = Math.sin(tiempo * 0.5 + i * 1.3) * 0.12;
      z.e.style.transform = "translate3d(" + (G.x + x).toFixed(1) + "px," + (G.y + y).toFixed(1) + "px,0) perspective(" + FOCO + "px) rotateY(" +
        mezcla(z.ry + vaiven, ty, o).toFixed(3) + "rad) rotateX(" + mezcla(z.rx + vaiven, tx * m, o).toFixed(3) + "rad) rotateZ(" + (z.rz * (1 - o)).toFixed(3) + "rad) scale(" + k.toFixed(3) + ")";
      z.e.style.zIndex = o < 0.5 ? 30 + Math.round(z.z / 10) : 60; // las cercanas tapan a las lejanas
      z.e.style.opacity = (aparece * mezcla(z.z < -120 ? 0.7 : 1, 1, o) * (1 - tramo(une, 0.45, 0.95))).toFixed(3);
      alternar(z, "conFecha", "con-fecha", p > 0.42 + 0.13 * z.orden / (G.filas * 3));
      alternar(z, "conSoporte", "con-soporte", barrido > (z.col + 0.5) / 3);
    });
    titulos.forEach(function (t, col) {
      proyectar(((col - 1) / 3) * planoW, (G.titulo / 2 - G.h / 2) * (planoH / G.h), 6);
      t.style.transform = "translate3d(" + (G.x + V.x).toFixed(1) + "px," + (G.y + V.y).toFixed(1) + "px,0) translate(-50%,-50%) scale(" + V.k.toFixed(3) + ")";
      t.style.opacity = (tramo(p, 0.3 + col * 0.02, 0.36 + col * 0.02) * (1 - tramo(p, 0.79, 0.83))).toFixed(3);
    });
    var cierra = suave(tramo(p, 0.85, 0.93));
    sintesis.style.opacity = cierra.toFixed(3);
    sintesis.style.transform = "translate(-50%,-50%) perspective(" + FOCO + "px) rotateX(" + ((1 - cierra) * 0.5).toFixed(3) + "rad) scale(" + (0.82 + 0.18 * cierra).toFixed(3) + ")";
    escena.style.setProperty("--p", p.toFixed(4));
    escena.classList.toggle("segunda", p > 0.6);
    marcar(Math.min(4, Math.floor(real * 5)));
    pedir();
  }
  function pedir() { if (!espera) espera = requestAnimationFrame(cuadro); }
  function despertar(todo) { if (todo) ultimaY = -1; pedir(); }

  raiz.classList.add("con-trazo");
  medir();
  marcar(0);
  lienzo.classList.add("listo");
  window.addEventListener("scroll", despertar.bind(null, false), { passive: true });
  window.addEventListener("resize", medir);
  document.addEventListener("visibilitychange", pedir);
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) window.addEventListener("pointermove", function (e) {
    meta[0] = e.clientX / window.innerWidth * 2 - 1; meta[1] = e.clientY / window.innerHeight * 2 - 1;
  }, { passive: true });
})();
