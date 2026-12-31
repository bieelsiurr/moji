# Moji

Escribe `:risa` y sale 😂. Moji es una extensión para Chrome y otros navegadores basados en Chromium que te sugiere emojis mientras escribes, en español o en inglés.

**[Descargar la última versión](https://github.com/bieelsiurr/moji/releases/latest/download/Moji.zip)** · [Probar la demo](https://moji.bieeel.com)

![Sugerencias de Moji al escribir :risa](docs/atajos.png)

## Qué hace

- Sugiere emojis al escribir `:palabra` en los campos de texto de las webs.
- Incluye kaomojis y símbolos: `:lenny` es ( ͡° ͜ʖ ͡°) y `:grados` es °.
- Abre un panel con todos los emojis, recientes y favoritos. Clic inserta, clic derecho copia y Mayús + clic guarda. Los tres gestos se pueden cambiar.
- Cambia el dibujo de los emojis en las páginas que lees y muestra las banderas en Windows.
- Funciona sin conexión y no envía lo que escribes. Lee la [política de privacidad](https://moji.bieeel.com/privacidad).

## Instalar

1. Descarga `Moji.zip`, descomprímelo y guarda la carpeta `Moji` donde no la vayas a borrar.
2. Abre `chrome://extensions` y activa el modo de desarrollador.
3. Pulsa **Cargar descomprimida** y elige la carpeta `Moji`, la que contiene `manifest.json`.
4. Recarga las pestañas que ya tenías abiertas.

No se actualiza sola. Para cambiar de versión, sustituye los archivos de la carpeta y recarga Moji en `chrome://extensions`.

## Desarrollo

| Carpeta | Contenido |
| --- | --- |
| `Moji/` | La extensión, en JavaScript y sin compilación. Cárgala tal cual en el navegador. |
| `Moji-web/` | [moji.bieeel.com](https://moji.bieeel.com), con Next.js. `npm ci` y `npm run dev`. |

Los atajos y su orden están en `Moji/common.js` y en `Moji-web/lib/shortcuts.ts`. Si cambias uno, cambia el otro.

### Publicar una versión

1. Cambia el número en `Moji/manifest.json`, `Moji/LEEME.txt`, `Moji/privacidad.html` y `Moji-web/app/privacidad/page.tsx`.
2. Añade sus cambios a `CHANGELOG.md`.
3. Sube los cambios a `main`.

GitHub Actions comprueba que todo coincide y crea la release con `Moji.zip`. Si esa versión ya existe, no hace nada. Vercel publica la web con cada cambio en `main`.

## Licencia

Copyright © 2026 biel ([bieeel.com](https://bieeel.com)).

El código tiene licencia [AGPL-3.0](LICENSE). Puedes usarlo, modificarlo y compartirlo. Si distribuyes una versión modificada, o la ofreces a otras personas a través de una web, tienes que publicar su código con la misma licencia. La versión 1.6.2 se publicó con licencia MIT.

**Los recursos de terceros no son AGPL** y conservan sus propias condiciones:

- Google Noto Emoji: Apache 2.0. Twemoji: CC BY 4.0. Inter: SIL OFL 1.1. Motion, Emojibase y Emoji Data: MIT.
- Los dibujos de Apple (`Moji/art/apple*.webp`) son © Apple Inc. y los de Samsung (`Moji/art/samsung*.webp`) son © Samsung Electronics. Se incluyen sin una autorización verificada de sus titulares, y la licencia del código no te da derechos sobre ellos. Moji no está afiliado a Apple ni a Samsung.

Las atribuciones completas están en `Moji/LEEME.txt` y en los archivos de licencia de esa carpeta.
