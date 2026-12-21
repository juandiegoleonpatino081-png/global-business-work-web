# Sistema de diseño

## Marca

Se aplica el manual de identidad de Global Business Work: logo, paleta y tipografía. La estructura, la escala tipográfica, los espacios, los botones y el movimiento siguen el sistema de la página, que comparte con los demás sitios de la misma familia.

| Elemento | Manual | En la web |
| --- | --- | --- |
| Logo | Versión en duotono sobre azul | `assets/brand/logo-blanco.png`, en la cabecera y el pie. Altura mínima de 30 px, según el manual |
| Mundo | Componente icónico del logo | `assets/brand/mundo.png`, emblema fijo en la portada. No se gira ni se deforma |
| Azul | `#396288` | Fondo de portada, enfoque, formulario y pie (`--fondo`) |
| Celeste | `#97D4E5` | Botones, líneas y trazos (`--acento`) |
| Celeste claro | `#B2F1F9`, tono del manual | Texto de acento pequeño sobre azul (`--acento-claro`) |
| Gris | `#808080` y sus tonos | Filetes (`#E3E3E3`). Para texto se usa `#5E6268`: el gris del manual no alcanza el contraste mínimo sobre fondo claro |
| Tipografía | Avenir Roman | Titulares en Figtree, alternativa libre de proporciones similares. Avenir exige licencia web; si se adquiere, se cambia en `base.css`. Textos en Hanken Grotesk |

El logo y el mundo se recortaron del manual (imágenes de 1182 px) con fondo transparente. **Pida a la agencia el logo en SVG** para máxima nitidez y reemplace los dos PNG con los mismos nombres.

## Idea

El mundo del logo queda en el centro de la portada, sobre un disco, rodeado por un anillo graduado y un tejido de órbitas que gira. En «Nuestro enfoque», los meridianos curvos terminan rectos y parejos, como las columnas de un libro de contabilidad.

Los trazos se generan con `tools/generar-trazos.pl`. Los iconos y la imagen para compartir, con `tools/generar-imagenes.ps1`.

## Contraste

Todo texto cumple WCAG AA (4,5:1). El celeste sobre azul da 3,9:1: se usa en botones (con texto `#1F3A55`, 7,2:1), líneas y el logo, no en texto pequeño.

## Forma y movimiento

- **Forma:** esquinas de 3 px, filetes de 1 px, sin sombras ni tarjetas.
- **Movimiento:** con `prefers-reduced-motion` no hay animaciones. Sin JavaScript nada queda oculto.

## Voz

De usted y en frases cortas. Sin urgencias, cifras sin soporte ni promesas de resultado.
