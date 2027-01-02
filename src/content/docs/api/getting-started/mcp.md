---
title: 'MCP'
description: 'Connect Microlink MCP to your AI client to search Google, read pages as Markdown, take screenshots, create PDFs, and extract data.'
---

import { Terminal } from 'components/markdown/Terminal'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'
import { MAX_PLAN_REQUEST_TIMEOUT_SECONDS } from 'helpers/plan-timeouts'

Microlink MCP exposes [Microlink API](/docs/api/getting-started/overview/) as MCP tools for assistants like Claude, Codex, Cursor, and VS Code.

## Connect by URL

Most AI apps connect to Microlink MCP by URL, with nothing to install and no API key to copy:

```
https://mcp.microlink.io
```

Follow the steps for [Claude](/integrations/claude), [ChatGPT](/integrations/chatgpt), [Gemini](/integrations/gemini) or [any other client](/integrations), then sign in to your Microlink account. Calls use your account's plan. To disconnect an app, open the [Agents page](https://dashboard.microlink.io/agents) in your dashboard.

Over this URL you get every product and site tool, plus `microlink_docs`. Your Microlink account already covers sign-in and billing, so `microlink_login` and the plan and checkout tools are only in the local server.

## Run it locally

Use the local server in scripts and CI, where nobody can sign in, and in clients that only run local servers. It requires Node.js 24 or newer. No global install is required. Run with `npx` (or `pnpm dlx` if you use pnpm):

<Terminal>npx -y @microlink/mcp</Terminal>

<Terminal>pnpm dlx @microlink/mcp</Terminal>

### Add it to your MCP client

Use this `mcpServers` entry:

```json
{
  "mcpServers": {
    "microlink": {
      "command": "npx",
      "args": ["-y", "@microlink/mcp"],
      "env": {
        "MICROLINK_API_KEY": "YOUR_MICROLINK_API_KEY"
      }
    }
  }
}
```

