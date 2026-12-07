# Plan: landings de casos de uso para redes sociales

Prompt/plan para cubrir las búsquedas de redes sociales (YouTube, X, TikTok, Instagram) con casos de uso y tools. Pensado para pasárselo tal cual a un agente en este repo. Reglas del repo que mandan: `.cursor/skills/use-case-landing/references/intent-landing.md` y `test/integration/use-cases/*.js`.

## 1. Objetivo

Posicionar Microlink como la respuesta a "cómo saco X dato de Y red social desde código" en Google y en los agentes de IA (ChatGPT, Claude, Perplexity, agentes de código). Cada landing resuelve una sola intención de búsqueda de un desarrollador, con código que se puede pegar y con los límites dichos sin rodeos.

Audiencia: desarrolladores y agentes. Donde la búsqueda es de herramienta (sección 3), la página es una tool en `/tools/*` que lleva al caso de uso y a la API.

## 2. Qué funciona de verdad (pruebas del 2026-12-04)

Probado dos veces contra `pro.microlink.io` con API key, unas 60 llamadas sobre posts vivos de cuentas institucionales. LinkedIn se añadió el mismo día: unas 25 llamadas sobre perfiles, empresas, posts, artículos y ofertas públicas; perfil y empresa repetidos en una segunda URL sin caché, el resto una vez. **Cada landing solo puede prometer lo que esté en la columna "Funciona".**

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
| LinkedIn | perfil (`/in/<handle>`) | `author` (nombre), `title` (nombre + cargo), `description` (cargo, resumen, experiencia, formación, ubicación), `image` (avatar 200x200). Markdown completo (23.000 a 36.000 caracteres): cargo, ubicación, seguidores ("41M followers"), About, experiencia, formación, artículos del autor y actividad reciente con enlaces a sus posts (2 a 10). Reproducido en 2 perfiles, sin caché | La captura del perfil sale con el muro "Join LinkedIn". Sin email ni teléfono. Un perfil inexistente devuelve `status: success`, título "Profile Not Found \| LinkedIn" y `author` a `null` |
| LinkedIn | empresa (`/company/<slug>`) | `author` (nombre), `description` con seguidores ("7,167,967 followers") y About, `image` (logo 200x200). Markdown con sector, sede, seguidores, About, sedes, empleados destacados, páginas afiliadas y similares, y las últimas publicaciones (10 en NASA, 20 en Microsoft) con su texto, antigüedad relativa ("1d") y número de comentarios. Reproducido en 2 empresas | Las publicaciones de la página de empresa no traen su URL. `description` puede llegar con entidades HTML sin decodificar (`&#39;` en Microsoft): bug a reportar |
| LinkedIn | post (`/posts/<slug>-activity-<id>`) | `author`, `title` (título + número de comentarios), `description` (texto), `image` (miniatura 640x360), `date` (coincide con la antigüedad "6h" del post: comprobar en un post antiguo). Markdown con autor, cargo, antigüedad, texto, comentarios y reacciones, y los primeros comentarios (9) con su autor. Captura de la URL limpia, sin muro, con barras laterales; la del embed (`/embed/feed/update/urn:li:activity:<id>`) da la tarjeta sola con reacciones (1.593) y comentarios (224) | `video` = `null` en un post con vídeo. Un post inexistente devuelve `status: success`, título "Public Post \| LinkedIn" y `description` "Sign in to view more content" |
| LinkedIn | artículo (`/pulse/<slug>`) | `title`, `author`, `date`, `description` (primera frase). Markdown con el artículo entero (25.000 caracteres) | Una URL de `/pulse/` mal escrita redirige a "Top Content on LinkedIn" con `status: success` |
| LinkedIn | oferta (`/jobs/view/<slug>-<id>`) | Markdown completo: puesto, empresa, ubicación, antigüedad ("3 weeks ago"), candidatos ("28 applicants"), nivel, tipo de contrato, sector y descripción | Metadata vacía: `title` es el slug de la URL y `author`, `date` y `description` llegan a `null`. Usar Markdown, no metadata |
| LinkedIn | búsqueda de empleo (`/jobs/search?keywords=…&location=…`) | Markdown con 60 ofertas por URL, cada una con su enlace `/jobs/view/…`. La metadata da el total ("11,000+ Open Roles") | Paginación sin probar. Una sola URL de búsqueda probada |

Conclusiones:

