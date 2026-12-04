# Plan: landings de casos de uso para redes sociales

Prompt/plan para generar la vertical `/use-cases/social-media/*`. Pensado para pasárselo tal cual a un agente en este repo.

## 1. Objetivo

Posicionar Microlink como la respuesta a "cómo saco X dato de Y red social desde código" en Google y en los agentes de IA (ChatGPT, Claude, Perplexity, agentes de código). Cada landing resuelve una sola intención de búsqueda de un desarrollador, con código que se puede pegar y con los límites dichos sin rodeos.

Audiencia: desarrolladores y agentes. No consumidores. Las búsquedas de consumidor ("descargar vídeo de TikTok") ya las cubren `/tools/*` y no se tocan.

## 2. Qué funciona de verdad (pruebas del 2026-12-04)

Probado dos veces contra `pro.microlink.io` con API key, unas 60 llamadas sobre posts vivos de cuentas institucionales. **Cada landing solo puede prometer lo que esté en la columna "Funciona".**

| Red | URL | Funciona | No funciona |
| --- | --- | --- | --- |
| YouTube | vídeo (`watch`, `youtu.be`, `shorts`) | `title`, `description`, `author` (canal), `date`, `image` (miniatura: 1280x720 si el vídeo la tiene, 480x360 en vídeos antiguos), `iframe` (player oEmbed), captura, transcript en Markdown (landing ya existente) | `video`: devolvió MP4 en 1 de 3 vídeos. `audio`: `null` en 2 de 2. No prometer ninguno |
| YouTube | canal (`/@handle`, `/channel/UC…`) | `author`, `description`, `image` (avatar 900x900), `url` canónica | `title` llega mal (`@NASA?app=desktop`), reproducido en 3 canales: bug a reportar. No se pueden listar los vídeos |
| X / Twitter | post | `description` (texto), `author`, `date`, `image`, `video` (MP4 hasta 1920x1080, 3 de 3 posts con vídeo), `iframe` (blockquote), Markdown (texto del post), captura del post solo con `screenshot.element=article` (limpia, en claro y en oscuro) | Posts de directos (broadcasts) devuelven un asset de vídeo sin tipo ni tamaño. Un post inexistente devuelve todo a `null` con `status: success` |
| X / Twitter | perfil | `author`, `description` (bio), `image` (avatar 400x400) | Timeline: devuelve el muro de login. Sin seguidores |
| TikTok | vídeo | `title`, `author`, `date`, `description` (caption), `image` (cover), `iframe` (player v1), captura | `video` = `null` en 3 de 3. Markdown = `null`. Likes y comentarios aparecen en `description` solo a veces: no prometerlos. Un vídeo inexistente devuelve "Video currently unavailable" con `status: success` |
| TikTok | perfil | `title`, `author`, `image` (avatar 1080x1080) | `description` = "TikTok PWA": sin bio ni seguidores |
| Instagram | perfil | `title`, `description` con "104M Followers, 95 Following, 5,038 Posts", `image` (avatar 150x150). Una regla `data` con `evaluate` separa la cifra de seguidores ("104M") | Markdown = `null`. La captura redirige al login. Sin lista de posts |
| Instagram | post y reel (URL normal) | `author`, `date`, `description` (likes, comentarios y caption), `image` (640x640 en posts, cover en reels), `iframe` (blockquote oficial). 5 de 5 posts y reels vivos | `video` = `null` en reels. La captura de la URL normal sale con el modal "See this post in the app" |
| Instagram | post y reel vía `/embed/captioned/` | captura limpia con `screenshot.fullPage` (foto, likes, caption), Markdown con el caption | Sobre esta URL `iframe` es `null` y la metadata viene vacía: usarla solo para la captura |

Conclusiones:

- Las cuatro redes dan metadata y embed de un post o vídeo público. Es la base de la vertical.
- X es la única que da el fichero de vídeo de forma fiable.
- Captura de un post suelto: X (con `element`) e Instagram (con la URL embed). 
- Datos de perfil: Instagram (con cifras), X y YouTube (nombre, bio, avatar). TikTok no.
- Ninguna red permite listar el contenido de un perfil (timeline, vídeos de un canal, grid). No prometerlo en ninguna página.
- Un post borrado o inexistente no da error: devuelve campos vacíos o un título genérico. Cada landing debe enseñar a comprobar `author`/`date` antes de pintar.
- Todas necesitan API key (el proxy se resuelve solo con cualquier key, la gratuita incluida). Los `request` de las landings llevan `pro: true`, como en `website-to-markdown/youtube-transcripts`.

