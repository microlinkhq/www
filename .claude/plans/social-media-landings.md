# Plan: landings de casos de uso para redes sociales

Prompt/plan para cubrir las búsquedas de redes sociales (YouTube, X, TikTok, Instagram) con casos de uso y tools. Pensado para pasárselo tal cual a un agente en este repo. Reglas del repo que mandan: `.cursor/skills/use-case-landing/references/intent-landing.md` y `test/integration/use-cases/*.js`.

## 1. Objetivo

Posicionar Microlink como la respuesta a "cómo saco X dato de Y red social desde código" en Google y en los agentes de IA (ChatGPT, Claude, Perplexity, agentes de código). Cada landing resuelve una sola intención de búsqueda de un desarrollador, con código que se puede pegar y con los límites dichos sin rodeos.

Audiencia: desarrolladores y agentes. Donde la búsqueda es de herramienta (sección 3), la página es una tool en `/tools/*` que lleva al caso de uso y a la API.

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

## 3. Qué dice OpenSEO (investigación del 2026-12-04)

Mercado: Estados Unidos, inglés. Métricas de unas 250 keywords y 20 SERPs en el proyecto Microlink de OpenSEO. Volumen = búsquedas al mes. KD = dificultad de 0 a 100.

Cinco hallazgos que cambian el plan:

1. **Las keywords con "api" casi no tienen búsquedas.** "youtube video metadata api", "tweet screenshot api", "instagram oembed api", "tiktok oembed api", "twitter oembed api": 10 al mes o sin dato. La demanda está en el término de tarea: "tweet screenshot" (880), "scrape tweets" (880), "instagram scraper" (1.000), "tiktok scraper" (880). La keyword principal de cada página es el término de tarea. La variante con "api" va como secundaria.
2. **Microlink ya está en primera página para los embeds.** `/tools/embed-url/instagram` es nº 1 en "instagram embed" (1.300), `/tools/embed-url/twitter-or-x` es nº 2 en "embed tweet" (880) y `/tools/embed-url/youtube` es nº 9 en "youtube embed" (4.400). Crear landings de embed por red canibalizaría páginas que ya posicionan. Se descartan las cuatro.
3. **Las SERPs con volumen son de herramientas gratuitas.** "tweet screenshot" (TweetPik, PostSpark, 10015.io), "get youtube thumbnail", "tiktok thumbnail", "youtube description extractor": diez resultados, diez tools. Ahí compite una página `/tools/*`, no un caso de uso.
4. **El ángulo "Instagram oEmbed sin token" está caducado.** En la SERP de "instagram oembed" aparece un artículo (wpmayor.com) que dice que Meta ha vuelto a permitir oEmbed sin token. No usar ese argumento sin leer antes la documentación de Meta.
5. **Hay demanda de MCP por red.** "youtube mcp" (390), "instagram mcp" (320), "tiktok mcp" (260), "youtube mcp server" (140), "x mcp server" (110), "instagram mcp server" (90), "youtube transcript mcp" (90), "twitter mcp server" (50), casi todas con KD bajo. La página para agentes sube a la primera ola.

Límites de los datos: los volúmenes de variantes cercanas pueden ser el mismo cubo de Google ("scrape tweets", "tweet scraper" y "twitter scraper" dan los tres 880), así que no se suman. El KD 0 de "youtube transcript" (110.000) no es creíble sin mirar su SERP.

## 4. Criterio para decidir el tipo de página

Antes de crear cualquier página de esta vertical:

1. Sacar métricas del término de tarea y de sus variantes con OpenSEO.
2. Mirar la SERP del término principal.
   - Microlink ya está en el top 10 con otra página: no crear página nueva. Mejorar la que posiciona.
   - Diez resultados de herramientas: va como tool en `/tools/*`.
   - Guías, documentación, repos y APIs de scraping: va como caso de uso en `/use-cases/social-media/*`.
3. Comprobar en la sección 2 que la API entrega lo que la keyword promete. Si no, no hay página, tenga el volumen que tenga.
4. Recordar el objetivo del proyecto en OpenSEO: clientes de pago, no tráfico. Una tool de consumidor con mucho volumen y sin relación con la API no es prioritaria.

## 5. Trabajo, en tres bloques

