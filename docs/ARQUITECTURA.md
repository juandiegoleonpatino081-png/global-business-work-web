# Arquitectura y decisiones

## Cómo funciona

`index.html` contiene todo el texto y funciona sin JavaScript. Los scripts se cargan con `defer`, en este orden, y comparten el objeto `window.GBW`:

1. `config/sitio.js`: datos comerciales. `config/asistente.js`: preguntas y respuestas del asistente.
2. `fuentes.js`: aplica las fuentes sin mover la página bajo el dedo.
3. `analitica.js`: reparte eventos a los proveedores conectados (hoy ninguno).
4. `mensajes.js`: valida, limpia y redacta. No toca la página.
5. `navegacion.js`: cabecera, menú, barra móvil y contactos desde la configuración.
6. `movimiento.js`: revelado, titulares por palabras, avance y reflejo de los paneles. `historia.js`: escena de «Nosotros» y anillo de luz. `aurora.js`: fondo de toda la página en WebGL.
7. `conversacion.js`: formulario de tres pasos, revisión y envío.
8. `asistente.js`: preguntas frecuentes, con respuestas preparadas y sin servidor.

## Decisiones

| Decisión | Motivo |
| --- | --- |
| Sitio estático, sin framework | Una página con un formulario no lo necesita. Sin costo ni compilación |
| Scripts clásicos y no módulos ES | El sitio se puede revisar con doble clic; los módulos no cargan desde `file://` |
| Servicios visibles en la página | Cada uno abre la conversación con ese servicio ya marcado |
| Correo opcional | Mientras no haya correo comercial, ese canal no se muestra |
| Sin archivo `CNAME` | El dominio está en uso. Se agrega al publicar, ver [Publicación](DESPLIEGUE.md) |
| Pruebas en GitHub Actions | No exigen instalar nada en el equipo |

## Seguridad

- **Content-Security-Policy:** solo scripts propios, sin conexiones a terceros desde JavaScript y sin envío de formularios.
- Los textos del visitante se insertan con `value` o `textContent`, nunca con `innerHTML`, y se codifican en los enlaces.
- Las respuestas no se guardan ni pasan por servidores de la firma. Salen solo cuando el visitante envía el mensaje.
- El repositorio es público: no incluya claves, datos de clientes ni papeles de trabajo.

## Lo que necesitará servidor

Portal de clientes, gestión documental, CRM, agenda real y asistente con IA no pueden vivir en un sitio estático. Serían proyectos aparte, en un subdominio con autenticación.