- Las cuatro redes dan metadata y embed de un post o vídeo público. Es la base de la vertical.
- X es la única que da el fichero de vídeo de forma fiable.
- Captura de un post suelto: X (con `element`) e Instagram (con la URL embed). 
- Datos de perfil: Instagram (con cifras), X y YouTube (nombre, bio, avatar). TikTok no.
- Ninguna red permite listar el contenido de un perfil (timeline, vídeos de un canal, grid). No prometerlo en ninguna página. **LinkedIn es la excepción**: el Markdown de una empresa trae sus últimas 10 a 20 publicaciones, el de un perfil su actividad reciente con enlaces, y una URL de búsqueda de empleo lista 60 ofertas. Prometer solo eso (lo que trae la página pública), nunca el historial completo.
- LinkedIn es la red que más datos da sin login: perfiles con experiencia y formación, empresas con seguidores y publicaciones, posts con comentarios, artículos enteros y ofertas de empleo. El dato rico está en el Markdown, no en la metadata (en las ofertas la metadata viene vacía). Las landings de LinkedIn se construyen sobre `markdown(url)` y, donde haga falta un campo suelto, reglas `data`.
- Un post borrado o inexistente no da error: devuelve campos vacíos o un título genérico. Cada landing debe enseñar la comprobación de su tipo de página, no una común: un vídeo inexistente de TikTok trae `date` (sale del ID) y una oferta de LinkedIn válida trae `author` a `null`. Las comprobaciones por tipo están en `hub/networks.js` (`DELETED_POSTS`).
- Todas necesitan API key (el proxy se resuelve solo con cualquier key, la gratuita incluida). Los `request` de las landings llevan `pro: true`, como en `website-to-markdown/youtube-transcripts`.
- **Sin API key no funciona nunca** (confirmado por el usuario el 2026-12-04): estas redes necesitan el proxy y el proxy solo existe con key, así que cualquier forma de llamar a la API sin key falla, sea el SDK, la URL cruda o `@microlink/mcp`. No es un "a veces": ninguna página, tool o demo de la vertical puede depender del endpoint sin key ni presentarlo como opción. La key gratuita (25 peticiones al día) sí sirve, porque incluye el proxy: lo que no sirve son las peticiones a `api.microlink.io` sin key. El texto de las landings ("the free key includes it") es correcto. Excepción verificada en el paso 6: la página de embed de X (`platform.twitter.com/embed/Tweet.html`) no necesita proxy y sí responde sin key.
  - **Corregido el 2026-12-07 (revisión de CodeRabbit en el PR #2546)**: la regla no se cumple. Cinco peticiones sin key contra `api.microlink.io`, con `force=true` e `iframe=true` (`x-cache-status: BYPASS`, sin caché), desde la VPN del usuario: 2 posts de X, 1 vídeo de TikTok, 1 post de Instagram y 1 post de LinkedIn. Las cinco devolvieron `success` con título, autor, fecha e imagen, y el iframe en todas menos LinkedIn (que no tiene). Lo que da la key es el proxy cuando la red bloquea, no el acceso. No se probó sin key: Markdown de LinkedIn, perfiles, capturas y YouTube. El copy dice ahora "can block automated requests" y "use one", igual que las FAQ de cada landing; las tools siguen sin pedir key.
- El endpoint sin key no tiene proxy, así que no pasa los bloqueos de Instagram, X o LinkedIn. Lo único que se pide sin key en una landing es la `figure` (`apiUrlFor`): las de `instagram-post-screenshots` y `tweet-screenshots` pueden salir rotas para cualquier visitante. Decidir en el paso 8 entre servirlas como imagen estática generada con key (hay que ampliar el contrato de `figure` y su test) o quitarlas. Ninguna landing nueva de la vertical lleva `figure` en vivo hasta entonces.

## 3. Qué dice OpenSEO (investigación del 2026-12-04)

Mercado: Estados Unidos, inglés. Métricas de unas 250 keywords y 20 SERPs en el proyecto Microlink de OpenSEO. Volumen = búsquedas al mes. KD = dificultad de 0 a 100.

Cinco hallazgos que cambian el plan:

1. **Las keywords con "api" casi no tienen búsquedas.** "youtube video metadata api", "tweet screenshot api", "instagram oembed api", "tiktok oembed api", "twitter oembed api": 10 al mes o sin dato. La demanda está en el término de tarea: "tweet screenshot" (880), "scrape tweets" (880), "instagram scraper" (1.000), "tiktok scraper" (880). La keyword principal de cada página es el término de tarea. La variante con "api" va como secundaria.
2. **Microlink ya está en primera página para los embeds.** `/tools/embed-url/instagram` es nº 1 en "instagram embed" (1.300), `/tools/embed-url/twitter-or-x` es nº 2 en "embed tweet" (880) y `/tools/embed-url/youtube` es nº 9 en "youtube embed" (4.400). Crear landings de embed por red canibalizaría páginas que ya posicionan. Se descartan las cuatro.
3. **Las SERPs con volumen son de herramientas gratuitas.** "tweet screenshot" (TweetPik, PostSpark, 10015.io), "get youtube thumbnail", "tiktok thumbnail", "youtube description extractor": diez resultados, diez tools. Ahí compite una página `/tools/*`, no un caso de uso.
4. **El ángulo "Instagram oEmbed sin token" está caducado.** En la SERP de "instagram oembed" aparece un artículo (wpmayor.com) que dice que Meta ha vuelto a permitir oEmbed sin token. No usar ese argumento sin leer antes la documentación de Meta.
5. **Hay demanda de MCP por red.** "youtube mcp" (390), "instagram mcp" (320), "tiktok mcp" (260), "youtube mcp server" (140), "x mcp server" (110), "instagram mcp server" (90), "youtube transcript mcp" (90), "twitter mcp server" (50), casi todas con KD bajo. La página para agentes sube a la primera ola.

6. **LinkedIn (investigación del 2026-12-04, unas 50 keywords y 7 SERPs).** Es la red con más demanda de la vertical y Microlink no aparece en el top 10 de ninguna keyword:
   - Scraping: "linkedin scraper" (1.300, KD 21), "linkedin scraping" (1.300, KD 6, probablemente el mismo cubo), "linkedin data scraper" (260, KD 3), "scrape linkedin" (210, KD 9), "linkedin scraper api" y "linkedin scraping api" (140, KD 6 y 0), "linkedin data api" (70). SERP: GitHub, Chrome Web Store, Bright Data, Apify, PhantomBuster y comparativas. Va como caso de uso.
   - Por tipo de página: "linkedin jobs scraper" / "linkedin job scraper" / "linkedin jobs api" (210 cada una, KD 14 a 16, mismo cubo), "linkedin profile scraper" (170, KD 13), "linkedin post api" / "linkedin posts api" (110, KD 26), "linkedin post scraper" (90, KD 8), "scrape linkedin profiles" (50), "scrape linkedin jobs" (50), "linkedin profile api" (50), "scrape linkedin posts" (40, KD 0), "linkedin company scraper" (30). SERPs de jobs y profile: Apify, PyPI, GitHub, Bright Data, PhantomBuster, extensiones. Casos de uso.
   - MCP: "linkedin mcp" (1.900, KD 6) y "linkedin mcp server" (590, KD 8). Es la mayor demanda MCP de todas las redes (YouTube: 390). SERP: repos de GitHub, Taplio, Zapier, Apify, Bright Data, Docker Hub.
   - Herramienta: "linkedin post inspector" (1.600, KD 6). El nº 1 es la herramienta oficial de LinkedIn y el resto son tools gratuitas pequeñas (ogimage.info, voicemoat.com, kinsta.com). `/tools/sharing-debugger` ya pinta la vista previa de LinkedIn y no aparece.
   - Sin encaje: "linkedin post preview" (720) es de editores para redactar un post antes de publicarlo, no de previsualizar un enlace. "linkedin email scraper" (140) y "linkedin lead scraper" (30): la página pública no da emails. "linkedin post screenshot" y variantes: 10 al mes. "linkedin embed" (90): sin probar qué devuelve `iframe`.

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

### Bloque B: tools nuevas (3)

1. **`/tools/tweet-screenshot`**
   - Lidera: "tweet screenshot" (880, KD 7). Secundarias: "tweet to image" (210, KD 0), "twitter screenshot generator" (140), "twitter post screenshot" (90), "tweet screenshot generator" (50), "tweet to image converter" (50), "tweet to png" (40).
   - Por qué: KD de un dígito y SERP de tools pequeñas. La captura con `screenshot.element=article` está verificada en claro y en oscuro.
   - Qué lleva: pegar URL, elegir tema claro u oscuro, descargar PNG. Sección "hazlo desde código" que enlaza al caso de uso.
   - Diferencia frente a la SERP: es el post real, no una recreación. Los competidores añaden fondos y degradados; decidir si se iguala.

2. **`/tools/embed-url/youtube-shorts`**
   - Lidera: "embed youtube shorts" (260, KD 3). Secundarias: "how to embed youtube shorts" (140, KD 0), "youtube shorts embed" (70, KD 0).
   - Por qué: la SERP son foros y páginas de ayuda. Reutiliza `ProviderSubtool`. Las URLs de Shorts ya resuelven al player (verificado).

3. **`/tools/sharing-debugger/linkedin`** (o un `/tools/linkedin-post-inspector` si el componente no admite subpáginas)
   - Lidera: "linkedin post inspector" (1.600, KD 6). Secundaria: "linkedin preview tool" (30).
   - Por qué: KD de un dígito, el resto de la SERP son tools pequeñas y `/tools/sharing-debugger` ya tiene el componente de vista previa de LinkedIn (`components/pages/sharing-debugger/preview/linkedin.js`). Es la misma tool con la vista de LinkedIn delante.
   - Qué lleva: pegar URL, vista previa del enlace como la pinta LinkedIn, avisos de `og:*` que faltan. Explicar que la herramienta oficial pide login y que esta no.
   - Antes: comprobar si "linkedin post inspector" se puede atacar desde la página actual (bloque A) o si hace falta la subpágina; elegir lo que no canibalice "twitter card validator".

Tools con volumen que no entran ahora: miniaturas de YouTube ("youtube thumbnail downloader" 14.800, KD 29, SERP de dominios de marca exacta), miniaturas de TikTok e Instagram ("instagram thumbnail downloader" 1.600, "tiktok thumbnail downloader" 880, ambas KD 0) y foto de canal de YouTube ("youtube profile picture downloader" 1.600, KD 0). La API las entrega, pero son búsquedas de consumidor. Decisión de negocio, no técnica.

### Bloque C: casos de uso en `/use-cases/social-media/*` (13 + hub)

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
   - Llamada: `screenshot(embedUrl, { fullPage: true })`, con `embedUrl` sacado de la URL del post sin query ni fragmento y con `/embed/captioned/` añadido al `pathname` (como `toEmbed` en la landing publicada).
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

10. **`linkedin-scraper`**
   - Lidera: "linkedin scraper" (1.300, KD 21) y "linkedin scraping" (1.300, KD 6). Secundarias: "linkedin data scraper" (260, KD 3), "scrape linkedin" (210, KD 9), "linkedin scraper api" (140, KD 6), "linkedin scraping api" (140, KD 0), "linkedin data api" (70), "linkedin company scraper" (30).
   - H1: "Scrape LinkedIn company pages, profiles and posts from a URL".
   - Llamadas: `markdown(url)` sobre una página de empresa (seguidores, About, sedes, últimas publicaciones) y `metadata(url)` para los campos normalizados. Es la puerta de entrada: enseña qué da cada tipo de URL de LinkedIn (tabla corta) y enlaza a las páginas de perfil, empleo y posts.
   - SERP: GitHub, Bright Data, Apify, PhantomBuster, extensiones y comparativas. Casi todos piden cookies o cuenta de LinkedIn: el argumento es "sin cuenta, sin cookies, sin riesgo de baneo de tu perfil".
   - Límite, arriba y claro: una URL pública por llamada. Sin búsqueda de personas, sin Sales Navigator, sin emails ni teléfonos, sin el historial completo de publicaciones (solo las que pinta la página pública).

11. **`linkedin-profile-scraper`**
   - Lidera: "linkedin profile scraper" (170, KD 13). Secundarias: "scrape linkedin profiles" (50, KD 14), "linkedin profile api" (50, KD 16), "linkedin profile data api" (10), "linkedin profile to json" (10).
   - H1: "Scrape LinkedIn profile data: experience, education and activity".
   - Llamadas: `metadata(url)` (nombre, cargo, avatar) + `markdown(url)` (experiencia, formación, ubicación, seguidores, artículos, actividad). Valorar reglas `data` para cargo y ubicación sueltos: verificar los selectores antes.
   - Límite: perfiles públicos, lo que LinkedIn enseña sin login. Sin email ni teléfono, sin contactos, sin captura (muro "Join LinkedIn").

12. **`linkedin-jobs-scraper`**
   - Lidera: "linkedin jobs scraper" (210, KD 14). Secundarias: "linkedin job scraper" (mismo cubo), "linkedin jobs api" (210, KD 16), "scrape linkedin jobs" (50, KD 13), "linkedin job postings api" (10).
   - H1: "Scrape LinkedIn job postings from a search or job URL".
   - Llamadas: `markdown(searchUrl)` para la lista (60 ofertas con enlace) y `markdown(jobUrl)` para el detalle (puesto, empresa, ubicación, antigüedad, candidatos, nivel, contrato, sector, descripción). No usar metadata: en ofertas viene vacía.
   - SERP: Apify, PyPI, JobSpy (GitHub), Bright Data, n8n. Encaja con caso de uso.
   - Verificar antes: paginación de la búsqueda (`start=`), filtros de la URL que se respetan, y qué devuelve una oferta cerrada.

13. **`linkedin-post-scraper`**
   - Lidera: "linkedin post scraper" (90, KD 8). Secundarias: "linkedin posts api" / "linkedin post api" (110, KD 26), "scrape linkedin posts" (40, KD 0).
   - H1: "Scrape LinkedIn posts and articles from a URL".
   - Llamadas: `metadata(url)` (autor, texto, miniatura, fecha) + `markdown(url)` (texto, reacciones, comentarios y primeros comentarios). Los artículos `/pulse/` dan el texto entero en Markdown.
   - Límite: un post por URL. Solo los primeros comentarios que pinta la página, sin vídeo, sin la lista de quién reaccionó.
   - Verificar antes: `date` en un post de hace semanas (hoy solo comprobado en uno de 6 h), y qué devuelve un post de un perfil privado.

14. **`linkedin-mcp`**
   - Lidera: "linkedin mcp" (1.900, KD 6). Secundaria: "linkedin mcp server" (590, KD 8).
   - H1: "Give your AI agent LinkedIn data with an MCP server".
   - Por qué página propia y no dentro de `social-media-mcp`: tiene cinco veces la demanda de "youtube mcp" y su SERP (repos y vendedores de LinkedIn) es distinta. `social-media-mcp` sigue con las otras cuatro redes y enlaza a esta.
   - Contenido: instalar `@microlink/mcp` y un ejemplo por tipo de URL (perfil, empresa, oferta, post), sin cuenta de LinkedIn. Los competidores de la SERP piden cookies de sesión o OAuth de tu propia cuenta: ese es el argumento.
   - Verificar antes: qué herramientas de `@microlink/mcp` devuelven el Markdown de LinkedIn con proxy y con qué key.

15. **Hub `/use-cases/social-media`**: tarjetas por red, la tabla "qué se puede sacar de cada red" de la sección 2, cómo detectar un post borrado, y enlaces a las tools de los bloques A y B. Al publicar LinkedIn, añadir su fila a `hub/networks.js`.

Reglas propias de LinkedIn (aplican a las páginas 10 a 14):

- **Legalidad**: LinkedIn es la red más litigiosa con el scraping. Antes de escribir, leer el User Agreement de LinkedIn del día y no afirmar nada sobre sentencias (hiQ y otras) sin fuente oficial. La FAQ de legalidad: datos públicos, sin login, sin cuenta, el usuario responde de cómo usa los datos y de la ley de protección de datos que le aplica (los perfiles son datos personales: mencionarlo de forma explícita).
- **API oficial**: la de LinkedIn exige ser partner aprobado para datos de perfiles y empresas que no gestionas. Contrastarlo en `learn.microsoft.com/linkedin` antes de escribir la comparación; si no se puede verificar, dejarla fuera.
- **Sin key no hay proxy**: las figuras en vivo (`apiUrlFor`, sin key) probablemente no pasan en LinkedIn. No poner `figure` en vivo en estas páginas: solo JSON y Markdown reales recortados.
- **Ejemplos**: `linkedin.com/company/nasa/`, `linkedin.com/in/williamhgates/`, `linkedin.com/posts/williamhgates_an-open-letter-to-congress-activity-7534539015228895233-jUNZ`, `linkedin.com/pulse/open-letter-congress-bill-gates-zyote`, `linkedin.com/jobs/search?keywords=engineer&location=United%20States`. Las ofertas caducan: elegir una el mismo día de escribir y regenerar la respuesta.
- `related` de cada una: las otras de LinkedIn + `social-media/instagram-profile-scraper` o `social-media/scrape-tweets` (misma tarea en otra red) + una de otra vertical (`scraping/website-to-json`, `website-metadata/blocked-sites`, `website-to-markdown/llm-context`).

### Descartado tras la investigación

| Idea | Motivo |
| --- | --- |
| Landings de embed de YouTube, X, TikTok e Instagram | Las tools existentes ya posicionan (nº 1, nº 2, nº 9). Canibalización |
| `youtube-thumbnails` como landing | SERP de tools y dominios de marca exacta. Pasa a ser sección de `youtube-video-metadata` |
| `x-video-url` como landing | "twitter video url" 20 al mes. La demanda es de descargador y va al bloque A |
| `social-link-previews` | "social media link preview" 30 al mes. Se integra en el hub |
| `x-profile-data`, `youtube-channel-data` | 10 a 30 al mes, y el canal de YouTube tiene el bug del `title` |
| URL del vídeo de YouTube, vídeo de TikTok y de reels | La API no lo entrega de forma fiable |
| `linkedin-post-screenshots` | "linkedin post screenshot" y variantes: 10 al mes. La captura funciona (URL del post y embed), pero no hay demanda |
| "linkedin post preview" | 720 al mes, pero la SERP es de editores para redactar posts, no de previsualizar enlaces. No es nuestro producto |
| "linkedin email scraper", "linkedin lead scraper" | La página pública no da emails ni teléfonos. No prometerlo |
| Embed de LinkedIn (`/tools/embed-url/linkedin`) | "linkedin embed" 90 al mes y sin probar qué devuelve `iframe`. Revisar después del paso 5b |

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
- **URLs de ejemplo vivas** de cuentas institucionales. Usadas en las pruebas: `x.com/NASA/status/2113776971603689874`, `instagram.com/p/DKxwlfeyIbc/`, `instagram.com/reel/Cz37V8Qu__Y/`, `instagram.com/nasa/`, `youtube.com/watch?v=aqz-KE-bpKQ`, `tiktok.com/@scout2015/video/6718335390845095173`. LinkedIn: ver las reglas propias del bloque C.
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
- [x] 5. **[Opus]** TikTok, YouTube y agentes: `tiktok-scraper`, `youtube-video-metadata`, `social-media-mcp`.
  - Hecho el 2026-12-04. Verificado con API key contra `pro.microlink.io` el mismo día, con el SDK (`microlink.io` 1.1.3), la URL cruda y `@microlink/mcp` 2.11.0 ejecutado por stdio. Las 8 landings llevan sus 6 `related` finales (commit aparte). Ninguna lleva `figure`.
  - TikTok (`@scout2015/video/6718335390845095173`): `metadata` da `author`, `date`, `description` (caption con hashtags) e `image` (cover 540×960, URL firmada que caduca). `embed` da el player v1 (325×578). `video` y Markdown siguen a `null`. Sin contadores en `description` en esta prueba.
  - **Cambio frente a la sección 2**: un vídeo inexistente ya no devuelve "Video currently unavailable". Devuelve `status: success`, título genérico ("Log in | TikTok" o "TikTok - Make Your Day") y `author` a `null`, pero `date` llega rellena (se deduce del ID: salió 1979 y 2023 en IDs falsos). La landing enseña a comprobar `author`, no `date`.
  - API oficial de TikTok, contrastada en `developers.tiktok.com` el 2026-12-04: la Research API es para instituciones académicas y entidades sin ánimo de lucro (EE. UU., EEE, Reino Unido, Canadá, Suiza), uso no comercial, con solicitud y revisión, client key y secret, y tokens que caducan cada dos horas. Busca por keyword, hashtag, username o video ID con rango de fechas de 30 días como máximo, no por URL. Sin precios. Los Terms of Service de la Research API no se leyeron. La página de oEmbed anuncia que Embed Videos se deprecará en favor de Embed Player.
  - YouTube (`watch?v=aqz-KE-bpKQ`, el Short `_hFKxXG_SrY` de NASA y `jNQXAC9IVRw` de 2005): `description` es la meta description de YouTube, truncada con "…" (unos 160 caracteres en `watch`, unos 70 en `/shorts/`). **Hay forma de obtenerla completa**: una regla `evaluate` sobre `window.ytInitialData…videoSecondaryInfoRenderer.attributedDescription.content` (verificada en función del SDK y en string). Funciona en URLs `watch` y `youtu.be`, devuelve `null` en `/shorts/`, y los enlaces largos llegan acortados como los muestra YouTube. `ytInitialPlayerResponse` no sirve: el navegador headless recibe `LOGIN_REQUIRED` sin `videoDetails`. La regla depende de la estructura interna de la página: la landing lo dice.
  - Miniatura: `maxresdefault.jpg` en vídeos recientes y Shorts (1278×720 en Big Buck Bunny, 1280×720 en el Short) y `hqdefault.jpg` 480×360 en el de 2005. Va como FAQ y tarjeta del `why`: la plantilla no admite secciones libres. Un ID inexistente: `status: success`, `title` "- YouTube", `url` `youtube.com/undefined`, `author`, `date` e `image` a `null`. Un vídeo borrado de verdad: sin probar (no encontré un ID borrado conocido), la página solo habla de vídeos que no existen.
  - API oficial de YouTube, contrastada en `developers.google.com/youtube/v3` el 2026-12-04: cuenta de Google, proyecto en Cloud con la YouTube Data API v3 activada y credenciales; cuota diaria (10.000 unidades por defecto, `videos.list` cuesta 1, no se cita en la landing); `videos.list` identifica por ID, no por URL; sí devuelve `statistics` (vistas, likes). Sin precios.
  - MCP: `@microlink/mcp` 2.11.0 expone 24 herramientas (stdio, Node 24 o superior). Key por `MICROLINK_API_KEY` en el entorno o `apiKey` por llamada. Verificado en vivo: `microlink_markdown` (transcript de YouTube y texto de un post de X), `microlink_metadata` (post de Instagram y vídeo de TikTok), `microlink_video` (MP4 de X) y `microlink_embed` (player de TikTok). `microlink_metadata` no acepta `video: true` (el esquema lo rechaza): para el MP4 se usa `microlink_video`. Sin key no se probó (cuota de 5 al día del endpoint sin key).
  - **Bug de transcripts a reportar**: el ejemplo del plan (`aqz-KE-bpKQ`) no tiene subtítulos y `markdown` devuelve el pie de página de YouTube. Cinco vídeos de NASA con muchas pistas de subtítulos devolvieron el transcript en árabe, con `force` y con `Accept-Language: en-US`. La landing MCP usa `jNQXAC9IVRw` (una sola pista, en inglés) y una FAQ avisa de comprobar el idioma. `website-to-markdown/youtube-transcripts` afirma "The transcript is not translated": revisarlo.
  - Protocolo MCP, contrastado en `modelcontextprotocol.io`: estándar abierto para conectar aplicaciones de IA con sistemas externos; los servidores exponen herramientas; transportes stdio y Streamable HTTP. El protocolo no trae datos propios. LinkedIn no se menciona en `social-media-mcp` (paso 5b la enlazará).
  - `related` provisionales en los commits de TikTok y YouTube (el test exige slugs publicados); el commit final de `related` restaura los 6 de los drafts sin cambios.
- [x] 5b. **[Fable]** LinkedIn: registrar las 5 entradas (`linkedin-scraper`, `linkedin-profile-scraper`, `linkedin-jobs-scraper`, `linkedin-post-scraper`, `linkedin-mcp`) y publicarlas, más la fila del hub. Fable porque es la primera red construida sobre Markdown y no sobre metadata, y hay que decidir cómo se enseña una respuesta de 30.000 caracteres recortada. Antes, cerrar los "verificar antes" de cada página, la legalidad y la API oficial. Si la sesión se alarga, partir en dos: `linkedin-scraper` + `linkedin-profile-scraper` primero.
  - **A medias (primera sesión, 2026-12-04).** Hecho: las 5 entradas en el registro, `linkedin-scraper` y `linkedin-profile-scraper` publicadas y la fila de LinkedIn en `hub/networks.js` (empresa, perfil, post y oferta: la segunda sesión no tiene que tocarla). Quedan `linkedin-jobs-scraper`, `linkedin-post-scraper` y `linkedin-mcp`, que siguen con `draft: true` y sus 6 `related` finales.
  - Verificado con API key contra `pro.microlink.io` el mismo día, con el SDK (`microlink.io` 1.1.3) y con la URL cruda, unas 30 llamadas. Las URLs `curl` que pintan las dos páginas se ejecutaron tal cual y devuelven lo que enseña el paso 4.
  - **Cómo se enseña un Markdown de 20.000 a 50.000 caracteres** (decisión para las tres páginas que quedan):
    - Va en un paso propio, el último, con `language: 'markdown'` (`5 · The Markdown, trimmed`). El paso anterior es el JSON real; cuando la misma respuesta trae el Markdown, el JSON lleva `"markdown": "…"` y la nota remite al paso siguiente.
    - Se quita el bloque `## Table of Contents` del principio y todo lo que es muro de registro (`Join now`, `Report this…`, `Like`/`Comment`/`Share`, `Browse jobs`, `Explore more posts`).
    - Se dejan los encabezados de sección en el orden de la página y un solo elemento real bajo cada uno. Las líneas que quedan son literales de la respuesta.
    - Una línea que solo contiene `…` marca líneas quitadas. Un `…` dentro de una línea marca dónde se cortó esa línea (párrafos largos y URLs de registro con `?session_redirect=…`). La nota del paso lo explica con esas palabras y dice cuántas líneas tenía el original y cuántos elementos trae (20 publicaciones, 10 artículos).
    - Tope: unas 45 líneas. En el editor cada línea en blanco ocupa una fila, así que en móvil 60 líneas ya son tres pantallas.
    - Las respuestas reales traen raya (`impossible—from`) y `.....`: el test las prohíbe también dentro de los bloques de código. Cortar la línea con `…` antes de ese punto.
  - **Cambios frente a la sección 2**:
    - Tamaños: el Markdown de `company/nasa` mide 47.700 caracteres (805 líneas, 20 publicaciones), el de `in/williamhgates` 37.700 y el de `in/satyanadella` 26.300. Las páginas no citan tamaños en caracteres.
    - `markdown(url)` (o `meta=false`) empieza por `## Table of Contents`. Con `data.markdown.attr=markdown` y `meta` activo, el Markdown empieza por un bloque front matter que repite la metadata. La landing lo dice en la nota del paso 3.
    - Empresa inexistente (2 slugs): `status: success`, `title` "LinkedIn", `author`, `date` e `image` a `null`, `description` es un texto del selector de idioma ("選擇語言") y el Markdown es la página 404 de LinkedIn en varios idiomas (17.000 caracteres). Perfil inexistente: como dice la sección 2, con `image` a `null` y la URL final en `/public-profile/in/…`; tardó 37 s (salió por `fetch-proxy`).
    - **Ofertas**: la metadata ya no viene vacía. En 4 de 4 ofertas `title` ("System Safety Engineer at American Honda Motor Company, Inc. — Greensboro, NC | LinkedIn Jobs"), `description` y `date` (día de publicación) llegan rellenos; `author` sigue a `null`. Pero la primera petición a una de ellas devolvió el caso de la sección 2 (título = slug, todo a `null`) y además `markdown: null`, dos veces seguidas; con `force=true` salió completa. La página de empleo tiene que enseñar a comprobar que `markdown` no es `null` y a repetir con `force`. El título trae una raya: no se puede pegar literal.
    - La búsqueda de empleo (`keywords=engineer&location=United%20States`) redirige a `linkedin.com/jobs/engineer-jobs` y hoy trae 70 enlaces `/jobs/view/` en 33.500 caracteres. Paginación, filtros y oferta cerrada siguen sin probar.
    - Post (`williamhgates_an-open-letter-to-congress-…`): metadata y Markdown (19.300 caracteres) como en la sección 2, comprobado solo para la fila del hub. Las publicaciones de una página de empresa traen comentarios pero no reacciones.
  - **Reglas `data` del perfil** (verificadas en `williamhgates` y `satyanadella`, en función del SDK y en string por URL):
    - `headline`: `{ selector: '.top-card-layout__headline', attr: 'text' }`.
    - `location` y `followers`: `evaluate` sobre el JSON-LD del perfil (`script[type="application/ld+json"]`, nodo `Person` de `@graph`): `address.addressLocality` ("Seattle, Washington, United States") y `interactionStatistic.userInteractionCount` (número exacto, 40.891.197). El mismo nodo trae `jobTitle`, `worksFor` y `alumniOf` con fechas: no se usan en la landing, sirven si hace falta experiencia estructurada.
    - Descartados: `.top-card__subline-item` y `.top-card-layout__first-subline` devuelven cosas distintas en cada perfil (ubicación con texto del modal en uno, empresa y universidad en el otro).
    - La vista pública recorta la experiencia a cargo, organización y fechas, sin descripción. La captura del perfil sigue saliendo con el muro "Join LinkedIn" (comprobado).
  - **Legalidad**, leída el 2026-12-04 en `linkedin.com/legal/user-agreement` (vigente desde el 3 de noviembre de 2025), `linkedin.com/legal/crawling-terms` (revisado el 25 de mayo de 2017) y la ayuda "Prohibited software and extensions":
    - El User Agreement se aplica a "Members and Visitors" (1.2) y su sección 8.2 prohíbe usar software, scripts, robots o crawlers para hacer scraping o copiar perfiles y otros datos, saltarse controles de acceso y usar bots. Los Crawling Terms prohíben el crawling automatizado sin permiso expreso. La ayuda dice que los miembros que usan esas herramientas se arriesgan a que les restrinjan o cierren la cuenta.
    - Por eso la FAQ de legalidad de las dos páginas **no dice que esté permitido**: dice qué lee la petición (lo que ve un visitante sin sesión), que el User Agreement aplica también a visitantes y prohíbe el scraping, que los perfiles son datos personales (RGPD) y que el usuario responde del uso. Ninguna sentencia citada. Mantener ese texto en las tres páginas que quedan y no escribir "sin riesgo de baneo": el argumento es "tu cuenta de LinkedIn no participa en la petición".
  - **API oficial**, contrastada en `learn.microsoft.com/linkedin` el 2026-12-04 (`getting-access`, `profile-api`, `organization-lookup-api`, `authentication`, `talent/job-postings/api/overview`):
    - "Most permissions and partner programs require explicit approval from LinkedIn." Los permisos abiertos (Sign in with LinkedIn, Share on LinkedIn) dan nombre, titular y foto del miembro que inicia sesión.
    - Profile API: restringida a desarrolladores aprobados por LinkedIn; el perfil de otro miembro exige un Person ID que solo dan APIs de acceso limitado; más campos, solo para "select partners".
    - Organizaciones: OAuth de 3 patas, búsqueda por ID o `vanityName`, no por URL. Sin confirmar si `organizationsLookup` exige aprobación: las páginas no lo afirman.
    - Job Posting API (para `linkedin-jobs-scraper`): "We are currently not accepting new partnerships", restringida a desarrolladores aprobados y partners de Talent Solutions. Sirve para publicar ofertas, no para leerlas: comprobarlo antes de usarlo como comparación.
    - Sin precios en ninguna página.
  - `related` provisionales (el test exige slugs publicados). Hoy: `linkedin-scraper` → `linkedin-profile-scraper`, `scrape-tweets`, `scraping/website-to-json`; `linkedin-profile-scraper` → `linkedin-scraper`, `instagram-profile-scraper`, `website-metadata/blocked-sites`. Los 6 finales, para el commit de `related` de la segunda sesión:
    - `linkedin-scraper`: `social-media/linkedin-profile-scraper`, `social-media/linkedin-jobs-scraper`, `social-media/linkedin-post-scraper`, `social-media/linkedin-mcp`, `social-media/scrape-tweets`, `scraping/website-to-json`.
    - `linkedin-profile-scraper`: `social-media/linkedin-scraper`, `social-media/linkedin-post-scraper`, `social-media/linkedin-jobs-scraper`, `social-media/linkedin-mcp`, `social-media/instagram-profile-scraper`, `website-metadata/blocked-sites`.
  - **Para la segunda sesión**:
    - Publicar `linkedin-jobs-scraper`, `linkedin-post-scraper` y `linkedin-mcp` con sus "verificar antes" del bloque C, y restaurar los 6 `related` de las cinco.
    - Los enlaces en línea no pueden apuntar a un draft. `linkedin-scraper` solo enlaza hoy a la página de perfil: al publicar empleo y posts, enlazarlas desde su FAQ "What does each type of LinkedIn URL return?" y enlazar `linkedin-mcp` desde `social-media-mcp`.
    - El hub: la tarjeta de LinkedIn queda sola en la tercera fila de la rejilla de dos columnas y es más alta que las demás (4 tipos de URL). El texto de encima ("No network lets you list the content of a profile") ya no es exacto con LinkedIn. No se tocó en esta sesión: decidirlo en el paso 8.
    - Sin verificar: un perfil privado de verdad (solo se probó uno inexistente; LinkedIn sirve la misma página "may be private or may not exist"), qué devuelve la petición sin key, y las reglas del perfil en perfiles pequeños sin artículos ni actividad.
  - **Hecho (segunda sesión, 2026-12-04).** Publicadas `linkedin-jobs-scraper`, `linkedin-post-scraper` y `linkedin-mcp`, un commit por landing, y las cinco páginas de LinkedIn llevan sus 6 `related` finales (commit aparte). Enlaces entrantes: la FAQ "What does each type of LinkedIn URL return?" de `linkedin-scraper` enlaza a empleo y a posts, y el `outro` de `social-media-mcp` enlaza a `linkedin-mcp`. El hub no se tocó. Ninguna lleva `figure`.
  - Verificado con API key contra `pro.microlink.io` el mismo día (unas 70 llamadas), con el SDK (`microlink.io` 1.1.3), la URL cruda y `@microlink/mcp` 2.11.0 por stdio. Las dos URLs `curl` que pintan las páginas de empleo y de posts se ejecutaron tal cual y devuelven lo que enseñan. `npm test` en verde. Revisión con puppeteer (Chrome local, puerto 8000) en 1440 y 390 px: sin desbordes, 6 tarjetas de `related` en las cinco.
  - **Búsqueda de empleo** (`/jobs/search?keywords=…&location=…`):
    - Redirige a `linkedin.com/jobs/engineer-jobs`; con `location=Madrid` a `es.linkedin.com/jobs/data-analyst-empleos-madrid`. La respuesta trae esa URL final.
    - 60 ofertas distintas por URL. En modo prerender el Markdown trae 70 enlaces `/jobs/view/` (10 repetidos): la landing deduplica con un `Set`.
    - `start=` se ignora (`start=25` y `start=60` devuelven las mismas 60). Se respetan `keywords`, `location` y `f_TPR` (`r86400` y `r604800`, comprobado por la antigüedad de las ofertas). Se ignoran `f_WT=2`, `f_E`, `f_JT` y `sortBy=DD`: devuelven la lista sin filtrar.
    - Existe paginación real en el endpoint que usa la propia página, `linkedin.com/jobs-guest/jobs/api/seeMoreJobPostings/search?…&start=N`: devuelve 10 ofertas por llamada y `start` sí cambia el resultado (probado con 0, 10 y 60; `f_WT=2` tampoco filtra ahí). **No está en la landing**: es un endpoint interno de LinkedIn sin documentar. Decisión pendiente del usuario.
    - La búsqueda también puede volver vacía (`title` = último tramo de la URL, `markdown: null`); con `force=true` salió completa.
  - **Oferta** (`/jobs/view/…`, ejemplo `senior-mechanical-engineer-fitness-at-garmin-4473518323`, elegida el mismo día; caducará):
    - Caso vacío reproducido: primera petición con `title` = slug, todo a `null` y `markdown: null`; la segunda (caché) igual; con `force=true` completa. Con `force` también volvió vacía 1 de 8 veces, y `microlink_metadata` por MCP la devolvió vacía 2 de 2 (con y sin `force`), mientras `microlink_markdown` la devolvió entera. La landing enseña `markdown ?? markdown({ force: true })` y a comprobar el encabezado "Seniority level".
    - Metadata: `title` (con raya, se corta con "…"), `description` y `date`; `author` siempre `null`; `image` es un icono SVG genérico. `date` es el día del primer alta (2026-10-20) aunque la página diga "5 hours ago" (oferta republicada).
    - Markdown (500 a 615 líneas según el modo): puesto, empresa, ubicación, antigüedad, "Be among the first 25 applicants", descripción con listas, Seniority level, Employment type, Industries, y los bloques "Similar jobs", "People also viewed" y "Similar Searches". Esta oferta no trae "Job function" ni salario.
    - ID inexistente (4 probados): `status: success`, `title` "LinkedIn" y el Markdown es la página 404 de LinkedIn. **Oferta cerrada de verdad: sin verificar**, no encontré una URL de oferta cerrada; la landing solo dice que no hay historial de ofertas cerradas.
  - **Post** (ejemplo del plan y 6 más):
    - `date` es exacta: coincide al segundo con la hora codificada en el ID de actividad (`id >> 22` en milisegundos) en 2 posts de 2023 y 3 de hace una a tres semanas.
    - El Markdown trae el número de comentarios y de 8 a 10 comentarios con autor, antigüedad, texto y reacciones de cada comentario. **No trae el total de reacciones del post** (la sección 2 lo daba por hecho: solo sale en la captura del embed). `video=true` devuelve `video: null`.
    - **Bug a reportar**: en 1 de 7 posts (`satyanadella_looking-forward-to-ignite-…`, título "… posted on the topic | LinkedIn") `author` y el inicio de `description` son el nombre de un comentarista. La landing lo dice en una FAQ y remite a la primera línea del Markdown y al handle de la URL.
    - **Cambio frente a la sección 2**: un post inexistente ya no devuelve "Public Post | LinkedIn". Devuelve `title` "LinkedIn", `author` y `date` a `null` y la página 404 en el Markdown. Un `/pulse/` mal escrito sigue redirigiendo a "Top Content on LinkedIn" (`url` acaba en `/top-content/`).
    - Artículo `/pulse/`: `title`, `author`, `date`, `description` (primera frase) y el artículo entero en Markdown (230 líneas), con el texto del reproductor de vídeo incrustado si lo hay. Sin comentarios.
    - En el Markdown recortado el comentario que se enseña es el de una página de empresa (`CashHunter AI`), para no pegar el nombre de un particular. Revisar si se prefiere otro.
    - **Sin verificar**: un post de un perfil no público (no encontré ninguno).
  - **MCP** (`@microlink/mcp` 2.11.0, stdio, 24 herramientas): `microlink_markdown` devuelve perfil, empresa, oferta, post, búsqueda de empleo y artículo; `microlink_metadata` devuelve perfil, empresa y post (y la oferta vacía, ver arriba). Las reglas `data` funcionan en `microlink_metadata` y en `microlink_extract` (regla `headline` del perfil). Key por `MICROLINK_API_KEY` o `apiKey` por llamada. Sin key las dos llamadas dieron `ERATE` (cuota de 5 al día agotada en esta IP) contra `api.microlink.io`; el usuario lo dio por imposible sin key, regla que se descartó el 2026-12-07 (ver la corrección de la sección 2). La FAQ "Do I need an API key…" de `linkedin-mcp` y de `social-media-mcp` dice "Yes, in practice": se puede endurecer a un sí rotundo en el paso 8. **Descartado el 2026-12-07**: las peticiones sin key funcionaron (ver la corrección de la sección 2), así que las dos FAQ dicen "Use one" y que la key añade el proxy cuando la red bloquea.
  - **Legalidad**: User Agreement releído el 2026-12-04, sigue vigente desde el 3 de noviembre de 2025. Además de lo ya anotado, la sección 8.2 prohíbe copiar o distribuir los posts u otro contenido de terceros sin su permiso: la FAQ de `linkedin-post-scraper` lo dice, junto con que autores y comentaristas son personas identificables. Mismo enfoque en las tres páginas; ninguna sentencia citada ni "sin riesgo de baneo".
  - **API oficial**: Job Posting API contrastada en `learn.microsoft.com/linkedin/talent/job-postings/api/overview` y `…/sync-job-postings`: sirve para publicar (create, close, update, renew) desde un ATS, restringida a desarrolladores aprobados, "not accepting new partnerships". Esas páginas no documentan ningún endpoint de lectura o búsqueda; la landing lo dice con ese alcance ("Those pages document no endpoint…"). La de posts usa solo lo ya anotado (aprobación para la mayoría de permisos; Sign In y Share dan nombre, titular y foto): la Posts API no se contrastó y no se menciona.
  - Para el paso 8: sigue pendiente lo anotado sobre la tarjeta de LinkedIn en el hub (la fila de `hub/networks.js` no se tocó y no menciona reacciones).
- [x] 6. **[Fable]** Tool `/tools/tweet-screenshot`.
  - Hecho el 2026-12-04. Página fina en `src/pages/tools/tweet-screenshot.js`, secciones en `src/components/pages/tweet-screenshot/` y lógica en `helpers/tweet-screenshot.js`. Registrada en `toolCatalog`, `ToolbarLinks` (grupo Capture), `Footer` y `pages/tools.js`.
  - **Excepción a "sin API key no funciona nunca"**: la tool no pide `x.com`, pide la página de embed (`platform.twitter.com/embed/Tweet.html?id=<id>&theme=<tema>`), y esa página no necesita proxy. Verificado sin key contra `api.microlink.io` desde una IP con cuota (VPN): 3 posts, 2 de ellos sin caché (`x-cache-status: MISS`), captura limpia en claro y en oscuro. Por eso la tool funciona como el resto de `/tools`: sin registro, endpoint sin key (5 al día) para el visitante sin sesión y `session-request` con sesión, todo por `helpers/microlink`. No lleva campo de key ni puerta de registro. La regla sigue valiendo para `x.com`, Instagram, TikTok y LinkedIn.
  - Una sola petición por captura: `screenshot.element=article`, `meta=false`, viewport 550×800 a 2× y una regla `data.post.evaluate` que devuelve el texto de la tarjeta. Post borrado o inexistente: la regla devuelve `null` y la captura sale en blanco a tamaño de viewport (1100×1600); la tool lo detecta y enseña un mensaje, nunca la imagen.
  - La regla sola no basta: leída sin esperar, se ejecutó antes de que X pintara la tarjeta en 1 de unas 8 pruebas (post vivo, `post: null`, captura correcta) y esa respuesta se quedó en caché. Ahora la regla espera a `article` hasta 4 s, y además se da por bueno un post si la imagen no mide lo que el viewport. Un post borrado tarda unos 20 s en responder (la API espera al selector).
  - Descarga: el CDN (`iad.microlink.io`) negocia formato y la `<img>` recibe WebP; la descarga se pide con `cache: 'no-store'` (llega el PNG original de 1096 px de ancho) y, si aun así no llega PNG, se redibuja en un canvas. Comprobado en Chrome: el fichero guardado es PNG.
  - Sin fondos ni degradados: es el post real. El nombre del fichero sale del @usuario, el ID y el tema.
  - Cambios en compartidos: `patterns/Tools/ToolSteps` (los pasos numerados, antes dentro de `video-downloader/how-it-works`) y `EmbedApi` acepta `docsLabel`. No se usan `use-demo-ui` ni `use-error-modal-focus`: la tool sigue el patrón de `video-downloader` (`ToolError`, sin modo attract ni modal).
  - Revisado con puppeteer (Chrome local, puerto 8000) en 1280 y 390 px: vacío, cargando, captura en claro y oscuro, cambio de tema, URL inválida, post inexistente, descarga y `?state=ERATE`. `npm test` en verde.
  - Sin verificar: cuentas protegidas, respuestas e hilos (la página solo promete un post público por enlace), y el camino con sesión iniciada (`session-request`) en el navegador.
  - Para el paso 8: la `figure` de `tweet-screenshots` usa la misma página de embed, así que debería cargar sin key; comprobarlo en el preview. `/tools/video-downloader` tiene un post de `x.com` como primer ejemplo y va por el endpoint sin key: comprobar si falla sin sesión.
- [x] 7. **[Opus]** Tool `/tools/embed-url/youtube-shorts`, tool de LinkedIn Post Inspector (bloque B.3), enlaces entrantes y ejemplos en las docs (LinkedIn incluido).
  - Hecho el 2026-12-04, en cuatro commits: inspector, enlaces entrantes, Shorts, docs.
  - **LinkedIn Post Inspector** en `/tools/linkedin-post-inspector` (ruta elegida por el usuario). Página fina, secciones en `src/components/pages/linkedin-post-inspector/`, lógica en `helpers/linkedin-post-inspector.js`. Registrada en `toolCatalog` (Metadata), `ToolbarLinks` (grupo Inspect, tras Sharing Debugger), `Footer` y `pages/tools.js`.
    - Sin key: una petición por inspección (`meta` + `force` + reglas `data` que leen las `og:*` en crudo). Verificado contra `api.microlink.io` sin key: 200, `x-cache-status: BYPASS`. Con reglas en crudo avisa aunque el `<title>` tape la falta de `og:title` (Hacker News y example.com salen sin og tags).
    - Datos de la ayuda de LinkedIn (`linkedin.com/help/linkedin/answer/a521928`): las cuatro `og:title`, `og:description`, `og:image`, `og:url` "must exist"; imagen mínima 1200×627, 1.91:1, 5 MB máximo; por debajo de 401 px de ancho sale como miniatura. La vista previa de LinkedIn del Sharing Debugger también pinta ese caso como miniatura.
    - El Post Inspector oficial redirige a `/post-inspector/login`: verificado, por eso el copy dice que pide login.
    - Usa el `InputIcon` simple: `InputIcon.Microlink` hace otra petición sin key (`embed=logo.url`) por URL y gastaba la cuota del visitante. **El Sharing Debugger tiene el mismo problema y no se tocó**: para el paso 8 o después.
  - **YouTube Shorts** en `/tools/embed-url/youtube-shorts`: `ProviderSubtool` (nuevo prop `children` para `EmbedSnippets` y `EmbedApi`), indexable y en `DEV_PROVIDER_ALLOWLIST` de `gatsby-node.js` (se lee al arrancar: tras añadir un proveedor hay que reiniciar `npm run dev`). No llama a la API: el embed se resuelve en el navegador. Verificado en 1280 y 390 px: player 9:16 (360×640 y 294×523), cero peticiones a la API. `/tools/embed-url/youtube` pierde la keyword "embed youtube shorts" y enlaza a la nueva. La página de Shorts tiene `x-frame-options: SAMEORIGIN`, por eso no se puede meter `youtube.com/shorts/` en un iframe.
  - **Enlaces entrantes**: `twitter-or-x` enlaza a `scrape-tweets`, `tweet-screenshots` y `/tools/tweet-screenshot`; el Sharing Debugger tiene una FAQ que lleva al inspector (fuera del schema); las landings de LinkedIn y la tarjeta del hub enlazan al inspector; las de X y el hub a la tool de capturas; `youtube-video-metadata` a la de Shorts.
  - **Docs**: sección "Social media URLs" en `guides/metadata` y "Social media posts" en `guides/embed/iframe`. Todo sale de llamadas ejecutadas con key el 2026-12-04. LinkedIn devuelve `iframe: null`. El número de comentarios del título de LinkedIn cambia entre peticiones (350 y 251), y el pie del ejemplo lo dice.
  - Sin verificar: la URL de embed de LinkedIn (`/embed/feed/update/urn:li:activity:<id>`) manda `frame-ancestors *`, pero no se comprobó que cargue en un iframe; no se menciona en ninguna página.
- [ ] 8. **[Fable]** Revisión final: `npm test`, revisión visual del hub y de una página por red, y PR a `master`.

A los 28 días del despliegue, revisar posiciones en OpenSEO para las keywords que lideran cada página.