## 3. Lo que ya existe y no hay que duplicar

| Página existente | Intención que ya posee | Cómo conviven las nuevas |
| --- | --- | --- |
| `/tools/embed-url/{youtube,instagram,tiktok,twitter-or-x}` | "generador de embed", pegar un link y copiar el código | Las nuevas hablan de hacerlo desde código y a escala. Enlazar en ambos sentidos |
| `/tools/video-downloader` | descargar un vídeo (consumidor) | La nueva de X es "obtener la URL del MP4 por API" |
| `/use-cases/website-to-markdown/youtube-transcripts` | transcript de YouTube | No crear otra. Enlazarla desde el hub y desde las de YouTube |
| `/embed`, `/embed/providers`, `/link-preview`, `/metadata`, `/media` | producto genérico | Son el destino del CTA de las nuevas |

Arreglo aparte: el `EXAMPLE_URL` de `/tools/embed-url/instagram.js` (`/p/CsGRq_RMhXz/`) apunta a un post que ya no existe y hoy devuelve "Post isn't available". Cambiarlo por uno vivo.

Reglas del repo que mandan: `.cursor/skills/use-case-landing/references/intent-landing.md` (contrato del módulo `CONTENT`, título 30-58, descripción 70-155, 3-5 FAQ, `related` de 3 o 6, sin raya larga, títulos sin "Free/Tool/Generator" ni prefijo "X API:") y `test/integration/use-cases/*.js`.

## 4. Arquitectura

- Vertical nueva `social-media` en `registry/verticals.js` + `registry/social-media.js`, hub en `/use-cases/social-media`.
- Landings en `/use-cases/social-media/<slug>`, con la red en el slug (`youtube-video-metadata`). Es la primera vertical con marca en el slug: el contrato dice "the slug names the job, not a brand", así que hay que añadir esa excepción al contrato para esta vertical.
- El hub agrupa las tarjetas por red (YouTube, X, TikTok, Instagram, Varias redes). Si `hub/` no soporta grupos, añadirlo como prop opcional.
- `productHref` de la vertical: `/metadata`. Cada landing apunta su CTA al producto que usa (`/metadata`, `/embed`, `/screenshot`, `/media`).
- Comprobar que `src/helpers/llms-txt.js` lista la vertical nueva con una sección propia.

## 5. Landings

Formato: slug, keywords objetivo, H1 propuesto, llamada, qué devuelve, límite que hay que decir.

Nota sobre keywords: **no hay volúmenes ni dificultad verificados** (Semrush no tenía unidades de API). Las keywords salen de la intención y de cómo lo pregunta un desarrollador. Validarlas con OpenSEO antes de fijar títulos: el plugin está declarado en `.claude/settings.json` y el flujo está en `.cursor/skills/use-case-landing/references/intent-landing.md` (sección "Keyword research with OpenSEO").

### Ola 1: verificadas, se pueden escribir ya (14 + hub)

**YouTube**

1. `youtube-video-metadata`
   - Keywords: youtube video metadata api, get youtube video title from url, youtube data api alternative.
   - H1: "Get YouTube video metadata from a URL".
   - Llamada: `microlink.metadata(url)`. Devuelve `title`, `description`, `author`, `date`, `image`.
   - Ángulo: sin proyecto de Google Cloud, sin OAuth, sin contar unidades de cuota. Misma forma de respuesta que cualquier otra URL.
   - Límite: sin vistas, likes ni comentarios. Sin fichero de vídeo ni de audio. Para eso, la YouTube Data API.

2. `youtube-thumbnails`
   - Keywords: youtube thumbnail api, get youtube thumbnail from url.
   - H1: "Get the YouTube thumbnail for any video URL".
   - Llamada: `metadata(url, { palette: true })` y `embed=image.url` para usarla directa en un `<img>`.
   - Devuelve: la miniatura con ancho, alto, peso y paleta de color.
   - Límite: el tamaño depende del vídeo (1280x720 en los actuales, 480x360 en los antiguos). Leer `image.width` en vez de asumirlo. No genera fotogramas a un segundo concreto.

3. `youtube-embeds`
   - Keywords: youtube oembed api, embed youtube video from url, youtube shorts embed.
   - H1: "Embed YouTube videos from any link format".
   - Llamada: `microlink.embed(url, { maxWidth })`.
   - Devuelve: `html` del iframe. `watch`, `youtu.be` y `shorts` resuelven al mismo player.
   - Enlazar a `/tools/embed-url/youtube` como versión sin código.

