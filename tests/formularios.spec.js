// Fase 6: consentimiento, edición sin pérdidas, longitudes, toques rápidos y movimiento reducido.
const { test, expect } = require("./base");
const { AxeBuilder } = require("@axe-core/playwright");

const textoWa = (href) => new URL(href).searchParams.get("text");
const CONSTANCIA = /Autorización de datos: sí, versión [A-Z]+-\d{4}-\d{2}-v\d+, \d{2}\/\d{2}\/\d{4},? \d{2}:\d{2} \(hora de Colombia\)/;
test.beforeEach(async ({ page }) => {
  await page.context().route(/wa\.me|whatsapp\.com/, (r) => r.fulfill({ contentType: "text/html", body: "ok" }));
});
async function pulsar(page, nombre) {
  await page.waitForTimeout(400);
  await page.getByRole("button", { name: nombre }).click();
}
async function hastaRevision(page, { detalle = "", situacion = "" } = {}) {
  await page.goto("/#conversacion");
  await page.getByLabel("Impuestos").check();
  await page.getByLabel("Cuéntelo con sus palabras").fill(detalle);
  await pulsar(page, "Continuar");
  await page.getByLabel("¿Qué está pasando hoy?").fill(situacion);
  await pulsar(page, "Continuar");
  await page.getByLabel("Su nombre").fill("Persona de Prueba");
  await page.getByLabel("Número telefónico").fill("300 000 0000");
  await page.getByLabel(/Autorizo a Global/).check();
  await pulsar(page, "Revisar solicitud");
  await expect(page.locator("#mensaje")).toBeVisible();
}

test("página principal: la constancia viaja y exige autorización", async ({ page }) => {
  await hastaRevision(page);
  expect(await page.locator("#mensaje").inputValue()).toMatch(CONSTANCIA);
});

test("un texto editado no se pierde al cambiar respuestas", async ({ page }) => {
  await hastaRevision(page);
  const m = page.locator("#mensaje"), otro = page.locator("#cambiar-texto");
  await m.fill("Mi versión del mensaje");
  await pulsar(page, "Editar respuestas");
  await page.getByLabel("Número telefónico").fill("301 111 1111");
  await pulsar(page, "Revisar solicitud");
  await expect(m).toHaveValue("Mi versión del mensaje");
  await expect(page.locator("#aviso-edicion")).toBeVisible();
  await otro.click();
  await expect(m).toHaveValue(/301 111 1111/);
  expect(textoWa(await page.locator("#enviar-wa").getAttribute("href"))).toContain("301 111 1111");
  await expect(otro).toHaveText("Recuperar mi texto editado");
  await otro.click();
  await expect(m).toHaveValue("Mi versión del mensaje");
});

test("los textos largos se avisan y nunca se recortan", async ({ page }) => {
  const exacto = "á".repeat(590) + " final 🦁", largo = "ñ".repeat(700) + "FIN";
  await page.goto("/#conversacion");
  await page.getByLabel("Impuestos").check();
  const d = page.getByLabel("Cuéntelo con sus palabras");
  await d.fill(largo);
  await expect(page.locator("#c-detalle")).toHaveText("703 de 600 caracteres");
  await pulsar(page, "Continuar");
  await expect(page.locator("#e-detalle")).toBeVisible();
  await expect(d).toHaveValue(largo);
  await hastaRevision(page, { detalle: exacto, situacion: exacto });
  const t = await page.locator("#mensaje").inputValue();
  expect(t.split("final 🦁").length).toBe(3);
  expect(textoWa(await page.locator("#enviar-wa").getAttribute("href"))).toBe(t);
  await page.locator("#mensaje").fill("x".repeat(2401));
  await page.locator("#enviar-wa").click();
  await expect(page.locator("#e-mensaje")).toBeVisible();
  expect(page.context().pages().length).toBe(1);
  await page.locator("#mensaje").fill("y".repeat(2400));
  await expect(page.locator("#e-mensaje")).toBeHidden();
});

test("un emoji partido no rompe el enlace", async ({ page }) => {
  await page.goto("/");
  const r = await page.evaluate(() => window.GBW.mensajes.enlaceWhatsApp(window.GBW.mensajes.limpiar("hola \ud83e fin \udd81")));
  expect(textoWa(r)).toContain("hola");
});