### Bloque A: mejorar lo que ya posiciona (primero, es lo más barato)

| Página | Keyword y posición | Qué hacer |
| --- | --- | --- |
| `/tools/embed-url/instagram` | "instagram embed" 1.300, nº 1. También "instagram embed code" 880 | Cambiar el `EXAMPLE_URL`: apunta a un post borrado, así que la demo de la página nº 1 falla. Urgente |
| `/tools/embed-url/twitter-or-x` | "embed tweet" 880, nº 2 | Añadir sección de API con código y enlace a los casos de uso de X |
| `/tools/embed-url/youtube` | "youtube embed" 4.400, nº 9. "embed youtube video" 1.600, "youtube embed code" 1.000 | Añadir sección de Shorts y de embed responsive. Es la página con más recorrido |
| `/tools/embed-url/tiktok` | "tiktok embed" 480, KD 6, fuera del top 10 (Iframely es nº 2) | Revisar título y contenido contra la página de Iframely |
| `/tools/sharing-debugger` | "twitter card validator" 720, KD 1. "twitter card preview" 390, KD 3 | El validador oficial de X ya no existe y la SERP es débil. Añadir esos términos a título, H2 y FAQ |
| `/tools/video-downloader` | "x video downloader" 60.500, KD 20. "twitter video to mp4" 40.500, KD 35 | Valorar una subpágina `/tools/video-downloader/twitter`. El MP4 de X es lo más fiable de toda la sección 2 |

### Bloque B: tools nuevas (2)

1. **`/tools/tweet-screenshot`**
   - Lidera: "tweet screenshot" (880, KD 7). Secundarias: "tweet to image" (210, KD 0), "twitter screenshot generator" (140), "twitter post screenshot" (90), "tweet screenshot generator" (50), "tweet to image converter" (50), "tweet to png" (40).
   - Por qué: KD de un dígito y SERP de tools pequeñas. La captura con `screenshot.element=article` está verificada en claro y en oscuro.
   - Qué lleva: pegar URL, elegir tema claro u oscuro, descargar PNG. Sección "hazlo desde código" que enlaza al caso de uso.
   - Diferencia frente a la SERP: es el post real, no una recreación. Los competidores añaden fondos y degradados; decidir si se iguala.

2. **`/tools/embed-url/youtube-shorts`**
   - Lidera: "embed youtube shorts" (260, KD 3). Secundarias: "how to embed youtube shorts" (140, KD 0), "youtube shorts embed" (70, KD 0).
   - Por qué: la SERP son foros y páginas de ayuda. Reutiliza `ProviderSubtool`. Las URLs de Shorts ya resuelven al player (verificado).

Tools con volumen que no entran ahora: miniaturas de YouTube ("youtube thumbnail downloader" 14.800, KD 29, SERP de dominios de marca exacta), miniaturas de TikTok e Instagram ("instagram thumbnail downloader" 1.600, "tiktok thumbnail downloader" 880, ambas KD 0) y foto de canal de YouTube ("youtube profile picture downloader" 1.600, KD 0). La API las entrega, pero son búsquedas de consumidor. Decisión de negocio, no técnica.

### Bloque C: casos de uso en `/use-cases/social-media/*` (8 + hub)

Arquitectura: vertical nueva `social-media` en `registry/verticals.js` + `registry/social-media.js`. El slug lleva la red, así que hay que añadir esa excepción al contrato ("the slug names the job, not a brand"). `productHref`: `/metadata`. Comprobar que `src/helpers/llms-txt.js` lista la vertical.

1. **`scrape-tweets`**
   - Lidera: "scrape tweets" (880, KD 20). Secundarias: "twitter scraping api" (50, KD 1), "twitter scraper api" (50, KD 1), "twitter media scraper" (50, KD 0), "twitter api alternative" (30, KD 0), "x scraper" (90).
   - H1: "Scrape tweets from a URL: text, author, date and media".
   - Llamadas: `metadata(url, { video: true })`, `markdown(url)` para el texto, `video(url)` para el MP4.
   - SERP: GitHub, Apify, Scrapfly, Bright Data. Casi todos ofrecen búsquedas y timelines.
   - Límite, arriba y claro: un post por llamada, a partir de su URL. Sin búsqueda, timeline, respuestas ni métricas. Quien necesite eso no es nuestro lector.