**X / Twitter** (escribir siempre "X (Twitter)" en título o primera frase: la gente sigue buscando "twitter" y "tweet")

4. `x-post-data`
   - Keywords: get tweet data from url, twitter api alternative, tweet text api.
   - H1: "Get tweet text, author and media from a URL".
   - Llamada: `metadata(url, { video: true })`. Paso extra: `markdown(url)` devuelve solo el texto del post, listo para un LLM.
   - Ángulo: leer un post público sin cuenta de desarrollador de X.
   - Límite: un post por llamada. Sin timeline, búsqueda, respuestas ni métricas.

5. `x-post-embeds`
   - Keywords: twitter oembed api, embed tweet from url, embed tweet react.
   - H1: "Embed X posts and tweets from a URL".
   - Llamada: `microlink.embed(url)`. Devuelve `html` (blockquote) + `scripts`.
   - Explicar que el script de widgets es el que pinta el post (ya documentado en `docs/guides/embed`).

6. `tweet-screenshots`
   - Keywords: tweet screenshot api, tweet to image api.
   - H1: "Turn a tweet into an image with one API call".
   - Llamada: `screenshot(url, { element: 'article' })`, más `colorScheme: 'dark'` para la versión oscura.
   - Devuelve: PNG con solo el post (avatar, texto, media, fecha, contadores), sin la columna de login.
   - Límite: en posts con vídeo la miniatura puede salir a medio cargar (añadir `waitForTimeout` y verificarlo). Es la captura del post real, no una tarjeta rediseñada.
   - Usar una captura real como `figure` de la página.

7. `x-video-url`
   - Keywords: twitter video url api, get mp4 from tweet.
   - H1: "Get the MP4 video URL from an X post".
   - Llamada: `microlink.video(url)`. Devuelve MP4 hasta 1920x1080, con duración y peso.
   - Límite: posts públicos con vídeo subido. Los directos no. Decir que los derechos del vídeo son de su autor.
   - Enlazar a `/tools/video-downloader`.

**TikTok**

8. `tiktok-video-metadata`
   - Keywords: tiktok video data api, tiktok oembed api, tiktok caption api.
   - H1: "Get TikTok video metadata from a URL".
   - Llamada: `metadata(url)`. Devuelve autor, fecha, caption y cover.
   - Límite: sin fichero de vídeo y sin contadores fiables de likes o comentarios. Decirlo en el "When not to".

9. `tiktok-embeds`
   - Keywords: embed tiktok video from url, tiktok embed api.
   - H1: "Embed TikTok videos from a URL".
   - Llamada: `microlink.embed(url)`. Devuelve el iframe del player oficial.

**Instagram**

10. `instagram-post-data`
    - Keywords: instagram post api, get instagram caption from url, instagram reel metadata.
    - H1: "Get Instagram post and Reel data from a URL".
    - Llamada: `metadata(url)`. Devuelve autor, fecha, imagen y un `description` con likes, comentarios y caption.
    - Paso extra: regla `data` con `evaluate` para separar likes y comentarios en campos propios (el mismo patrón que funcionó con los seguidores).
    - Ángulo: sin app de Meta, sin token, sin revisión de la app.
    - Límite: posts públicos, cifras como las muestra Instagram ("66K"), sin fichero de vídeo en los reels, solo la primera imagen de un carrusel.

11. `instagram-embeds`
    - Keywords: instagram oembed without access token, embed instagram post from url.
    - H1: "Embed Instagram posts without an access token".
    - Llamada: `microlink.embed(url)`. Devuelve el blockquote oficial con caption.
    - Es el dolor más claro de la vertical: el oEmbed de Meta exige app y token (verificar la afirmación en la documentación de Meta antes de escribirla).

12. `instagram-post-screenshots`
    - Keywords: instagram post screenshot api, instagram post to image.
    - H1: "Capture an Instagram post as an image".
    - Llamada: `screenshot(url + 'embed/captioned/', { fullPage: true })`.
    - Explicar el porqué: la URL normal sale con el modal de la app, la URL embed sale limpia.
    - Usar una captura real como `figure`.

13. `instagram-profile-data`
    - Keywords: instagram profile api, instagram follower count api, instagram profile picture api.
    - H1: "Get Instagram profile data from a username".
    - Llamada: `metadata('https://www.instagram.com/<user>/')` + regla `data.followers.evaluate`.
    - Límite: perfiles públicos, cifras redondeadas ("104M"), avatar de 150x150, sin lista de posts.

**Varias redes**