test("el doble toque y los toques repetidos avanzan un solo paso", async ({ page }) => {
  await page.goto("/#conversacion");
  await page.getByLabel("Impuestos").check();
  await page.waitForTimeout(400);
  await page.locator("#siguiente").dblclick();
  await expect(page.locator("#avance-texto")).toHaveText("Paso 2 de 3");
  await page.waitForTimeout(500);
  await page.evaluate(() => { for (let i = 0; i < 8; i++) document.getElementById("siguiente").click(); });
  await expect(page.locator("#avance-texto")).toHaveText("Paso 3 de 3");
  await page.waitForTimeout(400);
  await page.evaluate(() => { for (let i = 0; i < 8; i++) document.getElementById("atras").click(); });
  await expect(page.locator("#avance-texto")).toHaveText("Paso 2 de 3");
});

test("se completa con toques en pantalla", async ({ page, hasTouch }) => {
  test.skip(!hasTouch, "Solo en perfiles táctiles");
  await page.goto("/");
  await page.locator('[data-necesidad="nomina"]').tap();
  await expect(page.locator("#p2")).toBeFocused();
  await page.waitForTimeout(400);
  await page.locator("#siguiente").tap();
  await page.getByLabel("Su nombre").tap();
  await page.getByLabel("Su nombre").fill("Persona de Prueba");
  await page.getByLabel("Llamada").tap();
  await page.getByLabel("Número telefónico").fill("3000000000");
  await page.locator("#autorizo").tap();
  await expect(page.locator("#autorizo")).toBeChecked();
  await page.waitForTimeout(400);
  await page.locator("#siguiente").tap();
  await expect(page.locator("#mensaje")).toHaveValue(/por llamada: 3000000000/);
});

test("se completa con movimiento reducido", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await hastaRevision(page);
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("WhatsApp está a un toque desde la portada y nada promete precios ni recepción", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".portada [data-wa]")).toBeInViewport({ ratio: 1 });
  const t = await page.locator("body").innerText();
  expect(t).not.toMatch(/\$\s?\d|COP|descuento|oferta|hemos recibido|solicitud recibida|solicitud enviada/i);
});

// El correo está vacío en config/sitio.js. Esta prueba lo simula para que activarlo no traiga sorpresas
test("al configurar un correo aparecen el canal y el envío por correo", async ({ page }) => {
  await page.route("**/config/sitio.js", async (r) => {
    const x = await r.fetch();
    await r.fulfill({ response: x, body: (await x.text()).replace(/correo: "[^"]*"/, 'correo: "prueba@example.com"') });
  });
  await hastaRevision(page, { detalle: "Línea uno\nLínea dos & más" });
  await expect(page.locator("[data-correo]")).toHaveAttribute("href", "mailto:prueba@example.com");
  await expect(page.locator("[data-correo]")).toBeVisible();
  const href = await page.locator("#enviar-correo").getAttribute("href");
  expect(href.startsWith("mailto:prueba@example.com?")).toBe(true);
  expect(decodeURIComponent(href.split("&body=")[1]).replace(/\r\n/g, "\n")).toBe(await page.locator("#mensaje").inputValue());
  await page.locator("#mensaje").fill("ñ ".repeat(600));
  await expect(page.locator("#nota-correo")).toBeVisible();
});

test("sin correo configurado, quien prefiere correo envía por WhatsApp", async ({ page }) => {
  await page.goto("/");
  test.skip(await page.evaluate(() => !!window.GBW.config.correo), "Ya hay correo");
  await hastaRevision(page);
  await pulsar(page, "Editar respuestas");
  await page.getByLabel("Correo", { exact: true }).check();
  await page.getByLabel("Correo electrónico").fill("persona@example.com");
  await pulsar(page, "Revisar solicitud");
  await expect(page.locator("#enviar-correo")).toBeHidden();
  await expect(page.locator("#enviar-wa")).toHaveClass(/boton-principal/);
  await expect(page.locator("#mensaje")).toHaveValue(/por correo: persona@example\.com/);
});
