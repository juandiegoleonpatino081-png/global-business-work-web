# Sistema de diseño

## Marca

Se aplica el manual de identidad de Global Business Work: logo, paleta y tipografía. La estructura, la escala tipográfica, los espacios, los botones y el movimiento siguen el sistema de la página, que comparte con los demás sitios de la misma familia.

| Elemento | Manual | En la web |
| --- | --- | --- |
| Logo | Versión en duotono sobre azul | `assets/brand/logo-blanco.svg` (vector), en la cabecera y el pie. Altura mínima de 30 px, según el manual |
| Mundo | Componente icónico del logo | `assets/brand/mundo.svg` (vector), emblema fijo en la portada. No se gira ni se deforma |
| Azul | `#396288` | Luz de la aurora y paneles. Llevado a oscuro (`#0E1E2E`, `--noche`) es el fondo de toda la página |
| Celeste | `#97D4E5` | Botones, líneas y trazos (`--acento`) |
| Celeste claro | `#B2F1F9`, tono del manual | Texto de acento pequeño sobre azul (`--acento-claro`) |
| Gris | `#808080` y sus tonos | No se usa en texto: sobre el fondo oscuro no alcanza el contraste mínimo. El texto secundario va en `#DCE7EF` (`--gris`) |
| Tipografía | Avenir Roman | Titulares en Figtree, alternativa libre de proporciones similares. Avenir exige licencia web; si se adquiere, se cambia en `base.css`. Textos en Hanken Grotesk |

El logo y el mundo salen del archivo vectorial `Logo_Global_Business_Work_Negativo.svg`, sin el fondo azul. Se ven nítidos a cualquier tamaño.

## Idea

Una sola aurora con los azules de la marca recorre la página completa, de la portada al pie, sin cambios de fondo entre secciones. El mundo del logo la eclipsa en la portada, rodeado por un anillo graduado y un anillo 3D de líneas de luz. El contenido va sobre paneles de vidrio, como en Lion Consulting. En «Nuestro enfoque», los meridianos curvos terminan rectos y parejos, como las columnas de un libro de contabilidad.

Los trazos se generan con `tools/generar-trazos.pl`. Los iconos y la imagen para compartir, con `tools/generar-imagenes.ps1`.

## Contraste

Todo texto debe cumplir WCAG AA: 4,5:1, o 3:1 en titulares grandes. Como el fondo se mueve, `aurora.js` baja la luz detrás de cada texto y panel, y `historia.js` borra las líneas del anillo que pasan por detrás de las letras. Al cambiar los colores, la intensidad de la aurora o la opacidad del vidrio hay que volver a medir.

Medición del 22 de diciembre de 2026 en seis tamaños, de 360 a 1920 px, con la página recorrida completa y el reflejo del vidrio al máximo: mínimo 4,78:1 en textos y 3,85:1 en titulares grandes (la norma pide 4,5:1 y 3:1).

## Forma y movimiento

- **Vidrio** (`vidrio.css`): paneles transparentes y brillantes, esquinas de 22 px, borde claro y sombra suave. El desenfoque se usa solo en la cabecera, el menú y la barra del celular, para no cargar el equipo. Con `prefers-reduced-transparency` los paneles son sólidos.
- **Aurora** (`aurora.js`): un lienzo WebGL fijo, sin librerías, a 30 cuadros por segundo. Se inclina con el desplazamiento y responde al cursor. Sin WebGL queda un degradado en CSS.
- **Animaciones** (`movimiento.js`): títulos que entran por palabras, las tarjetas se inclinan con el cursor y una línea superior marca el avance.
- **Historia** (`historia.js`, `historia.css`): en «Nosotros», cinco momentos avanzan con el desplazamiento normal del navegador. El anillo 3D de la portada se abre hasta ser las columnas de un libro contable; las piezas de vidrio se ordenan, reciben fecha y soporte, y se unen en un panel. Las piezas son decorativas: el contenido está en los textos. En equipos lentos dibuja menos líneas.
- **Versión quieta de la historia:** título, tres tarjetas y cierre. Se usa sin JavaScript, con movimiento reducido y en pantallas de menos de 481 px de alto. Ahí la portada conserva el tejido plano (`orbitas.svg`).
- **Movimiento reducido:** con `prefers-reduced-motion` no hay animaciones y la aurora queda quieta. Sin JavaScript nada queda oculto.

## Voz

De usted y en frases cortas. Sin urgencias, cifras sin soporte ni promesas de resultado.
