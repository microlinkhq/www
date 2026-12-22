---
title: 'MCP'
description: 'Connect Microlink MCP to your AI client to search Google, read pages as Markdown, take screenshots, create PDFs, and extract data.'
---

import { Terminal } from 'components/markdown/Terminal'
import { FREE_PLAN_REQUESTS_PER_DAY } from 'helpers/free-tier'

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

Sign up for a free API key at [dashboard.microlink.io](https://dashboard.microlink.io/signup): {FREE_PLAN_REQUESTS_PER_DAY} requests per day with proxy, headers and ttl. Paid plans at [microlink.io/pricing](/pricing) add volume.

## Usage

Once you've added the MCP to your favorite LLM client, try asking it to take a screenshot of a specific webpage, generate a PDF, or fetch metadata. Just use plain language to describe what you want. The agent will know which **tool** to call and with what parameters.

## Tools

### Read pages and find data

- **microlink_search**: Search Google and get structured results. It requires an API key.
- **microlink_markdown**, **microlink_html**, **microlink_text**: Convert a page to Markdown, HTML, or plain text. `microlink_markdown` also takes `exclude`, `toc`, `images` and `links` to trim the output, as the [markdown method](/docs/sdk/methods/markdown) does.
- **microlink_metadata**: Get a page's normalized metadata, such as its title, description, image, and author.
- **microlink_logo**: Get the brand logo for a URL.
- **microlink_brand**: Get a site's design: its logo variants, colors, typography, layout, and components. See the [brand method](/docs/sdk/methods/brand).
- **microlink_links**, **microlink_images**, **microlink_videos**, **microlink_audios**, **microlink_emails**: Get every matching item on a page.
- **microlink_extract**: Extract custom data with rules. One call can also return other data, such as metadata or a screenshot.

### Capture and embed pages

- **microlink_screenshot**: Take a screenshot of a page.
- **microlink_pdf**: Create a PDF of a page.
- **microlink_video**, **microlink_audio**: Get a page's main playable video or audio.
- **microlink_embed**: Get the embed HTML and scripts for a URL.

### Analyze pages and run code

- **microlink_lighthouse**: Run a Lighthouse audit.
- **microlink_technologies**: Detect the technologies that a site uses.
- **microlink_load_metrics**: Measure how a page loads in a real browser: requests, bytes, TTFB, FCP and load time. It needs an API key, and the free one works.
- **microlink_function**: Run a JavaScript function in a remote browser. It needs an API key, and the free one works.

### Read a site or check its SEO

Each of these tools takes a `url` and an `action`.

- **microlink_seo**: Audit the pages in a site's sitemaps, check one page, read the sitemaps, see which crawlers `robots.txt` allows, or find broken links. It needs a paid plan.
- **microlink_x**: Read an X post, a profile, its latest posts or an article, or take a screenshot of a post. Reading a post, a profile or a list of posts needs a paid plan.
- **microlink_instagram**: Get an Instagram post, its embed or screenshot, or a profile.
- **microlink_youtube**: Get a YouTube video's transcript, metadata, video or audio file URL, or player.
- **microlink_tiktok**: Get a TikTok video's metadata, embed or screenshot, or a profile.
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
