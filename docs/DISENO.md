# Sistema de diseño

## Estado

La identidad es **provisional**. La firma tiene logo, pero falta recibir el archivo. La paleta y el símbolo del globo se ajustan cuando llegue.

## Idea

Un globo de meridianos y paralelos, rodeado por escalas graduadas como las de una carta náutica: lo global, medido con precisión. En «Cómo trabajamos», los meridianos curvos terminan rectos y parejos, como las columnas de un libro de contabilidad.

Los dibujos se generan con `tools/generar-trazos.pl`. Los iconos y la imagen para compartir, con `tools/generar-imagenes.ps1`.

## Poner el logo oficial

1. Pida el archivo en SVG (o PDF vectorial) y su versión para fondo oscuro.
2. En `index.html`, reemplace el contenido de `marca-provisional` y el `viewBox` de los dos `<svg>` que lo usan (cabecera y pie).
3. Reemplace `assets/brand/marca.svg` y `assets/brand/favicon.svg`.
4. Ajuste los colores en `assets/css/base.css`, `$COLOR` en `tools/generar-trazos.pl` y las plantillas de `tools/`.
5. Ejecute los dos generadores.

## Variables (`assets/css/base.css`)

| Uso | Variable | Valor |
| --- | --- | --- |
| Fondo oscuro | `--fondo` | `#0a1727` |
| Fondo claro | `--claro` | `#f4f7fa` |
| Acento sobre oscuro | `--acento` | `#8fc1e8` |
| Acento sobre claro | `--acento-tinta` | `#1d5c91` |
| Texto secundario | `--gris`, `--gris-sobre-fondo` | `#51606f`, `#a9b8c8` |

- **Tipografía:** Red Hat Display en titulares y Hanken Grotesk en textos.
- **Forma:** esquinas de 3 px, filetes de 1 px, sin sombras ni tarjetas.
- **Movimiento:** con `prefers-reduced-motion` no hay animaciones. Sin JavaScript nada queda oculto.

## Voz

De usted y en frases cortas. Sin urgencias, cifras sin soporte ni promesas de resultado.
