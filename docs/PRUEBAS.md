# Pruebas

Corren en GitHub Actions (`.github/workflows/calidad.yml`) con cada Pull Request, o a mano desde **Actions → Calidad → Run workflow**. Para correrlas en un equipo con Node 22:

```
cd tests
npm install
npx playwright install
npx playwright test
```

## Qué cubren

Chrome y Firefox de escritorio, y perfiles emulados de Pixel 7, iPhone 14 e iPad Mini:

- Apertura, menú, secciones, enlaces internos y desbordes de 320 a 1920 px.
- WhatsApp, teléfonos y correo (también el caso de correo sin configurar). Se verifica el enlace; no se envía nada.
- Validación, edición sin pérdidas, textos largos, doble toque y constancia de autorización.
- Teclado, accesibilidad automática (axe), movimiento reducido y página sin JavaScript.
- Historia de «Nosotros»: avance, salto a los servicios y versión quieta.
- Asistente: respuestas, privacidad de lo escrito, enlaces al formulario y accesibilidad.
- Que no se publiquen `docs/`, `tests/` ni `tools/`, y que no haya claves en el repositorio.

No hay reintentos: una falla esporádica debe verse. `estabilidad` repite los recorridos sensibles ocho veces. `lighthouse` mide rendimiento, accesibilidad y SEO en laboratorio.

## No se puede probar así

Equipos físicos, la llegada real de los mensajes y lectores de pantalla con una persona. Ver el [protocolo para celulares](PROTOCOLO-CELULARES.md).