2. **`tweet-screenshots`**
   - Lidera: variante programática de "tweet screenshot" ("tweet screenshot api", sin volumen medible). Vive del enlace desde la tool y de las citas de agentes.
   - H1: "Screenshot tweets automatically from your code".
   - Llamada: `screenshot(url, { element: 'article' })`, `colorScheme: 'dark'`. Captura real como `figure`.
   - No usar "generator" ni "tool" en el título: son de la tool.

3. **`instagram-post-scraper`**
   - Lidera: "instagram scraper" (1.000, KD 8). Secundarias: "instagram post scraper" (90, KD 5), "instagram scraper api" (90, KD 0), "instagram post api" (90, KD 2), "instagram reel api" (40, KD 1), "scrape instagram" (140, KD 9).
   - H1: "Scrape Instagram posts and Reels from a URL".
   - Llamada: `metadata(url)` + regla `data` con `evaluate` para separar likes y comentarios.
   - SERP: Apify, GitHub, Bright Data. KD de un dígito.
   - Límite: un post público por llamada, cifras redondeadas, sin vídeo del reel, solo la primera imagen del carrusel, sin comentarios ni hashtags.

4. **`instagram-profile-scraper`**
   - Lidera: "instagram profile scraper" (140, KD 7). Secundarias: "instagram follower count api" (20), "instagram followers api" (30), "instagram profile api" (20).
   - H1: "Scrape Instagram profile data: followers, posts and avatar".
   - Llamada: `metadata(profileUrl)` + `data.followers.evaluate` (verificado, devuelve "104M").
   - No apuntar a "instagram follower count" (8.100): es de contadores en vivo para consumidor.

5. **`instagram-post-screenshots`**
   - Lidera: "instagram post screenshot" (390, KD 6). Secundaria: "screenshot instagram post" (320, KD 1), "instagram post to image" (50).
   - H1: "How to screenshot an Instagram post as an image".
   - Llamada: `screenshot(url + 'embed/captioned/', { fullPage: true })`.
   - SERP: mezcla de "¿Instagram avisa si haces captura?" y una guía de desarrollador (htmlcsstoimage.com, nº 2) con este mismo formato. Incluir una FAQ que responda la duda de la notificación en una frase.

6. **`tiktok-scraper`**
   - Lidera: "tiktok scraper" (880, KD 9). Secundarias: "tiktok scraper api" (30, KD 0), "scrape tiktok" (50), "tiktok metadata" (20), "tiktok caption extractor" (50, KD 0), "tiktok research api" (210, KD 4) como alternativa.
   - H1: "Scrape TikTok video data from a URL".
   - Llamada: `metadata(url)` y `embed(url)`.
   - Límite: autor, fecha, caption y cover. Sin fichero de vídeo, sin contadores fiables, sin perfil. No apuntar a "tiktok transcript" (8.100): la API no lo devuelve.

7. **`youtube-video-metadata`**
   - Lidera: "youtube video metadata" (90, KD 16). Secundarias: "scrape youtube" (260, KD 16), "youtube scraper" (260), "youtube video info" (110), "youtube metadata extractor" (40, KD 10), "get youtube thumbnail from url" (110) como sección.
   - H1: "Get YouTube video metadata from a URL".
   - Llamada: `metadata(url, { palette: true })`. La miniatura va aquí como sección, no como página aparte.
   - Verificar antes: `description` llegó truncada con "…" en las pruebas. Si no hay forma de obtenerla completa, decirlo.
   - Enlazar a `youtube-transcripts`.

8. **`social-media-mcp`**
   - Lidera: "youtube mcp" (390, KD 33) y "instagram mcp" (320, KD 0). Secundarias: "tiktok mcp" (260), "youtube mcp server" (140, KD 5), "x mcp server" (110), "instagram mcp server" (90), "youtube transcript mcp" (90), "twitter mcp server" (50).
   - H1: "Read YouTube, Instagram, TikTok and X from one MCP server".
   - Contenido: instalar `@microlink/mcp`, y un ejemplo por red (transcript de YouTube, datos de un post de Instagram, texto de un post de X, datos de un vídeo de TikTok).
   - SERP: repos de GitHub y directorios de MCP. Además de la página, dar de alta el servidor en esos directorios (mcpservers.org sale en la SERP).

