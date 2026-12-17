# Publicación

## Hoy

Nada está publicado. El dominio `globalbusinesswork.com.co` muestra el sitio anterior, hecho con el creador de páginas de GoDaddy.

## Propuesta

GitHub Pages, sin costo mientras el repositorio sea público. Se publica solo la carpeta que arma `tools/preparar-publicacion.sh`, con una lista de lo permitido. El flujo está en [`propuestas/publicar.yml`](propuestas/publicar.yml) y **no está activado**.

## Pasos (requieren autorización de la firma)

1. Complete los pendientes de [AVANCE.md](AVANCE.md).
2. En **Settings → Pages → Source**, elija *GitHub Actions*.
3. Mueva `docs/propuestas/publicar.yml` a `.github/workflows/publicar.yml` mediante un Pull Request y fusiónelo.
4. Revise la versión temporal en la dirección `github.io` que muestra Actions.
5. Verifique el dominio en los ajustes de la cuenta de GitHub y escríbalo en **Settings → Pages → Custom domain**.
6. En GoDaddy, anote los registros DNS actuales y cambie **solo** los del sitio web, según la guía de GitHub Pages. **No toque los registros MX ni TXT: sostienen el correo de la firma.**
7. Cuando el certificado esté listo, active *Enforce HTTPS*.

## Revertir

- **Contenido:** botón **Revert** en el Pull Request fusionado.
- **Dominio:** restaure en GoDaddy los registros anotados en el paso 6. No cancele el sitio anterior hasta confirmar el nuevo.

## Revisarla sin publicar

En el computador, abra `index.html`. En celulares de la misma red Wi-Fi:

```powershell
powershell -ExecutionPolicy Bypass -File tools/servidor.ps1 -Red
```

Si Windows pregunta, permita el acceso solo en **redes privadas**. Los enlaces de contacto son los reales.