14. `social-link-previews`
    - Keywords: social media link preview api, unfurl youtube tiktok twitter links.
    - H1: "Build link previews for social media URLs".
    - Llamada: `metadata(url)` sobre las cuatro redes, misma forma de respuesta.
    - Incluir una tabla honesta de qué campo llega por red (la de la sección 2, simplificada) y cómo detectar un post borrado.

15. Hub `/use-cases/social-media`: intro, tarjetas agrupadas por red, tabla "qué puedes sacar de cada red" y enlace a `youtube-transcripts`.

### Ola 2 (3)

16. `social-content-for-ai-agents`: texto de posts de X, transcripts de YouTube y captions de TikTok e Instagram como contexto para un LLM, con el MCP (`/integrations/mcp`). Es la página pensada para que los agentes nos citen. Va después de la ola 1 porque enlaza a todas.
17. `x-profile-data`: nombre, bio y avatar. Página corta: valorar fusionarla en `x-post-data`.
18. `youtube-channel-data`: nombre, descripción y avatar. Bloqueada hasta arreglar el bug del `title`.

### Descartadas

- URL del vídeo de YouTube: funciona en 1 de 3 vídeos. No se puede prometer.
- Audio de YouTube, vídeo de TikTok, vídeo de reels de Instagram: la API devuelve `null`.
- Timelines, comentarios, hashtags, búsquedas dentro de la red: no se pueden extraer.
- TikTok perfil: sin bio ni seguidores, no da para una página.

## 6. Qué lleva cada landing

Además del contrato de `intent-landing.md`:

- **Respuesta en las dos primeras frases**: qué se envía, qué vuelve. Los agentes citan el primer párrafo.
- **Una respuesta JSON real** de la URL de ejemplo, recortada a los campos de la página. Regenerarla con la API, no inventarla.
- **Tres pasos de código**: SDK (`microlink.io`), variante con el campo extra, y la URL cruda con `pro: true`.
- **Comparación con la API oficial** en el bloque `why`: qué alta exige (proyecto Google Cloud, cuenta de desarrollador de X, app de Meta con token, aprobación de TikTok). Verificar cada afirmación en la documentación oficial del día. No citar precios de terceros.
- **"When not to"** en la tercera tarjeta con el límite de la sección 5. Es lo que hace creíble la página para un agente.
- **FAQ** con las preguntas literales: "Can I get … without the … API?", "Do I need an API key?", "Does it work with Shorts / Reels / private accounts?", "What comes back for a deleted post?", "Is it allowed?".
- **Una FAQ de legalidad** por página: datos públicos, sin login, respetar los términos de cada red y los derechos del autor.
- **URLs de ejemplo vivas** de cuentas institucionales. Usadas en las pruebas: `x.com/NASA/status/2113776971603689874`, `instagram.com/p/DKxwlfeyIbc/`, `instagram.com/reel/Cz37V8Qu__Y/`, `instagram.com/nasa/`, `youtube.com/watch?v=aqz-KE-bpKQ`, `tiktok.com/@scout2015/video/6718335390845095173`.
- `related`: 6 slugs. Las otras páginas de la misma red + la misma tarea en otra red + una de otra vertical (`website-metadata/blocked-sites`, `youtube-transcripts`).

## 7. Para que los agentes nos encuentren

- `llms.txt`: sección "Social media" con una línea por landing que nombre red + dato ("Get tweet text, author and MP4 from an X post URL").
- Schema: `TechArticle` + `HowTo` + FAQ, ya lo emite `useCaseStructured`. No añadir nada a mano.
- Enlaces entrantes desde `/embed/providers`, las cuatro `/tools/embed-url/*`, `/tools/video-downloader`, `/metadata`, `/link-preview` y el índice `/use-cases`.
- Añadir un ejemplo por red a `src/content/docs/guides/metadata` y `guides/embed`: los agentes leen las docs antes que las landings.
- Añadir los casos sociales a la skill de `microlinkhq/skills` (repo externo, no editar `data/skills-repo`), para que un agente con la skill instalada sepa que `metadata`/`embed`/`video`/`screenshot` valen para estas redes y con qué límites.

## 8. Orden de trabajo

1. Validar keywords con OpenSEO (`/openseo:keyword-research` y `/openseo:keyword-clustering` sobre las 14 landings en una sola tanda) y ajustar títulos y slugs.
2. Vertical + hub + contrato + tests.
3. Ola 1, una red por PR (YouTube, X, TikTok, Instagram, varias redes).
4. Enlaces entrantes, docs y `llms.txt`.
5. Ola 2.
6. `npm test` y revisión visual del hub y de una landing por red.
