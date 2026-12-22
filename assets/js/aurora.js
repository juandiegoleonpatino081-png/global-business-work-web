/* Aurora: un solo fondo para toda la página, con los azules de la marca, dibujado con WebGL y sin librerías.
   Las bandas se inclinan de un lado al otro al desplazarse, así las secciones se sienten como un solo recorrido.
   - Se pinta en baja resolución y se amplía: la aurora es difusa, no se nota y casi no gasta batería.
   - Detrás de cada texto o panel baja su brillo, para que siempre se lea (lista LEGIBLES).
   - Sin WebGL queda el degradado de .aurora en vidrio.css. Con movimiento reducido no hay animación. */
(function () {
  "use strict";
  var lienzo = document.getElementById("aurora"), grabado = document.getElementById("grabado");
  if (!lienzo || !grabado) return;
  var gl = lienzo.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
  if (!gl) return;

  var ANCHO = 420;         /* ancho máximo del dibujo, en píxeles */
  var CUADRO = 1000 / 30;  /* 30 cuadros por segundo */
  var INICIO = 40;         /* segundo desde el que arranca: una composición ya formada */
  var CAJAS = 12;          /* bloques de texto que se protegen a la vez */
  var LEGIBLES = ".mensaje > *, .pie-portada p, .tesis, .valores > div, .titular, .frases, .independencia, .enfoque .cabeza > *, .pasos li, .cabeza-digital, .frentes li, .directo > *, .conversacion, .pie .marco";

  var VERTICES = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FRAGMENTOS = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "uniform vec2 u_tam,u_cursor;uniform vec3 u_mundo;uniform vec4 u_cajas[" + CAJAS + "];",
    "uniform float u_t,u_alto,u_menu,u_pagina,u_fuera;",
    /* Tonos del manual de marca; NOCHE es el mismo azul llevado a oscuro para que la luz resalte */
    "const vec3 NOCHE=vec3(.055,.118,.180);",   /* #0e1e2e */
    "const vec3 AZUL=vec3(.224,.384,.533);",    /* #396288 */
    "const vec3 MEDIO=vec3(.290,.502,.659);",   /* #4a80a8 */
    "const vec3 VIVO=vec3(.353,.608,.776);",    /* #5a9bc6 */
    "const vec3 CELESTE=vec3(.592,.831,.898);", /* #97d4e5 */
    "const vec3 CLARO=vec3(.698,.945,.976);",   /* #b2f1f9 */
    "float azar(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}",
    "float ruido(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);",
    "return mix(mix(azar(i),azar(i+vec2(1,0)),f.x),mix(azar(i+vec2(0,1)),azar(i+vec2(1,1)),f.x),f.y);}",
    /* Qué tan lejos está un punto de un bloque: 0 encima, 1 lejos */
    "float lejos(vec4 b,float margen){vec2 d=max(b.xy-gl_FragCoord.xy,gl_FragCoord.xy-b.zw);return smoothstep(0.,margen,length(max(d,0.)));}",
    /* Una banda de luz: d mide la distancia al eje. Abajo termina pronto; arriba se desvanece despacio */
    "vec3 banda(float d,float brillo){",
    "float cuerpo=d<0.?exp(-d*d*5.):exp(-d*d*1.15);",
    "vec3 tono=mix(VIVO,CELESTE,smoothstep(-.55,-.05,d));",
    "tono=mix(tono,CLARO,exp(-pow((d-.08)*3.4,2.))*.8);",
    "tono=mix(tono,MEDIO,smoothstep(.30,1.05,d));",
    "tono=mix(tono,AZUL,smoothstep(.9,1.7,d));",
    "float fuerza=cuerpo*brillo;",
    "tono=mix(VIVO*vec3(.80,.95,1.12),tono,smoothstep(.08,.82,fuerza));", /* la luz tenue se queda en azul, no en gris */
    "return tono*fuerza;}",
    "void main(){",
    "vec2 uv=gl_FragCoord.xy/u_tam;",
    "float x=clamp(uv.x+u_cursor.x*.02,0.,1.),y=uv.y-u_cursor.y*.02,t=u_t;",
    /* lado va de 0 a 1 y vuelve: la pendiente de las bandas se invierte a medida que se avanza en la página */
    "float lado=.5-.5*cos(u_pagina*2.4),x1=mix(x,1.-x,lado),x2=mix(x,1.-x,smoothstep(.15,.85,lado));",
    "float deriva=sin(u_pagina*1.7)*.10;",
    "float onda=(ruido(vec2(x*1.7-t*.07,t*.05+u_pagina*.35))-.5)*.20+(ruido(vec2(x*3.6+t*.09,t*.08+4.))-.5)*.07;",
    /* Las bandas suben en curva, como las del mundo del logo */
    "float eje1=mix(-.04+.66*pow(x1,1.75),mix(.47,.22,u_fuera)+.34*pow(x1,1.5),u_alto)+onda+deriva;",
    "float eje2=mix(.50+.52*pow(x2,2.2),.74+.36*pow(x2,1.7),u_alto)-onda*.8-deriva;",
    "float ancho1=mix(mix(.13,.27,x1),.13,u_alto),ancho2=mix(mix(.10,.20,x2),.10,u_alto);",
    "float flujo1=.62+.38*ruido(vec2(x*2.6-t*.16,y*1.4+t*.05)),flujo2=.45+.55*ruido(vec2(x*2.2+t*.13,y*1.8+9.));",
    /* En la portada la luz crece hacia el mundo: a la derecha en pantallas anchas, arriba en el celular */
    "float zona=mix(mix(smoothstep(.10,.72,uv.x),smoothstep(.42,.74,uv.y),u_alto),.9,u_fuera);",
    "vec3 color=mix(NOCHE,AZUL*.62,smoothstep(.1,1.2,mix(uv.x,x1,u_fuera)*.7+uv.y*.5)*.55);",
    "vec3 luz=banda((y-eje1)/ancho1,flujo1*mix(.34,1.,zona))+banda((y-eje2)/ancho2,flujo2*.60*zona*zona);",
    "color=1.-(1.-color)*(1.-min(luz,vec3(1.)));",
    /* El mundo va sobre un núcleo oscuro, como un eclipse: el celeste del logo siempre contrasta */
    "float r=distance(gl_FragCoord.xy,u_mundo.xy)/u_mundo.z;",
    "color=mix(mix(NOCHE,AZUL,.16),color,smoothstep(.86,1.16,r));",
    "color+=CELESTE*exp(-pow((r-1.07)*7.,2.))*.20*mix(.4,1.,zona);",
    /* Detrás de los textos, los paneles y el menú, la luz se atenúa */
    "float margen=.15*min(u_tam.x,u_tam.y),libre=1.;",
    "for(int i=0;i<" + CAJAS + ";i++)libre=min(libre,lejos(u_cajas[i],margen));",
    "float paso=mix(.26,1.,libre)*mix(.5,1.,smoothstep(u_menu*.8,u_menu*2.2,u_tam.y-gl_FragCoord.y));",
    "color=mix(NOCHE*1.15,color*mix(vec3(.70,.90,1.10),vec3(1.),paso),paso);", /* al atenuarse tira al azul, no al gris */
    /* Grano mínimo para que el degradado no se vea en franjas */
    "color+=(azar(gl_FragCoord.xy+fract(u_t))-.5)/200.;",
    "gl_FragColor=vec4(color,1.);}"
  ].join("\n");

  function compilar(tipo, fuente) {
    var s = gl.createShader(tipo);
    gl.shaderSource(s, fuente); gl.compileShader(s);
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VERTICES));
  gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FRAGMENTOS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var p = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
  var u = {};
  ["u_tam", "u_t", "u_mundo", "u_cursor", "u_alto", "u_cajas", "u_menu", "u_pagina", "u_fuera"].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var angosta = window.matchMedia("(max-width:820px)");
  var bloques = Array.prototype.slice.call(document.querySelectorAll(LEGIBLES));
  var cajas = new Float32Array(CAJAS * 4);
  var alto = 1, escala = 1, tiempo = INICIO, anterior = 0, espera = 0, sucio = true, ultimo = -1, perdido = false;
  var cursor = [0, 0], meta = [0, 0], pagina = 0, impulso = 0;

  function medir() {
    var w = lienzo.clientWidth, h = lienzo.clientHeight;
    if (!w || !h) return;
    alto = h; escala = Math.min(1, ANCHO / Math.max(w, h * 0.6));
    lienzo.width = Math.round(w * escala); lienzo.height = Math.round(h * escala);
    gl.viewport(0, 0, lienzo.width, lienzo.height);
    gl.uniform2f(u.u_tam, lienzo.width, lienzo.height);
    gl.uniform1f(u.u_alto, angosta.matches ? 1 : 0);
    gl.uniform1f(u.u_menu, 84 * escala);
    sucio = true;
    pintar();
  }
  /* Dónde están ahora el mundo y los textos visibles. En píxeles del lienzo, con el origen abajo, como en WebGL */
  function ubicar() {
    sucio = false; ultimo = window.scrollY;
    var g = grabado.getBoundingClientRect(), n = 0, vista = window.innerHeight;
    /* 0.226 es el radio del hueco que deja el tejido de órbitas */
    gl.uniform3f(u.u_mundo, (g.left + g.width / 2) * escala, (alto - g.top - g.height / 2) * escala, g.width * 0.226 * escala);
    cajas.fill(-99999);
    for (var i = 0; i < bloques.length && n < CAJAS; i++) {
      var r = bloques[i].getBoundingClientRect();
      if (!r.width || r.bottom < -60 || r.top > vista + 60) continue;
      cajas.set([r.left * escala, (alto - r.bottom) * escala, r.right * escala, (alto - r.top) * escala], n * 4);
      n++;
    }
    gl.uniform4fv(u.u_cajas, cajas);
  }
  function pintar() {
    if (perdido) return;
    /* Se compara la posición en cada cuadro: no depende de que el evento de desplazamiento llegue a tiempo */
    if (sucio || window.scrollY !== ultimo) ubicar();
    gl.uniform1f(u.u_t, tiempo);
    gl.uniform2f(u.u_cursor, cursor[0], cursor[1]);
    gl.uniform1f(u.u_pagina, pagina);
    /* 0 en la portada, 1 cuando ya salió de la vista */
    gl.uniform1f(u.u_fuera, Math.min(1, Math.max(0, (quieto ? window.scrollY / window.innerHeight : pagina) / 0.8)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function paso(ahora) {
    espera = 0;
    if (document.hidden || perdido) return;
    var d = ahora - anterior;
    if (d >= CUADRO - 4) {
      anterior = ahora;
      var salto = window.scrollY / window.innerHeight - pagina;
      pagina += salto * 0.12;
      impulso += (Math.min(Math.abs(salto) * 4, 2.5) - impulso) * 0.1; /* al desplazarse, la aurora corre un poco más */
      tiempo += Math.min(d, 100) / 1000 * (1 + impulso);
      cursor[0] += (meta[0] - cursor[0]) * 0.05; cursor[1] += (meta[1] - cursor[1]) * 0.05;
      pintar();
    }
    seguir();
  }
  function seguir() { if (!quieto && !espera) espera = requestAnimationFrame(paso); }

  pagina = quieto ? 0 : window.scrollY / window.innerHeight;
  medir();
  lienzo.classList.add("lista");
  lienzo.addEventListener("webglcontextlost", function () { perdido = true; lienzo.classList.remove("lista"); });
  window.addEventListener("resize", medir);
  if ("ResizeObserver" in window) new ResizeObserver(function () { sucio = true; if (quieto) pintar(); }).observe(document.body);

  if (quieto) { window.addEventListener("scroll", pintar, { passive: true }); return; }
  document.addEventListener("visibilitychange", seguir);
  if (window.matchMedia("(hover:hover) and (pointer:fine)").matches) {
    window.addEventListener("pointermove", function (e) {
      meta[0] = e.clientX / window.innerWidth * 2 - 1; meta[1] = 1 - e.clientY / window.innerHeight * 2;
    }, { passive: true });
  }
  seguir();
})();
