# Microlink Features & Pricing

Source of truth for the `microlink` column in `COMPARISON.rows` and for feature claims. Only use features and facts listed here. Do not invent capabilities.

## Features (microlink: true)

These are the confirmed Microlink capabilities. Use these capabilities when building `COMPARISON.rows`. The feature name may be phrased slightly differently per page for variety, but the capability must match.

### Core capture

- Screenshot capture
- Full-page screenshots
- PNG, JPEG and WebP screenshot output (`screenshot.type`; WebP from the API itself since api 4.22.0, verified in production 2026-12-06; a WebP holds at most 16383 pixels a side: a full page past that answers `EIMAGESIZE`, verified in production; a `clip` over 40 million device pixels is refused first with `EINVALQUERY`)
- Element-level capture (CSS selector)
- PDF generation
- Office documents to PDF and screenshot (a .docx, .xlsx or .pptx URL with `pdf` or `screenshot`; verified in production 2026-12-03)
- HTML rendering
- Animated GIF output / Animated screenshots
- Video output (page content)
- Dark/light mode capture
- Device emulation presets

### Browser interaction

- Custom JS/CSS injection
- Custom HTTP headers
- Custom cookies
- Hide elements with injected CSS (`styles`, e.g. `.banner { display: none }`); there is no hide or remove parameter
- Click/scroll interactions
- Wait for selector
- Cookie banner blocking
- Ad blocking
- Remote JS execution (return values)

### Security & network

- Signed request URLs
- Built-in response cache
- Custom proxy support
- Built-in proxy (auto-rotating residential, on by default for HTML fetches; with any API key a screenshot or PDF blocked by a bot wall is retried from that HTML, and `proxy.location` or `proxy.url` route the whole capture, per `src/extract/past-challenge.js` in the API and `docs/guides/common/proxy.md`)
- Proxy geolocation: pick the exit country (`PROXY_LOCATION_COUNTRIES` from `helpers/proxy-locations`; never type the number)
- Antibot detection (30+ providers: Cloudflare, DataDome, Akamai, etc.)

### Data extraction & enrichment

- Metadata extraction (Open Graph, Twitter Cards, JSON-LD, etc.)
- MQL (structured data extraction / Microlink Query Language)
- Data types: number, `price` with its currency, `phone` for up to 5 countries, `email`, and values checked with `enum`, `range` or `pattern` (`docs/api/parameters/data.md`)
- Background data: `network` returns the XHR and fetch responses of a page with every response header; it needs an API key (`docs/api/parameters/network.md`)
- Lighthouse audits
- Technology detection
- Color palette extraction
- Markdown rendering / Markdown conversion
- HTML and text extraction (`/html`, `/text`)
- File conversion (PDF, docx, xlsx, pptx to markdown)

### Developer experience

- Link previews SDK (React, Vue, vanilla JS)
- Typed SDKs (React/Vue/JS)
- Browser chrome overlay (screenshot.overlay)
- Direct embed (no backend needed)
- MCP server
- Open-source core (MIT: Metascraper, MQL, Browserless)
- CDN edge nodes: `CDN_EDGES` from `src/helpers/cdn-edges.js` (never type the count)

### Partial / conditional

These use a short string instead of a boolean:

- No-code integrations (Zapier, Make, n8n) → `'Partial'`

### Not supported (microlink: false)

These are capabilities Microlink does NOT have. Use `microlink: false`:

- Async + webhooks
- S3 / cloud storage direct upload
- Bulk screenshots (batch processing)
- OpenAI Vision integration
- Team organizations / roles
- Scheduled screenshots (cron)
- Scrolling video capture (WebM/MP4/GIF of page scroll)
- BYOB storage (S3/Wasabi/GCS)
- GPU rendering

## Pricing and plan facts

Never type a Microlink number. Import it:

| Fact | Source |
| --- | --- |
| Paid plans, monthly price, requests per month | `src/helpers/pro-plans.js` (`PLANS`, `DEFAULT_PLAN`, `planForVolume`) |
| Price per 1,000 requests | `pricePerThousand` in `src/helpers/pro-plans.js`; it differs per plan, so quote it with the plan name |
| The Microlink pricing card (name, price, base facts) | `MICROLINK_PLAN`, `microlinkPlan`, `microlinkFacts` in `components/patterns/ProductStory/price-comparison.js` |
| Free plan quota and concurrency | `src/helpers/free-tier.js` (`FREE_PLAN_REQUESTS_PER_DAY`, `FREE_PLAN_CONCURRENT_REQUESTS`) |
| Edge nodes | `CDN_EDGES` in `src/helpers/cdn-edges.js` |

Every comparison page uses `planForVolume(competitorVolume)` as the Microlink side, the smallest plan that covers the competitor plan; read its name, volume and price from the helper, never from this file. If that plan costs more, say so. If no competitor plan is a fair match, say so in the caption or ask before forcing one.

Wording that stays identical on every page:

- "No rate limit on paid plans"
- Free plan: "<FREE_PLAN_REQUESTS_PER_DAY> requests/day, renews daily, no credit card"
- A built-in rotating proxy, on by default for HTML fetches; with an API key, blocked screenshots and PDFs are retried from that HTML
- 99.9% SLA, open-source core (MIT: Metascraper, MQL, Browserless)

"Pro" is one specific plan, not a name for every paid plan. Annual billing is 10% off. Never publish an enterprise price.