Sign up for a [free API key](/free) at [dashboard.microlink.io](https://dashboard.microlink.io/signup): {FREE_PLAN_REQUESTS_PER_DAY} requests per day with proxy, headers and ttl. Paid plans at [microlink.io/pricing](/pricing) add volume.

## Usage

Once you've added the MCP to your favorite LLM client, try asking it to take a screenshot of a specific webpage, generate a PDF, or fetch metadata. Just use plain language to describe what you want. The agent will know which **tool** to call and with what parameters.

## Tools

### Read pages and find data

- **microlink_search**: Search Google and get structured results. It takes `from`, `to`, `include` and `exclude` to limit the search to some dates or sites. It requires an API key. See [Search by dates and sites](#search-by-dates-and-sites).
- **microlink_markdown**: Convert a page to Markdown. It also takes `exclude`, `toc`, `images` and `links` to trim the output, as the [markdown method](/docs/sdk/methods/markdown) does.
- **microlink_metadata**: Get a page's normalized metadata, such as its title, description, image, and author.
- **microlink_brand**: Get a site's design: its logo variants, colors, typography, layout, and components. See the [brand method](/docs/sdk/methods/brand).
- **microlink_sitemap**: List every page of a site from its sitemaps, with the last change date they give. It takes `include` and `exclude` to filter by path, and works without an API key. See [List the pages of a site](#list-the-pages-of-a-site).
- **microlink_crawl**: Read many pages of a site in the background: the metadata of each one, its Markdown or your own fields. Each page is a request. See [Read many pages of a site](#read-many-pages-of-a-site).
- **microlink_extract**: Get every field you need from a page in one request: emails, links, images, text, media, metadata, a screenshot and your own rules. See [Extract several fields in one request](#extract-several-fields-in-one-request).

### Capture pages

- **microlink_screenshot**: Take a screenshot of a page.
- **microlink_pdf**: Create a PDF of a page.

### Analyze pages and run code

- **microlink_lighthouse**: Run a Lighthouse audit.
- **microlink_load_metrics**: Measure how a page loads in a real browser: requests, bytes, TTFB, FCP and load time. It needs an API key, and the free one works.
- **microlink_function**: Run a JavaScript function in a remote browser. It needs an API key, and the free one works.

### Read a site or check its SEO

Each of these tools takes a `url` and an `action`.

- **microlink_seo**: Audit the pages in a site's sitemaps, check one page, see which crawlers `robots.txt` allows, or find broken links. It needs a paid plan.
- **microlink_x**: Read an X post, a profile, its latest posts or an article, or take a screenshot of a post. Reading a post, a profile or a list of posts needs a paid plan.
- **microlink_instagram**: Get an Instagram post, its embed or screenshot, or a profile.
- **microlink_youtube**: Get a YouTube video's transcript, metadata, video or audio file URL, or player.
- **microlink_tiktok**: Get a TikTok video's metadata, sound, embed or screenshot, or a profile.
- **microlink_facebook**: Get a public Facebook post, its player or screenshot, or a public page.
- **microlink_amazon**: Get an Amazon product's title, price, rating and image, or a screenshot.
- **microlink_linkedin**: Get a public LinkedIn profile, company page or post, or a screenshot of a post.
- **microlink_substack**: Get a Substack post as Markdown, its metadata or a screenshot.
- **microlink_spotify**: Get the metadata, 30-second preview or player of a track, album, playlist or episode.
- **microlink_github**: Get a repository's details, README or screenshot, or a user or organization profile.

### Sign in, get help and buy a plan

- **microlink_login**: Sign in to the Microlink dashboard and save an API key for the server, so you don't need to set `MICROLINK_API_KEY`. The server uses that key for every later call.
- **microlink_docs**: Get the parameter docs for a product.
- **microlink_list_plans**: List the paid plans available to new customers.
- **microlink_create_checkout_session**: Start checkout for a paid plan.
- **microlink_get_checkout_session**: Check the status of a checkout.

Call `microlink_docs` before you use a product tool with parameters that you don't know. Product tools are the ones in the first three groups.

## Extract several fields in one request

`microlink_extract` returns all the fields you ask for in one call, and the call counts as one request. Set each field to `true`:

- **emails**: Every email address on the page.
- **links**: Every link, as `{ url, text }`.
- **images**, **videos**, **audios**: Every image, video or audio file URL.
- **text**: The readable text of the page.
- **html**: The HTML of the page.
- **logo**: The logo of the site. `{ "square": true }` prefers the icon version.
- **video**, **audio**: The main playable video or audio.
- **embed**: The player or post to embed, as `{ html, scripts }`. It also takes `{ "maxWidth": 350 }` and `maxHeight`.
- **insights**: `{ "technologies": true, "lighthouse": false }` returns the technologies that the site uses. `true` also runs a Lighthouse audit.
- **product**: The name, SKU and offers of the product on the page.
- **meta**, **screenshot**, **pdf**: The metadata, a screenshot or a PDF of the page.
- **data**: Your own fields, with the [rules](/docs/api/parameters/data) of the API. On a rule with `selectorAll` and an `attr` that holds the image URL, such as `src`, the type `["image", { "dedupe": true }]` keeps [the largest copy of each image](/docs/api/parameters/data#images-without-duplicates). It compares up to 50 images per request, and the rest come back as they are. It needs an API key, and the free one works.

`emails`, `links`, `images`, `videos` and `audios` return an empty list when the page has none. The other fields return `null`.

*"Get the emails, links and images of microlink.io"*

```json
{
  "tool": "microlink_extract",
  "arguments": {
    "url": "https://microlink.io",
    "emails": true,
    "links": true,
    "images": true
  }
}
```

### Nested rules

A rule in `data` can have more rules in its `attr`. Use them to turn a list on the page into a list of objects.

*"Get the title and link of every story on Hacker News"*

```json
{
  "tool": "microlink_extract",
  "arguments": {
    "url": "https://news.ycombinator.com",
    "data": {
      "stories": {
        "selectorAll": ".athing",
        "attr": {
          "title": { "selector": ".titleline > a", "attr": "text" },
          "href": { "selector": ".titleline > a", "attr": "href", "type": "url" }
        }
      }
    }
  }
}
```

Each item of `stories` is an object with a `title` and an `href`. In this tool, every nested rule needs its own `selector` or `selectorAll`.

## Update from version 3

Version 4 of `@microlink/mcp` removes the `sitemap` action of `microlink_seo`. Call `microlink_sitemap` with the same `url` instead: it lists the pages of the site and the sitemaps that could not be read, and it doesn't need a paid plan.

The answer is different too. The old action returned the sitemap files of the site and the URLs in them. `microlink_sitemap` returns one list of `pages`, each with its `url` and `lastmod`, and names a sitemap file only in `errors`, when it could not be read.

## Update from version 2

Version 3 of `@microlink/mcp` removes the 12 tools that returned one field each. Use these options of `microlink_extract` instead:

- `microlink_emails`: `"emails": true`
- `microlink_links`: `"links": true`
- `microlink_images`: `"images": true`
- `microlink_videos`: `"videos": true`
- `microlink_audios`: `"audios": true`
- `microlink_text`: `"text": true`
- `microlink_html`: `"html": true`
- `microlink_video`: `"video": true`
- `microlink_audio`: `"audio": true`
- `microlink_embed`: `"embed": true`
- `microlink_technologies`: `"insights": { "technologies": true, "lighthouse": false }`
- `microlink_logo`: `"logo": true`

Two results are different:

- `links` includes the text of each link. It also keeps links that redirect or do not answer.
- The tools that returned a list, text or HTML took options such as `selector` and `type`. Write them as a rule in `data` instead. For example, this rule reads only the menu links: `"links": { "selectorAll": "nav a", "attr": "href", "type": "url" }`.

## Response format

When a call succeeds, the tool returns its result in `structuredContent.data`. For example:

- `microlink_markdown` returns a Markdown string.
- `microlink_screenshot` returns an object with the image `url`, `type`, `width`, `height`, and `size`.

When a call fails, the server sets `isError` to `true` and returns the error in `content[0].text`. The text is either plain text or JSON with the cause in `message`. Some JSON errors also include a `hint` with the next step.

## Prompt examples

### Extract metadata + screenshot in one request

*"Get a full page screenshot of microlink.io and include the metadata"*

```json
{
  "tool": "microlink_extract",
  "arguments": {
    "url": "https://microlink.io",
    "screenshot": {
      "fullPage": true
    },
    "meta": true
  }
}
```

### Screenshot with overlay

*"Get a screenshot of microlink.io with a dark browser overlay"*

```json
{
  "tool": "microlink_screenshot",
  "arguments": {
    "url": "https://microlink.io",
    "screenshot": {
      "overlay": { "browser": "dark" },
      "type": "png"
    }
  }
}
```

### Generate a PDF

*"Download a pdf of example.com"*

```json
{
  "tool": "microlink_pdf",
  "arguments": {
    "url": "https://example.com",
    "pdf": {
      "format": "A4",
      "margin": "0.35cm"
    }
  }
}
```

### Run a Lighthouse audit

*"Check the performance of microlink.io"*

```json
{
  "tool": "microlink_lighthouse",
  "arguments": {
    "url": "https://microlink.io"
  }
}
```

### Convert a page to Markdown

*"Read https://microlink.io/blog/antibot-detection-at-scale as markdown and give the key points of the article"*

```json
{
  "tool": "microlink_markdown",
  "arguments": {
    "url": "https://microlink.io/blog/antibot-detection-at-scale"
  }
}
```

### List the pages of a site

*"List the blog posts of microlink.io"*

```json
{
  "tool": "microlink_sitemap",
  "arguments": {
    "url": "https://microlink.io",
    "include": "/blog/*"
  }
}
```

- The answer has the `total` and up to `limit` pages, 100 by default. A tool result has room for about 1,000.
- When there are more pages, the answer has a `cursor`. Repeat the call with it and the same filters to read the next ones.
- When a call could not read every sitemap, `hint` tells the agent how to repeat it. See [partial answers](/docs/api/parameters/sitemap#partial-answers).

A very large site can take 90 seconds. If your client stops waiting sooner, give it a longer time limit.

### Read many pages of a site

*"Read the PDF guides of microlink.io and tell me how to speed up a PDF"*

```json
{
  "tool": "microlink_crawl",
  "arguments": {
    "url": "https://microlink.io",
    "include": "/docs/guides/pdf/*",
    "limit": 5,
    "markdown": true
  }
}
```

It needs version 4.3.0 or later of `@microlink/mcp`. A crawl takes from seconds to 24 hours, so the agent repeats the same call:

1. The first call starts the crawl. It answers `"status": "pending"` with the progress, and `hint` says when to call again. If the same crawl already ran and is still kept, it answers `"status": "ended"` with those pages instead, and `endedAt` says how old they are.
2. With `"start": false`, the same call answers the progress again, or `"status": "ended"` with the first pages. When `hint` says that the crawl is not started yet, repeat the call without `start` instead: with `false`, it can answer `ECRAWLNOTFOUND`.
3. When there are more pages, the answer has a `cursor`. The same call with it reads the next ones, 10 by default or your `pageSize`. An answer too long for a tool result is cut instead, and its `hint` says how to go on.

- `limit` is required, because each page is a request, and so is each call. Set your API key before the first call: the free endpoint is enough only for a few pages.
- Set `data` to get your own fields, with the rules of `microlink_extract`, and `"meta": false` to leave the metadata out.
- Set `depth`, from 1 to 5, to follow the links of the pages too, when the site has no sitemap or its sitemap leaves pages out. Without a sitemap, set 2 or more: 1 reaches only the links of the page at `url`. The `total` then grows until `status` is `"ended"`. `depth` needs version 4.4.0 or later. See [depth](/docs/api/parameters/crawl#depth).
- Only `start`, `pageSize` and `cursor` can change between calls. Another argument that is different is another crawl, and starting it counts every page again.
- A page that failed has its reason in `error`. `stopped`, `truncated` and `errors` say when pages are missing.

While the crawl runs, the tool waits up to 30 seconds before it answers. The [crawl parameter](/docs/api/parameters/crawl) explains how long the pages are kept and what each call costs.

### Search Google

*"Search Google for web scraping APIs and return the top five results"*

```json
{
  "tool": "microlink_search",
  "arguments": {
    "query": "web scraping API",
    "limit": 5
  }
}
```

### Search by dates and sites

*"What did GitHub and Hacker News publish about web scraping in November 2026?"*

```json
{
  "tool": "microlink_search",
  "arguments": {
    "query": "web scraping",
    "from": "2026-11-01",
    "to": "2026-11-30",
    "include": ["github.com", "news.ycombinator.com"]
  }
}
```

- `from` and `to` are the first and last day, both included. Either one works alone, and neither goes with `period`. They work with the types `search`, `news`, `videos` and `images`.
- `include` and `exclude` take a domain or a list, up to 10 domains between the two. They work with the types `search`, `videos` and `images`.

A search with dates or sites can take up to {MAX_PLAN_REQUEST_TIMEOUT_SECONDS} seconds, within the [time limit of your plan](/docs/api/parameters/timeout#plan-limits). A search that reaches the limit may answer fewer results. Some clients stop waiting at 60 seconds. If yours does, give it a longer time limit.
