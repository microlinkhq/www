import fs from 'node:fs'
import { expect, test } from 'vitest'

import { INDUSTRIES } from '../../../src/components/patterns/UseCaseStory/registry/industries.js'
import { VERTICALS } from '../../../src/components/patterns/UseCaseStory/registry/verticals.js'

const read = file => fs.readFileSync(file, 'utf8').replace(/\s+/g, ' ')

const LEADS = [
  [
    'src/components/pages/use-cases/proxy/bring-your-own-proxy.js',
    'Run a headless browser with a custom proxy when the exit IP is not yours to choose: a residential provider you already pay for, an address a partner has allow-listed, or a compliance rule about where traffic leaves from. Pass the proxy URL with the request, credentials included, and the managed browser runs the page through it. No Chrome to launch and authenticate per proxy.'
  ],
  [
    'src/components/pages/use-cases/proxy/fix-403-and-429-errors.js',
    'Fix scraping 403 Forbidden and 429 Too Many Requests errors by finding where each one comes from. They look like the same problem, but they rarely have the same cause or the same fix: one is an antibot wall judging your IP and fingerprint, one is a site throttling repeat traffic, and one can be your own scraping quota. Sort them first, so you stop retrying the wrong way and your scraper only waits when waiting actually helps.'
  ],
  [
    'src/components/pages/use-cases/proxy/geo-blocked-websites.js',
    'Fetch a website from another country with a request that leaves from an IP there; a header or a VPN on your laptop does not help a server-side job. Streaming catalogs, regional news, government portals, local marketplaces and country-only launches all answer foreign traffic with a block page, a redirect or a trimmed version. One request option moves the exit to the country you name, on every Microlink product.'
  ],
  [
    'src/components/pages/use-cases/proxy/geo-targeted-prices.js',
    'Scrape prices by country with requests that look local to each market, because stores set currency, tax display, discounts and availability from the visitor’s IP. Pricing teams, marketplace sellers, travel aggregators and analysts comparing regional pricing all need the same thing: one row per country, with numbers they can compare. Extraction rules plus a country pin turn each storefront into that row.'
  ],
  [
    'src/components/pages/use-cases/proxy/rotating-proxy-alternative.js',
    'A rotating proxy API sells you exits; you still have to run the browser, notice the block, choose the next IP and decide when a site deserves a residential one. A scraping API with built-in proxies moves those decisions to the other side of the request. With any API key, the free one included, Microlink routes blocked requests through its proxy tiers automatically and learns per domain which route works. Your app or agent asks for a page and gets the page.'
  ],
  [
    'src/components/pages/use-cases/proxy/scrape-cloudflare-protected-sites.js',
    'Scrape a Cloudflare-protected website by getting past the “Just a moment” interstitial to the page itself. Price trackers, lead enrichment, research crawlers and RAG pipelines all run into it sooner or later. With an API key (the free one works), the [Scraping API](/features/scraping) handles the wall for you: no proxy option, no challenge solver, just the extraction rules you already wrote.'
  ],
  [
    'src/components/pages/use-cases/scraping/behind-login.js',
    'Scrape a website behind a login by sending the session the site already trusts. Account balances, order histories, analytics dashboards, supplier portals and internal tools all sit behind authentication. The [Scraping API](/features/scraping) forwards your cookie or token as a real request header, so the rules run on the page your user sees.'
  ],
  [
    'src/components/pages/use-cases/scraping/javascript-rendered-pages.js',
    'Scrape a JavaScript-rendered page by reading the DOM the browser builds, not the HTML the server sends. Single-page apps, dashboards, store fronts and job boards built with React, Vue or Angular ship an empty root element and fill it in later. The [Scraping API](/features/scraping) renders the page in a real browser, waits for your element and then runs your rules.'
  ],
  [
    'src/components/pages/use-cases/scraping/json-endpoints.js',
    'Fetch JSON from a URL through an API and get the body parsed, the shape untouched and repeat calls answered from cache. Public datasets, third-party APIs with tight rate limits, config files and the JSON endpoints behind a single-page app all fit the pattern. The [Scraping API](/features/scraping) reads them with one rule and caches the result.'
  ],
  [
    'src/components/pages/use-cases/scraping/links-and-emails.js',
    'Extract all links from a website page as absolute URLs, not a mix of relative paths, anchors and javascript: handlers. Lead enrichment, link audits, partner directories, crawl seeds and contact pages all start with the same two lists: links and emails. The [Scraping API](/features/scraping) returns them with one method each, already cleaned.'
  ],
  [
    'src/components/pages/use-cases/scraping/load-more-and-pagination.js',
    'Scrape a Load more button or a paginated website when you need every item, not the first twenty. Catalogs, job boards, review pages, directories and search results all split their lists across pages or hide them behind a button. The [Scraping API](/features/scraping) covers both: one request per page for numbered pagination, and a short function for lists that grow on click.'
  ],
  [
    'src/components/pages/use-cases/scraping/npm-packages-remotely.js',
    'Run JavaScript remotely through an API when the code is small and the setup around it is not. Parsing HTML with cheerio, normalizing data with lodash or computing a value next to the target site all need a runtime, dependencies and somewhere to host them. With [Browser Functions](/function) you send the function, require what you need, and get the return value back.'
  ],
  [
    'src/components/pages/use-cases/scraping/product-prices.js',
    'Scrape product prices through an API as numbers you can compare, not strings with a currency symbol glued to them. Price monitoring, competitor tracking, marketplace feeds and affiliate catalogs all need the current price and whether the item is in stock, from stores that never agreed on a markup. The [Scraping API](/features/scraping) reads both with a few typed rules per store.'
  ],
  [
    'src/components/pages/use-cases/scraping/run-puppeteer-without-chrome.js',
    'Keep writing Puppeteer and stop running Chrome: that is Puppeteer as a service. Scrapers that need clicks, QA checks, data pulls from interactive pages and one-off automations all need a browser only for the seconds the script runs. With [Browser Functions](/function) you send the function with a URL and get its return value back.'
  ],
  [
    'src/components/pages/use-cases/scraping/tables-and-lists.js',
    'Scrape an HTML table to JSON with rows as objects and columns as named keys, not a flat list of cell strings. Rankings, pricing tables, sports results, directories and search result pages all repeat the same block over and over. With the [Scraping API](/features/scraping) you describe one row once and get the whole table back as an array.'
  ],
  [
    'src/components/pages/use-cases/search-api/image-search.js',
    'When the answer to a query is a picture, a Google image search API returns it: each result comes back with the full-resolution image URL, its width and height, a thumbnail, the page it came from, and the creator or credit when Google shows one. Content teams source visuals, catalogs find product shots and dataset builders collect examples by keyword. The [Search API](/search) returns them as JSON.'
  ],
  [
    'src/components/pages/use-cases/search-api/keyword-research.js',
    'A Google Autocomplete API returns the queries people start typing, the most direct record of how a market phrases a problem. [SEO teams](/use-cases/industries/seo-and-marketing) plan content with it, product teams name features with it, and AI agents expand a vague prompt into precise searches. The [Search API](/search) returns suggestions, related searches and People Also Ask questions as JSON.'
  ],
  [
    'src/components/pages/use-cases/search-api/local-business-leads.js',
    'Turn a category and a city into a lead list with a Google Maps scraper API: “dentists in lyon” returns the businesses Google Maps shows, with address, phone, website, rating, opening hours and a Google Place ID. Sales teams, agencies and local marketplaces all need that list fresh and structured. The [Search API](/search) returns it as JSON, and the same SDK finds the contact emails on each website.'
  ],
  [
    'src/components/pages/use-cases/search-api/news-monitoring.js',
    'Monitor brands and media with a Google News API: ask for the last hour of coverage of a name and get back the headline, publisher, ISO 8601 date and URL of each article. PR teams, investor relations, trust and safety and competitive intelligence all need that feed, usually for several countries at once. The [Search API](/search) returns it as structured JSON, so your code decides what counts as a mention.'
  ],
  [
    'src/components/pages/use-cases/search-api/patent-search.js',
    'Run a repeatable prior art search with a Google Patents API: each query returns filings with inventor, assignee, priority, filing and grant dates, the publication number and a PDF link. Patent attorneys screen for novelty, R&D teams check what is already filed before they build, and competitive intelligence watches what rivals publish. The [Search API](/search) returns those filings as JSON with ISO 8601 dates.'
  ],
  [
    'src/components/pages/use-cases/search-api/price-comparison.js',
    'Compare prices with a Google Shopping API instead of a scraper per retailer: one query returns the listings Google Shopping shows for a product, each with the merchant, a numeric price and the rating. Ecommerce teams watch competitors, marketplaces benchmark their sellers and deal sites look for the lowest offer. The [Search API](/search) returns those listings as parsed JSON, one country at a time.'
  ],
  [
    'src/components/pages/use-cases/search-api/scholar-citations.js',
    'Turn a literature search into data with a Google Scholar API: each paper comes back with its title, publication year, citation count and a direct PDF link when one exists. Research teams, R&D groups, grant writers and research agents all start a review the same way, and all lose hours copying results by hand. The [Search API](/search) returns Scholar results as JSON you can sort, filter and read.'
  ],
  [
    'src/components/pages/use-cases/search-api/serp-to-markdown.js',
    'Turn a SERP into Markdown and read the whole results page, not only the ten links: the snippets, the questions and the order everything appears in. [SEO teams](/use-cases/industries/seo-and-marketing) archive it, analysts watch search features come and go, and models summarize what a query looks like today. The [Search API](/search) takes a query, not a URL, and returns the results page as Markdown or HTML next to the structured results.'
  ],
  [
    'src/components/pages/use-cases/social-media/instagram-post-scraper.js',
    'Point this Instagram scraper at a public post or Reel and get its author, date, caption, like count, comment count and image back as JSON, in one API call. The scope is one post per request, starting from its URL. It does not search, list a profile grid or read comment threads, so it fits link previews, content pipelines and agents that already hold the link.'
  ],
  [
    'src/components/pages/use-cases/social-media/instagram-post-screenshots.js',
    'Take an Instagram post screenshot from code: add embed/captioned/ to the post URL, send it to the Screenshot API, and get back a hosted PNG with the photo, the like count and the caption, and no login wall. The scope is one public post or Reel per request. Stories, profiles and private posts are out of reach, and a Reel comes back as its cover frame, not as video.'
  ],
  [
    'src/components/pages/use-cases/social-media/instagram-profile-scraper.js',
    'Send a public profile URL to this Instagram profile scraper and get its name, follower count, following count, post count and avatar back as JSON, in one API call. The scope is one public profile per request, read from its URL. It does not list the posts of the profile, the bio or the followers themselves, so it fits dashboards, lead enrichment and agents that need the headline numbers of an account they already know.'
  ],
  [
    'src/components/pages/use-cases/social-media/linkedin-mcp.js',
    'Set up a LinkedIn MCP with one server and one key: add @microlink/mcp to your AI client with a Microlink API key, paste a LinkedIn link, and the agent gets the public profile, company page, job posting or post back as Markdown or JSON. The scope is one public URL per tool call. It does not search for people, it does not read Sales Navigator, it returns no emails or phone numbers and no full post history, and it cannot post, message or connect. The server never signs in to LinkedIn, so your account and its cookies stay out of the agent.'
  ],
  [
    'src/components/pages/use-cases/social-media/linkedin-post-scraper.js',
    'Send the URL of one public post to this LinkedIn post scraper and get the author, the text, the exact date and the comment count as JSON, and the post with its first comments as Markdown. An article URL (/pulse/) returns the whole article. The scope is one public URL per request. It returns the 10 or so comments the public page shows and not the rest, it has no list of who reacted and no video file, and it cannot search posts or walk through the full history of an author. The request never signs in, so no LinkedIn account is involved.'
  ],
  [
    'src/components/pages/use-cases/social-media/linkedin-profile-scraper.js',
    'Send the URL of one public profile to this LinkedIn profile scraper and get the name, headline, location and follower count as JSON, and the experience, education, articles and recent activity as Markdown. It reads what LinkedIn shows to a visitor who is not signed in, one profile per request. It does not search for people, it returns no email or phone number, it cannot list connections, and private profiles stay out of reach.'
  ],
  [
    'src/components/pages/use-cases/social-media/linkedin-scraper.js',
    'Send the URL of a public company page, profile or post to this LinkedIn scraper and get the page back as Markdown, with its main fields as JSON, in one API call. The scope is one public URL per request. It does not search for people, it does not read Sales Navigator, it returns no emails or phone numbers, and it sees only the posts the public page shows, not the full history. The request never signs in, so no LinkedIn account and no cookie is involved.'
  ],
  [
    'src/components/pages/use-cases/social-media/scrape-tweets.js',
    'Scrape tweets with one API call: send the URL of a public X post and get its text, author, date, image and MP4 video back as JSON. The scope is one post per request, starting from its URL. It does not search, read a timeline, list replies or return like, repost and view counts, so it fits link previews, archives, content pipelines and agents that already hold the link.'
  ],
  [
    'src/components/pages/use-cases/social-media/social-media-mcp.js',
    'Connect a YouTube MCP server that reads Instagram, TikTok and X too: add @microlink/mcp to your AI client with an API key, paste a link, and the agent gets the transcript, the post text or the video data back. The scope is one public URL per tool call. It does not search a network, read a timeline or list the posts of a profile, so it fits agents that summarize, quote or catalog the links people hand them.'
  ],
  [
    'src/components/pages/use-cases/social-media/tiktok-scraper.js',
    'Point this TikTok scraper at a public video and get its author, date, caption, cover image and embed player back as JSON, in one API call. The scope is one video per request, starting from its URL. It does not return the video file, reliable like, view or comment counts, profile data or search results, so it fits link previews, content catalogs and agents that already hold the link.'
  ],
  [
    'src/components/pages/use-cases/social-media/tweet-screenshots.js',
    'Point the tweet screenshot API at the embed page of a public X post and get back a hosted PNG of the real post, cropped to the card, in light or dark mode. The scope is one public post per request. A video post comes back as its still frame, and long posts are cut where X adds its “Show more” link.'
  ],
  [
    'src/components/pages/use-cases/social-media/youtube-video-metadata.js',
    'Get YouTube video metadata with one API call: send the URL of a video or a Short and get its title, description, channel, publish date and thumbnail back as JSON. The scope is one video per URL. It does not list the videos of a channel, read a playlist or search, and it does not return view, like or comment counts, so it fits link previews, video catalogs and agents that already hold the link.'
  ],
  [
    'src/components/pages/use-cases/website-metadata/blocked-sites.js',
    'Fix a link preview blocked by Cloudflare, DataDome or Akamai, where a challenge page stands in for the title, description and image. Chat apps, bookmark managers, CRMs and newsletter editors hit this on the links their users share most. With any API key the Metadata API resolves its [built-in proxy](/features/proxy) automatically, so the link unfurls into the real card.'
  ],
  [
    'src/components/pages/use-cases/website-metadata/javascript-rendered-pages.js',
    'Extract metadata from single-page apps by letting the page run first. Frameworks that set document.title and the meta tags at runtime leave the initial HTML empty, so crawlers that only fetch see the app name and no image. The Metadata API can render the page in a headless browser and read the tags the app actually produces.'
  ],
  [
    'src/components/pages/use-cases/website-metadata/localized-metadata.js',
    'Get localized metadata that matches what a visitor in a given country sees: the translated title, the local currency, the regional availability. A preview generated from a US datacenter shows the US version to everyone. Pin the Metadata API request to the visitor’s country and language and the response matches their view, which is what price monitors, travel and retail aggregators and international newsletters need.'
  ],
  [
    'src/components/pages/use-cases/website-metadata/missing-or-wrong-metadata.js',
    'Fix a missing og:image with a fallback, so the link preview does not render as a gray box. Some pages have no Open Graph image at all. Others put the site name where the title should be, or a tracking pixel where the image should be. The Metadata API lets you override any normalized field with a rule and chain fallbacks until one yields a valid value.'
  ],
  [
    'src/components/pages/use-cases/website-metadata/only-the-fields-you-need.js',
    'Select only the fields you need from a metadata API, because the default payload detects every field, resolves every image and checks every URL. A search indexer that only needs the title, or a text pipeline that never shows a logo, waits for all of it. The meta object turns detection into a menu, and filter trims the JSON to the keys you read.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/animated-screenshots.js',
    'Take an animated screenshot: record a page as a short video instead of a single frame. Some pages only make sense while they move: a WebGL scene, a scroll-driven landing page, a loading sequence, a chart that animates in. A still frame reports one arbitrary moment of it. Set one option and the Screenshot API opens the page in a real browser, records it, and returns a hosted MP4 alongside the still image.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/behind-login.js',
    'Screenshot pages behind a login with a browser that carries your session, and keep that session out of any URL. Dashboards for client reports, invoices for billing emails, admin panels for audits and staging sites behind basic auth all live behind authentication. The [Screenshot API](/screenshot) forwards headers on the request itself, so the page loads as your logged-in user.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/block-cookie-banners-and-ads.js',
    'Take a screenshot without a cookie banner, which every thumbnail, archive and monitoring job wants and a headless browser rarely delivers. Consent dialogs, newsletter popups and ad slots cover the content a human would reach in one click. The Screenshot API blocks the third-party noise by default with its built-in [adblock](/features/adblock) and gives you two options for anything that remains.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/browser-frame.js',
    'Take a screenshot with a browser frame and it reads as a finished asset: window chrome, breathing room and a background in your brand color. Designers build that browser window mockup by hand for every launch post, changelog entry, pitch deck and docs page. The screenshot.overlay option does the composition inside the Screenshot API, so the framed image comes straight from a URL.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/capture-element.js',
    'Screenshot an element by CSS selector: name the node and the API returns an image of exactly that box. No full-page capture, no cropping math. It fits a chart headed for a weekly report, a pricing table in a competitor comparison, a component in your documentation or a widget in a changelog. The screenshot.element option crops the capture to the matching node and waits until it is visible.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/dark-mode.js',
    'Capture a dark mode screenshot without toggling a system setting by hand. Design reviews, documentation, app store listings and marketing pages now need both themes of every page, kept in sync. Tell the browser which color scheme to prefer and the Screenshot API captures the dark or the light variant directly, with every other option unchanged.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/dynamic-content.js',
    'Screenshot JavaScript-rendered pages after the framework has done its work, not when the HTML arrives. React, Vue and Angular apps paint an empty shell first and fill it in later, and charts, maps and infinite lists arrive later still, so a capture taken at page load shows spinners and placeholders. The wait options of the [Screenshot API](/screenshot) fire the capture when the content you care about exists.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/faster-smaller-screenshots.js',
    'Make each screenshot API call fast by not doing work you will throw away. When you capture thousands of pages for thumbnails, link previews, monitoring or a search index, seconds and kilobytes add up, and most of the cost hides in defaults: metadata you do not read, retina density you do not display, timers that wait longer than needed. Each one is a single [Screenshot API](/screenshot) option away from being switched off.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/mobile.js',
    'Take a mobile website screenshot that shows what a phone actually renders: the mobile layout, the mobile user agent and the phone’s pixel density. The Screenshot API emulates the device before it captures, so responsive website screenshots for QA runs, client reports, app store assets and social previews all come from one request. You can try a capture in the browser first with the [mobile screenshot tool](/tools/website-screenshot/mobile).'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/open-graph-images.js',
    'Generate a dynamic Open Graph image without a template engine when the page already looks the way you want it shared. With the embed option the Screenshot API URL behaves like an image file, so og:image can point straight at a live capture. Blogs, docs sites, changelogs, directories and user-generated pages get a unique social card per URL without designing a single one.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/proxy-geolocation.js',
    'Screenshot a website from another country as visitors there see it. Prices, availability, legal notices and even the language change with the visitor’s location, so ad verification, price monitoring, localization QA and compliance checks all need the regional version of a page. [proxy.location](/docs/api/parameters/proxy/location) routes the capture through a proxy in the country you pick with a two-letter code.'
  ],
  [
    'src/components/pages/use-cases/website-screenshot/traffic-spikes.js',
    'High-volume screenshots arrive in bursts, not at a steady rate. A product launch, a viral post or a Monday morning batch job multiplies demand in minutes, and a self-hosted browser pool has to be sized, and paid for, at that peak. The [Screenshot API](/screenshot) applies no throttling, serves repeats from a cache whose hits do not count against your quota, and spends your plan only on fresh captures.'
  ],
  [
    'src/components/pages/use-cases/website-to-markdown/clean-content.js',
    'Get clean Markdown from a URL by converting the right element, not by cleaning up afterwards. Whole-page Markdown carries the menu, the footer, the cookie notice and three related-post widgets, and every one of them costs tokens and confuses retrieval. The Markdown API lets a RAG pipeline, a read-it-later app or a docs importer convert exactly the element that holds the content, so only the article body turns into Markdown.'
  ],
  [
    'src/components/pages/use-cases/website-to-markdown/javascript-rendered-pages.js',
    'Turn an SPA into Markdown by converting the DOM after JavaScript runs, not the HTML the server sent. A plain HTTP fetch of a React, Vue or Angular app returns an empty shell and a script tag, which is why docs portals, dashboards and storefronts come back blank. The Markdown API can render the page in a real browser first, wait for the content and convert what the user actually sees.'
  ],
  [
    'src/components/pages/use-cases/website-to-markdown/llm-context.js',
    'Turn a URL into LLM context an agent can use: what the page is, where it links, how to contact the company and what it runs on, not just the page text. [Research agents](/use-cases/industries/ai-agents), sales enrichment, support bots and browsing tools all rebuild that picture by hand. The [Microlink SDK](/integrations/sdk) exposes each part as a method, so one URL becomes one structured context object.'
  ],
  [
    'src/components/pages/use-cases/website-to-markdown/with-metadata.js',
    'Convert a URL to Markdown with metadata, so every page arrives with its title, author and date attached, not just its text. A Markdown body without them is hard to index and harder to cite, which hurts RAG loaders, static site importers, note apps and research archives alike. The Markdown API can prepend the page’s normalized metadata as YAML frontmatter, so each document describes itself.'
  ],
  [
    'src/components/pages/use-cases/website-to-markdown/youtube-transcripts.js',
    'Get a YouTube transcript with the same Markdown request you use for web pages: point it at a video URL and the caption transcript comes back as Markdown. Talks, tutorials, podcasts and interviews carry knowledge that never reaches a search index because it is spoken, not written. As text, it is ready for summaries, embeddings, show notes and study guides.'
  ],
  [
    'src/components/pages/use-cases/website-to-pdf/blocked-sites.js',
    'Make a PDF of a Cloudflare-protected page, not of its one-page “Just a moment” screen. That failure is quiet: the file is generated, it opens, and the page is missing. Compliance archives, legal evidence, competitor research and report generators all need the actual page on paper. With any API key, the free one included, the [PDF API](/pdf) reaches the page through its built-in proxy before it prints, with nothing extra in the request.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/industries.js',
    'A lead is only as useful as what you know about it. Turn a category and a country into a list of businesses, then fill in each company from its own website. The [Search API](/search) builds the list, and the [Metadata API](/metadata) and [extraction rules](/docs/guides/data-extraction) add links, emails, logo and brand colors.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/industries.js',
    'Give an AI agent live web pages instead of stale training data. Microlink provides three tools: [live Google search](/search), [clean Markdown from any URL](/markdown) and a [managed browser](/function) for pages that need interaction. Call them from your own tool definitions, or connect the [MCP server](/integrations) to your AI client.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/industries.js',
    'Track what a product costs, where, and whether it is in stock: the three questions behind price monitoring, assortment tracking and marketplace research. Microlink answers them with [extraction rules](/docs/guides/data-extraction) on product pages, the [Search API](/search) on Google Shopping and a [country-pinned proxy](/features/proxy) for localized prices, all behind one API key.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/industries.js',
    'Track where a page ranks, what people search for and how every page looks when it is shared: the three datasets SEO and content teams spend their week on. Microlink covers all three with the [Search API](/search) for Google results and the [Metadata API](/metadata) for titles, descriptions and Open Graph images, behind one API key.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Build link previews and extract website metadata: custom fields next to Open Graph data, fixes for a missing og:image, single-page apps, brand colors, localized pages, bot-protected sites and unfurling at scale. One problem per page, with the code to run and a note on when a custom extraction rule is the better tool.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Capture websites as screenshots: mobile and dark mode captures, single elements, pages behind a login, bot-protected sites, Open Graph images and bursty traffic. One problem per page, with the exact options that solve it, code you can paste, and a note on when it is not the right tool.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Feed LLMs, RAG pipelines and AI agents clean Markdown from web pages, documents and videos: boilerplate-free articles, metadata frontmatter, JavaScript-rendered apps, PDFs and office files, YouTube transcripts and crawl-scale conversion. One problem per page, with the code to run and what the conversion does not cover.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Reach the pages that refuse a headless browser: Cloudflare-protected sites, 403 and 429 errors, geo-blocked content, prices by country, antibot detection and bring-your-own proxy. With any API key the proxy is automatic, so most recipes are about what to expect and how to confirm the route. One problem per page, with code you can paste and the limits to plan for.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Read public social media content from code or from an AI agent: Instagram posts and Reels, tweets, TikTok videos, YouTube videos, and LinkedIn profiles, company pages, posts and jobs. Every recipe starts from the URL of one public page, such as a post, a video, a profile, a company page or a LinkedIn job search, and returns its data as JSON or Markdown, with no login and no app review on the network. One job per page, with code you can paste and a plain list of what each network does not return.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Turn a URL into a PDF: invoices and receipts behind a login, clean print layouts without ads, paper size and margins, direct download links, article archives and bulk generation. One problem per page, with the PDF API options that produce the document, code you can paste, and the limits to plan for.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Turn Google results into structured data for apps and AI agents: news and brand monitoring, Shopping price comparison, local business leads from Maps, rank tracking by country, keyword research, Scholar citations, patent search, image search and live search to ground LLM answers. One job per page, with the query options that solve it, code you can paste, and what the results do not include.'
  ],
  [
    'src/components/patterns/UseCaseStory/registry/verticals.js',
    'Turn web pages into structured data: CSS selector rules to JSON, product prices, tables and repeated lists, JavaScript-rendered apps, pages behind a login, links and emails, Load more buttons and your own Puppeteer code running on a managed browser. One problem per page, with the rules or function that solve it, code you can paste, and the limits to plan for.'
  ],
  [
    'src/pages/use-cases/upscale-extracted-images.js',
    'Get the main image of a URL with its dimensions from Microlink, and let Magnific upscale it with AI when it is too small for where it is going. Both steps run on hosted URLs, so nothing gets downloaded or re-uploaded in between.'
  ]
]

test('every industry and vertical hub intro is in the hero lead list', () => {
  const leadsFor = target =>
    LEADS.filter(([file]) => file === target)
      .map(([, lead]) => lead)
      .sort()

  expect(
    leadsFor('src/components/patterns/UseCaseStory/registry/industries.js')
  ).toEqual(INDUSTRIES.map(({ intro }) => intro).sort())
  expect(
    leadsFor('src/components/patterns/UseCaseStory/registry/verticals.js')
  ).toEqual(VERTICALS.map(({ hub }) => hub.intro).sort())
})

test.each(LEADS)('%s opens with what the reader does', (file, lead) => {
  expect(read(file)).toContain(lead)
})
