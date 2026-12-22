# Sitio web de Global Business Work

Página comercial de Global Business Work S.A.S. Es un sitio estático (HTML, CSS y JavaScript sin dependencias ni compilación), preparado para GitHub Pages. Está publicado en <https://juandiegoleonpatino081-png.github.io/global-business-work-web/>. El dominio <https://globalbusinesswork.com.co> todavía muestra el sitio anterior.

## Qué hay aquí

| Ruta | Contenido |
| --- | --- |
| `index.html` | Página comercial: estructura y textos |
| `config/sitio.js` | WhatsApp, correo, teléfonos, servicios del formulario y política de datos |
| `config/asistente.js` | Preguntas y respuestas del asistente |
| `assets/css/` | `base.css` (sistema de diseño), `sitio.css` (secciones), `vidrio.css` (aurora, vidrio y animaciones), `historia.css` (escena de «Nosotros») y `asistente.css` |
| `assets/js/` | Navegación, movimiento, mensajes, conversación guiada y analítica |
| `assets/brand/`, `assets/images/` | Logo, mundo, iconos y trazos |
| `tests/`, `.github/workflows/` | Pruebas automáticas |
| `tools/` | Preparar la publicación y la versión de revisión, servidor local y generadores de imágenes |
| `docs/` | Documentación del proyecto |

## Ver el sitio en su equipo

Abra `index.html` con doble clic o, para verlo como en internet, en Windows:

```powershell
powershell -ExecutionPolicy Bypass -File tools/servidor.ps1
```

Luego abra <http://localhost:4174>. Para verlo en un celular de la misma red, agregue `-Red`.

## Cambios frecuentes

- **Teléfonos o WhatsApp:** edite `config/sitio.js` y los mismos datos en `index.html` (enlaces que funcionan sin JavaScript y datos para buscadores).
- **Correo:** escríbalo en `correo`, dentro de `config/sitio.js`. El canal y el botón de envío aparecen solos.
- **Servicios:** edite la sección `servicios` de `index.html` y la lista `necesidades` de `config/sitio.js`. Comparten identificador.
- **Política de datos:** cuando esté aprobada, escriba su dirección en `politicaDatos`. Los enlaces aparecen solos.
- **Logo y colores:** ver [Sistema de diseño](docs/DISENO.md), que resume el manual de marca.

## Trabajar y revertir

Trabaje en una rama y abra un Pull Request: las pruebas corren solas. Para revertir, use el botón **Revert** del Pull Request fusionado.

## Documentación

[Arquitectura](docs/ARQUITECTURA.md) · [Sistema de diseño](docs/DISENO.md) · [Flujo comercial](docs/FLUJO-COMERCIAL.md) · [Pruebas](docs/PRUEBAS.md) · [Protocolo para celulares](docs/PROTOCOLO-CELULARES.md) · [Publicación](docs/DESPLIEGUE.md) · [Avance y pendientes](docs/AVANCE.md)
