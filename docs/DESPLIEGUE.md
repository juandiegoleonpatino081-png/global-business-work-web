# Publicación

## Hoy

El sitio está en GitHub Pages: <https://juandiegoleonpatino081-png.github.io/global-business-work-web/>. Autorizado el 22 de diciembre de 2026.

El dominio `globalbusinesswork.com.co` **todavía muestra el sitio anterior**, hecho con el creador de páginas de GoDaddy.

## Cómo se publica

Cada cambio que se fusiona en `main` se publica solo, con [`publicar.yml`](../.github/workflows/publicar.yml). GitHub Pages no tiene costo mientras el repositorio sea público. Se publica solo la carpeta que arma `tools/preparar-publicacion.sh`, con una lista de lo permitido.

## Pasar al dominio (requiere autorización de la firma)

1. Complete los pendientes de [AVANCE.md](AVANCE.md) y revise la versión publicada en `github.io`.
2. Verifique el dominio en los ajustes de la cuenta de GitHub y escríbalo en **Settings → Pages → Custom domain**.
3. En GoDaddy, anote los registros DNS actuales y cambie **solo** los del sitio web, según la guía de GitHub Pages. **No toque los registros MX ni TXT: sostienen el correo de la firma.**
4. Cuando el certificado esté listo, active *Enforce HTTPS*.

## Revertir

- **Contenido:** botón **Revert** en el Pull Request fusionado.
- **Dominio:** restaure en GoDaddy los registros anotados en el paso 3. No cancele el sitio anterior hasta confirmar el nuevo.

## Revisarla sin publicar

En el computador, abra `index.html`. En celulares de la misma red Wi-Fi:

```powershell
powershell -ExecutionPolicy Bypass -File tools/servidor.ps1 -Red
```

Si Windows pregunta, permita el acceso solo en **redes privadas**. Los enlaces de contacto son los reales.