9. **Hub `/use-cases/social-media`**: tarjetas por red, la tabla "qué se puede sacar de cada red" de la sección 2, cómo detectar un post borrado, y enlaces a las tools de los bloques A y B.

### Descartado tras la investigación

| Idea | Motivo |
| --- | --- |
| Landings de embed de YouTube, X, TikTok e Instagram | Las tools existentes ya posicionan (nº 1, nº 2, nº 9). Canibalización |
| `youtube-thumbnails` como landing | SERP de tools y dominios de marca exacta. Pasa a ser sección de `youtube-video-metadata` |
| `x-video-url` como landing | "twitter video url" 20 al mes. La demanda es de descargador y va al bloque A |
| `social-link-previews` | "social media link preview" 30 al mes. Se integra en el hub |
| `x-profile-data`, `youtube-channel-data` | 10 a 30 al mes, y el canal de YouTube tiene el bug del `title` |
| URL del vídeo de YouTube, vídeo de TikTok y de reels | La API no lo entrega de forma fiable |

## 6. Qué lleva cada caso de uso

Además del contrato de `intent-landing.md`:

- **Keyword principal** (la que "lidera" arriba) en título, H1, primera frase, un H2 y una pregunta de la FAQ. Las secundarias, repartidas en H2 y FAQ. Van todas al campo `keywords` del registro.
- **Respuesta en las dos primeras frases**: qué se envía, qué vuelve. Los agentes citan el primer párrafo.
- **El límite en el primer tercio de la página**, no solo en "When not to". En las SERPs de scraping el lector espera búsquedas y timelines: decirle pronto que aquí es un post por URL.
- **Una respuesta JSON real** de la URL de ejemplo, recortada a los campos de la página. Regenerarla con la API, no inventarla.
- **Tres pasos de código**: SDK (`microlink.io`), variante con el campo extra, y la URL cruda con `pro: true`.
- **Comparación con la API oficial** en el bloque `why`: qué alta exige. Verificar cada afirmación en la documentación oficial del día. No citar precios de terceros. No usar el argumento del token de Instagram sin comprobarlo.
- **FAQ** con las preguntas literales: "Can I scrape … without the … API?", "Do I need an API key?", "Does it work with Shorts / Reels / private accounts?", "What comes back for a deleted post?", "Is it allowed?".
- **Una FAQ de legalidad** por página: datos públicos, sin login, respetar los términos de cada red y los derechos del autor.
- **URLs de ejemplo vivas** de cuentas institucionales. Usadas en las pruebas: `x.com/NASA/status/2113776971603689874`, `instagram.com/p/DKxwlfeyIbc/`, `instagram.com/reel/Cz37V8Qu__Y/`, `instagram.com/nasa/`, `youtube.com/watch?v=aqz-KE-bpKQ`, `tiktok.com/@scout2015/video/6718335390845095173`.
- `related`: 6 slugs. Las otras páginas de la misma red + la misma tarea en otra red + una de otra vertical (`scraping/website-to-json`, `website-metadata/blocked-sites`, `youtube-transcripts`).

## 7. Para que los agentes nos encuentren

- `llms.txt`: sección "Social media" con una línea por página que nombre red + dato ("Scrape a tweet's text, author and MP4 from its URL").
- Schema: `TechArticle` + `HowTo` + FAQ, ya lo emite `useCaseStructured`. No añadir nada a mano.
- Enlaces entrantes desde `/embed/providers`, las `/tools/embed-url/*`, `/tools/video-downloader`, `/metadata`, `/features/scraping`, `/integrations/mcp` y el índice `/use-cases`.
- Añadir un ejemplo por red a `src/content/docs/guides/metadata` y `guides/embed`: los agentes leen las docs antes que las landings.
- Añadir los casos sociales a la skill de `microlinkhq/skills` (repo externo, no editar `data/skills-repo`).
- Después de publicar: `/openseo:ai-prompt-research` sobre "scrape tweets / instagram / tiktok for AI agents" para ver qué citan hoy los asistentes y ajustar las FAQ.

## 8. Orden de trabajo

Todo el trabajo va en una sola rama, `feat/social-media-use-cases`, y se mergea a `master` al final con un único PR. Reglas:

