// Asistente de preguntas frecuentes
const { test, expect } = require("./base");
const { AxeBuilder } = require("@axe-core/playwright");

const abrir = async (page) => {
  await page.locator("#abrir-asistente").click();
  await expect(page.locator("#asistente")).toBeVisible();
};
const preguntar = async (page, texto) => {
  await page.getByLabel("Escriba su pregunta").fill(texto);
  await page.getByRole("button", { name: "Enviar pregunta" }).click();
  return page.locator(".globo.firma").last();
};

test("responde lo que se le pregunta con otras palabras", async ({ page }) => {
  await page.goto("/");
  await abrir(page);
  for (const [pregunta, esperado] of [
    ["¿Cuánto cobran por la contabilidad?", "no hay tarifas publicadas"],
    ["asesoría tributaria", "no doy conceptos tributarios"],
    ["¿Hacen NOMINA?", "liquidación de nómina"],
    ["¿Mi empresa necesita revisor fiscal?", "artículo 203"],
    ["¿Pueden llevar la contabilidad y la revisoría fiscal?", "No a la misma empresa"],
    ["cuanto debo pagar de renta", "Eso depende de su caso"],
    ["qué hacen con mis datos", "no se envía ni se guarda"],
    ["q es el gestor de facturas", "World Office o SAP"],
    ["puedo hablar con una persona?", "310 457 5442"],
    ["eres un robot?", "No soy una persona"]
  ]) await expect(await preguntar(page, pregunta), pregunta).toContainText(esperado);
});

test("no inventa: lo que la firma no confirmó lo lleva a un asesor con la pregunta escrita", async ({ page }) => {
  await page.goto("/");
  await abrir(page);
  // El alquiler de oficinas no debe ofrecerse en la página. Ver docs/AVANCE.md
  for (const pregunta of ["¿Alquilan oficinas?", "¿Va a llover mañana?"]) {
    const r = await preguntar(page, pregunta);
    await expect(r).toContainText("prefiero no adivinar");
    const href = await r.getByRole("link", { name: "Preguntar por WhatsApp" }).getAttribute("href");
    expect(href).toMatch(/^https:\/\/wa\.me\/573104575442\?text=/);
    expect(decodeURIComponent(href)).toContain(pregunta);
  }
});

test("sin correo configurado, el asistente no lo menciona", async ({ page }) => {
  await page.goto("/");
  await abrir(page);
  const r = await preguntar(page, "cuál es el correo");
  await expect(r).toContainText("310 457 5442");
  await expect(r).not.toContainText("al correo");
  await expect(page.locator("#asistente-mensajes")).not.toContainText("{");
});

test("lo escrito no se envía, no se guarda, no se mide y no se interpreta como HTML", async ({ page }) => {
  const salidas = [];
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  page.on("request", (r) => salidas.push(r.url()));
  await page.evaluate(() => { window.__ev = []; window.GBW.analitica.conectar((n, d) => window.__ev.push([n, d])); });
  await abrir(page);
  await preguntar(page, "<img src=x onerror=alert(1)> mi celular es 300 000 0000");
  await expect(page.locator(".globo.visitante")).toContainText("<img src=x");
  expect(await page.locator("#asistente-mensajes img").count()).toBe(0);
  await expect(page.locator("#asistente-mensajes")).toContainText("no hace falta que escriba teléfonos");
  expect(salidas.filter((u) => /300|onerror/.test(u))).toEqual([]);
  expect(JSON.stringify(await page.evaluate(() => window.__ev))).not.toMatch(/300|img/);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length + document.cookie.length)).toBe(0);
});

test("abre el formulario con el servicio marcado o con la reunión, y Escape devuelve el foco", async ({ page }) => {
  await page.goto("/");
  await abrir(page);
  await page.keyboard.press("Escape");
  await expect(page.locator("#asistente")).toBeHidden();
  await expect(page.locator("#abrir-asistente")).toBeFocused();
  await abrir(page);
  await page.getByRole("button", { name: "¿Cómo pido una reunión?" }).click();
  await page.locator("#asistente").getByRole("link", { name: "Solicitar una reunión" }).click();
  await expect(page.locator("#asistente")).toBeHidden();
  await expect(page.locator("#reunion")).toBeChecked();
  await expect(page.locator("#p1")).toBeFocused();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await abrir(page);
  await (await preguntar(page, "asesoría tributaria")).getByRole("link", { name: "Contar mi caso" }).click();
  await expect(page.locator('input[value="impuestos"]')).toBeChecked();
  await expect(page.locator("#p2")).toBeFocused();
});

test("el guion está completo: temas, destinos, servicios y acciones existen", async ({ page }) => {
  await page.goto("/");
  const fallas = await page.evaluate(() => {
    const g = window.GBW.asistente, ids = g.temas.map((t) => t.id), servicios = window.GBW.config.necesidades.map((n) => n.id), malas = [];
    if (new Set(ids).size !== ids.length) malas.push("id repetido");
    for (const id of g.inicio.concat(...g.temas.map((t) => t.sigue || []))) if (!ids.includes(id)) malas.push("tema " + id);
    for (const t of g.temas) {
      if (!/^[a-z_]{1,30}$/.test(t.id)) malas.push("código " + t.id);
      if (t.claves.some((c) => c !== c.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""))) malas.push("tildes en " + t.id);
      for (const e of t.enlaces || []) {
        if (e.accion ? !["reunion", "conversacion", "whatsapp"].includes(e.accion) : e.necesidad ? !servicios.includes(e.necesidad) : !e.href) malas.push("enlace " + e.texto);
        if (e.href && e.href[0] === "#" && !document.querySelector(e.href)) malas.push("destino " + e.href);
      }
    }
    return malas;
  });
  expect(fallas).toEqual([]);
});

test("con el celular acostado las respuestas se alcanzan a leer", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto("/");
  await abrir(page);
  await page.locator('#asistente-temas [data-tema="costo"]').click();
  expect(await page.locator("#asistente-mensajes").evaluate((e) => e.clientHeight)).toBeGreaterThanOrEqual(150);
  await expect(page.getByLabel("Escriba su pregunta")).toBeInViewport({ ratio: 1 });
});

test("accesible con el panel abierto y sin desbordar", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await abrir(page);
  await page.getByRole("button", { name: "¿Cuánto cuesta?" }).click();
  const r = await new AxeBuilder({ page }).options({ preload: false }).include("#asistente").withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"]).analyze();
  expect(r.violations.map((v) => v.id + ": " + v.nodes.map((n) => n.target).join(" | "))).toEqual([]);
  const caja = await page.locator("#asistente").boundingBox(), ancho = await page.evaluate(() => innerWidth);
  expect(caja.x).toBeGreaterThanOrEqual(0);
  expect(caja.x + caja.width).toBeLessThanOrEqual(ancho + 1);
});
