### January 2027

- **New** [Microlink API](/docs/api/parameters/screenshot/fullPage): Added [ESCREENSHOTTOOLARGE](/docs/api/basics/error-codes#escreenshottoolarge) when a page is too tall to capture as a full-page screenshot in time.
- **Improved** [Microlink API](/docs/api/parameters/crawl#how-long-pages-are-kept): A [crawl](/docs/api/parameters/crawl) is kept for the [ttl](/docs/api/parameters/ttl) of the call that started it, counted from when it ends, as any other response. Without one, that is 24 hours, whether you read it or not.
- **New** [Microlink API](/docs/api/parameters/crawl#depth): A [crawl](/docs/api/parameters/crawl) can follow links with `crawl.depth`, up to 5 links away, to reach pages that no sitemap lists.
- **New** [Microlink Blog](/blog): Published [Introducing crawl](/blog/introducing-crawl).

### December 2026

- **New** [Microlink MCP](/docs/api/getting-started/mcp): Added `microlink_crawl` to read the pages of a site in the background.
- **New** [Microlink API](/docs/api/parameters/crawl): Added the [crawl](/docs/api/parameters/crawl) parameter to run a request on every page of a site, also as a [method of the SDK](/docs/sdk/methods/crawl) and in the CLI.
- **New** [Microlink Blog](/blog): Published [Introducing sitemap](/blog/introducing-sitemap).
- **New** [Microlink MCP v4](/docs/api/getting-started/mcp#read-pages-and-find-data): Added `microlink_sitemap` to list the pages of a site. It replaces the `sitemap` action of `microlink_seo`, as [Update from version 3](/docs/api/getting-started/mcp#update-from-version-3) says.
- **New** [Microlink API](/docs/api/parameters/sitemap): Added the [sitemap](/docs/api/parameters/sitemap) parameter to list the pages of a site, also as a [method of the SDK](/docs/sdk/methods/sitemap).
- **New** [Microlink SDK](/docs/guides/search/filters#time-limits): A [search](/docs/sdk/methods/search) can run in the background with [detach](/docs/api/parameters/detach), also in the CLI.
- **New** [Microlink API](/docs/api/parameters/data#your-own-function): The `type` of a [data](/docs/api/parameters/data) rule can be [a function of your own](/docs/sdk/methods/extract/type#your-own-function) that returns the final value. It needs an API key, the free one included.
- **New** [Microlink Search](/docs/guides/search/filters): A search can be limited to [some dates and some sites](/docs/guides/search/filters), with `from`, `to`, `include` and `exclude` in the API, the SDK and the CLI. Web results have a `date` when Google gives one.
- **New** [Microlink API](/docs/api/parameters/data#images-without-duplicates): A [data](/docs/api/parameters/data) rule can keep [the largest copy of each image](/docs/sdk/methods/extract/type#images-without-duplicates) with `dedupe`, when a page has it in several sizes. It needs an API key, the free one included.
- **New** [Microlink SDK](/docs/sdk/methods/phones): Added the [phones](/docs/sdk/methods/phones) method to get every phone number of a page, also available in the CLI.
- **New** [Microlink SDK](/docs/sdk/methods/network): Added the [network](/docs/sdk/methods/network) method, also available in the CLI.
- **Improved** [Microlink MCP v3](/docs/api/getting-started/mcp#extract-several-fields-in-one-request): `microlink_extract` returns the emails, links, images, text, HTML, media and technologies of a page in one request. It replaces [12 tools that returned one field each](/docs/api/getting-started/mcp#update-from-version-2).
- **New** [Microlink API](/docs/api/parameters/data#text-that-matches-a-pattern): A [data](/docs/api/parameters/data) rule can check a text against [a regular expression](/docs/sdk/methods/extract/type#text-that-matches-a-pattern) with the type `pattern`. A `type` that does not exist now answers [EINVALQUERY](/docs/api/basics/error-codes#einvalquery) with the list of valid types.
- **New** [Microlink API](/docs/api/parameters/network): Added the [network](/docs/api/parameters/network) parameter to get the data a page loads in the background, usually clean JSON. The [page API guide](/docs/guides/data-extraction/page-api) shows how to find it.
- **Fixed** [Microlink API](/docs/api/parameters/viewport#in-functions): A [function](/docs/api/parameters/function) runs in the [viewport](/docs/api/parameters/viewport) of the request. By default, its page is 1280×800 at scale 2 instead of 800×600, and a screenshot taken inside it is 1280×800 pixels.
- **New** [Microlink API](/docs/api/parameters/data#phone-numbers): A [data](/docs/api/parameters/data) rule can read [phone numbers](/docs/sdk/methods/extract/type#phone-numbers) and [prices with their currency](/docs/sdk/methods/extract/type#prices-with-currency), and check a value against [a list](/docs/sdk/methods/extract/type#values-from-a-list) or [a range](/docs/sdk/methods/extract/type#numbers-in-a-range), with the types `phone`, `price`, `enum` and `range`.
- **Fixed** [Microlink API](/docs/api/parameters/data#nested-data-extraction): A [nested rule](/docs/sdk/methods/extract/attr#nested-rules) without a `selector` or `selectorAll` reads the element its parent matched instead of returning `null`.
- **Fixed** [Microlink API](/docs/api/parameters/data#numbers-and-prices): The `number` [type](/docs/sdk/methods/extract/type#numbers-and-prices) reads European prices, so `51,77 €` returns `51.77`.
- **New** [Microlink MCP](/docs/api/getting-started/mcp): Added a tool for each site, such as Amazon, YouTube, X and GitHub, plus SEO checks and load metrics.
- **New** [Microlink](/pricing): Visitors in India get a $4 Starter plan with 1,000 requests a month.
- **Improved** [Microlink](/pricing): The free API key includes 5 requests a day instead of 25.
- **Improved** [Microlink API](/docs/api/getting-started/overview): A blocked or slow SAGE, AOM or Elsevier journal article is answered from its Crossref record, and an Oxford University Press book page from Open Library.
- **Improved** [Microlink API](/docs/api/parameters/meta): Metadata for a large PDF no longer draws every page.
- **New** [Microlink API](/docs/api/basics/error-codes#eproxyneeded): Video and audio that need a residential proxy require an API key, the free one included, and answer [EPROXYNEEDED](/docs/api/basics/error-codes#eproxyneeded) without it.
- **Improved** [Microlink API](/docs/api/parameters/function): [function](/docs/api/parameters/function), `evaluate`, `scripts` and `modules` require an API key. The free one works.
- **Improved** [Microlink API](/docs/api/parameters/screenshot): Animated screenshots on the free plan record at 15fps by default, unless the request is [detached](/docs/api/parameters/detach).
- **New** [Microlink API](/docs/api/parameters/function): [function](/docs/api/parameters/function) code can read a response body while the page is still receiving it, with `response.stream()`.
- **Improved** [Microlink](https://dashboard.microlink.io): The dashboard get started page sets up your agent with one prompt.
- **Fixed** [Microlink](https://dashboard.microlink.io): An X screenshot shows a tweet's single photo whole.
- **Improved** [Microlink API](/docs/api/parameters/markdown): [markdown](/docs/api/parameters/markdown) prints the page content first and the site links after it.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Detects the SiteGround captcha and the Cloudflare IP ban page.
- **Fixed** [Microlink API](/docs/api/parameters/screenshot): A screenshot of a raw source file keeps its theme and line indentation.
- **Fixed** [Microlink API](/docs/api/getting-started/overview): TikTok Shop share links and `share.google` links return the page they lead to.
- **Fixed** [Microlink API](/docs/api/parameters/brand): [brand](/docs/api/parameters/brand) reads headings from the text the page paints.
- **Improved** [Microlink](/integrations): The [integrations](/integrations) hub is built around the MCP connector, and each use case links to its guide.
- **Fixed** [unavatar.io](https://unavatar.io): [Snapchat](https://unavatar.io/snapchat) returns the profile picture instead of the share preview.
- **Fixed** [Metascraper v6](https://metascraper.js.org): A literal `undefined` or `null` is no longer read as a URL.
- **Fixed** [Microlink API](/docs/api/parameters/screenshot/fullPage): A full page screenshot paints the cross-origin iframes below the viewport instead of leaving them blank.
- **Fixed** [Microlink API](/docs/api/parameters/function): A [function](/docs/api/parameters/function) error is reported as itself instead of a timeout.
- **New** [Browserless v17](https://browserless.js.org): The browser overlay can show the page URL in its address bar. Unused public exports are removed.
- **New** [Microlink MCP](/integrations): Reads product names, SKUs and prices in one call.
- **Improved** [Microlink Skills](/skills): The Microlink plugin connects to the hosted MCP server, so it needs no local install or API key.
- **New** [Microlink](/integrations): Added setup pages for [Meta Muse](/integrations/muse), [Gemini](/integrations/gemini), [Mistral](/integrations/mistral), [Perplexity](/integrations/perplexity), [Manus](/integrations/manus), [Hermes](/integrations/hermes) and [OpenClaw](/integrations/openclaw).
- **New** [Microlink](https://dashboard.microlink.io): The dashboard has an Agents page listing your connected MCP clients.
- **New** [Microlink SDK](/docs/sdk/methods/brand): Added the [brand](/docs/sdk/methods/brand) method, also available in the CLI and as a tool in the MCP server.
- **New** [Microlink API](/docs/api/parameters/markdown): [markdown](/docs/api/parameters/markdown) reads the comment tree of a Reddit post.
- **New** [Microlink Tools](/tools/design-md): Added the [DESIGN.md generator](/tools/design-md), which turns a website into a design system file for coding agents.
- **New** [Microlink](https://dashboard.microlink.io): The dashboard has a new Usage page and a one-page overview.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Reads Reddit, IMDb, Wikimedia and DPG Media pages more reliably.
- **New** [Microlink API](/docs/api/parameters/brand): Added the [brand](/docs/api/parameters/brand) parameter to get a site's logo, colors, typography, layout and component styles.
- **Improved** [Microlink](/integrations): `npx microlink.io setup` adds the remote MCP server to your agents, and each AI client has its own setup page.
- **Improved** [Microlink Tools](/tools/video-downloader): The [video downloader](/tools/video-downloader) names the sites it reads: X, Facebook, TikTok, YouTube and Instagram.
- **Improved** [Microlink API](/docs/api/parameters/video): [video](/docs/api/parameters/video) reads YouTube videos behind the bot wall and rate-limited Instagram reels.
- **Fixed** [Microlink API](/docs/api/parameters/pdf/margin): A PDF [margin](/docs/api/parameters/pdf/margin), [width](/docs/api/parameters/pdf/width) or [height](/docs/api/parameters/pdf/height) that leaves no room to print fails with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).
- **Improved** [Microlink API](/docs/api/parameters/viewport): Documented a [deviceScaleFactor](/docs/api/parameters/viewport) below 1 for thumbnails.
- **New** [Microlink API](/docs/api/parameters/markdown/chunk): [markdown](/docs/api/parameters/markdown/chunk) takes `chunk` to split the Markdown into chunks for embeddings. The SDK and CLI send it too.
- **New** [Microlink Tools](/tools/url-to-markdown): [URL to Markdown](/tools/url-to-markdown) can drop the table of contents, images, link URLs and any selector you exclude.
- **New** [Microlink](/editor): The [editor](/editor) adds templates for agents: page state, structured data, page outline and technology signals.
- **Improved** [Metascraper v5.59](https://metascraper.js.org): Image detection skips tracking beacons, placeholders and hidden images. Amazon reads the main product image first.
- **New** [Microlink API](/docs/api/parameters/screenshot/type): [screenshot.type](/docs/api/parameters/screenshot/type) takes `webp`. The SDK and CLI accept it too.
- **Fixed** [Microlink API](/docs/api/parameters/meta): `meta: false` keeps the [video](/docs/api/parameters/video), [audio](/docs/api/parameters/audio) or [iframe](/docs/api/parameters/iframe) you ask for.
- **New** [Microlink](/integrations): Added the [integrations](/integrations) hub.
- **Improved** [Microlink API](/docs/api/parameters/video): [video](/docs/api/parameters/video) reads TikTok videos. The docs explain how long signed video URLs last.
- **New** [Microlink Tools](/tools/html-to-image): [HTML to image](/tools/html-to-image) gives an image URL that renders on demand, with `{{variables}}` set from the query.
- **New** [Microlink](/alternative): Added [RenderKit](/alternative/renderkit), [LinkPreview.net](/alternative/linkpreview) and [OpenGraph.io](/alternative/opengraph) alternatives.
- **Improved** [Microlink API](/docs/api/parameters/screenshot/clip): Documented [screenshot.clip](/docs/api/parameters/screenshot/clip). An invalid clip fails with `EINVALQUERY`, and the response reports the clipped image size.
- **Improved** [Microlink API](/docs/api/basics/format): The [response format](/docs/api/basics/format) page documents every response shape.
- **Improved** [Microlink API](/docs/api/parameters/pdf/headerTemplate): Documented PDF [headerTemplate](/docs/api/parameters/pdf/headerTemplate), [footerTemplate](/docs/api/parameters/pdf/footerTemplate), [displayHeaderFooter](/docs/api/parameters/pdf/displayHeaderFooter) and [preferCSSPageSize](/docs/api/parameters/pdf/preferCSSPageSize).
- **New** [Microlink API](/docs/api/parameters/markdown): Added the [markdown](/docs/api/parameters/markdown) and [text](/docs/api/parameters/text) query parameters, shorthands for their data rules.
- **New** [Microlink Tools](/tools): Added [HTML to image](/tools/html-to-image), which renders HTML and CSS to PNG, JPG or WebP with a live preview.
- **New** [Microlink API](/docs/api/parameters/markdown): [markdown](/docs/api/parameters/markdown) takes `exclude`, `toc`, `images` and `links` options to remove elements, the table of contents, images or link URLs. The SDK, CLI and MCP send them too.
- **Fixed** [Microlink API](/docs/api/parameters/data): [data](/docs/api/parameters/data) rules resolve a relative image, logo, audio or video URL against the page.
- **New** [Microlink Blog](/blog): Published [Introducing detach](/blog/introducing-detach).
- **New** [Microlink API](/docs/api/basics/error-codes#eanimatedscreenshot): Added [EANIMATEDSCREENSHOT](/docs/api/basics/error-codes#eanimatedscreenshot) when an animated screenshot needs more time than the free plan allows.

### November 2026

- **New** [Microlink Blog](/blog): Published [How we improved animated screenshots](/blog/how-we-improved-animated-screenshots).
- **New** [Microlink Blog](/blog): Published [Google Goto URLs, explained](/blog/google-goto-urls-explained).
- **Improved** [Microlink API](/docs/api/basics/error-codes#egooglelink): A Google result link Google is holding answers `503` with `Retry-After` and the [EGOOGLELINK](/docs/api/basics/error-codes#egooglelink) code instead of `EFATAL`.
- **New** [Microlink Blog](/blog): Published [Introducing Nodebox](/blog/introducing-nodebox).
- **New** [Microlink API](/docs/api/parameters/timeout): [timeout](/docs/api/parameters/timeout) takes a percentage of the plan budget, such as `timeout=80%25` in a URL.
- **Improved** [Microlink API](/docs/api/parameters/timeout): [timeout](/docs/api/parameters/timeout) is now 90s on pro (30s on the free plan); function code runs up to 60s on pro and 10s on the free plan.
- **Improved** [Microlink](https://dashboard.microlink.io): Paid invoices go to the billing emails set in Settings.
- **New** [Microlink](/alternative): Added the [alternatives](/alternative) hub, plus [Clearbit](/alternative/clearbit), [Jina Reader](/alternative/jina-reader), [Playwright](/alternative/playwright), [Puppeteer](/alternative/puppeteer), and [ScraperAPI](/alternative/scraperapi) alternatives.

### October 2026

- **New** [Microlink](/terms): Published the [terms of service](/terms), including when free and paid quotas reset.
- **Improved** [Microlink](/dpa): The [DPA](/dpa) page has an at-a-glance summary and a signed DPA request.
- **Fixed** [Microlink SDK](/docs/sdk/getting-started/overview): TypeScript types describe the CommonJS export, and `puppeteer-core` is an optional peer.
- **Fixed** [Microlink API](/docs/api/parameters/ttl): An invalid [ttl](/docs/api/parameters/ttl) returns a 400, and [function](/docs/api/parameters/function) values travel under `args`.
- **Improved** [Microlink](https://dashboard.microlink.io): The dashboard meets WCAG AA contrast.
- **Improved** [Microlink](/): Homepage features are drawn as exploded-view illustrations.
- **New** [Microlink SDK](/docs/sdk/getting-started/overview): The client exposes `client.request` and `client.apiUrl`.
- **New** [Microlink Skills](/skills): Added the [difftool](https://github.com/microlinkhq/skills) skill for visual regression diffs.
- **Improved** [Microlink Tools](/tools): Signed-in visitors run the [tools](/tools) on their own development key.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Reads the full body of X Articles.
- **Improved** [Microlink](/security): The [security](/security) page credits researchers with avatars and contact links.
- **Improved** [Microlink API](/docs/api/parameters/function): Custom headers and user agent in [function](/docs/api/parameters/function) are pro only.
- **New** [Microlink](https://dashboard.microlink.io): First login asks what you plan to use Microlink for, with an optional note that goes straight to the founders.
- **New** [Microlink](/): Code examples remember the language you picked.
- **Improved** [Microlink](/pricing): [Pricing](/pricing) states the free plan's 2 concurrent requests.
- **New** [Microlink](/): Added [TechTailors](/use-cases/customers/techtailors) customer story.
- **Improved** [Microlink API](/docs/api/basics/rate-limit): The free API key gets 25 requests per day, and the free endpoint 5 requests per day.
- **New** [Microlink](https://dashboard.microlink.io): Paid customers can submit their product to be featured on [use cases](/use-cases).
- **New** [Microlink API](/docs/api/getting-started/overview): Unfurls Meta AI shared artifacts.
- **Improved** [Microlink](/): The toolbar shows Dashboard instead of Sign in once you are signed in.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Reads the full text of long X posts.
- **Fixed** [Microlink](https://dashboard.microlink.io): Quotas restart when your subscription renews, not up to an hour later.
- **Fixed** [Microlink](https://dashboard.microlink.io): The usage chart keeps the days before a plan change.
- **Fixed** [Microlink API](/docs/api/getting-started/overview): Browser slots rotate across accounts, so one busy account cannot hold them all.
- **New** [Microlink API](/docs/api/basics/error-codes): Added [EHTMLNESTED](/docs/api/basics/error-codes#ehtmlnested) when a document is too deeply nested to read as HTML.
- **New** [Microlink API](/docs/api/getting-started/overview): Unfurls Google Maps share links.
- **Fixed** [Microlink API](/docs/api/parameters/filter): An object [filter](/docs/api/parameters/filter) value returns a 400 instead of failing.
- **Improved** [Microlink](/subprocessors): Listed [Clerk](https://clerk.com) and [Google Analytics](https://marketingplatform.google.com/about/analytics/) as subprocessors.
- **New** [Microlink MCP](/integrations): Signup and checkout open straight from the agent.
- **Improved** [Microlink Tools](/tools): [Sharing debugger](/tools/sharing-debugger) fix snippet suggests a single `twitter:card` type.
- **New** [unavatar.io](https://unavatar.io): Added [Bitbucket](https://unavatar.io/bitbucket), [Chess.com](https://unavatar.io/chesscom), [Codeforces](https://unavatar.io/codeforces), [Dailymotion](https://unavatar.io/dailymotion), [DEV](https://unavatar.io/devto), [Duolingo](https://unavatar.io/duolingo), [ENS](https://unavatar.io/ens), [Farcaster](https://unavatar.io/farcaster), [Goodreads](https://unavatar.io/goodreads), [Gumroad](https://unavatar.io/gumroad), [Kaggle](https://unavatar.io/kaggle), [Keybase](https://unavatar.io/keybase), [Lemmy](https://unavatar.io/lemmy), [Libravatar](https://unavatar.io/libravatar), [Matrix](https://unavatar.io/matrix), [Minecraft](https://unavatar.io/minecraft), [Mixcloud](https://unavatar.io/mixcloud), [note](https://unavatar.io/note), [Open Collective](https://unavatar.io/opencollective), [osu!](https://unavatar.io/osu), [Roblox](https://unavatar.io/roblox), [Sketchfab](https://unavatar.io/sketchfab), [Speedrun](https://unavatar.io/speedrun), and [Wattpad](https://unavatar.io/wattpad) support.
- **Improved** [unavatar.io](https://unavatar.io): Improved [Tieba](https://unavatar.io/tieba) and [Zhihu](https://unavatar.io/zhihu) avatar resolution.
- **Fixed** [Browserless v14](https://browserless.js.org): Restarts Chrome when it stops responding.
- **Improved** [Microlink](https://dashboard.microlink.io): The Get started prompt sets up Microlink in your project, in your project's language.
- **Fixed** [Microlink API](/docs/api/parameters/meta): Measures SVG [logo](/docs/api/parameters/meta) size from its width and height.
- **Improved** [Microlink API](/docs/api/parameters/function): Each [function](/docs/api/parameters/function) run is scoped to its own browser context.
- **New** [Microlink](/): The toolbar has a Sign in button.
- **Fixed** [Browserless v14](https://browserless.js.org): Scales full-page screenshots past the PNG size limit instead of failing.
- **New** [Microlink](https://dashboard.microlink.io): Added a Get started guide and a Buy API key flow.
- **New** [Browserless v14](https://browserless.js.org): Added [@browserless/agent](https://github.com/microlinkhq/browserless/tree/master/packages/agent) with `page.goal` and `page.extract`, plus `browserless exec`.
- **Improved** [Microlink API](/docs/api/parameters/data): [data](/docs/api/parameters/data) `evaluate` runs on the function page.
- **Fixed** [Microlink API](/docs/api/parameters/function): A proxied [function](/docs/api/parameters/function) no longer counts images, CSS, and fonts toward quota.
- **Fixed** [unavatar.io](https://unavatar.io): Checkout keeps the existing account when the email is already registered.
- **New** [Microlink](/use-cases): Added the [animated screenshots](/use-cases/website-screenshot/animated-screenshots) use case.
- **New** [unavatar.io](https://unavatar.io): Publishable keys can allow localhost.
- **New** [Microlink](https://dashboard.microlink.io): Free plan for everyone, without a card.
- **New** [Microlink](/): Serves `/.well-known/agent-feedback.json` so agents can find the feedback endpoint.
- **Improved** [Microlink](/): The homepage hero badge copies the install command.
- **Improved** [Microlink API](/docs/api/parameters/force): [force](/docs/api/parameters/force) purges every cached copy at the edge.
- **Improved** [Microlink OSS](/open-source): [youtube-dl-exec v3.1](https://github.com/microlinkhq/youtube-dl-exec) types every yt-dlp flag.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Error responses link to the feedback form instead of email.
- **Improved** [Microlink](https://dashboard.microlink.io): Sign up requires a work email.
- **New** [Microlink Blog](/blog): Published [Optimizing Microlink Functions](/blog/optimizing-microlink-functions).
- **New** [Microlink API](/docs/api/getting-started/overview): Unfurls Kahoot quizzes and Claude links.
- **Fixed** [Microlink MQL](/docs/sdk/methods/extract): Works from CommonJS without `require(esm)`.

### September 2026

- **New** [Microlink](/): Added [SerpApi](/alternative/serpapi) alternative.
- **New** [Microlink](https://dashboard.microlink.io): Sign up without a card and get a development key (100 requests/month).
- **Improved** [Microlink API](/docs/api/parameters/meta): Prefers a wordmark over a favicon for [logo](/docs/api/parameters/meta).
- **New** [Microlink CLI](/docs/sdk/getting-started/cli): Added `microlink setup` to install the Microlink skill.
- **Improved** [Browserless v13.12](https://browserless.js.org): Screenshots wait for lazy images in the viewport.
- **Fixed** [Browserless v13.12](https://browserless.js.org): Screenshot and PDF retries wait for a full network-idle window.
- **New** [Microlink Blog](/blog): Published [Why we still run Chrome](/blog/why-we-still-run-chrome).
- **New** [Microlink](/use-cases): Added [scraping](/use-cases/scraping), [proxy](/use-cases/proxy), and [search](/use-cases/search-api) use cases, plus industry hubs.
- **New** [Microlink](/skills/microlink): Added the AI skill hub.
- **Improved** [Microlink](/integrations): [MCP](/integrations) install is tabbed for Claude, ChatGPT, and Cursor.
- **Improved** [Microlink API](/docs/api/parameters/function): [data](/docs/api/parameters/data) `evaluate` and `page.extract` snippets run in the page.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Ignores `path` and `encoding` on screenshot and PDF requests, and accepts comma-separated [insights](/docs/api/parameters/insights) lighthouse lists.
- **New** [Microlink API](/docs/api/parameters/function): Added `page.metadata` and `page.extract` to [function](/docs/api/parameters/function).
- **New** [Microlink](/): Added the [PDF](/pdf/ruby) landing for Ruby.
- **Improved** [Microlink API](/docs/api/parameters/function): Raised heap limits to 64 MB (free) and 128 MB (pro).
- **New** [Microlink Tools](/tools): Added [sitemap](/tools/sitemap) page.
- **Improved** [Microlink API](/docs/api/parameters/function): Raised heap limits to 32 MB (free) and 64 MB (pro).
- **Fixed** [Browserless v13.9](https://browserless.js.org): Matches the Chrome user-agent to the launched browser.
- **New** [Microlink](/terminal): Run the real CLI in the browser.
- **Improved** [Microlink SDK](/docs/sdk/methods/function): Renamed `run` to `function`.
- **New** [Microlink](/function): Added the Function product landing.
- **New** [Microlink](/openapi.json): Published the OpenAPI spec.
- **New** [Microlink](/): Added [PDF](/pdf/go) and [screenshot](/screenshot/go) landings for Go.

### August 2026

- **New** [unavatar.io](https://unavatar.io): Added [Kick](https://unavatar.io/kick) and [BIMI](https://unavatar.io/bimi) support.
- **Improved** [unavatar.io](https://unavatar.io): Improved [Bluesky](https://unavatar.io/bluesky), [Deezer](https://unavatar.io/deezer), and [GitLab](https://unavatar.io/gitlab) avatar resolution.
- **New** [Microlink](https://dashboard.microlink.io): Auto-upgrades the plan at the quota limit.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Retries timeouts from the origin country.
- **Improved** [Microlink](/subprocessors): Listed [Datadog](https://www.datadoghq.com) and [Sentry](https://sentry.io) as observability subprocessors.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [proxy.location](/docs/api/parameters/proxy/location) to pin the proxy to a country.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Bring-your-own proxy is now [proxy.url](/docs/api/parameters/proxy/url). A bare `proxy` string is still accepted.
- **New** [Microlink Blog](/blog): Published [Chrome Built-in AI from Node.js](/blog/chrome-built-in-ai-from-nodejs).
- **New** [Microlink](/): Added [Browserbase](/alternative/browserbase) alternative.
- **Improved** [Microlink API](/docs/api/getting-started/overview): [timeout](/docs/api/parameters/timeout) is now 30s on the free plan and 60s on pro.
- **Fixed** [Browserless v13.9](https://browserless.js.org): Fixed incomplete [fullPage](/docs/api/parameters/screenshot/fullPage) screenshots and PDFs on overflow SPAs.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved metadata extraction from PDFs.
- **New** [Browserless v13.9](https://browserless.js.org): Added [@browserless/ai](https://github.com/microlinkhq/browserless/tree/master/packages/ai) for Chrome Built-in AI.
- **Improved** [unavatar.io](https://unavatar.io): Improved [Printables](https://unavatar.io/printables) avatar resolution.
- **New** [Microlink](/): Added [ScrapingBee](/alternative/scrapingbee) alternative.
- **New** [Metascraper v5.57](https://metascraper.js.org): Added IMDb integration.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Rejects invalid query parameters with [EINVALQUERY](/docs/api/basics/error-codes#einvalquery).
- **New** [Metascraper v5.56](https://metascraper.js.org): Added citation integration for Highwire Press and Dublin Core tags.
- **New** [Microlink](/): Every page is available as markdown; [llms.txt](/llms.txt) covers the full site.
- **New** [Microlink](/): Added [SDK](/integrations/sdk) landing.
- **Fixed** [Metascraper](https://metascraper.js.org): Dates YouTube videos by upload date, not a comment timestamp.
- **New** [Microlink](/): Added [adblock](/features/adblock) feature landing.
- **New** [Microlink](/): Added [PDF](/pdf/nodejs) landings for Node.js, Python, and PHP.
- **New** [Microlink](/): Added [Cloudflare](/alternative/cloudflare), [Firecrawl](/alternative/firecrawl), and [Context](/alternative/context-dev) alternatives.
- **New** [Microlink](/): Added [html](/html), [text](/text), [media](/media) and [file conversion](/file-conversion) product landings.
- **New** [Microlink Blog](/blog): Published [Brand Logos Are Hiding in DNS](/blog/brand-logos-are-hiding-in-dns).
- **New** [Microlink](/): Added [Sharing Debugger](/extensions/chrome/sharing-debugger) Chrome extension landing.
- **New** [Microlink](https://dashboard.microlink.io): Added an API playground.

### July 2026

- **Improved** [Microlink](/): Redesigned [features](/features) with a unified showcase across all capability pages.
- **New** [Microlink](/): Published RFC 9116 [security.txt](/.well-known/security.txt) and expanded the [security](/security) disclosure policy.
- **Fixed** [Browserless v13.6](https://browserless.js.org): Fixed screenshots failing when [quality](/docs/api/parameters/screenshot/quality) is set without jpeg/webp.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved [pdf](/docs/api/parameters/pdf) for SPA pages, tall documents, and [pageRanges](/docs/api/parameters/pdf/pageRanges).
- **New** [Microlink](/): Added [antibot](/features/antibot) and [isolation](/features/isolation) feature landings.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [EPDFTOOLARGE](/docs/api/basics/error-codes#epdftoolarge) when a document is too large to render as PDF.
- **Improved** [Microlink](/): Redesigned [skills](/skills) page.
- **New** [Microlink](/): Added [Handinger](/use-cases/customers/handinger) customer story.
- **Improved** [unavatar.io](https://unavatar.io): Improved DuckDuckGo favicon resolution for www/apex host variants.
- **New** [Microlink](/): New homepage hero with an interactive natural-language API console.
- **New** [Microlink](/): Added [Chrome extensions](/extensions) landings for website screenshot and PDF.
- **Improved** [Browserless v13.6](https://browserless.js.org): Improved cookie consent dismissal across multilingual CMPs.
- **Improved** [Microlink](/): Updated [MCP](/integrations) integrations page to the full 20-tool surface.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved YouTube caption and [transcript](/docs/guides/content-conversion/url-to-markdown) resolution.

### June 2026

- **New** [Microlink](/): Added [builder](/integrations/builder) to generate link preview component code.
- **New** [Microlink](/): Added [use cases](/use-cases) landing with the first story.
- **New** [Microlink Blog](/blog): Published [Faster WebGL Screenshots](/blog/faster-webgl-screenshots).
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved antibot resolution for Reddit, Weibo, Dribbble, and Douban.
- **New** [unavatar.io](https://unavatar.io): Added [PayPal](https://unavatar.io/paypal), [Wise](https://unavatar.io/wise), [Venmo](https://unavatar.io/venmo), [Cash App](https://unavatar.io/cashapp), [Tidal](https://unavatar.io/tidal), and [Deezer](https://unavatar.io/deezer) support.
- **New** [unavatar.io](https://unavatar.io): Added [Bilibili](https://unavatar.io/bilibili), [Gitee](https://unavatar.io/gitee), [Juejin](https://unavatar.io/juejin), [NetEase Music](https://unavatar.io/netease-music), [QQ](https://unavatar.io/qq), [Tieba](https://unavatar.io/tieba), [Weibo](https://unavatar.io/weibo), and [Zhihu](https://unavatar.io/zhihu) support.
- **New** [unavatar.io](https://unavatar.io): Added [Primal](https://unavatar.io/primal), [Hevy](https://unavatar.io/hevy), [Cursor](https://unavatar.io/cursor), [Strava](https://unavatar.io/strava), and [Raycast](https://unavatar.io/raycast) support.
- **New** [Microlink](/): Added [pricing](/pricing) currency auto-detection and adaptive pricing.

### May 2026

- **New** [Microlink](/): Added [CLI](/integrations/cli) page.
- **New** [Microlink](/): Added [search](/search) landing and [search guides](/docs/guides/search).
- **Improved** [Microlink](/): Expanded [embed](/embed) provider directory to 380+ providers.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [function](/docs/guides/function) guide.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [cacheKey](/docs/api/parameters/cacheKey) query parameter.
- **New** [Microlink](/): Added [link-preview](/link-preview) page.
- **Improved** [Browserless v13](https://browserless.js.org): Upgraded to Puppeteer 25.
- **New** [Microlink](/): Added [embed](/embed) tool.
- **New** [Microlink](/): Added [customers](/use-cases/customers) page.
- **New** [unavatar.io](https://unavatar.io): Added [npm](https://unavatar.io/npm), [Product Hunt](https://unavatar.io/producthunt), [Docker Hub](https://unavatar.io/dockerhub), [CodePen](https://unavatar.io/codepen), [Hugging Face](https://unavatar.io/huggingface), [Thingiverse](https://unavatar.io/thingiverse), and [Cults3D](https://unavatar.io/cults3d) support.
- **New** [Microlink](/): Added feature landings for [proxy](/features/proxy), [ttl](/features/ttl), and [headers](/features/headers).
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved Twitter/X URLs resolution.

### April 2026

- **New** [Microlink](/): Added detailed [pricing](/pricing) page.
- **New** [Metascraper v5.50](https://metascraper.js.org): Added Reddit integration.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [JSON](/docs/guides/data-extraction) data extraction support.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved [markdown](/docs/guides/content-conversion/url-to-markdown) table and code block rendering.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved Reddit, Instagram, and LinkedIn URLs resolution.
- **New** [Microlink CLI](https://github.com/microlinkhq/microlink): Added [headers](/docs/api/parameters/headers) support.
- **New** [unavatar.io](https://unavatar.io): Added [Pinterest](https://unavatar.io/pinterest), [Snapchat](https://unavatar.io/snapchat), [Discord](https://unavatar.io/discord), [Behance](https://unavatar.io/behance), [Threads](https://unavatar.io/threads), [Steam](https://unavatar.io/steam), [Tumblr](https://unavatar.io/tumblr), [Facebook](https://unavatar.io/facebook), [Flickr](https://unavatar.io/flickr), [Stack Overflow](https://unavatar.io/stackoverflow), [Buy Me a Coffee](https://unavatar.io/buymeacoffee), [Google Play](https://unavatar.io/google-play), [Apple Store](https://unavatar.io/apple-store), [Xbox Gamertag](https://unavatar.io/xboxgamertag), and [PSN Profiles](https://unavatar.io/psnprofiles) support.
- **New** [unavatar.io](https://unavatar.io): [GitHub](https://unavatar.io/github) now supports email avatar lookup.
- **New** [unavatar.io](https://unavatar.io): [Gravatar](https://unavatar.io/gravatar) now accepts pre-computed MD5/SHA256 hash as input.

### March 2026

- **New** [Optimo](https://x.com/microlinkhq/status/2034224454033723796): Introduced Optimo.
- **New** [Microlink](/): Added [skills](/skills) page.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [guides](/docs/guides).
- **New** [unavatar.io](https://unavatar.io): Added [Mastodon](https://unavatar.io/#/?id=mastodon) support.
- **New** [unavatar.io](https://unavatar.io): Added [LinkedIn](https://unavatar.io/#/?id=linkedin) support.

### February 2026

- **New** [Microlink](/): Added [markdown](/markdown) page.
- **New** [Microlink Blog](/blog): Published [Documentation as markdown](/blog/documentation-as-markdown).
- **New** [Microlink Blog](/blog): Published [Microlink AdBlock now handles cookie banners](/blog/microlink-adblock-now-handles-cookie-banners).

### January 2025

- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved [Dribbble](https://x.com/microlinkhq/status/2017919456463265976) URLs resolution.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Better [Bluesky](https://x.com/microlinkhq/status/2016431365592437183) support.
- **New** [Microlink Tools](/tools): Added [sharing-debugger](/tools/sharing-debugger) page.

### December 2025

- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved infrastructure for transparent [antibot](/blog/antibot-detection-at-scale) resolution.
- **Improved** [Metascraper](https://metascraper.js.org): Improved X integration (formerly Twitter).

### November 2025

- **Improved** [Microlink API](/docs/api/getting-started/overview): Migrated from regional to global Redis for better performance and consistency.

### October 2025

- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved [markdown.microlink.io](http://markdown.microlink.io/https://example.com) rendering by cleaning up DOM elements.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Performance and scalability optimizations.

### September 2025

- **New** [Microlink API](/docs/api/getting-started/overview): Added [markdown.microlink.io](http://markdown.microlink.io/https://example.com) alias.

### August 2025

- **Improved** [Microlink API](/docs/api/parameters/pdf): Improved [pdf](/docs/api/parameters/pdf) with [waitUntil=auto](/docs/api/parameters/waitUntil).
- **New** [unavatar.io](https://unavatar.io) Released [unavatar.io/pay-as-you-go](http://unavatar.io/pay-as-you-go).

### Jul 2025

- **New** [Microlink](/): Added [security](/security) page.
- **New** [Microlink](/): Added [subprocessors](/subprocessors) page.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [meta](/docs/api/parameters/meta) configurable support.

### Jun 2025

- **New** [Microlink](/): Released [fonts.microlink.io](https://fonts.microlink.io).
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved font rendering.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Minor improvements for extension detection.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [text.microlink.io](http://text.microlink.io/https://example.com) alias.

### May 2025

- **Improved** [Microlink Geolocation](https://geolocation.microlink.io): Revamped UI.

### April 2025

- **New** [Microlink API](/docs/api/getting-started/overview): Added [text.microlink.io](http://text.microlink.io/https://example.com) alias.

### March 2025

- **Improved** [Microlink OSS](/open-source): Improved [html-get](https://github.com/microlinkhq/html-get) for PDF.

### January 2025

- **Improved** [Microlink API](/docs/api/getting-started/overview): When [proxy](/docs/api/parameters/proxy) is provided it takes preference.

### December 2024

- **New** [Microlink OSS](/open-source): Released [splashy v6](https://splashy.microlink.io/).
- **Improved** [Microlink API](/docs/api/getting-started/overview): The query parameter [meta](/docs/api/parameters/meta) returns `redirects` as part of the response payload.

### October 2024

- **New** [Microlink OSS](/open-source): Added rewriting capabilities to [html-get](https://github.com/microlinkhq/html-get).
- **Improved** [react-json-view](https://react-json-view.microlink.io/): Project revamp.
- **New** [unavatar.io](https://unavatar.io) Added OnlyFans as provider.

### July 2024

- **Improved** [Microlink](/): Released [website](https://github.com/microlinkhq/www/pull/1679) refactor.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved favicon.ico detection.

### May 2024

- **Improved** [Metascraper v5.45.7](https://github.com/microlinkhq/metascraper/pull/704): Improved x.com support.

### April 2024

- **New** [Openkey](https://openkey.js.org/): Draft release.

### February 2024

- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved favicon detection.
- **Improved** [Microlink CDN](https://cdn.microlink.io/): Released new UI.

### January 2024

- **New** [Microlink](/): Released [logo.microlink.io](https://logo.microlink.io).
- **New** [Microlink OSS](/open-source): Released [top-user-agents](https://github.com/microlinkhq/top-user-agents).
- **New** [Microlink OSS](/open-source): Released [@microlink/ua](https://github.com/microlinkhq/ua).

### December 2023

- [unavatar.io](https://unavatar.io) Crossed 1,000 stars on GitHub.
- **New** [Microlink OSS](/open-source): Released [tinyspawn](https://github.com/microlinkhq/tinyspawn).
- **New** [Metascraper v5.43](https://github.com/microlinkhq/metascraper/pull/683): Added video detection inside iframes.
- **Improved** [Metascraper v5.43](https://github.com/microlinkhq/metascraper/pull/678): Improved audio detection inside iframes.
- **New** [Metascraper v5.42](https://github.com/microlinkhq/metascraper/pull/677): Added TypeScript types.
- **New** [Metascraper v5.40](https://github.com/microlinkhq/metascraper/pull/671): Added m3u8 support.

### October 2023

- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved protection against SSRF attacks.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Better Chrome Headless flags.

### September 2023

- **New** [Microlink MQL](/docs/sdk/methods/extract): Added ESM support. Edge bundle isn't necessary anymore.
- **Improved** [Microlink API](/docs/api/getting-started/overview): All `logos` are square.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved iframe resolution.

### August 2023

- **New** [Microlink MQL](/docs/sdk/methods/extract): Added TypeScript types; Added edge installation details.

### July 2023

- **Improved** [Microlink API](/docs/api/getting-started/overview): Upgraded to use the [new Chrome Headless engine](https://developer.chrome.com/articles/new-headless/).
- **New** [Microlink Geolocation](https://geolocation.microlink.io): Added [asn](https://geolocation.microlink.io/?asn) support.
- **Improved** [Browserless v10](https://browserless.js.org): new headless by default & better error handling.

### June 2023

- **New** [Browserless v9.12](https://browserless.js.org): Added [screencast](https://github.com/microlinkhq/browserless/tree/master/packages/screencast) package.
- **New** [html-get](https://github.com/microlinkhq/html-get): Added cancelable support.

### February 2023

- **Improved** [Browserless v9.9](https://browserless.js.org): Upgraded to Lighthouse v10.

### January 2023

- [Metascraper](https://metascraper.js.org): Crossed 2,000 stars on GitHub.
- **Improved** [Metascraper v5.33.7](https://metascraper.js.org): Improved YouTube integration.

### December 2022

- **New** [Microlink](/): Added logo page.
- **Improved** [Metascraper v5.33](https://metascraper.js.org): Improved Twitter integration.
- **Improved** [Metascraper v5.32.4](https://metascraper.js.org): Improved Spotify integration.

### November 2022

- **New** [Microlink MQL](/docs/sdk/methods/extract): Added nested selectorAll support.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved logo detection.
- **New** [Microlink OSS](/open-source): Released [nanoclamp](https://nanoclamp.microlink.io) 2.0
- **New** [Microlink MQL](/docs/sdk/methods/extract): Added ESM bundle and [demo](https://mql.microlink.io) site.

### October 2022

- **Improved** [Microlink](/): Improved website accessibility.
- **New** [Microlink](/): Added [/formats](/formats) benchmarking page.

### September 2022

- **New** [Microlink API](/docs/api/getting-started/overview): Added [function](/docs/api/parameters/function) query parameter.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved file detection.

### August 2022

- **New** [Microlink](/): Added youtube-dl recipe.
- **New** [Microlink API](/docs/api/getting-started/overview): Added integrity verification for assets.
- **New** [Microlink](/): Released [Microlink Edge Proxy](https://github.com/microlinkhq/edge-proxy).
- **New** [Microlink API](/docs/api/getting-started/overview): Added [proxy location](/docs/api/parameters/proxy/location) support.
- **Improved** [Browserless v9.6](https://browserless.js.org): Improved evasion techniques.
- **New** [Microlink Cards](https://cards.microlink.io): Added [workos-docs](https://cards.microlink.io/editor?preset=workos-docs) preset.

### July 2022

- **New** [Microlink](/): Released [geolocation.microlink.io](https://geolocation.microlink.io).
- **New** [Microlink API](/docs/api/getting-started/overview): Implemented [Server-Timing](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Server-Timing) response header.
- **New** [Metascraper v5.30.0](https://metascraper.js.org): Added data URI detection for web app manifests.

### June 2022

- **Improved** [Microlink API](/docs/api/getting-started/overview): The query parameters [remove](https://33fa1ur95-6nr6arcam-microlink.vercel.app/docs/api/parameters/remove) and [hide](https://33fa1ur95-6nr6arcam-microlink.vercel.app/docs/api/parameters/hide) has been removed; use [styles](/docs/api/parameters/styles) instead.
- **Improved** [Microlink API](/docs/api/getting-started/overview): All DNS queries are now resolved via [DNS-over-HTTPS](https://github.com/forwardemail/nodejs-dns-over-https-tangerine).
- **Improved** [Browserless v9.4](https://browserless.js.org): Better management for killing browser process groups.

### May 2022

- **Improved** [Microlink API](/docs/api/getting-started/overview): Rewrite relative non root URLs into absolutes.
- **New** [Microlink Cards](https://cards.microlink.io): Added [workos](https://cards.microlink.io/editor?preset=workos) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [workos-changelog](https://cards.microlink.io/editor?preset=workos-changelog) preset.

### April 2022

- **New** [Metascraper v5.29.0](https://metascraper.js.org): Added support for graph detection for JSON+LD markup.
- **Improved** [Browserless v9.3.14](https://browserless.js.org): Performance improvements for spawning & kill a process group.

### March 2022

- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved palette detection for more image formats, such as ICO, BMP, HEIC, PSD.
- **Improved** [Metascraper v5.28.0](https://metascraper.js.org): Fallbacking favicon detection to root domain in case URL provided is a subdomain.
- **Improved** [Metascraper v5.27.0](https://metascraper.js.org): General performance improvements dealing with network calls.
- **New** [Microlink Cards](https://cards.microlink.io): Added [saraostech](https://cards.microlink.io/editor?preset=saraostech) preset.

### February 2022

- **New** [Microlink Cards](https://cards.microlink.io): Added [dashboard](https://cards.microlink.io/editor?preset=dashboard) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [github-org](https://cards.microlink.io/editor?preset=github-org) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [just-javascript](https://cards.microlink.io/editor?preset=just-javascript) preset.

### January 2022

- [unavatar.io](https://unavatar.io) Crossed 50 millions requests per month.
- **New** [Microlink Cards](https://cards.microlink.io): Added [github-repo](https://cards.microlink.io/editor?preset=github-repo) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [accesibility](https://cards.microlink.io/editor?preset=accesibility) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [mikesanroman](https://cards.microlink.io/editor?preset=mikesanroman) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [netlify](https://cards.microlink.io/editor?preset=netlify) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [draculashop](https://cards.microlink.io/editor?preset=draculashop) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [apple](https://cards.microlink.io/editor?preset=apple) preset.
- **New** [Microlink Cards](https://cards.microlink.io): Added [thebootstrappedfounder](https://cards.microlink.io/editor?preset=thebootstrappedfounder) preset.

### December 2021

- **New** [Microlink OSS](/open-source): Released [ffprobe](https://github.com/microlinkhq/ffprobe).

### November 2021

- [unavatar.io](https://unavatar.io) Crossed 30 millions requests per month
- **New** [Microlink API](/docs/api/getting-started/overview): Added [iframe](/docs/api/parameters/iframe) Twitter player detection.
- **New** [Microlink Functions](https://functions.microlink.io): Added HTML markup of the target website as function parameter.
- **New** [Microlink](/): Added healthcheck recipe.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [filename](/docs/api/parameters/filename) query parameter.
- **Improved** [Microlink](/): Revamped recipes.
- **New** [Microlink API](/docs/api/getting-started/overview): Added BMP, WebP & AVIF support for [palette](/docs/api/parameters/palette).
- [Microlink Security](/.well-known/security.txt): Special thanks to [Haaris B](mailto:haaris.blacktech@gmail.com) for improving service security.
- **Improved** [Browserless v9.3.0](https://browserless.js.org): Upgraded to Lighthouse v9.

### October 2021

- **Improved** [Metascraper v5.25.0](https://metascraper.js.org): Improved highest resolution logo detection and PWA manifest integration.
- **New** [Microlink](/): Added emails recipe.
- **New** [Microlink MQL](/docs/sdk/methods/extract): Added [email](/docs/sdk/methods/extract/type) as type.
- [Microlink Security](/.well-known/security.txt): Special thanks to Daniel Wang for improving service security.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [efatalclient](/docs/api/basics/error-codes#efatalclient) and [eforbiddenurl](/docs/api/basics/error-codes#eforbiddenurl) error codes.

### September 2021

- **New** [Microlink API](/docs/api/getting-started/overview): Added preset support for [lighthouse](/docs/api/parameters/insights/lighthouse).
- **New** [Microlink Cards](https://cards.microlink.io): Added [dracula](https://cards.microlink.io/editor?preset=dracula) preset.
- **New** [Microlink](/): Added excerption recipe.
- **Improved** [Microlink API](/docs/api/getting-started/overview): Improved [evaluate](/docs/sdk/methods/extract/evaluate) performance.
- **New** [Keyv](https://github.com/microlinkhq/keyvhq): Released [@keyvhq/multi](https://github.com/microlinkhq/keyv/tree/master/packages/multi)
- **New** [Keyv](https://github.com/microlinkhq/keyvhq): Released [@keyvhq/offline](https://github.com/microlinkhq/keyv/tree/master/packages/offline)
- **New** [Keyv](https://github.com/microlinkhq/keyvhq): Released [@keyvhq/compress](https://github.com/microlinkhq/keyv/tree/master/packages/compress)
- **New** [Keyv](https://github.com/microlinkhq/keyvhq): Released [@keyvhq/memoize](https://github.com/microlinkhq/keyv/tree/master/packages/memoize)

### August 2021

- [unavatar.io](https://unavatar.io) crossed 20 millions requests per month
- **New** [Microlink OSS](/open-source): Released [metatags](https://github.com/microlinkhq/metatags).
- **New** [Microlink API](/docs/api/getting-started/overview): Added [staleTtl](/docs/api/parameters/staleTtl) query parameter.

### July 2021

- [Microlink OSS](/open-source): Sponsored [unavatar.io](https://unavatar.io).
- **New** [Microlink](/): Added Instagram recipe.
- **New** [Microlink](/): Added Telegram recipe.
- **New** [Microlink](/): Added Reddit recipe.
- **New** [Microlink OSS](/open-source) Released [keyv](https://github.com/microlinkhq/keyvhq).
- **Improved** [Metascraper v5.22.0](https://metascraper.js.org): Added more heuristic cases for logo detection.
- **New** [Microlink Proxy](/blog/microlink-proxy-how-it-works): Added Walmart URLs support.

### June 2021

- **New** [Microlink](/): Added [Microlink Enterprise](/enterprise) plan.
- **New** [Browserless v9](https://browserless.js.org): Official release.
- **New** [Microlink Blog](/blog): Added [Microlink Proxy](/blog/microlink-proxy-how-it-works) post.
- **New** [Metascraper v5.22.0](https://metascraper.js.org): Added Instagram integration.

### May 2021

- **New** [Microlink OSS](/open-source) Added [spotify-url-info](https://github.com/microlinkhq/spotify-url-info).
- **Improved** [Browserless v9 beta](https://github.com/microlinkhq/browserless/pull/280): A total rework improving how Chromium's process are managed.
- **Improved** [Microlink Function](https://github.com/microlinkhq/function): Added more [allowed](https://github.com/microlinkhq/function#npm-packages) NPM packages.
- **Improved** [Microlink Cluster](/status): Improve stability, better k8s autoscaling setup.

### April 2021

- **Improved** [Microlink API](/docs/api/getting-started/overview): Added better default fonts and improved [font rendering](https://pro.microlink.io/?url=https%3A%2F%2Ffont-rendering.vercel.app&screenshot=&fullPage=&embed=screenshot.url).
- **New** [Microlink CLI](https://github.com/microlinkhq/microlink): Released v2.0.0.
- **New** [Microlink Function](https://github.com/microlinkhq/function): Released [@microlink/local](https://github.com/microlinkhq/local) for running them locally.

### March 2021

- **Improved** [Microlink API](/docs/api/getting-started/overview): The query parameter [ping](/docs/api/parameters/ping) now accepts an object interface.
- **New** [Microlink](/): Added CodePen recipe.
- **New** [Microlink Cards](https://cards.microlink.io): Added [richhaines](https://cards.microlink.io/editor?preset=richhaines) and [m1guelpf](https://cards.microlink.io/editor?preset=m1guelpf) presets.

### February 2021

- **New** [Microlink Cards](https://cards.microlink.io): Added [meta](https://cards.microlink.io/editor?preset=meta) preset.
- **Improved** [Microlink API](/docs/api/getting-started/overview): The service now relies on [CloudFlare DNS](https://one.one.one.one/) for domain resolution.
- **New** [Microlink OSS](/open-source): Created [youtube-dl-exec](https://github.com/microlinkhq/youtube-dl-exec) repository.

### January 2021

- **New** [Microlink Cards](https://cards.microlink.io): Added [conference](https://cards.microlink.io/editor?preset=conference), [frame](https://cards.microlink.io/editor?preset=frame) and [twitter](https://cards.microlink.io/editor?preset=twitter) presets.
- **Improved** [Metascraper v5.16.17](https://metascraper.js.org): Improved audio detection from HTML and JSON+LD markup.
- **Improved** [Metascraper v5.16.9](https://metascraper.js.org): Improved description casuistic detection.
- **Improved** [Browserless v8.7.0](https://browserless.js.org): Upgraded to Lighthouse v7.
- **Improved** [Browserless v8.6.0](https://browserless.js.org): Ensure to wait images on viewport before taking a screenshot.

### December 2020

- **New** [Microlink API](/docs/api/getting-started/overview): The query parameter [meta](/docs/api/parameters/meta) will return `headers` and `statusCode` as part of the response payload.
- **Improved** [Microlink Cluster](/status): The infrastructure has been upgraded from Redis v5 to Redis v6 using a master + slave + sentinel cluster.

### November 2020

- **Improved** [Metascraper v5.15](https://metascraper.js.org): Improved Telegram integration.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [evaluate](/docs/sdk/methods/extract/evaluate) data extractor.
- **New** [Microlink API](/docs/api/getting-started/overview): Added [retry](/docs/api/parameters/retry) query parameter.
- **Improved** [Microlink Cluster](/status): Upgraded to [Node.js 14 LTS](https://github.com/nodejs/node/blob/master/doc/changelogs/CHANGELOG_V14.md).

### October 2020

- **Improved** [Microlink](/): Refreshed [pricing](/pricing) plans with inclusive VAT.
- **Improved** [Microlink Cluster](/status) is now using high availability Redis instances with automatic failover.

### September 2020

- **Improved** [Microlink Cluster](/status) Setup [TLS](https://en.wikipedia.org/wiki/Transport_Layer_Security) version for `*.microlink.io` is now [TLS 1.2](https://en.wikipedia.org/wiki/Transport_Layer_Security#TLS_1.2).
- **Improved** [Microlink API](/docs/api/getting-started/overview): Deprecate `waitFor`, use [waitForSelector](/docs/api/parameters/waitForSelector) or [waitForTimeout](/docs/api/parameters/waitForTimeout) instead.

### August 2020

- **Improved** [Microlink](/): Refreshed website design.
- **Improved** [Metascraper v5.14.0](https://metascraper.js.org): Improved Spotify integration.

### July 2020

- **New** [Microlink](/): Launched [Microlink Changelog](/changelog).
- **New** [Microlink](/): Launched Microlink Recipes.
- **New** [Browserless v8](https://browserless.js.org): Official release.

### June 2020

- **New** [Microlink](/): Launched [Microlink OSS](/open-source).
- **New** [Microlink SDK](/link-preview): Added CSS variables support.