- No crear ramas ni worktrees. Las sesiones van una detrás de otra, nunca en paralelo: comparten el mismo árbol de trabajo.
- Cada sesión empieza con `git status` limpio y `git pull` de la rama, y termina con `npm test` en verde y sus commits hechos. No dejar trabajo sin commitear entre sesiones.
- Un commit por página o por cambio coherente (`feat(use-cases): add scrape-tweets landing`), para poder revertir una página sin tocar las demás.
- Al terminar cada paso, marcarlo como hecho en esta lista, en el mismo commit.

Pasos, cada uno es una sesión nueva. Entre corchetes, el modelo con el que abrirla: Fable donde hay decisiones de arquitectura o componentes nuevos, Opus donde se replica una estructura que ya existe. Si la sesión está abierta con otro modelo, cambiarlo con `/model` antes de empezar.

- [x] 1. **[Opus]** Bloque A: `EXAMPLE_URL` roto de `/tools/embed-url/instagram` primero, luego el resto de la tabla.
  - Hecho el 2026-12-04. El tuit de ejemplo de `/tools/embed-url/twitter-or-x` también estaba borrado: ahora apuntan al reel `Cz37V8Qu__Y` y a `x.com/NASA/status/2113776971603689874`.
  - Componentes compartidos nuevos en `components/pages/embed-url`: `EmbedApi` (llamada SDK + "Read the docs") y `EmbedSnippets` (bloques de HTML). Reutilizarlos en el paso 7.
  - Los enlaces a los casos de uso de X desde `/tools/embed-url/twitter-or-x` quedan para el paso 7 (enlaces entrantes): esas páginas aún no existen.
  - Las URLs `/shorts/` ya salen como player vertical 9:16 (`helpers/embed-providers.js`). `/tools/embed-url/youtube-shorts` (paso 7) parte de ahí.
  - `/tools/video-downloader/twitter`: no se construye. Las dos SERPs ("x video downloader", "twitter video to mp4") son 100 % descargadores de consumidor; solo dos vendedores de API (twitterapi.io, Sorsa) posicionan con uno como gancho. Es tool nueva y decisión de negocio (criterio 4 de la sección 4), no mejora de lo que ya posiciona.
- [x] 2. **[Fable]** Vertical `social-media`: registro con las entradas de las 8 landings, hub, excepción del contrato, tests y `llms.txt`. Incluye la primera landing, `instagram-post-scraper`, como referencia para las demás.
  - Hecho el 2026-12-04. Las 8 entradas están en `registry/social-media.js`. Las 7 pendientes llevan `draft: true`: no salen en `USE_CASES` (ni tarjeta ni ruta) y el test falla si un draft ya tiene página. Para publicar una landing: quitar `draft: true`, crear el módulo de contenido y la página, en el mismo commit.
  - Cada draft ya tiene nombre, `cta`, `blurb`, `keywords` y sus 6 `related` finales. No cambiarlos sin motivo.
  - `instagram-post-scraper` lleva 3 `related` provisionales de otras verticales, porque aún no tiene hermanas. En el paso 3 el test obliga a cambiarlos. Los finales: `social-media/instagram-profile-scraper`, `social-media/instagram-post-screenshots`, `social-media/scrape-tweets`, `social-media/tiktok-scraper`, `social-media/youtube-video-metadata`, `scraping/website-to-json`. Mientras alguno de esos siga en draft, usar 3 que ya existan (las dos de Instagram + `scraping/website-to-json`) y dejar los 6 en el paso 5.
  - Landing de referencia: `src/components/pages/use-cases/social-media/instagram-post-scraper.js`. Cuatro pasos de código: SDK, variante con el campo extra, URL cruda con `pro: true` y la respuesta JSON real (`code` + `language: 'json'`).
  - Regla de likes y comentarios verificada en post y en Reel (`evaluate` sobre `og:description`). Los contadores de menos de mil llegan como número; los mayores, como texto con separador ("3,139").
  - API oficial de Instagram, contrastado con la documentación de Meta el 2026-12-04: solo cuentas profesionales, app de Meta y tokens OAuth, App Review para cuentas que no gestionas, y Business Discovery busca por nombre de usuario, no por URL del post. El permiso de oEmbed sigue sin verificar: no usar ese argumento.
  - Hub: `VerticalHub` acepta `children`. La tabla por red y el aviso de posts borrados están en `src/components/pages/use-cases/social-media/hub/` (`networks.js` son los datos). Al publicar cada landing no hay que tocar el hub: las tarjetas salen del registro.
  - `llms.txt`: la sección "Use cases: Social media" sale sola de `VERTICALS`. Nada que añadir a mano.
  - El endpoint sin key permite 5 peticiones al día: para regenerar respuestas reales en los pasos 3 a 5 hace falta una API key en la sesión (`MICROLINK_API_KEY`).
- [x] 3. **[Opus]** Instagram: `instagram-profile-scraper`, `instagram-post-screenshots`.
  - Hecho el 2026-12-04. Verificado con API key contra `pro.microlink.io` el mismo día. La sección 2 se sigue cumpliendo para Instagram.
  - Perfil (`instagram.com/nasa/`): `author` no es el nombre, repite el título entero ("NASA (nasa) • Instagram photos and videos"). El nombre sale con una regla sobre `og:title` (`match(/^(.+) \(@/)`). No hay bio en la respuesta. Las cifras llegan como las pinta Instagram: número por debajo de mil (`95`), texto con separador hasta unos miles (`"5,038"`, `"2,398"`) y abreviadas por encima (`"585K"`, `"104M"`). Un perfil inexistente redirige al login: `status: success`, `url` acaba en `/accounts/login/`, título "Login • Instagram" y cifras a `null`. Perfiles privados: sin verificar, la página solo dice que quedan fuera.
  - Captura (`/p/DKxwlfeyIbc/embed/captioned/`): limpia, sin muro de login. Con `viewport` 540×960 y `deviceScaleFactor: 2` sale a 1080×2032, que es el `figure`. El Reel sale con la portada y el botón de play, no el vídeo. Un post inexistente devuelve `status: success` con la imagen de "The link to this photo or video may be broken": la landing enseña a comprobarlo antes con el scraper de posts.
  - Sin verificar: la figura se pide al endpoint sin key (así funciona `apiUrlFor`) y hoy esta IP tenía la cuota de 5 al día agotada (429). La misma query con key devuelve el PNG de 1080×2032. Comprobar en el preview que la figura carga.
  - FAQ de la notificación: fuentes secundarias de 2026 (no la ayuda de Meta) dicen que Instagram solo avisa en mensajes efímeros de Direct. Si Meta lo cambia, revisar esa FAQ.
  - `related` provisionales (el test exige que apunten a landings publicadas): las tres de Instagram se enlazan entre sí + una de otra vertical. Los 6 finales que hay que poner en el paso 5, cuando se publique todo:
    - `instagram-post-scraper`: los de la nota del paso 2.
    - `instagram-profile-scraper`: `social-media/instagram-post-scraper`, `social-media/instagram-post-screenshots`, `social-media/scrape-tweets`, `social-media/tiktok-scraper`, `social-media/social-media-mcp`, `website-metadata/custom-fields`.
    - `instagram-post-screenshots`: `social-media/instagram-post-scraper`, `social-media/instagram-profile-scraper`, `social-media/tweet-screenshots`, `social-media/social-media-mcp`, `website-screenshot/capture-element`, `website-screenshot/built-in-proxy`.
  - Los drafts del paso 4 tienen el mismo problema: al publicar `scrape-tweets` y `tweet-screenshots`, sus `related` solo pueden llevar slugs ya publicados.
  - Las funciones `evaluate` del SDK se serializan y se ejecutan en la página: no pueden usar helpers declarados fuera. Cada regla lleva su propio `querySelector`.
- [x] 4. **[Opus]** X: `scrape-tweets`, `tweet-screenshots`.
  - Hecho el 2026-12-04. Verificado con API key contra `pro.microlink.io` el mismo día, con el SDK (`microlink.io` 1.1.3) y con la URL cruda.
  - Post (`x.com/NASA/status/2113776971603689874`): `metadata(url, { video: true })` devuelve `author`, `date`, `description` (texto con los enlaces expandidos), `image` (1200×675) y `video` (MP4 1920×1080, 60 s, 21,2 MB). `markdown(url)` da el texto con saltos de línea y los enlaces cortos tal como los pinta X (`go.nasa.gov/…`). `video(url)` da el mismo asset. La URL `twitter.com/…` resuelve a la canónica de `x.com`.
  - Post sin vídeo (`x.com/jack/status/20`, solo texto): `video` e `image` a `null`, el resto lleno. Sin un post vivo de cuenta institucional solo con imagen: no probado.
  - Post inexistente (`x.com/NASA/status/1`) y borrado (`x.com/elaborana/status/1925935744098652459`): `status: success`, `title` "@NASA on X" y `author`, `date`, `description`, `image`, `video` a `null`. `markdown` y `video` devuelven `null`.
  - **Cambio frente al bloque C.2**: la captura de `x.com` con `screenshot.element=article` ya no sale limpia. En 6 capturas (claro, oscuro y con `force`) 3 salieron con el modal "See this post in the app" y las otras 3 con el banner de respuestas encima de los contadores; ocultar `#layers` con `styles` no lo arregló. La landing captura la página de embed de X (`platform.twitter.com/embed/Tweet.html?id=<id>`) con `element: 'article'`: limpia en todas las pruebas. El modo oscuro va con `&theme=dark` en esa URL; `colorScheme: 'dark'` no le afecta. En el embed los posts largos se cortan con "Show more" y el vídeo sale como fotograma con botón de play. Es el mismo enfoque que `instagram-post-screenshots` y sirve de base para la tool del paso 6.
  - Captura de un post borrado: en el embed la página queda vacía, `article` no aparece y la imagen sale en blanco a tamaño de viewport; en `x.com` sale "Hmm…this page doesn't exist" con el muro de login. La landing enseña a comprobar antes con `scrape-tweets`.
  - Bug de la API a reportar: con `screenshot.element`, `screenshot.width`/`height` de la respuesta son los del viewport (2560×1600 por defecto, 1100×1600 con viewport 550 a 2×), no los del recorte (1096×1340). La landing no los enseña y la figura declara el tamaño real del PNG.
  - API oficial de X, contrastada en `docs.x.com` el 2026-12-04: alta en la consola de desarrollador, aceptar el Developer Agreement, crear una app para tener credenciales (Bearer token para leer datos públicos) y comprar créditos por adelantado (pago por uso, cada post devuelto se cobra). La consulta es por ID numérico, no por URL. Tope de 3 millones de lecturas al mes en pago por uso (no se cita en la landing). Sin precios. `developer.x.com/en/products/x-api` respondió 402: los niveles Basic/Pro no se pudieron comprobar y no se mencionan. La página de oEmbed dice que no requiere autenticación.
  - Sin verificar: la figura de `tweet-screenshots` se pide sin key (`apiUrlFor`) y hoy esta IP tenía la cuota de 5 al día agotada (429). La misma query con key devuelve el PNG de 1096×1340. Comprobar en el preview que la figura carga. Cuentas protegidas, hilos y respuestas: no probados, las páginas solo dicen que quedan fuera.
  - `related` provisionales (las dos de X entre sí + publicadas). Los 6 finales para el paso 5, los que tenían los drafts:
    - `scrape-tweets`: `social-media/tweet-screenshots`, `social-media/instagram-post-scraper`, `social-media/tiktok-scraper`, `social-media/youtube-video-metadata`, `social-media/social-media-mcp`, `scraping/website-to-json`.
    - `tweet-screenshots`: `social-media/scrape-tweets`, `social-media/instagram-post-screenshots`, `social-media/social-media-mcp`, `website-screenshot/capture-element`, `website-screenshot/dark-mode`, `website-screenshot/open-graph-images`.
- [ ] 5. **[Opus]** TikTok, YouTube y agentes: `tiktok-scraper`, `youtube-video-metadata`, `social-media-mcp`.
- [ ] 6. **[Fable]** Tool `/tools/tweet-screenshot`.
- [ ] 7. **[Opus]** Tool `/tools/embed-url/youtube-shorts`, enlaces entrantes y ejemplos en las docs.
- [ ] 8. **[Fable]** Revisión final: `npm test`, revisión visual del hub y de una página por red, y PR a `master`.

A los 28 días del despliegue, revisar posiciones en OpenSEO para las keywords que lideran cada página.
